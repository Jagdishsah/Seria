'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),M=require('./model.js');
test('every encoded gray uses identical RGB channels',()=>{
  for(let i=0;i<256;i++){const h=i.toString(16).padStart(2,'0').toUpperCase();assert.equal(M.gray(i),'#'+h+h+h);}
  for(const n of [-1,256,0.5,'128',null])assert.throws(()=>M.gray(n),RangeError);
});
test('concealed presentation uses original backgrounds and selected color',()=>{
  for(const r of M.rounds)for(const n of [0,128,255]){
    const v=M.presentation(r,n,false,true,true);
    assert.equal(v.leftBackground,M.gray(r.left));assert.equal(v.rightBackground,M.gray(r.right));
    assert.equal(v.leftPatch,M.gray(r.target));assert.equal(v.rightPatch,M.gray(n));
  }
});
test('neutral comparison and equal-color proof do not change measured match',()=>{
  for(const r of M.rounds){
    const n=r.start,e=M.evidence(r,n);
    assert.equal(e.delta,n-r.target);
    const neutral=M.presentation(r,n,true,true,false);assert.equal(neutral.leftBackground,neutral.rightBackground);
    assert.equal(neutral.rightPatch,M.gray(n));
    const equal=M.presentation(r,n,true,false,true);assert.equal(equal.leftPatch,equal.rightPatch);
    assert.equal(equal.leftBackground,M.gray(r.left));assert.equal(equal.rightBackground,M.gray(r.right));
    assert.deepEqual(M.evidence(r,n),e);
  }
});
test('skipped trials never become fabricated matches',()=>{
  for(const r of M.rounds)assert.deepEqual(M.evidence(r,r.target,true),{name:r.name,target:r.target,match:null,delta:null});
});
test('each pair of trials reverses surrounds but preserves reference',()=>{
  for(const i of [0,2]){
    const a=M.rounds[i],b=M.rounds[i+1];
    assert.equal(a.left,b.right);assert.equal(a.right,b.left);assert.equal(a.target,b.target);
    assert.notEqual(a.start,b.start);
  }
});
test('simulated UI: freeze match, reveal, inspect exact colors, skip, finish and restart',()=>{
  const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
  class Node{constructor(){this.children=[];this.style={};this.hidden=false;this.textContent='';this.listeners={};this.attributes={};this.value='0';}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}addEventListener(k,f){this.listeners[k]=f}setAttribute(k,v){this.attributes[k]=v}focus(){}fire(k='click'){this.listeners[k]()}}
  const ids='left right left-patch right-patch trial slider match-controls proof context equal measurement proof-note next record rows summary commit skip restart again record-title'.split(' '),n=Object.fromEntries(ids.map(id=>[id,new Node()]));
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),{GrayLab:M,document:{getElementById:id=>n[id],createElement:()=>new Node()}});
  assert.equal(n.proof.hidden,true);assert.equal(n.record.hidden,true);
  n.slider.value='140';n.slider.fire('input');assert.equal(n['right-patch'].style.backgroundColor,'#8C8C8C');
  n.commit.fire();assert.equal(n.proof.hidden,false);assert.match(n.measurement.textContent,/Difference: \+12/);assert.equal(n.left.style.backgroundColor,n.right.style.backgroundColor);
  n.equal.fire();assert.equal(n['left-patch'].style.backgroundColor,n['right-patch'].style.backgroundColor);
  n.context.fire();assert.notEqual(n.left.style.backgroundColor,n.right.style.backgroundColor);
  assert.match(n.measurement.textContent,/Difference: \+12/);
  n.next.fire();assert.equal(n.proof.hidden,true);n.skip.fire();assert.match(n.measurement.textContent,/Not recorded/);n.next.fire();
  n.commit.fire();n.next.fire();n.skip.fire();n.next.fire();assert.equal(n.record.hidden,false);assert.equal(n.rows.children.length,4);
  assert.equal(n.rows.children[0].children[2].textContent,'140');
  assert.equal(n.rows.children[1].children[2].textContent,'Skipped');
  assert.equal(n.rows.children[1].children[3].textContent,'—');
  assert.match(n.summary.textContent,/2 recorded matches/);
  n.again.fire();assert.equal(n.record.hidden,true);assert.equal(n.rows.children.length,0);assert.equal(n.trial.textContent,'1 / 4');
});
