(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.Atlas=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const rad=Math.PI/180;
  const projections={
    mercator:{name:'Mercator',promise:'Preserves local angles',cost:'Inflates both directions toward the poles'},
    equal:{name:'Lambert cylindrical equal-area',promise:'Preserves local area',cost:'Stretches east–west and compresses north–south'},
    plate:{name:'Plate carrée',promise:'Keeps longitude and latitude on a uniform grid',cost:'Inflates east–west lengths toward the poles'}
  };
  function check(type,lat){
    if(!Object.hasOwn(projections,type)||!Number.isFinite(lat)||Math.abs(lat)>=90)throw new RangeError('Invalid projection or latitude');
  }
  function project(type,lon,lat){
    check(type,lat);
    if(!Number.isFinite(lon))throw new RangeError('Invalid longitude');
    const phi=lat*rad;
    return [lon*rad,type==='mercator'?Math.asinh(Math.tan(phi)):type==='equal'?Math.sin(phi):phi];
  }
  function scales(type,lat){
    check(type,lat);
    const c=Math.cos(lat*rad);
    const east=1/c,north=type==='mercator'?east:type==='equal'?c:1;
    return {east,north,area:east*north,aspect:east/north,angleError:2*Math.asin((east-north)/(east+north))/rad};
  }
  function destination(lon,lat,bearing,radius){
    if(![lon,lat,bearing,radius].every(Number.isFinite)||Math.abs(lat)>90||radius<0||radius>180)throw new RangeError('Invalid circle');
    const p=lat*rad,d=radius*rad,b=bearing*rad;
    const q=Math.asin(Math.max(-1,Math.min(1,Math.sin(p)*Math.cos(d)+Math.cos(p)*Math.sin(d)*Math.cos(b))));
    const l=lon*rad+Math.atan2(Math.sin(b)*Math.sin(d)*Math.cos(p),Math.cos(d)-Math.sin(p)*Math.sin(q));
    return [l/rad,q/rad];
  }
  function circle(type,lon,lat,radius=5,steps=120){
    if(!Number.isInteger(steps)||steps<8||steps>1000||Math.abs(lat)+radius>=90)throw new RangeError('Circle crosses a pole or invalid steps');
    return Array.from({length:steps+1},(_,i)=>project(type,...destination(lon,lat,i*360/steps,radius)));
  }
  return {projections,project,scales,destination,circle};
});
