'use strict';
const assert=require('node:assert/strict'),test=require('node:test'),C=require('./codec.js');
test('all 16 codewords encode four bits, pass all parity checks, and decode unchanged',()=>{for(let n=0;n<16;n++){const b=C.encode(n),d=C.decode(b);assert.equal(C.valueOf(b),n);assert.equal(d.state,'clear');assert.deepEqual(d.checks,[0,0,0,0]);assert.equal(d.value,n)}});
test('all 128 single errors, including overall parity, are corrected exactly',()=>{for(let n=0;n<16;n++)for(let p=1;p<=8;p++){const orig=C.encode(n),broken=C.corrupt(orig,[p]),d=C.decode(broken);assert.equal(d.state,'corrected');assert.equal(d.position,p);assert.equal(d.value,n);assert.deepEqual(d.bits,orig);assert.equal(C.distance(orig,broken),1)}});
test('all 448 double errors are detected and withheld without a guessed word',()=>{for(let n=0;n<16;n++)for(let p=1;p<=8;p++)for(let q=p+1;q<=8;q++){const d=C.decode(C.corrupt(C.encode(n),[p,q]));assert.equal(d.state,'held');assert.equal(d.bits,null);assert.equal(d.value,null);assert.equal(d.position,null)}});
test('codewords have minimum pairwise Hamming distance four',()=>{let min=8;for(let n=0;n<16;n++)for(let m=n+1;m<16;m++)min=Math.min(min,C.distance(C.encode(n),C.encode(m)));assert.equal(min,4)});
test('beyond the guarantee, triple flips can miscorrect and four flips can masquerade as a valid codeword',()=>{const origin=C.encode(0);let d=C.decode(C.corrupt(origin,[1,2,3]));assert.equal(d.state,'corrected');assert.notEqual(d.value,0);const other=C.encode(1),flips=other.flatMap((v,i)=>v!==origin[i]?[i+1]:[]);assert.equal(flips.length,4);d=C.decode(C.corrupt(origin,flips));assert.equal(d.state,'clear');assert.equal(d.value,1)});
test('codec does not mutate caller input and rejects malformed payloads or flips',()=>{const b=C.encode(9),f=C.corrupt(b,[3]);assert.notDeepEqual(f,b);assert.equal(C.valueOf(b),9);const copy=f.slice();C.decode(f);assert.deepEqual(f,copy);for(const x of [-1,16,0.5,'1'])assert.throws(()=>C.encode(x));assert.throws(()=>C.decode([0]));assert.throws(()=>C.decode([0,0,0,0,0,0,0,2]));assert.throws(()=>C.corrupt(b,[1,1]));assert.throws(()=>C.corrupt(b,[9]))});
test('simulated UI: open, flip, reset, switch messages and hold a double error',()=>{
 const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
 class Node{constructor(){this.children=[];this.hidden=false;this.textContent='';this.listeners={};this.attributes={};this.value='0'}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}addEventListener(k,f){this.listeners[k]=f}setAttribute(k,v){this.attributes[k]=v}fire(k){this.listeners[k]()}}
 const ids='message random payload sent received storm-status verdict receiver-status raw-word decoded-word decoder-note checks syndrome repaired comparison one two three reset inspect'.split(' '),nodes=Object.fromEntries(ids.map(id=>[id,new Node()]));
 nodes.message.options=Array.from({length:16},(_,i)=>({textContent:'WORD '+i}));
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'app.js'),'utf8'),{LetterCodec:C,document:{getElementById:id=>nodes[id],createElement:()=>new Node()},Math});
 assert.equal(nodes.received.children.length,8);assert.equal(nodes.verdict.hidden,true);
 nodes.received.children[2].fire('click');assert.equal(nodes.received.children[2].attributes['aria-pressed'],'true');
 nodes.inspect.fire('click');assert.equal(nodes['raw-word'].textContent,'WORD 8');assert.equal(nodes['decoded-word'].textContent,'WORD 0');assert.equal(nodes.verdict.hidden,false);assert.equal(nodes.repaired.children[2].className.includes('fixed'),true);
 nodes.received.children[4].fire('click');assert.equal(nodes.verdict.hidden,true);nodes.inspect.fire('click');assert.equal(nodes['decoded-word'].textContent,'HELD');assert.equal(nodes.repaired.hidden,true);
 nodes.reset.fire('click');nodes.inspect.fire('click');assert.equal(nodes.repaired.hidden,false);assert.equal(nodes['decoded-word'].textContent,'WORD 0');
 nodes.message.value='15';nodes.message.fire('change');assert.equal(nodes.verdict.hidden,true);nodes.inspect.fire('click');assert.equal(nodes['decoded-word'].textContent,'WORD 15');
 nodes.three.fire('click');assert.match(nodes['storm-status'].textContent,/3 altered bits/);nodes.inspect.fire('click');assert.match(nodes.comparison.textContent,/guarantee no longer applies/);
});
