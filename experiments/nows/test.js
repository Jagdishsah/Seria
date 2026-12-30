const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const N=require('./model');
test('arrival times and real signal delays at center',()=>{
  const {signals,first}=N.scenario(0,1,3,0);
  assert.deepEqual(signals.map(s=>[s.delay,s.received,s.state]),[[8,9,'not sent'],[8,11,'not sent']]);
  assert.equal(first,'A');
});
test('different observers see reversed arrival order without changing emission order',()=>{
  const left=N.scenario(-6,1,3,12),right=N.scenario(6,1,3,12);
  assert.equal(left.first,'A');assert.equal(right.first,'B');
  assert.deepEqual(left.signals.map(s=>s.sent),right.signals.map(s=>s.sent));
  assert.deepEqual(right.signals.map(s=>s.received),[15,5]);
});
test('simultaneous arrival formula works for all integer emission combinations',()=>{
  for(let a=0;a<=6;a++)for(let b=0;b<=6;b++){
    const k=N.scenario(0,a,b,0).equalAt,s=N.scenario(k,a,b,0);
    assert.equal(s.first,'together');assert.equal(s.signals[0].received,s.signals[1].received);
  }
});
test('progress state switches precisely at emission and receipt, including zero delay',()=>{
  assert.equal(N.scenario(0,1,3,.5).signals[0].state,'not sent');
  assert.equal(N.scenario(0,1,3,1).signals[0].state,'in transit');
  assert.equal(N.scenario(0,1,3,8.5).signals[0].state,'in transit');
  assert.equal(N.scenario(0,1,3,9).signals[0].state,'received');
  assert.equal(N.scenario(-8,1,3,1).signals[0].state,'received');
});
test('light travels one light-year per year, model rays stop at plot boundary',()=>{
  assert.deepEqual(N.scenario(0,1,3,4).signals[0].fronts,[-11,-5]);
  assert.deepEqual(N.rayEnd(-8,1,1),{x:10,t:19});
  assert.deepEqual(N.rayEnd(8,6,-1),{x:-10,t:24});
});
test('invalid scenario is rejected; farthest supported arrival within display',()=>{
  for(const args of [[9,1,3,0],[0,-1,3,0],[0,1,7,0],[0,1,3,25],[NaN,1,3,0]])assert.throws(()=>N.scenario(...args));
  assert.equal(N.scenario(8,6,6,24).signals[0].received,22);
});
test('scene links round-trip every slider boundary and half-year values',()=>{
  for(const x of [-8,-2.5,0,3.5,8])for(const a of [0,6])for(const b of [0,6])for(const t of [0,11.5,24]){
    const s=N.scenario(x,a,b,t);
    assert.deepEqual(N.parseScene(N.sceneQuery(s)),[x,a,b,t]);
  }
});
test('malformed, missing, duplicated, out-of-grid and out-of-range scenes fall back',()=>{
  for(const query of ['', '?x=1&a=2&b=3', '?x=1&x=2&a=2&b=3&t=4', '?x=&a=2&b=3&t=4','?x=9&a=2&b=3&t=4','?x=1.25&a=2&b=3&t=4','?x=1&a=2.5&b=3&t=4','?x=1&a=2&b=3&t=24.5','?x=1&a=2&b=3&t=Infinity','?x=0x1&a=2&b=3&t=4'])assert.equal(N.parseScene(query),null);
  assert.deepEqual(N.parseScene('?t=4&b=3&a=2&x=-1&extra=ignored'),[-1,2,3,4]);
});
test('simulated DOM preserves chosen emissions, changes observer, plays, pauses and resets',()=>{
  class El{
    constructor(){this.value='';this.innerHTML='';this.textContent='';this.events={};this.attrs={};}
    addEventListener(n,cb){this.events[n]=cb;}
    setAttribute(n,v){this.attrs[n]=v;}
    fire(n){this.events[n]();}
  }
  const html=fs.readFileSync(__dirname+'/index.html','utf8'),els={};
  for(const m of html.matchAll(/id="([^"]+)"/g))els[m[1]]=new El();
  for(const [id,value] of Object.entries({observer:0,a:1,b:3,time:0}))els[id].value=String(value);
  const doc={getElementById:id=>els[id],addEventListener(){},hidden:false};
  let interval=null;
  const start=search=>vm.runInNewContext(fs.readFileSync(__dirname+'/app.js','utf8'),{document:doc,window:{location:{search}},Nows:N,Math,setInterval:cb=>{interval=cb;return 1;},clearInterval:()=>{interval=null;}});
  start('?x=6&a=1&b=3&t=12');
  assert.equal(els.observer.value,'6');
  assert.equal(els.time.value,'12');
  assert.equal(els['scene-link'].attrs.href,'?x=6&a=1&b=3&t=12');
  assert.ok(els.insight.textContent.includes('B arrives 10'));
  els.reset.fire('click');
  assert.ok(els.insight.textContent.includes('A arrives 2'));
  els.right.fire('click');assert.ok(els.insight.textContent.includes('B arrives 10'));
  els.a.value='2';els.b.value='5';els.a.fire('input');
  els.together.fire('click');assert.equal(els.observer.value,'1.5');
  assert.equal(els.a.value,'2');assert.equal(els.b.value,'5');
  assert.ok(els.insight.textContent.includes('Both pulses arrive together'));
  assert.ok(els.cards.innerHTML.includes('received'));
  els.reset.fire('click');assert.equal(els.time.value,'0');
  els.play.fire('click');interval();assert.equal(els.time.value,'0.5');
  assert.equal(els['scene-link'].attrs.href,'?x=0&a=1&b=3&t=0.5');
  els.play.fire('click');assert.equal(interval,null);
  els.time.value='23.5';els.time.fire('input');els.play.fire('click');interval();
  assert.equal(els.time.value,'24');assert.equal(interval,null);
  els.play.fire('click');assert.equal(els.time.value,'0');
  assert.ok(els.space.attrs['aria-label'].includes('A arrives year 9'));
  els.play.fire('click');
  els.reset.fire('click');
  start('?x=900&a=1&b=3&t=12');
  assert.equal(els.observer.value,'0');
  assert.equal(els['scene-link'].attrs.href,'?x=0&a=1&b=3&t=0');
});
