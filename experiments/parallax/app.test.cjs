const test=require('node:test'),assert=require('node:assert/strict');
const {WITNESSES,SCENES,emptyState,sanitize,withVisited,toggleMark,describe,exportText}=require('./app.js');
test('five scenes, three distinct witnesses, fifteen complete narratives',()=>{assert.equal(SCENES.length,5);assert.equal(WITNESSES.length,3);for(const s of SCENES)for(const w of WITNESSES){const v=s.views[w.id];assert.ok(v.voice&&v.record&&v.inference);assert.notEqual(v.record,v.inference);}});
test('read progress is idempotent and invalid navigation leaves state unchanged',()=>{let s=withVisited(emptyState(),1,'survey'+'or');assert.equal(s.chapter,1);assert.equal(s.witness,'surveyor');assert.equal(withVisited(s,1,'surveyor').visited.length,1);assert.equal(withVisited(s,5,'keeper'),s);assert.equal(withVisited(s,-1,'keeper'),s);assert.equal(withVisited(s,0,'unknown'),s);});
test('records and inferences stay separate even from same observer',()=>{let s=toggleMark(emptyState(),'records','0-keeper');s=toggleMark(s,'inferences','0-keeper');assert.deepEqual(s.records,['0-keeper']);assert.deepEqual(s.inferences,['0-keeper']);s=toggleMark(s,'records','0-keeper');assert.deepEqual(s.records,[]);assert.deepEqual(s.inferences,['0-keeper']);assert.equal(toggleMark(s,'records','8-keeper'),s);});
test('sanitize rejects malformed fields and duplicate keys',()=>{const s=sanitize({chapter:8,witness:'bad',visited:['0-keeper','0-keeper','00-keeper','99-listener'],records:['1-surveyor',{}],inferences:null,reflection:'x'.repeat(4100)});assert.equal(s.chapter,0);assert.equal(s.witness,'keeper');assert.deepEqual(s.visited,['0-keeper']);assert.deepEqual(s.records,['1-surveyor']);assert.deepEqual(s.inferences,[]);assert.equal(s.reflection.length,4000);});
test('export contains only selected observations, inferences and own reflection',()=>{let s=toggleMark(emptyState(),'records','1-surveyor');s=toggleMark(s,'inferences','3-listener');s.reflection='I will not assume a motive.';const text=exportText(s);assert.ok(text.includes(describe('1-surveyor','records').text));assert.ok(text.includes(describe('3-listener','inferences').text));assert.ok(text.includes(s.reflection));assert.ok(!text.includes(describe('0-keeper','records').text));});

test('DOM handlers retain separate records and inference, and restore persisted progress',()=>{
 const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
 const data=new Map(),elements=new Map();let confirmChoice=true;
 class E{constructor(tag='div'){this.tag=tag;this.children=[];this.handlers={};this.attributes={};this.value='';this.style={setProperty:()=>{}};}append(...c){this.children.push(...c);}replaceChildren(...c){this.children=c;}addEventListener(n,f){(this.handlers[n]??=[]).push(f);}setAttribute(k,v){this.attributes[k]=v;}fire(n){for(const fn of this.handlers[n]??[])fn({});}focus(){}}
 const get=id=>{if(!elements.has(id))elements.set(id,new E());return elements.get(id);};
 const ctx={document:{getElementById:get,createElement:t=>new E(t)},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},confirm:()=>confirmChoice,console};
 const source=fs.readFileSync(path.join(__dirname,'app.js'),'utf8');
 vm.runInNewContext(source,ctx);
 assert.match(get('voice').textContent,/shape of the beam/);
 get('keepRecord').fire('click');get('keepInference').fire('click');
 assert.equal(get('records').children.length,1);assert.equal(get('inferences').children.length,1);
 get('witnesses').children[1].fire('click');assert.match(get('voice').textContent,/horizon/);
 get('next').fire('click');assert.match(get('sceneTitle').textContent,/threshold/);
 get('reflection').value='A note of my own.';get('reflection').fire('input');
 const saved=JSON.parse(data.get('seria.parallax.v1'));assert.equal(saved.chapter,1);assert.equal(saved.witness,'surveyor');assert.equal(saved.reflection,'A note of my own.');
 elements.clear();vm.runInNewContext(source,{...ctx});assert.match(get('sceneTitle').textContent,/threshold/);assert.equal(get('reflection').value,'A note of my own.');
 get('reset').fire('click');const cleared=JSON.parse(data.get('seria.parallax.v1'));assert.equal(cleared.reflection,'');assert.equal(cleared.records.length,0);assert.equal(cleared.inferences.length,0);
});
