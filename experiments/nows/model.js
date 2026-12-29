(function(root,factory){
  const model=factory();
  if(typeof module==='object'&&module.exports)module.exports=model;
  else root.Nows=model;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const A=-8,B=8,MAX_TIME=24;
  const finite=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max;
  function scenario(x,a,b,time){
    if(!finite(x,-8,8)||!finite(a,0,6)||!finite(b,0,6)||!finite(time,0,MAX_TIME))throw new Error('Invalid scenario');
    const signals=[{name:'A',origin:A,sent:a},{name:'B',origin:B,sent:b}].map(s=>{
      const delay=Math.abs(x-s.origin),received=s.sent+delay;
      const age=time-s.sent;
      return {...s,delay,received,state:time<s.sent?'not sent':time<received?'in transit':'received',
        fronts:age<0?[]:[s.origin-age,s.origin+age]};
    });
    const delta=signals[1].received-signals[0].received;
    return {x,a,b,time,signals,delta,first:delta===0?'together':delta>0?'A':'B',equalAt:(b-a)/2};
  }
  function rayEnd(origin,sent,direction){
    const span=direction<0?origin+10:10-origin,dt=Math.min(span,MAX_TIME-sent);
    return {x:origin+direction*dt,t:sent+dt};
  }
  return {A,B,MAX_TIME,scenario,rayEnd};
});
