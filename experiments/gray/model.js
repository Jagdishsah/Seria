(function(root){
'use strict';
const rounds=Object.freeze([
  Object.freeze({name:'Pale / charcoal',left:222,right:31,target:128,start:152}),
  Object.freeze({name:'Charcoal / pale',left:31,right:222,target:128,start:103}),
  Object.freeze({name:'Stone / ivory',left:73,right:239,target:167,start:136}),
  Object.freeze({name:'Ivory / stone',left:239,right:73,target:167,start:194})
]);
function gray(value){
  if(!Number.isInteger(value)||value<0||value>255)throw new RangeError('Expected an integer gray level 0–255');
  return '#'+value.toString(16).padStart(2,'0').repeat(3).toUpperCase();
}
function evidence(round,value,skipped=false){
  gray(value); gray(round.target);
  return {name:round.name,target:round.target,match:skipped?null:value,delta:skipped?null:value-round.target};
}
function presentation(round,value,revealed,neutral,equal){
  gray(value);
  const visible=!!revealed;
  return {
    leftBackground:gray(visible&&neutral?112:round.left),
    rightBackground:gray(visible&&neutral?112:round.right),
    leftPatch:gray(round.target),
    rightPatch:gray(visible&&equal?round.target:value)
  };
}
const api={rounds,gray,evidence,presentation};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.GrayLab=api;
})(globalThis);
