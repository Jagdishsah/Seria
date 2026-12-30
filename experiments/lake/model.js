(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory();
  else root.LakeModel=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const CAPACITY=100, INITIAL=86, SEASONS=12, MAX=15, GROWTH=.72;
  const POLICIES={
    cooperative:{name:'Steady neighbours',description:'Each neighbouring village requests 4 units every season.'},
    pressured:{name:'Pressured neighbours',description:'Each neighbouring village requests 11 units every season.'},
    adaptive:{name:'Adaptive neighbours',description:'Each requests 7 when the lake begins at 55 or above, otherwise 3.'}
  };
  function validPolicy(policy){if(!Object.hasOwn(POLICIES,policy))throw new RangeError('Unknown neighbour policy');}
  function requests(stock,policy){
    validPolicy(policy);
    const n=policy==='cooperative'?4:policy==='pressured'?11:stock>=55?7:3;
    return [n,n];
  }
  function step(stock,choice,policy){
    if(!Number.isFinite(stock)||stock<0||stock>CAPACITY)throw new RangeError('Invalid stock');
    if(!Number.isInteger(choice)||choice<0||choice>MAX)throw new RangeError('Invalid request');
    const all=[choice,...requests(stock,policy)], total=all.reduce((a,b)=>a+b,0);
    const factor=total===0?1:Math.min(1,stock/total);
    const actual=all.map(x=>x*factor);
    const taken=actual.reduce((a,b)=>a+b,0);
    const remaining=total>=stock?0:stock-taken;
    const growth=GROWTH*remaining*(1-remaining/CAPACITY);
    const next=Math.min(CAPACITY,remaining+growth);
    return {stock,requests:all,actual,taken,remaining,growth,next};
  }
  function simulate(choices,policy){
    validPolicy(policy);
    if(!Array.isArray(choices)||choices.length>SEASONS)throw new RangeError('Invalid history');
    let stock=INITIAL,user=0,neighbours=0,community=0;
    const rows=choices.map((choice,i)=>{
      const row=step(stock,choice,policy);
      stock=row.next;user+=row.actual[0];neighbours+=row.actual[1]+row.actual[2];community+=row.taken;
      return {...row,season:i+1,cumulativeUser:user,cumulativeNeighbours:neighbours,cumulativeCommunity:community};
    });
    return {rows,stock,user,neighbours,community,finished:choices.length===SEASONS};
  }
  function comparison(choices,policy){
    const n=choices.length;
    return [
      {label:'Your requests',...simulate(choices,policy)},
      {label:'Request 4 each season',...simulate(Array(n).fill(4),policy)},
      {label:'Request 15 each season',...simulate(Array(n).fill(15),policy)}
    ];
  }
  return {CAPACITY,INITIAL,SEASONS,MAX,GROWTH,POLICIES,requests,step,simulate,comparison};
});
