const {test}=require('node:test');
const assert=require('node:assert/strict');
const M=require('./model.js');
test('every possible source has exactly four preimages of its future',()=>{
  let counts=new Uint8Array(65536);
  for(let x=0;x<=M.MASK;x++) counts[M.forward(x)]++;
  const histogram={};
  for(let y=0;y<=M.MASK;y++){
    const a=M.ancestors(y);
    assert.equal(a.length,counts[y]);
    assert.equal(new Set(a).size,a.length);
    assert.ok(a.every(x=>M.forward(x)===y));
    histogram[a.length]=(histogram[a.length]||0)+1;
  }
  assert.deepEqual(histogram,{0:49152,4:16384});
});
test('ring wraps and neighbor rule is exact',()=>{
  assert.equal(M.forward(1),0x8002);
  assert.equal(M.forward(0x8000),0x4001);
  assert.equal(M.forward(0x5555),0);
  assert.equal(M.forward(0xAAAA),0);
});
test('one altered observation cannot be reached',()=>{
  for(let i=0;i<16;i++) assert.deepEqual(M.ancestors(M.flip(M.forward(0xBEEF),i)),[]);
});
test('the second-order rule restores both rows in either order',()=>{
  for(let x=0;x<=M.MASK;x++){
    const pair=[x,((x*71)^0xABCD)&M.MASK];
    assert.deepEqual(M.reversibleBackward(...M.reversibleForward(...pair)),pair);
    assert.deepEqual(M.reversibleForward(...M.reversibleBackward(...pair)),pair);
  }
});
test('multiple steps rewind exactly',()=>{
  const start=[0x1234,0xCAFE];
  let pair=start;
  for(let i=0;i<123;i++) pair=M.reversibleForward(...pair);
  for(let i=0;i<123;i++) pair=M.reversibleBackward(...pair);
  assert.deepEqual(pair,start);
});
test('cell editing and range guards',()=>{
  assert.equal(M.flip(0,15),32768);
  assert.equal(M.bits(32768)[15],1);
  assert.throws(()=>M.ancestors(65536),RangeError);
  assert.throws(()=>M.flip(0,16),RangeError);
  assert.throws(()=>M.reversibleForward(1,-1),RangeError);
});
test('simulated UI: edit, advance, choose an ancestor, reject altered observation and rewind',()=>{
  const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
  class Node{constructor(){this.children=[];this.textContent='';this.listeners={};this.attributes={}}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}addEventListener(k,f){this.listeners[k]=f}setAttribute(k,v){this.attributes[k]=v}focus(){}fire(k='click'){this.listeners[k]()}}
  const ids='seed seed-code advance sample clear today today-code finding branches witness previous-pair current-pair prev-code now-code next back reset pair-status'.split(' ');
  const n=Object.fromEntries(ids.map(id=>[id,new Node()]));
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),{Pasts:M,document:{getElementById:id=>n[id],createElement:()=>new Node()}});
  assert.equal(n.branches.children.length,4);
  assert.match(n.witness.textContent,/generated from 0x09AC.*produces the current observation/);
  n.seed.children[0].fire();
  assert.match(n.witness.textContent,/generated from 0x09AC.*would produce a different result/);
  assert.equal(n['today-code'].textContent,'0x178E');
  n.advance.fire();
  assert.match(n.witness.textContent,/generated from 0x09AD.*produces the current observation/);
  const now=n['today-code'].textContent;
  n.branches.children[2].fire();
  assert.match(n.witness.textContent,/generated from 0x09AD.*produces the current observation/);
  const selected=n['seed-code'].textContent; assert.notEqual(selected,'0x09AD');
  n.advance.fire();
  assert.ok(n.witness.textContent.includes('generated from '+selected+'.'));
  assert.match(n.witness.textContent,/produces the current observation/);
  assert.equal(n['today-code'].textContent,now);
  n.today.children[0].fire();
  assert.equal(n.branches.children.length,0); assert.match(n.finding.textContent,/No immediate past/);
  assert.match(n.witness.textContent,/edited directly.*would produce a different result/);
  n.today.children[0].fire(); assert.equal(n.branches.children.length,4);
  assert.match(n.witness.textContent,/edited directly.*produces the current observation/);
  n.reset.fire();const pair=[n['prev-code'].textContent,n['now-code'].textContent];
  n.next.fire();n.back.fire();assert.deepEqual([n['prev-code'].textContent,n['now-code'].textContent],pair);
  assert.match(n['pair-status'].textContent,/Step \+0/);
});
