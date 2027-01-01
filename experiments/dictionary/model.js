(function(root, factory) {
  const api=factory();
  if(typeof module==="object"&&module.exports)module.exports=api;
  else root.DictionaryModel=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const SHAPES=["Circle","Triangle","Square","Diamond"];
  const WORDS=[["elu","ora","ven","sil"],["ta","mer","ko","rin"]];
  const OBJECTS=Array.from({length:16},(_,id)=>({id,shape:Math.floor(id/4),pulse:id%4}));
  function perms(xs){
    if(!xs.length)return [[]];
    return xs.flatMap((x,i)=>perms(xs.filter((_,j)=>i!==j)).map(p=>[x,...p]));
  }
  const MAPS=perms([0,1,2,3]);
  function world(seed){
    if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw new RangeError("Seed must be a 32-bit unsigned integer");
    let x=seed>>>0;
    const rand=()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/2**32;};
    const shuffle=xs=>{let a=xs.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    return {lexicons:[shuffle([0,1,2,3]),shuffle([0,1,2,3])],deck:shuffle(OBJECTS.map(o=>o.id))};
  }
  function observe(w,id){
    const o=OBJECTS[id];if(!o)throw new RangeError("Unknown specimen");
    return {id,words:[w.lexicons[0][o.shape],w.lexicons[1][o.pulse]]};
  }
  function infer(samples){
    return [0,1].map(ch=>MAPS.filter(p=>samples.every(s=>{
      const o=OBJECTS[s.id];return o&&p[ch===0?o.shape:o.pulse]===s.words[ch];
    })));
  }
  function possible(maps,clues){
    if(!maps[0].length||!maps[1].length)return [];
    return OBJECTS.filter(o=>maps[0].some(p=>clues[0]===null||p[o.shape]===clues[0])&&maps[1].some(p=>clues[1]===null||p[o.pulse]===clues[1])).map(o=>o.id);
  }
  function meanings(maps,ch,word){
    return [0,1,2,3].filter(i=>maps[ch].some(p=>p[i]===word));
  }
  return {SHAPES,WORDS,OBJECTS,world,observe,infer,possible,meanings,MAPS};
});
