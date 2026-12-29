const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const G=require('./model');
test('deterministic seed and independent training and test',()=>{
  const a=G.experiment(123,64,40,'null'),b=G.experiment(123,64,40,'null');
  assert.deepEqual(a,b);
  assert.notDeepEqual(a.rows.map(x=>x.train),a.rows.map(x=>x.test));
  assert.notDeepEqual(a,G.experiment(124,64,40,'null'));
  assert.equal(a.trueId,-1);
  assert.ok(a.rows.every(x=>x.p===.5&&[x.train,x.test].every(y=>Number.isInteger(y)&&y>=0&&y<=40)));
});
test('signal world contains exactly one biased candidate',()=>{
  for(let seed=0;seed<50;seed++){
    const e=G.experiment(seed,8,20,'signal');
    assert.equal(e.rows.filter(x=>x.p===.65).length,1);
    assert.equal(e.rows[e.trueId].p,.65);
  }
  for(const args of [[-1,8,20,'null'],[4294967296,8,20,'null'],[1,129,20,'null'],[1,8,81,'null'],[1,8,10,'nope']]){
    assert.throws(()=>G.experiment(...args));
  }
});
test('winner ranking never considers test data; deterministic ties',()=>{
  const rows=[{id:0,train:12,test:1},{id:1,train:12,test:20},{id:2,train:11,test:18}];
  assert.equal(G.winner(rows).id,0);
});
test('exact binomial and multiple comparisons',()=>{
  assert.ok(Math.abs(G.tail(4,3)-5/16)<1e-12);
  assert.ok(Math.abs(G.chanceAny(4,2,3)-(1-(11/16)**2))<1e-12);
  assert.equal(G.tail(5,6),0);assert.equal(G.tail(5,0),1);
  assert.ok(G.chanceAny(40,128,28)>G.chanceAny(40,8,28));
});
test('batch counts and means, null independence',()=>{
  const r=G.batch(765,64,40,'null',500);
  assert.equal(r.bins.reduce((a,x)=>a+x.train,0),500);
  assert.equal(r.bins.reduce((a,x)=>a+x.test,0),500);
  assert.equal(r.bins.reduce((a,x)=>a+x.fixed,0),500);
  assert.ok(r.train>.65);assert.ok(Math.abs(r.test-.5)<.025);
  assert.ok(Math.abs(r.fixed-.5)<.025);
  assert.ok(Math.abs(r.high-G.chanceAny(40,64,28))<.07);
  assert.deepEqual(r,G.batch(765,64,40,'null',500));
});
test('in signal mode true signal can be selected but not guaranteed',()=>{
  const r=G.batch(349,64,40,'signal',500);
  assert.ok(r.discovered>0&&r.discovered<1);
  assert.ok(r.test>.5&&r.test<.65);
});
test('DOM flow hides test, freezes selection, repeats and resets',()=>{
  class El{
    constructor(){this.children=[];this.attrs={};this.events={};this.hidden=false;this.disabled=false;this.innerHTML='';this.textContent='';}
    setAttribute(k,v){this.attrs[k]=v;}
    addEventListener(k,fn){this.events[k]=fn;}
    replaceChildren(...children){this.children=children;}
    reportValidity(){return true;}
    focus(){this.focused=true;}
    click(){if(!this.disabled)this.events.click?.({preventDefault(){}});}
  }
  const html=fs.readFileSync(__dirname+'/index.html','utf8'), els={};
  for(const m of html.matchAll(/id="([^"]+)"/g))els[m[1]]=new El();
  Object.assign(els.seed,{value:'20261230'});els.mode.value='null';els.count.value='64';els.size.value='40';
  const document={getElementById:id=>els[id],createElement:()=>new El()};
  vm.runInNewContext(fs.readFileSync(__dirname+'/app.js','utf8'),{document,Garden:G,Math});
  assert.equal(els.grid.children.length,64);assert.equal(els.reveal.disabled,true);
  assert.ok(els.grid.children.every(x=>!x.innerHTML.includes('Test ')));
  els.grid.children[2].click();assert.equal(els.grid.children[2].attrs['aria-pressed'],'true');
  els['choose-best'].click();assert.equal(els.reveal.disabled,false);
  els.reveal.click();assert.equal(els.result.hidden,false);assert.equal(els.result.focused,true);
  assert.ok(els.grid.children.every(x=>x.disabled&&x.innerHTML.includes('Test ')));
  els.repeat.click();assert.equal(els['batch-result'].hidden,false);
  assert.equal((els['hist-table'].innerHTML.match(/<tr>/g)||[]).length,21);
  els.count.value='8';els.mode.value='signal';els.settings.events.submit({preventDefault(){}});
  assert.equal(els.grid.children.length,8);assert.equal(els.result.hidden,true);assert.equal(els['batch-result'].hidden,true);assert.equal(els.reveal.disabled,true);
  assert.ok(els.active.textContent.includes('one hidden signal'));
});
