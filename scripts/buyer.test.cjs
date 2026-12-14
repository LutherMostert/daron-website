/* eslint-disable @typescript-eslint/no-require-imports -- Load TypeScript fixtures in a CommonJS test. */
/* Local checks for browser drafts, published copy and model context. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
function load(file,deps={},window) {
  const src=fs.readFileSync('src/lib/'+file+'.ts','utf8');
  const code=ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const result={};
  new Function('exports','require','window',code)(result,k=>{
    assert.ok(Object.hasOwn(deps,k),'unexpected dependency '+k);return deps[k];
  },window);
  return result;
}
function fixture(){
  const map=new Map();
  const sessionStorage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  const draft=load('buyer-brief',{},{sessionStorage});
  return {map,draft};
}
const content={vessel:'Test boat',deliveryPoint:'Lüderitz',urgency:'2027-04-12',message:'16 x 7'};
test('separate drafts survive navigation and clear independently without persistent storage',()=>{
  const {draft}=fixture();
  assert.ok(draft.saveBrief('port',content));
  assert.equal(draft.readBrief('chat'),null);
  assert.ok(draft.saveBrief('chat',{...content,message:'Gaskets'}));
  assert.deepEqual(draft.readBrief('port'),content);
  draft.clearBrief('port');
  assert.equal(draft.readBrief('port'),null);
  assert.equal(draft.readBrief('chat').message,'Gaskets');
  assert.equal(draft.readBrief('unknown'),null);
});
test('brief expires even when already cached and cleans up the tab record',()=>{
  const {draft,map}=fixture();
  const start=Date.now();draft.saveBrief('port',content);draft.readBrief('port');
  const [[key,val]]=map;
  const data=JSON.parse(val);
  assert.ok(data.until>=start+1800000 && data.until<=Date.now()+1800000);
  map.set(key,JSON.stringify({...data,until:start-1}));
  assert.equal(draft.readBrief('port'),null);
  assert.equal(map.size,0);
});
test('storage denial and invalid data never result in a fabricated brief',()=>{
  const deny=load('buyer-brief',{},{get sessionStorage(){throw Error('blocked')}});
  assert.equal(deny.saveBrief('port',content),false);assert.equal(deny.readBrief('port'),null);
  const {draft,map}=fixture();draft.saveBrief('port',{...content,message:'a'.repeat(4004)});
  assert.equal(draft.readBrief('port').message.length,4000);
  map.set([...map.keys()][0],'bad data');assert.equal(draft.readBrief('port'),null);
});
test('public assistant context is independent of visitor identity and requires team review',()=>{
  const site=load('site'),don=load('don-prompt',{'./site':site});
  const prompt=don.buildDonSystemPrompt({name:'test-untrusted-identity',email:'user@example.invalid'});
  assert.doesNotMatch(prompt,/test-untrusted-identity|example.invalid/);
  assert.match(prompt,/Never claim a handover/);
  assert.match(prompt,/buyer must submit the reviewed form separately/);
  assert.match(prompt,/Globic/);
  assert.ok(prompt.includes(site.contact.emails.operations));
});
test('all locales describe private storage periods and review paths',()=>{
  for(const locale of ['en','fr','pt']){
    const {Privacy}=JSON.parse(fs.readFileSync('messages/'+locale+'.json','utf8'));
    assert.match(Privacy.browserData,/30/);assert.match(Privacy.storeData,/180/);
    assert.match(Privacy.storeData,/Resend/);
  }
});
