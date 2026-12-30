'use strict';
const test=require('node:test'), assert=require('node:assert/strict'), M=require('./model.js');
const approx=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t,`${a} != ${b}`);
test('initial state is independent and deterministic',()=>{
  const a=M.simulate([],'cooperative');assert.equal(a.stock,86);assert.equal(a.user,0);assert.equal(a.finished,false);
  assert.deepEqual(M.simulate([3,4,15,0],'adaptive'),M.simulate([3,4,15,0],'adaptive'));
});
test('one season harvest before regrowth',()=>{
  const r=M.step(86,8,'cooperative');assert.deepEqual(r.requests,[8,4,4]);assert.deepEqual(r.actual,[8,4,4]);
  approx(r.remaining,70);approx(r.growth,15.12);approx(r.next,85.12);
});
test('scarcity reduces all requests proportionally and zero is absorbing',()=>{
  const r=M.step(12,8,'cooperative');assert.deepEqual(r.actual,[6,3,3]);assert.equal(r.next,0);assert.equal(r.growth,0);
  const s=M.step(0,15,'pressured');assert.deepEqual(s.actual,[0,0,0]);assert.equal(s.next,0);
});
test('adaptive neighbours use contemporaneous stock threshold',()=>{
  assert.deepEqual(M.requests(55,'adaptive'),[7,7]);assert.deepEqual(M.requests(54.999,'adaptive'),[3,3]);
});
test('simulated paths conserve stock; growth and allocations bounded',()=>{
  for(const policy of Object.keys(M.POLICIES))for(let start=0;start<=100;start++)for(let h=0;h<=15;h++){
    const r=M.step(start,h,policy);approx(r.taken+r.remaining,start);approx(r.remaining+r.growth,r.next);
    assert.ok(r.next>=0&&r.next<=100);assert.ok(r.growth>=0&&r.growth<=18+1e-9);
    r.actual.forEach((v,i)=>assert.ok(v>=0&&v<=r.requests[i]));
  }
});
test('comparison uses the same number of seasons and policy',()=>{
  const c=M.comparison([15,0,10],'adaptive');assert.deepEqual(c[1].rows,M.simulate([4,4,4],'adaptive').rows);
  assert.deepEqual(c[2].rows,M.simulate([15,15,15],'adaptive').rows);
  assert.ok(c.every(x=>x.rows.length===3));assert.deepEqual(M.comparison([],'cooperative').map(x=>x.stock),[86,86,86]);
});
test('full run compares different resource/harvest outcomes without changing prior rows',()=>{
  const four=Array(12).fill(4), max=Array(12).fill(15);
  const a=M.simulate(four,'cooperative'),b=M.simulate(max,'cooperative');
  assert.equal(a.finished,true);assert.equal(b.finished,true);assert.ok(a.stock>b.stock);assert.ok(a.community<b.community);
  const p=M.simulate(four.slice(0,5),'cooperative');assert.deepEqual(a.rows.slice(0,5),p.rows);
  approx(a.community,a.user+a.neighbours);
});
test('reject invalid policies, requests, stocks and overlong history',()=>{
  for(const x of [-1,16,1.5,NaN,Infinity,'8'])assert.throws(()=>M.step(86,x,'cooperative'),RangeError);
  for(const x of [-1,101,NaN,Infinity])assert.throws(()=>M.step(x,4,'cooperative'),RangeError);
  assert.throws(()=>M.step(86,4,'__proto__'),RangeError);
  assert.throws(()=>M.simulate(Array(13).fill(4),'cooperative'),RangeError);
});
test('simulated DOM previews, locks policy, records 12 turns, undoes and resets',()=>{
  const fs=require('node:fs'),vm=require('node:vm');
  class El{
    constructor(tag=''){this.tag=tag;this.children=[];this.style={};this.attrs={};this.events={};this.textContent='';this.value='';this.disabled=false;}
    append(...nodes){for(const n of nodes){n.parent=this;this.children.push(n);}}
    replaceChildren(){this.children=[];}
    setAttribute(k,v){this.attrs[k]=v;}
    querySelector(tag){return this.children.find(n=>n.tag===tag)||null;}
    remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);}
    addEventListener(name,fn){this.events[name]=fn;}
    fire(name){this.events[name]();}
    focus(){this.focused=true;}
  }
  const ids={};for(const m of fs.readFileSync(__dirname+'/index.html','utf8').matchAll(/id="([^"]+)"/g))ids[m[1]]=new El();
  ids.request.value=8;
  const radios=Object.keys(M.POLICIES).map(value=>Object.assign(new El('input'),{value,checked:false}));
  const doc={getElementById:k=>ids[k],querySelectorAll:()=>radios,createElement:tag=>new El(tag),createElementNS:(_,tag)=>new El(tag),createTextNode:s=>Object.assign(new El('#text'),{textContent:s})};
  vm.runInNewContext(fs.readFileSync(__dirname+'/app.js','utf8'),{document:doc,LakeModel:M});
  assert.equal(ids['preview-stock'].textContent,'85.1');assert.equal(ids['compare-cards'].children.length,3);
  ids.request.value=15;ids.request.fire('input');assert.equal(ids['request-val'].textContent,15);
  ids.commit.fire('click');assert.ok(radios.every(r=>r.disabled));assert.match(ids['season-label'].textContent,/season 2/);
  ids.undo.fire('click');assert.equal(ids.stock.textContent,'86.0 units');assert.ok(radios.every(r=>!r.disabled));
  radios[1].checked=true;radios[1].fire('change');
  assert.match(ids['neighbour-summary'].textContent,/11 units/);
  for(let i=0;i<12;i++)ids.commit.fire('click');
  assert.equal(ids.history.children.length,12);assert.equal(ids.stock.textContent,'0.0 units');assert.equal(ids.commit.disabled,true);
  assert.equal(ids.request.disabled,true);assert.match(ids['chart-description'].textContent,/12 seasons/);
  assert.equal(ids.timeline.children.length,1);
  ids.commit.fire('click');assert.equal(ids.history.children.length,12);
  ids.undo.fire('click');assert.equal(ids.history.children.length,11);assert.equal(ids.commit.disabled,false);
  ids.reset.fire('click');assert.equal(ids.stock.textContent,'86.0 units');assert.equal(ids.request.value,8);assert.equal(radios[1].checked,true);
});
