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
  // Links contain only the four numeric slider values, never notebook data.
  function parseScene(search){
    const params=new URLSearchParams(search);
    const keys=['x','a','b','t'];
    const values=keys.map(key=>{
      const raw=params.getAll(key);
      if(raw.length!==1||!/^[-]?\d+(?:\.\d+)?$/.test(raw[0]))return NaN;
      return Number(raw[0]);
    });
    const [x,a,b,t]=values;
    if(!values.every(Number.isFinite)||!Number.isInteger(x*2)||!Number.isInteger(a)||!Number.isInteger(b)||!Number.isInteger(t*2))return null;
    try{scenario(x,a,b,t);}catch{return null;}
    return values;
  }
  function sceneQuery(s){
    return '?'+new URLSearchParams({x:String(s.x),a:String(s.a),b:String(s.b),t:String(s.time)});
  }
  return {A,B,MAX_TIME,scenario,rayEnd,parseScene,sceneQuery};
});
