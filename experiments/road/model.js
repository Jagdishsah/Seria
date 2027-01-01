(function(root,factory){
  const api=factory();
  if(typeof module==="object"&&module.exports) module.exports=api;
  else root.RoadModel=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const TOTAL=4000, BATCH=50, ROUTES=["North","South","Shortcut"];
  function valid(flow,open){
    return Array.isArray(flow)&&flow.length===3&&flow.every(n=>Number.isInteger(n)&&n>=0&&n%BATCH===0)&&flow.reduce((a,b)=>a+b,0)===TOTAL&&(open||flow[2]===0);
  }
  function evaluate(flow,open){
    if(!valid(flow,open)) throw new RangeError("Invalid allocation");
    const [n,s,z]=flow, roads=[n+z,n,s,s+z,z];
    const costs=[roads[0]/100+45,45+roads[3]/100,open?(roads[0]+roads[3])/100:null];
    const min=Math.min(...costs.filter(x=>x!==null));
    const max=Math.max(...costs.filter((_,i)=>flow[i]>0));
    const total=flow.reduce((sum,count,i)=>sum+count*(costs[i]??0),0);
    return {roads,costs,total,mean:total/TOTAL,gap:max-min,min};
  }
  function transfer(flow,open,from,to){
    if(!valid(flow,open)||!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>2||to<0||to>2||from===to||(!open&&(from===2||to===2))||flow[from]<BATCH) return null;
    const result=flow.slice(); result[from]-=BATCH; result[to]+=BATCH; return result;
  }
  function closeBridge(flow){
    if(!valid(flow,true)) throw new RangeError("Invalid allocation");
    const [n,s,z]=flow, half=Math.floor(z/(2*BATCH))*BATCH;
    return [n+half,s+z-half,0];
  }
  // Evaluate the destination after the batch moves, not at the previous flow.
  function greedyStep(flow,open){
    const state=evaluate(flow,open);
    let winner=null;
    for(let from=0;from<3;from++) for(let to=0;to<3;to++){
      const next=transfer(flow,open,from,to);
      if(!next) continue;
      const improvement=state.costs[from]-evaluate(next,open).costs[to];
      if(improvement>0&&(!winner||improvement>winner.improvement)) winner={flow:next,from,to,improvement};
    }
    return winner;
  }
  function bestSystem(open){
    let best=null;
    for(let n=0;n<=TOTAL;n+=BATCH) for(let s=0;s<=TOTAL-n;s+=BATCH){
      const z=TOTAL-n-s;if(!open&&z!==0)continue;
      const flow=[n,s,z],state=evaluate(flow,open);
      if(!best||state.total<best.total)best={flow,...state};
    }
    return best;
  }
  return {TOTAL,BATCH,ROUTES,valid,evaluate,transfer,closeBridge,greedyStep,bestSystem};
});
