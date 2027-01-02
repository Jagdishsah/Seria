const test=require('node:test'),assert=require('node:assert/strict'),M=require('./model.js');
test('cycle gives all three winners across agendas, unchanged electorate',()=>{
 const c=M.presets.cycle;const t=M.tally(c);
 assert.equal(t.total,13);assert.equal(t.cycle,'ABC');assert.deepEqual(t.condorcet,[]);
 assert.deepEqual([t.matrix.A.B,t.matrix.B.C,t.matrix.C.A],[9,9,8]);
 assert.deepEqual(M.agendas.map(a=>M.agenda(c,a).winners),[['C'],['A'],['B']]);
 assert.deepEqual(t.pluralityWinners,['A']);assert.deepEqual(t.borda,{A:14,B:13,C:12});
});
test('consensus winner is independent of first contest',()=>{
 const c=M.presets.consensus;assert.deepEqual(M.tally(c).condorcet,['A']);
 assert.ok(M.agendas.every(a=>M.agenda(c,a).winners.join('')==='A'));
});
test('empty electorate is not treated as a six-way tie',()=>{
 const t=M.tally(M.presets.empty);assert.equal(t.total,0);assert.equal(t.cycle,null);assert.deepEqual(t.pluralityWinners,[]);assert.deepEqual(t.bordaWinners,[]);
 for(const a of M.agendas)assert.deepEqual(M.agenda(M.presets.empty,a).winners,[]);
});
test('equal blocs produce tied first-place and Borda scores but strict pairwise cycle',()=>{
 const t=M.tally(M.presets.tie);assert.equal(t.cycle,'ABC');assert.deepEqual(t.pluralityWinners,M.names);assert.deepEqual(t.bordaWinners,M.names);
});
test('ties branch rather than silently eliminating a candidate',()=>{
 const c=M.presets.deadlock;const t=M.tally(c);assert.equal(t.matrix.A.B,1);assert.equal(t.matrix.B.A,1);
 assert.deepEqual(M.agenda(c,'AB').branches.map(b=>b.first),['A','B']);assert.deepEqual(M.agenda(c,'AB').winners,['A','B','C']);
});
test('all individual ranking types give a single consistent winner',()=>{for(let i=0;i<6;i++){const c=[0,0,0,0,0,0];c[i]=3;const w=[M.orders[i][0]];assert.deepEqual(M.tally(c).condorcet,w);assert.ok(M.agendas.every(a=>M.agenda(c,a).winners.join('')===w[0]));}});
test('4^6 profiles reconcile pairwise votes and honor every Condorcet winner',()=>{
 for(let n=0;n<4096;n++){const c=M.orders.map((_,i)=>(n>>(2*i))&3),t=M.tally(c);
 for(const a of M.names)for(const b of M.names)if(a!==b)assert.equal(t.matrix[a][b]+t.matrix[b][a],t.total);
 assert.equal(Object.values(t.plurality).reduce((a,b)=>a+b,0),t.total);assert.equal(Object.values(t.borda).reduce((a,b)=>a+b,0),3*t.total);
 if(t.condorcet.length)for(const a of M.agendas)assert.deepEqual(M.agenda(c,a).winners,t.condorcet);
 if(t.cycle)assert.equal(new Set(M.agendas.flatMap(a=>M.agenda(c,a).winners)).size,3);
 }
});
test('invalid counts or agenda rejected',()=>{assert.throws(()=>M.tally([0]));assert.throws(()=>M.tally([-1,0,0,0,0,0]));assert.throws(()=>M.tally([21,0,0,0,0,0]));assert.throws(()=>M.agenda(M.presets.cycle,'AC'));});
