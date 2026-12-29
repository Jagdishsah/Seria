const test=require('node:test'),assert=require('node:assert/strict');
const {validEntry,normalizeSnapshot,mergeEntries,selectEntries,localDate,PROJECTS,QUESTIONS}=require('../app.js');
const e=(id,overrides={})=>({id,title:'A thought',kind:'Idea',date:'2026-12-29',body:'Observe first',evidence:'',...overrides});
test('validates dates, types, body, and market falsifier',()=>{assert.ok(validEntry(e('a')));assert.ok(!validEntry(e('a',{date:'2026-02-30'})));assert.ok(!validEntry(e('a',{kind:'Market hypothesis'})));assert.ok(validEntry(e('a',{kind:'Market hypothesis',evidence:'Invalidated below support'})));assert.ok(!validEntry(e('a',{body:' '})));});
test('rejects invalid snapshots and duplicate IDs',()=>{assert.throws(()=>normalizeSnapshot({format:'other',entries:[]}));assert.throws(()=>normalizeSnapshot({format:'afterlight-v1',entries:[e('a'),e('a')]}));assert.equal(normalizeSnapshot({format:'afterlight-v1',entries:[{...e('a'),x:'ignored'}]})[0].x,undefined);});
test('import merges without deleting or changing existing entries',()=>{assert.deepEqual(mergeEntries([e('a')],[e('a'),e('b')]),{entries:[e('a'),e('b')],added:1});assert.throws(()=>mergeEntries([e('a')],[e('a',{body:'changed'})]));});
test('search AND filter by kind, newest date first',()=>{assert.deepEqual(selectEntries([e('a'),e('b',{date:'2026-12-30'}),e('c',{kind:'Build'})],'Idea','observe').map(x=>x.id),['b','a']);});
test('local date helper uses local calendar',()=>assert.equal(localDate(new Date(2026,11,29,23,45)),'2026-12-29'));
test('four orbits and original question deck are populated',()=>{assert.equal(new Set(PROJECTS.map(p=>p.kind)).size,4);assert.equal(new Set(QUESTIONS).size,QUESTIONS.length);});
