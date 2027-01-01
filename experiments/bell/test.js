const test=require('node:test'), assert=require('node:assert/strict'),M=require('./model.js');
test('archive has sixteen unique nights and exact observed association',()=>{
 assert.equal(new Set(M.observed.map(r=>r.id)).size,16);
 for(const [b,lit] of [[0,2],[1,6]]){const rows=M.observed.filter(r=>r.bell===b);assert.equal(rows.length,8);assert.equal(M.count(rows),lit);}
});
test('all worlds reproduce the identical ordered archive',()=>{for(const w of M.worlds)assert.deepEqual(M.replay(w.id,'observed'),M.observed);});
test('every potential pair contains the exact observed outcome',()=>{for(const r of M.observed)for(const w of M.worlds){const p=M.potential(r,w.id);assert.equal(p[r.bell],r.light);assert.ok(p.every(x=>x===0||x===1));}});
test('three model effects differ, with exact interventions',()=>{
 assert.deepEqual(M.effects('relay'),{silent:2,rang:14,difference:12});
 assert.deepEqual(M.effects('clock'),{silent:8,rang:8,difference:0});
 assert.deepEqual(M.effects('brake'),{silent:10,rang:6,difference:-4});
});
test('world descriptions match individual effects',()=>{for(const r of M.observed){const [a,b]=M.potential(r,'relay');assert.ok(b>=a);const [c,d]=M.potential(r,'clock');assert.equal(c,d);const [e,f]=M.potential(r,'brake');assert.ok(f<=e);}});
test('forcing intervention preserves identities and archive',()=>{const snapshot=JSON.stringify(M.observed);for(const w of M.worlds)for(const [mode,bell] of [['silent',0],['rang',1]]){const rows=M.replay(w.id,mode);assert.deepEqual(rows.map(r=>r.id),M.observed.map(r=>r.id));assert.ok(rows.every(r=>r.bell===bell));}assert.equal(JSON.stringify(M.observed),snapshot);});
test('65,536 counterfactual completions exactly span the calculated bounds',()=>{
 const possible=new Set();for(let mask=0;mask<65536;mask++){let sum=0;for(const [i,r] of M.observed.entries()){const unseen=(mask>>i)&1;sum+=r.bell?r.light-unseen:unseen-r.light;}possible.add(sum);}
 const bounds=M.effectBounds();assert.deepEqual(bounds,{min:-4,max:12,completions:65536,distinct:17});
 assert.deepEqual([...possible].sort((a,b)=>a-b),Array.from({length:17},(_,i)=>i-4));
});
test('invalid worlds, modes and record states are rejected',()=>{assert.throws(()=>M.replay('missing','observed'));assert.throws(()=>M.replay('relay','bad'));assert.throws(()=>M.potential({bell:2,light:0},'clock'));});
