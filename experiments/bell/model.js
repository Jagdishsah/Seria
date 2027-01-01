(function(root){
'use strict';
const observed=Object.freeze(Array.from({length:16},(_,i)=>{
  // Two treatment groups, each with eight fixed backgrounds.
  const bell=i%2; const k=Math.floor(i/2);
  const light=Number(bell ? k<6 : k<2);
  return Object.freeze({id:i+1,bell,light});
}));
const worlds=Object.freeze([
  Object.freeze({id:'relay',name:'The relay',description:'Ringing can enable the light, but never suppress it. Hidden background conditions also matter.',effect:'Positive'}),
  Object.freeze({id:'clock',name:'The clockwork',description:'An unseen schedule sets both signals. Moving the bell alone cannot change the lantern.',effect:'Zero'}),
  Object.freeze({id:'brake',name:'The brake',description:'Ringing can suppress the light, but never enable it. Hidden conditions made the ringing nights brighter anyway.',effect:'Negative'})
]);
function potential(row,world){
  if(!worlds.some(w=>w.id===world))throw new RangeError('Unknown world');
  if(!row||![0,1].includes(row.bell)||![0,1].includes(row.light))throw new TypeError('Invalid record');
  const unseen=world==='clock'?row.light:world==='relay'?1-row.bell:row.bell;
  return row.bell===0?[row.light,unseen]:[unseen,row.light];
}
function replay(world,mode){
  if(!['observed','silent','rang'].includes(mode))throw new RangeError('Unknown mode');
  return observed.map(row=>{
    const bell=mode==='observed'?row.bell:Number(mode==='rang');
    return {id:row.id,bell,light:potential(row,world)[bell]};
  });
}
function count(rows){return rows.reduce((n,r)=>n+r.light,0);}
function effects(world){const silent=count(replay(world,'silent')),rang=count(replay(world,'rang'));return{silent,rang,difference:rang-silent};}
function effectBounds(){
  // A missing outcome of 0 or 1 for each row is the only unconstrained choice.
  // With any row isolated, its attainable effect interval spans one integer.
  let min=0,max=0;
  for(const r of observed){
    const a=r.bell? r.light-0 : 0-r.light, b=r.bell? r.light-1 : 1-r.light;
    min+=Math.min(a,b);max+=Math.max(a,b);
  }
  return{min,max,completions:2**observed.length,distinct:max-min+1};
}
const api={observed,worlds,potential,replay,count,effects,effectBounds};
if(typeof module==='object'&&module.exports)module.exports=api;else root.BellModel=api;
})(typeof globalThis==='object'?globalThis:this);
