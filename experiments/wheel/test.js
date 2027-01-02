const test=require("node:test"),assert=require("node:assert/strict"),m=require("./model.js");
test("camera rates have exact equal exposure intervals including zero and one second",()=>{
  for(const r of m.RATES){const ts=m.sampleTicks(r);assert.equal(ts.length,r+1);assert.equal(ts[0],0);assert.equal(ts.at(-1),120);assert.ok(ts.every((t,i)=>t===i*120/r));}
});
test("default wheel appears to turn in the opposite direction",()=>{
  assert.deepEqual(m.shortest(330,1),{tie:false,speeds:[-30]});
  assert.equal(m.candidates(330,1)[0],-30);
  assert.equal(m.phase(330,120),m.phase(-30,120));
});
test("midpoint of default interval separates the two possible histories by exactly 180 degrees",()=>{
  assert.equal(m.phase(330,60),165*120);assert.equal(m.phase(-30,60),345*120);
  assert.equal(m.separation(330,-30,60),180*120);
});
test("every bounded candidate for every UI speed and rate matches all exposures",()=>{
  for(const rate of m.RATES)for(let v=-720;v<=720;v+=30){
    const xs=m.candidates(v,rate);assert.equal(new Set(xs).size,xs.length);
    xs.forEach(s=>{assert.notEqual(s,v);assert.ok(Math.abs(s)<=m.LIMIT);assert.ok(m.sampleTicks(rate).every(t=>m.phase(v,t)===m.phase(s,t)));});
    assert.deepEqual(xs,[...xs].sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b));
  }
});
test("bounded candidate enumeration is exhaustive across all integer instrument speeds for every UI speed/rate",()=>{
  for(const rate of m.RATES)for(let v=-720;v<=720;v+=30){
    const step=m.sampleTicks(rate)[1],actual=m.phase(v,step),expected=[];
    for(let c=-m.LIMIT;c<=m.LIMIT;c++) if(c!==v&&m.phase(c,step)===actual)expected.push(c);
    assert.deepEqual(m.candidates(v,rate).sort((a,b)=>a-b),expected);
  }
});
test("exact half-turn shortest path is ambiguous in either direction",()=>{
  assert.deepEqual(m.shortest(180,1),{tie:true,speeds:[-180,180]});
  assert.deepEqual(m.shortest(-360,2),{tie:true,speeds:[-360,360]});
});
test("same orientation on all photographs need not imply stationary",()=>{
  assert.equal(m.shortest(720,1).speeds[0],0);
  assert.ok(m.candidates(720,1).includes(0));
});
test("an extra midpoint exposure does not necessarily resolve an even-period alias",()=>{
  assert.equal(m.separation(330,-390,m.firstMidpoint(1)),0);
  assert.equal(m.separation(330,-390,30),180*m.TICKS);
});
test("the highest sampling rate uniquely identifies each UI speed within bounded speed range",()=>{
  for(let v=-720;v<=720;v+=30){assert.deepEqual(m.candidates(v,12),[]);assert.equal(m.shortest(v,12).speeds[0],v);}
});
test("every between-frame midpoint is an integer tick and unrecorded",()=>{
  for(const rate of m.RATES){const t=m.firstMidpoint(rate);assert.ok(Number.isInteger(t));assert.ok(!m.sampleTicks(rate).includes(t));}
});
test("phase wraps negative rotations exactly, shortest separation symmetric, validation fails closed",()=>{
  assert.equal(m.phase(-30,120),330*120);
  assert.equal(m.separation(-30,330,60),m.separation(330,-30,60));
  assert.throws(()=>m.phase(1441,0));assert.throws(()=>m.phase(0,121));assert.throws(()=>m.phase(0,.5));assert.throws(()=>m.sampleTicks(5));
});
