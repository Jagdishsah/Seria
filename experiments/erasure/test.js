const test=require("node:test"), assert=require("node:assert/strict"),m=require("./model.js");
test("source tokens losslessly reconstruct the original 88-word passage",()=>{
  assert.equal(m.parts.join(""),m.source);assert.equal(m.words.length,88);
});
test("room reading uses only original words, in sequence",()=>{
  const s=m.presets.room();
  assert.equal(m.read(s),"I would stay\nuntil the garden learned to bloom again\nthe windows a kind of waiting\nI was still free to close the door");
  assert.deepEqual(s.chosen,[...s.chosen].sort((a,b)=>a-b));
});
test("road reading uses the later occurrence of the repeated phrase",()=>{
  const s=m.presets.road();
  assert.equal(m.read(s),"I understood\nthe house could keep its light without me\nI counted the roads a kind of permission\nI was still free to open it");
  assert.equal(s.chosen.at(-1),87);
});
test("edits preserve source order rather than selection order",()=>{
  let s=m.empty();for(const i of [87,3,0,32]) s=m.toggle(s,i);
  assert.deepEqual(s.chosen,[0,3,32,87]);
  assert.equal(m.read(s),[0,3,32,87].map(i=>m.words[i]).join(" "));
});
test("line breaks can only follow kept words and vanish with their word",()=>{
  let s=m.toggle(m.toggle(m.empty(),0),3);
  assert.deepEqual(m.breakAfter(s,1),s);
  s=m.breakAfter(s,0);assert.equal(m.read(s),"At\nunderstood");
  s=m.toggle(s,0);assert.equal(m.read(s),"understood");assert.deepEqual(s.breaks,[]);
});
test("trailing break creates no extra output line; adjacent breaks do not create empty lines",()=>{
  const s={chosen:[0,1,2],breaks:[0,1,2]};
  assert.equal(m.read(s),"At\nlast\nI");
});
test("normalization rejects invalid ids, removes duplicates, and does not mutate the input",()=>{
  const state={chosen:[3,3,-1,88,0,2.5],breaks:[1,3,3,88]};
  assert.deepEqual(m.normalize(state),{chosen:[0,3],breaks:[3]});
  assert.deepEqual(state.chosen,[3,3,-1,88,0,2.5]);
});
test("independent preset edits leave the source and subsequent presets unchanged",()=>{
  const preset=m.presets.room(), text=m.read(preset);
  m.toggle(preset,preset.chosen[0]);
  assert.equal(m.read(preset),text);assert.deepEqual(m.presets.room(),preset);
});
test("compose rejects invented or reordered phrases",()=>{
  assert.throws(()=>m.compose([["unwritten"]]));
  assert.throws(()=>m.compose([["open it"],["At last"]]));
});
test("empty selection is empty; all possible word toggles are reversible",()=>{
  assert.equal(m.read(m.empty()),"");
  for(let id=0;id<m.words.length;id++)assert.deepEqual(m.toggle(m.toggle(m.empty(),id),id),m.empty());
});
