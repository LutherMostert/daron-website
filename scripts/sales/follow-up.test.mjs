import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, readFileSync, unlinkSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join,resolve } from "node:path";
import { demo, update, report, merge, readWindow, run } from "./follow-up.mjs";

const now = Date.parse("2026-12-14T11:30:00Z");
const ref = "RFQ-20261213-1111111111111111";
const enq = "ENQ-20261213-2222222222222222";
const valid = { timestamp:"2026-12-13T11:30:00Z",brief:"chat",queue:"technical",email:true,hook:false };
function mock(records,{ after=records.length }={}) {
  let calls = 0;
  return {
    async zcount(key) { assert.equal(key,"daron:leads"); return calls++ ? after : records.length; },
    async zrange(key,min,max,opts) {
      assert.deepEqual([key,min,max],["daron:leads",now-86400000*30,now]);
      assert.equal(opts.byScore,true);
      return records.map(([key])=>key);
    },
    async evalRo(script,keys,[reference]) {
      assert.deepEqual(keys,["daron:lead:"+reference,"daron:lead-status:"+reference]);
      assert.deepEqual([...script.matchAll(/redis.call\('(\w+)'/g)].map(m=>m[1]),["GET","GET"]);
      const result = records.find(([key])=>key===reference)[1];
      if (result instanceof Error) throw result;
      return result;
    },
  };
}

test("default is synthetic. Report isolates owners, overdue, receipt gaps and stage measures",()=>{
  const book = demo(now);
  assert.equal(book.mode,"demo");
  const { stats } = report(book,{},now);
  assert.deepEqual(stats,{matched:5,open:3,unassigned:2,overdue:1,noDue:2,quoted:2,won:1,lost:1,exceptions:1,untracked:2,replied:1,meanReplyMinutes:1440});
  assert.equal(report(book,{overdue:true,source:"port",queue:"commercial",stage:"quoted",owner:"desk1"},now).stats.matched,1);
  assert.equal(report(book,{exceptions:true,unassigned:true},now).rows[0].alert,"failed");
});

test("projection allowlist strips unexpected sensitive values. Acceptance includes either provider", async()=>{
  const secret = "SYNTHETIC_VALUE";
  const extra = { name:secret,ip:secret,message:secret,attachment:secret,owner:secret };
  const fresh = await readWindow(mock([[ref,{...valid,...extra}],[enq,JSON.stringify({...valid,brief:null,context:secret,queue:secret,email:false,hook:true})]]),now,30);
  assert.equal(fresh.window.complete,true);
  assert.equal(JSON.stringify(fresh).includes(secret),false);
  assert.deepEqual(fresh.rows.map(r=>[r.source,r.queue,r.alert]),[["assistant","technical","accepted"],["form","unknown","accepted"]]);
});

test("missing or changing index rows, malformed keys, duplicates, missing alerts and failed reads are explicit", async()=>{
  const response = await readWindow(mock([[ref,{timestamp:valid.timestamp}],[enq,new Error("private")],[ref,null],["malformed",{}]],{after:5}),now,30);
  assert.equal(response.window.read,1);
  assert.equal(response.window.indexed,4);
  assert.equal(response.window.after,5);
  assert.equal(response.window.complete,false);
  assert.equal(response.rows[0].alert,"unknown");
  assert.equal(report(merge(null,response),{exceptions:true},now).stats.matched,1);
  await assert.rejects(readWindow(mock([[ref,null]]),now,30),/INCOMPLETE/);
  await assert.rejects(readWindow(mock([]),now,181),/days/);
});

test("re-sync preserves assignments and history. Closing excludes overdue, stale rows retained", async()=>{
  let book = merge(null,await readWindow(mock([[ref,valid],[enq,valid]]),now,30));
  update(book,{ref,owner:"DESK3",reply:"2026-12-13T14:00+02:00",due:"2026-12-14T12:00+02:00",stage:"quoted"},now);
  assert.equal(report(book,{overdue:true},now).stats.meanReplyMinutes,30);
  update(book,{ref,stage:"won"},now);
  const fresh = await readWindow(mock([[ref,{...valid,email:false}]]),now,30);
  fresh.window.end = new Date(now+60000).toISOString();
  fresh.rows[0].scannedAt = fresh.window.end;
  book = merge(book,fresh);
  const {stats,rows} = report(book,{owner:"desk3"},now);
  assert.deepEqual([stats.overdue,stats.won,stats.quoted,stats.exceptions],[0,1,1,1]);
  assert.equal(rows[0].firstReply,"2026-12-13T12:00:00.000Z");
  assert.equal(book.rows.filter(row=>row.scannedAt!==book.window.end).length,1);
  assert.throws(()=>merge(demo(now),fresh),/separate/);
  assert.throws(()=>update(book,{ref,reply:"2026-12-15T08:00Z"},now),/between/);
  assert.throws(()=>update(book,{ref,owner:"invalid personal-data"},now),/code/);
});

test("no live opt-in, no reading Redis. No ledger writes inside the site", async()=>{
  await assert.rejects(run(["sync","--ledger",join(tmpdir(),"none.json")]),/--live/);
  await assert.rejects(run(["report","--live"]),/Invalid command/);
  await assert.rejects(run(["demo","--ledger",resolve("unsafe.json")]),/outside/);
});

test("CLI writes and reopens a synthetic ledger outside the site. Invalid edits leave the file unchanged", async t=>{
  t.mock.method(console,"log",()=>{});
  const dir = mkdtempSync(join(tmpdir(),"sales-test-"));
  const file = join(dir,"test.json");
  const args = ["--ledger",file];
  try {
    await run(["demo",...args],now);
    const ref = demo(now).rows[1].reference;
    await run(["set",...args,"--ref",ref,"--owner","desk4","--reply","now","--stage","working"],now);
    await run(["report",...args,"--owner","desk4"],now);
    const raw = readFileSync(file,"utf8");
    assert.equal(JSON.parse(raw).rows[1].owner,"desk4");
    await assert.rejects(run(["set",...args,"--ref",ref,"--due","invalid"],now),/ISO/);
    assert.equal(readFileSync(file,"utf8"),raw);
    assert.ok(console.log.mock.callCount() > 0);
  } finally {
    unlinkSync(file);
    rmdirSync(dir);
  }
});

test("installed SDK issues only read commands through an in-memory requester", async()=>{
  const { Redis } = await import("@upstash/redis");
  const commands = [];
  const redis = new Redis({
    enableAutoPipelining:false,enableTelemetry:false,
    async request({body}) {
      const cmd = body[0].toLowerCase();
      commands.push(cmd);
      if (cmd==="zcount") return {result:1};
      if (cmd==="zrange") return {result:[ref]};
      assert.equal(cmd,"eval_ro");
      return {result:JSON.stringify(valid)};
    },
  });
  const fresh = await readWindow(redis,now,30);
  assert.equal(fresh.window.complete,true);
  assert.deepEqual(commands,["zcount","zrange","eval_ro","zcount"]);
});
