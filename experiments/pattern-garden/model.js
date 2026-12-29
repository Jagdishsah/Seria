/* Pure, deterministic artificial coin experiments. No external data. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object' && module.exports) module.exports=api;
  else root.Garden=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function rng(seed){
    let a=seed>>>0;
    return function(){
      a=(a+0x6D2B79F5)>>>0;
      let t=Math.imul(a^(a>>>15),1|a);
      t^=t+Math.imul(t^(t>>>7),61|t);
      return ((t^(t>>>14))>>>0)/4294967296;
    };
  }
  function toss(random,n,p){
    let count=0;
    for(let i=0;i<n;i++) if(random()<p) count++;
    return count;
  }
  function experiment(seed,k,n,mode){
    if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Number.isInteger(k)||k<1||k>128||
      !Number.isInteger(n)||n<1||n>80||!['null','signal'].includes(mode)) throw new Error('Invalid parameters');
    const random=rng(seed), testRng=rng((seed+0x9e3779b9)>>>0);
    const trueId=mode==='signal'?Math.floor(random()*k):-1;
    const rows=Array.from({length:k},(_,i)=>{
      const p=i===trueId?.65:.5;
      return {id:i,train:toss(random,n,p),test:toss(testRng,n,p),p};
    });
    return {seed:seed>>>0,k,n,mode,trueId,rows};
  }
  function winner(rows){
    return rows.reduce((best,row)=>row.train>best.train?row:best);
  }
  function tail(n,threshold){
    if(threshold<=0)return 1;
    if(threshold>n)return 0;
    let prob=2**(-n),sum=0;
    for(let i=0;i<=n;i++){
      if(i>=threshold)sum+=prob;
      prob*= (n-i)/(i+1);
    }
    return Math.min(1,sum);
  }
  function chanceAny(n,k,threshold){
    return -Math.expm1(k*Math.log1p(-tail(n,threshold)));
  }
  function batch(seed,k,n,mode,reps=500){
    if(!Number.isInteger(reps)||reps<1||reps>2000)throw new Error('Invalid repetitions');
    const random=rng(seed^0xF1A07C39);
    const bins=Array.from({length:n+1},(_,i)=>({i,train:0,test:0,fixed:0}));
    let train=0,test=0,fixed=0,success=0,high=0;
    const threshold=Math.ceil(n*.7);
    for(let i=0;i<reps;i++){
      const e=experiment(Math.floor(random()*4294967296),k,n,mode),w=winner(e.rows);
      train+=w.train;test+=w.test;fixed+=e.rows[0].test;
      bins[w.train].train++;bins[w.test].test++;bins[e.rows[0].test].fixed++;
      if(w.id===e.trueId)success++;
      if(w.train>=threshold)high++;
    }
    return {bins,train:train/(reps*n),test:test/(reps*n),fixed:fixed/(reps*n),
      discovered:success/reps,high:high/reps,reps,threshold};
  }
  return {rng,experiment,winner,tail,chanceAny,batch};
});
