/* eslint-disable @typescript-eslint/no-require-imports -- Run project TypeScript without external services. */
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");
function read(name, imports = {}, env = {}) {
  const body = ts.transpileModule(fs.readFileSync("src/lib/" + name + ".ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const result = {};
  new Function("require", "exports", "window", body)(key => {
    assert.ok(Object.hasOwn(imports, key)); return imports[key];
  }, result, env);
  return result;
}
const site = read("site");
const { getModel, models, searchModels, parseModelLines } = read("product-index", { "./site":site });
const sample = { id:"katradis-improved-8", quantity:"2", unit:"m", note:"4 lines" };

test("all brand product names resolve to the correct single best match", () => {
  assert.equal(models.length, 43);
  assert.equal(new Set(models.map(m => m.id)).size, models.length);
  for (const brand of site.brands) for (const name of brand.keyProducts) {
    const [model] = searchModels(name);
    assert.equal(model.name, name);
    assert.equal(model.slug, brand.slug);
    assert.equal(getModel(model.id), model);
    assert.ok(searchModels(brand.partnerName + " " + name).includes(model));
    assert.equal(parseModelLines([{ ...sample, id:model.id }]).items.length, 1);
  }
});

test("punctuation, compact aliases, accents and unknown queries", () => {
  for (const [query,expected] of [
    ["bw-flex","BW Flex"], ["Honeywell BWFLEX","BW Flex"], ["Hempel Globic","Globic"],
    ["IMPROVED8","IMPROVED 8"], ["cabo amarração","IMPROVED 8"], ["cordage d’amarrage Katradis","IMPROVED 8"],
    ["peinture marine Globic","Globic"], ["G6","G6 single-gas"], ["EXO 8","EXO 8 area monitor"],
    ["detetor BW Flex","BW Flex"], ["DSX estação","DSX Docking Station"],
    ["ventis pro 5","Ventis Pro5"],
  ]) assert.equal(searchModels(query)[0]?.name,expected,query);
  for (const q of ["","——","zzzznotamodel"]) assert.deepEqual(searchModels(q), []);
});

test("model document links point to an existing PDF in the correct partner catalogue", () => {
  const linked = models.filter(model => model.pdf);
  assert.equal(linked.length, 13);
  for (const {brand,pdf} of linked) {
    assert.ok(site.getPartnerByName(brand).catalogues.some(item => item.file === pdf), pdf);
    assert.equal(fs.readFileSync("public" + pdf).subarray(0,5).toString(), "%PDF-");
  }
});

test("product lines accept decimal commas and derive identity from the allowlist", () => {
  assert.deepEqual(parseModelLines(JSON.stringify([{...sample, quantity:"2,75", name:"forged"}])),
    { items:[{ ...sample, quantity:"2.75" }] });
  assert.deepEqual(parseModelLines(undefined), {items:[]});
  for (const bad of ["bad",{},[null],[sample,sample],[{...sample,id:"__proto__"}],[{...sample,id:"hempel"}],
    [{...sample,quantity:"0"}],[{...sample,quantity:"1e6"}],[{...sample,quantity:"1.2345"}],
    [{...sample,quantity:"100000000"}],[{...sample,unit:"crate"}],[{...sample,note:"a\nb"}],
    [{...sample,note:"a".repeat(161)}], models.slice(0,26).map(m => ({...sample,id:m.id})),
  ]) {
    assert.ok(parseModelLines(bad).error);
    assert.equal(parseModelLines(bad).items.length,0);
  }
});

test("basket edits survive navigation and a late receipt does not clear a newer order", () => {
  const store = new Map();
  const env = { localStorage:{ getItem:k=>store.get(k), setItem:(k,v)=>store.set(k,v), removeItem:k=>store.delete(k) },
    dispatchEvent(){} };
  const load = () => read("rfq-basket", { react:{useSyncExternalStore:(_,read)=>read(),useMemo:fn=>fn()} }, env);
  let api = load();
  api.updateBasket(() => [sample]);
  api = load();
  assert.deepEqual(api.useRfqBasket(),[sample]);
  api.updateBasket(rows => [...rows,{...sample,id:"hempel-globic",unit:"L"}]);
  api.clearRfqBasket([sample]);
  assert.equal(api.useRfqBasket().length,2);
  api.clearRfqBasket(api.useRfqBasket());
  assert.deepEqual(load().useRfqBasket(),[]);
  env.localStorage.setItem=()=>{throw Error("storage denied")};
  api.updateBasket(()=>[sample]);
  assert.equal(api.isTemporaryBasket(),true);
  assert.deepEqual(api.useRfqBasket(),[sample]);
});
