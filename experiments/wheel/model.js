(function(root,factory){
  const m=factory();
  if(typeof module==="object"&&module.exports)module.exports=m;else root.Wheel=m;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  "use strict";
  const TICKS=120, TURN=360*TICKS, LIMIT=1440, RATES=Object.freeze([1,2,3,4,6,12]);
  const mod=(n,d)=>((n%d)+d)%d;
  function validateSpeed(speed){
    if(!Number.isInteger(speed)||Math.abs(speed)>LIMIT)throw new RangeError("Speed outside instrument range");
  }
  function sampleTicks(rate){
    if(!RATES.includes(rate))throw new RangeError("Unsupported camera rate");
    return Array.from({length:rate+1},(_,i)=>i*TICKS/rate);
  }
  // Angles in 1/120 degree units, entirely integer arithmetic.
  function phase(speed,tick){
    validateSpeed(speed);
    if(!Number.isInteger(tick)||tick<0||tick>TICKS)throw new RangeError("Time outside observation");
    return mod(speed*tick,TURN);
  }
  function candidates(speed,rate){
    validateSpeed(speed);sampleTicks(rate);
    const gap=360*rate, all=[];
    for(let k=Math.ceil((-LIMIT-speed)/gap);k<=Math.floor((LIMIT-speed)/gap);k++){
      if(k!==0)all.push(speed+k*gap);
    }
    return all.sort((a,b)=>Math.abs(a)-Math.abs(b)||a-b);
  }
  function shortest(speed,rate){
    validateSpeed(speed);const step=sampleTicks(rate)[1], angle=phase(speed,step);
    if(angle===TURN/2)return {tie:true,speeds:[-180*rate,180*rate]};
    const signed=angle>TURN/2?angle-TURN:angle;
    return {tie:false,speeds:[signed/step]};
  }
  function separation(a,b,tick){
    const diff=mod(phase(a,tick)-phase(b,tick),TURN);
    return Math.min(diff,TURN-diff);
  }
  function firstMidpoint(rate){
    return sampleTicks(rate)[1]/2;
  }
  return Object.freeze({TICKS,TURN,LIMIT,RATES,phase,sampleTicks,candidates,shortest,separation,firstMidpoint});
});
