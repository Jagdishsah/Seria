const test=require("node:test"),assert=require("node:assert/strict"),M=require("./model.js");
test("all 24 bijections and 16 distinct stones exist",()=>{
 assert.equal(M.MAPS.length,24);assert.equal(new Set(M.MAPS.map(p=>p.join())).size,24);assert.ok(M.MAPS.every(p=>new Set(p).size===4));
 assert.equal(M.OBJECTS.length,16);assert.equal(new Set(M.OBJECTS.map(o=>o.shape+":"+o.pulse)).size,16);
});
test("seed generates deterministic bijections and shuffled complete deck",()=>{
 for(const seed of [0,1,42,120270101,0xffffffff]){
  const w=M.world(seed);assert.deepEqual(w,M.world(seed));assert.equal(new Set(w.deck).size,16);assert.ok(w.lexicons.every(p=>new Set(p).size===4));
 }
 assert.throws(()=>M.world(-1));
});
test("shared observations narrow the possibilities exactly",()=>{
 const w=M.world(42),samples=[],counts=[576,36,4,1];
 for(let i=0;i<4;i++){const maps=M.infer(samples);assert.equal(maps[0].length*maps[1].length,counts[i]);assert.ok(maps.every((ms,ch)=>ms.some(m=>m.join()===w.lexicons[ch].join())));samples.push(M.observe(w,5*i));}
});
test("same outline adds no outline evidence, but independent pulse narrows",()=>{
 const w=M.world(42),s=M.infer([M.observe(w,0),M.observe(w,1)]);
 assert.deepEqual(s.map(x=>x.length),[6,2]);
 assert.deepEqual(M.infer([M.observe(w,0),M.observe(w,0)]).map(x=>x.length),[6,6]);
});
test("with known dictionary, either channel alone leaves four; both uniquely identify",()=>{
 for(let seed=0;seed<20;seed++){
  const w=M.world(seed),maps=M.infer([0,5,10].map(i=>M.observe(w,i)));
  for(let i=0;i<16;i++){const c=M.observe(w,i).words;
   assert.equal(M.possible(maps,[c[0],null]).length,4);
   assert.equal(M.possible(maps,[null,c[1]]).length,4);
   assert.deepEqual(M.possible(maps,c),[i]);}
 }
});
test("only compatible stones survive every knowledge stage, and actual cannot disappear",()=>{
 for(let seed=0;seed<10;seed++){const w=M.world(seed);for(let k=0;k<=4;k++){
  const maps=M.infer([0,5,10,15].slice(0,k).map(i=>M.observe(w,i)));
  assert.equal(M.possible(maps,[null,null]).length,16);
  for(const o of M.OBJECTS){const c=M.observe(w,o.id).words;const candidates=M.possible(maps,c);
   assert.ok(candidates.includes(o.id));assert.equal(candidates.length,M.meanings(maps,0,c[0]).length*M.meanings(maps,1,c[1]).length);}
 }}
});
test("inconsistent observations cannot yield a false compatible identity",()=>{
 const w=M.world(0),s=M.observe(w,0);
 const bad={id:s.id,words:[(s.words[0]+1)%4,s.words[1]]};const maps=M.infer([s,bad]);
 assert.equal(maps[0].length,0);assert.deepEqual(M.possible(maps,[null,null]),[]);
});
test("actual target remains possible for every lexicon and arbitrary single specimen",()=>{
 for(const a of M.MAPS)for(const b of M.MAPS){
  const w={lexicons:[a,b]};const s=M.observe(w,6),maps=M.infer([s]);
  assert.equal(maps[0].length*maps[1].length,36);assert.deepEqual(M.possible(maps,s.words),[6]);
 }
});
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
function mount(){
 const nodes=new Map();
 const el=()=>({children:[],attrs:{},events:{},disabled:false,hidden:false,textContent:"",innerHTML:"",className:"",setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.events[k]=v;},appendChild(x){this.children.push(x);},click(){if(!this.disabled)this.events.click();}});
 const html=fs.readFileSync(path.join(__dirname,"index.html"),"utf8");
 for(const [,id] of html.matchAll(/id="([^"]+)"/g))nodes.set(id,el());
 let confirmed=false;const ctx={DictionaryModel:M,document:{getElementById:id=>nodes.get(id),createElement:el},window:{confirm:()=>confirmed}};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,"app.js"),"utf8"),ctx);
 return {get:id=>nodes.get(id),stones:nodes.get("stones").children,approve:()=>{confirmed=true;}};
}
test("interface learns, requests separate clues, reveals without altering notebook and guards reset",()=>{
 const A=mount(),g=A.get;assert.equal(g("count").textContent,"576");assert.equal(A.stones.length,16);
 for(const i of [0,5,10])A.stones[i].click();assert.equal(g("count").textContent,"1");assert.equal(g("observed").textContent,"3");
 A.stones[0].click();assert.equal(g("observed").textContent,"3");
 g("begin").click();assert.equal(g("possible").textContent,"16");g("ask0").click();assert.equal(g("possible").textContent,"4");
 g("ask1").click();assert.equal(g("possible").textContent,"1");assert.equal(g("possibleLabel").textContent,"compatible stone");assert.match(g("tableFeedback").textContent,/1 compatible/);const target=A.stones.find(b=>b.className.includes("compatible"));target.click();
 assert.match(g("status").textContent,/Correct.*uniquely identified/);assert.ok(target.className.includes("revealed"));g("return").click();
 assert.equal(g("observed").textContent,"3");g("fresh").click();assert.equal(g("observed").textContent,"3");A.approve();g("fresh").click();assert.equal(g("count").textContent,"576");
});
