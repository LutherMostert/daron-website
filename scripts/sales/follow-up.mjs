import { closeSync, openSync, readFileSync, realpathSync, existsSync, lstatSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const root = realpathSync(fileURLToPath(new URL("../../", import.meta.url)));
const schema = "daron-follow-up-v1";
const day = 86400000;
const refPattern = /^(RFQ|ENQ|PACK|CHAT)-\d{8}-[0-9A-F]{16}$/;
const stages = ["new","working","quoted","won","lost"];
const sources = ["port","chat","assistant","form","resource","katradis","vessel-reactivation","planned-maintenance","remote-site-supply","group-network","procurement-resources"];
const queues = ["commercial","technical","unknown"];
const alerts = ["accepted","failed","unknown","untracked"];
class UserError extends Error {}
function check(condition, reason) {
  if (!condition) throw new UserError(reason);
}
function date(value) {
  check(typeof value === "string" && /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d{1,3})?)?(Z|[+-]\d\d:\d\d)$/.test(value)
    && Number.isFinite(Date.parse(value)) && new Date(value.slice(0,10)).toISOString().startsWith(value.slice(0,10)),
    "Use an ISO timestamp with offset, e.g. 2026-12-15T14:30+02:00.");
  return new Date(value).toISOString();
}
function ownerCode(value) {
  check(typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,30}$/i.test(value), "Use a short internal owner code or unassigned.");
  return value.toLowerCase();
}

// Keys supplied by the validated sorted-set index. Project inside Redis so
// contact details, documents and IP addresses never enter this process.
const projection = [
  "local raw=redis.call('GET',KEYS[1])",
  "if not raw then return false end",
  "local a=cjson.decode(raw)",
  "if a.reference~=ARGV[1] then return false end",
  "local r=redis.call('GET',KEYS[2])",
  "local b={}",
  "if r then local ok,x=pcall(cjson.decode,r); if ok and type(x)=='table' then b=x end end",
  "return cjson.encode({timestamp=a.timestamp,queue=a.queue,brief=a.briefSource,context=a.sourceContext,email=b.emailAccepted,hook=b.webhookAccepted})",
].join("\n");

function project(reference, value, scannedAt) {
  if (typeof value === "string") value = JSON.parse(value);
  const created = date(value.timestamp);
  check(created <= scannedAt, "Timestamp outside snapshot.");
  const source = reference.startsWith("PACK-") ? "resource" : reference.startsWith("CHAT-") ? "chat"
    : value.brief === "port" ? "port" : value.brief === "chat" ? "assistant"
    : sources.slice(5).includes(value.context) ? value.context : "form";
  const alert = value.email === true || value.hook === true ? "accepted" :
    value.email === false && value.hook === false ? "failed" :
    ["chat","resource"].includes(source) ? "untracked" : "unknown";
  return { reference, created, source, queue: queues.includes(value.queue) ? value.queue : "unknown", alert, scannedAt };
}

export async function readWindow(redis, now, days) {
  check(Number.isInteger(days) && days >= 1 && days <= 180, "Use --days 1 to 180.");
  const end = new Date(now).toISOString();
  const start = new Date(now - days*day).toISOString();
  const range = ["daron:leads", Date.parse(start), Date.parse(end)];
  const indexed = await redis.zcount(...range);
  const refs = await redis.zrange(...range, { byScore:true, offset:0, count:5000, rev:false });
  check(Number.isSafeInteger(indexed) && Array.isArray(refs), "Index unavailable.");
  const found = [...new Set(refs.filter(ref => typeof ref === "string" && refPattern.test(ref)))];
  const rows = [];
  for (let i=0; i<found.length; i+=4) {
    const batch = await Promise.allSettled(found.slice(i,i+4).map(async ref => {
      const item = await redis.evalRo(projection, ["daron:lead:"+ref, "daron:lead-status:"+ref], [ref]);
      const row = project(ref,item,end);
      check(row.created >= start, "Outside window.");
      return row;
    }));
    for (const result of batch) if (result.status === "fulfilled") rows.push(result.value);
  }
  const after = await redis.zcount(...range);
  check(Number.isSafeInteger(after), "Index recheck unavailable.");
  check(!indexed || rows.length, "INCOMPLETE. No readable leads. Check EVAL_RO permissions, index and dates. Ledger unchanged.");
  const complete = indexed === after && indexed === refs.length && rows.length === indexed;
  return { window: { start, end, indexed, after, read:rows.length, complete }, rows };
}

export function merge(ledger, fresh, mode = "live") {
  check(!ledger || ledger.mode === mode, "Keep separate demo and live files.");
  const map = new Map(ledger?.rows.map(row => [row.reference,row]));
  for (const item of fresh.rows) {
    const old = map.get(item.reference);
    map.set(item.reference, { owner:"unassigned",stage:"new",firstReply:null,due:null,quoted:null,closed:null,...old,...item });
  }
  return { schema,mode,window:fresh.window,rows:[...map.values()] };
}
export function demo(now) {
  const end = new Date(now).toISOString();
  const start = new Date(now - 10*day).toISOString();
  const rows = ["RFQ","ENQ","CHAT","PACK","RFQ"].map((kind,i) => {
    const created = new Date(now-(9-i)*day).toISOString();
    const reference = kind+"-"+created.slice(0,10).replaceAll("-","")+"-000000000000000"+i;
    return project(reference, { timestamp:created,queue:i%2 ? "technical":"commercial",brief:i===0 ? "port":null,
      email:[true,false,undefined,undefined,true][i],hook:i===1?false:undefined }, end);
  });
  const book = merge(null,{ window:{start,end,indexed:5,after:5,read:5,complete:true},rows },"demo");
  const past = new Date(now-day).toISOString();
  Object.assign(book.rows[0],{ owner:"desk1",firstReply:new Date(now-8*day).toISOString(),stage:"quoted",due:past,quoted:past });
  Object.assign(book.rows[3],{ owner:"desk2",stage:"lost",closed:past });
  Object.assign(book.rows[4],{ owner:"desk1",stage:"won",quoted:past,closed:past });
  return book;
}

export function update(book, args, now) {
  const row = book.rows.find(item => item.reference === args.ref);
  check(row, "Choose an existing --ref.");
  if (args.owner) row.owner = ownerCode(args.owner);
  if (args.due) row.due = args.due === "clear" ? null : date(args.due);
  if (args.reply) {
    const reply = args.reply === "now" ? new Date(now).toISOString() : date(args.reply);
    check(reply >= row.created && Date.parse(reply)<=now, "First response must be between receipt and now.");
    row.firstReply = reply;
    if (row.stage === "new") row.stage = "working";
  }
  if (args.stage) {
    check(stages.includes(args.stage), "Use new, working, quoted, won or lost.");
    row.stage = args.stage;
    if (row.stage === "quoted") row.quoted ??= new Date(now).toISOString();
    row.closed = ["won","lost"].includes(row.stage) ? row.closed || new Date(now).toISOString() : null;
  }
}
const overdue = (row,now) => !row.closed && row.due && Date.parse(row.due)<now;
const exception = row => ["failed","unknown"].includes(row.alert);
export function report(book, opts, now) {
  const rows = book.rows.filter(row =>
    ["source","stage","queue","owner","alert"].every(k => !opts[k] || opts[k]===row[k]) &&
    (!opts.overdue || overdue(row,now)) && (!opts.exceptions || exception(row)) &&
    (!opts.unassigned || !row.closed && row.owner==="unassigned"));
  const count = pred => rows.filter(pred).length;
  const responses = rows.filter(r => r.firstReply).map(r => Date.parse(r.firstReply)-Date.parse(r.created));
  const stats = { matched:rows.length, open:count(r=>!r.closed), unassigned:count(r=>!r.closed && r.owner==="unassigned"),
    overdue:count(r=>overdue(r,now)), noDue:count(r=>!r.closed && !r.due),
    quoted:count(r=>r.quoted), won:count(r=>r.stage==="won"),lost:count(r=>r.stage==="lost"),
    exceptions:count(exception), untracked:count(r=>r.alert==="untracked"), replied:responses.length,
    meanReplyMinutes:responses.length ? Math.round(responses.reduce((a,b)=>a+b,0)/responses.length/60000) : null };
  const priority = row => row.closed ? 5 : exception(row) ? 0 : overdue(row,now) ? 1 : row.owner==="unassigned" ? 2 : 3;
  rows.sort((a,b)=>priority(a)-priority(b) || (a.due||a.created).localeCompare(b.due||b.created));
  return { stats, rows };
}

function privatePath(input) {
  check(isAbsolute(input) && /^[\w.-]+\.json$/i.test(basename(input)), "Use an absolute private path ending in .json.");
  const parent = realpathSync(dirname(input));
  const rel = relative(root,parent);
  check(isAbsolute(rel) || rel === ".." || rel.startsWith("../") || rel.startsWith("..\\"), "Keep sales records outside the website repository.");
  const file = join(parent,basename(input));
  const info = lstatSync(file,{ throwIfNoEntry:false });
  check(!info || (info.isFile() && info.nlink === 1 && info.size <= 32*1024*1024), "Use a regular private ledger file.");
  return file;
}
function readBook(file) {
  if (!existsSync(file)) return null;
  // Only display fields explicitly supported by this version. Reject foreign
  // or accidentally enriched files before displaying anything or overwriting.
  const book = JSON.parse(readFileSync(file,"utf8"));
  const matches = (obj,keys) => obj && Object.keys(obj).sort().join(",")===keys.split(" ").sort().join(",");
  check(matches(book,"schema mode window rows") && book.schema===schema && ["demo","live"].includes(book.mode)
    && Array.isArray(book.rows), "Unrecognised ledger.");
  const w = book.window;
  check(matches(w,"complete start end indexed read after") && date(w.start) && date(w.end) && typeof w.complete==="boolean"
    && [w.indexed,w.after,w.read].every(Number.isSafeInteger), "Invalid window.");
  const seen = new Set();
  for (const r of book.rows) {
    check(matches(r,"reference created source queue alert scannedAt owner stage firstReply due quoted closed") &&
      typeof r.reference==="string" && refPattern.test(r.reference) && !seen.has(r.reference) &&
      stages.includes(r.stage) && sources.includes(r.source) && queues.includes(r.queue) && alerts.includes(r.alert)
      && r.owner===ownerCode(r.owner) && date(r.created) && date(r.scannedAt) &&
      [r.firstReply,r.due,r.quoted,r.closed].every(value=>value===null || value===date(value)), "Invalid ledger record.");
    seen.add(r.reference);
  }
  return book;
}
function save(file,book) {
  const tmp = file+"."+process.pid+".tmp";
  writeFileSync(tmp,JSON.stringify(book,null,2)+"\n",{flag:"wx",mode:0o600});
  renameSync(tmp,file);
}
function display(book,opts,now) {
  const w = book.window;
  const old = book.rows.filter(row=>row.scannedAt !== w.end).length;
  const receiptGaps = book.rows.filter(r=>r.alert==="unknown").length;
  console.log(book.mode==="demo" ? "SYNTHETIC DEMO" : "PRIVATE SNAPSHOT", "· UTC · as of",new Date(now).toISOString());
  console.log("Latest index window", w.start, "to",w.end, "· indexed", w.indexed, "· read",w.read, "· index recheck",w.after);
  console.log("Ledger rows",book.rows.length,"· outside latest scan",old,"· missing RFQ/enquiry receipts",receiptGaps);
  if (!w.complete || old || receiptGaps || !w.read) console.log("INCOMPLETE or empty coverage. Check source and snapshot date before relying on totals.");
  const { stats,rows } = report(book,opts,now);
  console.log("Filtered totals",JSON.stringify(stats));
  console.log("Reference\tSource\tQueue\tOwner\tStage\tReceipt\tReceived UTC\tFirst reply UTC\tDue UTC\tFlags");
  for (const r of rows) {
    const flags = [r.scannedAt!==w.end && "stale",exception(r)&&"check-alert",overdue(r,now)&&"overdue",!r.closed&&!r.due&&"set-due"].filter(Boolean);
    console.log([r.reference,r.source,r.queue,r.owner,r.stage,r.alert,r.created,r.firstReply||"-",r.due||"-",flags.join(",")].join("\t"));
  }
}

export async function run(argv, now=Date.now()) {
  const { values:args,positionals } = parseArgs({ args:argv,allowPositionals:true,options:{
    ...Object.fromEntries(["ledger","ref","stage","queue","owner","source","alert","days","reply","due"].map(key=>[key,{ type:"string" }])),
    ...Object.fromEntries(["live","overdue","unassigned","exceptions"].map(key=>[key,{ type:"boolean" }])),
  } });
  const command = positionals[0] || "report";
  const allowed = { report:"ledger owner stage queue source alert overdue unassigned exceptions",demo:"ledger",
    sync:"ledger live days", set:"ledger ref owner stage due reply" };
  check(positionals.length<=1 && Object.hasOwn(allowed,command) &&
    Object.entries(args).every(([k,v])=>v && allowed[command].split(" ").includes(k)), "Invalid command or options. See scripts/sales/README.md.");
  if (args.owner) args.owner = ownerCode(args.owner);
  for (const [key,list] of Object.entries({ stage:stages,queue:queues,source:sources,alert:alerts })) {
    check(!args[key] || list.includes(args[key]), "Unknown "+key+".");
  }
  check(command!=="sync" || args.live===true,"Remote reads require sync --live.");
  check(command==="report" || args.ledger,"Supply --ledger outside the repository.");
  const file = args.ledger ? privatePath(args.ledger) : null;
  if (command==="report") {
    const book = file ? readBook(file) : demo(now);
    check(book,"Ledger missing.");
    return display(book,args,now);
  }
  const lock = file+".lock";
  const descriptor = openSync(lock,"wx",0o600);
  try {
    let book = readBook(file);
    if (command==="demo") {
      check(!book,"Choose a new file for the demo.");
      book = demo(now);
    } else if (command==="set") {
      check(book && args.ref && (args.owner || args.reply || args.due || args.stage),"Supply --ref and one or more changes.");
      update(book,args,now);
    } else {
      check(!book || book.mode==="live","Never mix demo data with a live ledger.");
      const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
      const token = process.env.KV_REST_API_URL ? process.env.KV_REST_API_TOKEN : process.env.UPSTASH_REDIS_REST_TOKEN;
      check(url && token && new URL(url).protocol==="https:","A configured HTTPS Redis REST endpoint and token are required.");
      const { Redis } = await import("@upstash/redis");
      const client = new Redis({ url,token,enableTelemetry:false,enableAutoPipelining:false });
      const fresh = await readWindow(client,now,Number(args.days ?? 30));
      book = merge(book,fresh);
      if (!fresh.window.complete) process.exitCode = 2;
    }
    save(file,book);
    display(book,command==="set" ? {} : args,now);
  } finally {
    closeSync(descriptor);
    unlinkSync(lock);
  }
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try { await run(process.argv.slice(2)); }
  catch (error) {
    // Suppress raw environment, filesystem, Redis and JSON parser errors.
    console.error(error instanceof UserError ? error.message : "Could not finish. Check the file, lock, configuration and read-only access. Coverage unverified.");
    process.exitCode = 1;
  }
}
