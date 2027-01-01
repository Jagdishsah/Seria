const test=require("node:test"),assert=require("node:assert/strict"),M=require("./model.js");
test("closed balanced network has equal 65-minute routes",()=>{
 const s=M.evaluate([2000,2000,0],false);assert.deepEqual(s.costs,[65,65,null]);assert.equal(s.mean,65);assert.equal(s.gap,0);assert.equal(M.greedyStep([2000,2000,0],false),null);
});
test("opening the bridge without reallocating changes the available path, not the average",()=>{
 const s=M.evaluate([2000,2000,0],true);assert.deepEqual(s.costs,[65,65,40]);assert.equal(s.mean,65);assert.equal(s.gap,25);
});
test("all shortcut users face 80 minutes; no unilateral improvement",()=>{
 const s=M.evaluate([0,0,4000],true);assert.deepEqual(s.costs,[85,85,80]);assert.equal(s.mean,80);assert.equal(s.gap,0);assert.equal(M.greedyStep([0,0,4000],true),null);
});
test("open system optimum is exact; closed minimum is 65",()=>{
 const a=M.bestSystem(true),b=M.bestSystem(false);assert.deepEqual(a.flow,[1750,1750,500]);assert.equal(a.mean,64.6875);assert.deepEqual(b.flow,[2000,2000,0]);assert.equal(b.mean,65);
});
test("allocation changes preserve demand, batch size, and legal routes",()=>{
 const f=[2000,2000,0];assert.deepEqual(M.transfer(f,true,0,2),[1950,2000,50]);assert.deepEqual(f,[2000,2000,0]);assert.equal(M.transfer(f,false,0,2),null);assert.equal(M.transfer(f,true,2,0),null);assert.equal(M.transfer(f,true,0,0),null);assert.equal(M.transfer(f,true,0,3),null);assert.deepEqual(M.closeBridge([1950,2000,50]),[1950,2050,0]);assert.deepEqual(M.closeBridge([0,0,4000]),[2000,2000,0]);assert.throws(()=>M.evaluate([0,0,4000],false));assert.throws(()=>M.evaluate([1999,2001,0],true));
});
test("every feasible allocation balances paths and edge travel costs",()=>{
 let count=0;for(let n=0;n<=4000;n+=50)for(let s=0;s<=4000-n;s+=50){
 const z=4000-n-s,A=M.evaluate([n,s,z],true);assert.equal(A.total,A.roads[0]**2/100+45*n+45*s+A.roads[3]**2/100);assert.equal(A.mean,A.total/4000);assert.ok(A.gap>=0);count++;
 }assert.equal(count,3321);
});
test("greedy batches reach all-shortcut equilibrium from initial balance",()=>{
 let f=[2000,2000,0],steps=0;while(true){const s=M.greedyStep(f,true);if(!s)break;assert.ok(s.improvement>0);assert.ok(M.valid(s.flow,true));f=s.flow;assert.ok(++steps<=80);}
 assert.equal(steps,80);assert.deepEqual(f,[0,0,4000]);assert.equal(M.evaluate(f,true).mean,80);
});
test("system optimum is not a user equilibrium",()=>{
 const s=M.bestSystem(true);assert.equal(s.gap,22.5);assert.ok(M.greedyStep(s.flow,true));
});
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
function mount(){
 const html=fs.readFileSync(path.join(__dirname,"index.html"),"utf8"),source=fs.readFileSync(path.join(__dirname,"app.js"),"utf8");
 const elements={};for(const [,id] of html.matchAll(/id="([^"]+)"/g)){
  const events={};elements[id]={value:"0",textContent:"",disabled:false,style:{},attrs:{},options:[{},{},{}],setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){events[k]=v;},fire(k="click"){events[k]();}};
 }
 vm.runInNewContext(source,{RoadModel:M,document:{getElementById:i=>elements[i]}});return elements;
}
test("simulated controls open the route, reach equilibrium, coordinate, and reset",()=>{
 const e=mount();assert.equal(e.mean.textContent,"65.00");assert.equal(e.self.disabled,true);assert.equal(e.c2.textContent,"Closed");
 e.bridge.fire();assert.equal(e.bridge.attrs["aria-pressed"],"true");assert.equal(e.c2.textContent,"40");assert.equal(e.self.disabled,false);
 for(let i=0;i<8;i++)e.ten.fire();assert.equal(e.mean.textContent,"80.00");assert.equal(e.f2.textContent,"4,000");assert.equal(e.self.disabled,true);
 e.best.fire();assert.equal(e.mean.textContent,"64.69");assert.equal(e.f2.textContent,"500");assert.equal(e.self.disabled,false);
 e.reset.fire();assert.equal(e.mean.textContent,"65.00");assert.equal(e.c2.textContent,"Closed");assert.equal(e.bridge.attrs["aria-pressed"],"false");
});
test("simulated manual transfer, unavailable option, and closure conserve total",()=>{
 const e=mount();e.bridge.fire();e.from.value="0";e.to.value="2";e.to.fire("change");e.move.fire();assert.equal(e.f0.textContent,"1,950");assert.equal(e.f2.textContent,"50");e.bridge.fire();assert.equal(e.f2.textContent,"0");assert.equal(e.f1.textContent,"2,050");assert.equal(e.to.options[2].disabled,true);assert.equal(e.to.value,"1");
});
