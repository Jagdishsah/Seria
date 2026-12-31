(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Midnight=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const presets=Object.freeze({
  jump:Object.freeze({name:'New Year 1986',boundary:Date.UTC(1985,11,31,18,30,0),before:330,after:345}),
  ordinary:Object.freeze({name:'New Year 2027',boundary:Date.UTC(2026,11,31,18,15,0),before:345,after:345})
 });
 const parts=ms=>{const s=new Date(ms).toISOString();return {date:s.slice(0,10),time:s.slice(11,19),minute:s.slice(11,16)}};
 function sample(preset,seconds){
  if(!Object.hasOwn(presets,preset)||!Number.isInteger(seconds)||seconds< -121||seconds>120)throw new RangeError('Choose a preset and second within the model window');
  const p=presets[preset],utc=p.boundary+1000*seconds,offset=seconds<0?p.before:p.after;
  return {seconds,utc,offset,utcLabel:parts(utc),localLabel:parts(utc+offset*60000)};
 }
 function pair(preset,seconds){
  const now=sample(preset,seconds),previous=sample(preset,seconds-1);
  const civilSeconds=(now.utc+now.offset*60000-previous.utc-previous.offset*60000)/1000;
  return {now,previous,elapsedSeconds:1,civilSeconds,skippedSeconds:civilSeconds-1};
 }
 function minuteSlots(preset){
  if(!Object.hasOwn(presets,preset))throw new RangeError('Unknown preset');
  const p=presets[preset],gap=p.after-p.before;
  return [
   {label:'23:58',day:'Dec 31',skipped:false},{label:'23:59',day:'Dec 31',skipped:false},
   ...Array.from({length:gap+3},(_,i)=>({label:'00:'+String(i).padStart(2,'0'),day:'Jan 1',skipped:i<gap}))
  ];
 }
 function offsetLabel(minutes){return 'UTC+'+String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0')}
 return {presets,sample,pair,minuteSlots,offsetLabel};
});
