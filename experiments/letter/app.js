'use strict';
(function(){
 const C=globalThis.LetterCodec,$=id=>document.getElementById(id);
 const words=Array.from($('message').options,o=>o.textContent);
 let value=Number($('message').value),flips=new Set(),opened=false;
 const text=(id,s)=>{$(id).textContent=s};
 function showBits(id,bits,interactive=false,fixed=null){
   const root=$(id);
   if(!root.children.length){for(let i=1;i<=8;i++){
     const el=document.createElement(interactive?'button':'div');
     if(interactive){el.type='button';el.addEventListener('click',()=>{if(flips.has(i))flips.delete(i);else flips.add(i);opened=false;render()})}
     for(const name of ['pos','digit','role']){const x=document.createElement(name==='digit'?'strong':'span');x.className=name;el.append(x)}
     root.append(el)
   }}
   root.hidden=false;
   Array.from(root.children).forEach((el,j)=>{
     const p=j+1,isData=C.data.includes(p),flipped=interactive&&flips.has(p),repaired=fixed===p,role=isData?'data':p===8?'overall':'check';
     el.className='bit'+(isData?' data':'')+(flipped?' flipped':'')+(repaired?' fixed':'');
     el.children[0].textContent=p;el.children[1].textContent=bits[j];el.children[2].textContent=flipped?'flipped':repaired?'fixed':role;
     const label='Position '+p+', '+role+', bit '+bits[j]+(flipped?', flipped':repaired?', corrected':'');el.setAttribute('aria-label',label);
     if(interactive)el.setAttribute('aria-pressed',String(flipped))
   })
 }
 function render(){
   const sent=C.encode(value),received=C.corrupt(sent,[...flips]);text('payload',value.toString(2).padStart(4,'0'));showBits('sent',sent);showBits('received',received,true);
   text('storm-status',flips.size+' altered bit'+(flips.size===1?'':'s')+' · '+(flips.size>2?'beyond the guarantee':flips.size===2?'detection guaranteed':flips.size===1?'correction guaranteed':'no disturbance'));
   $('verdict').hidden=!opened;
   if(!opened){text('receiver-status','Waiting for the envelope to be opened.');return}
   const result=C.decode(received);text('raw-word',words[C.valueOf(received)]);
   const state={clear:'Checks pass',corrected:'Single-error pattern',held:'Hold the message'}[result.state];
   text('receiver-status',state+' · decoder sees received bits only');
   text('decoded-word',result.value===null?'HELD':words[result.value]);
   text('decoder-note',result.state==='held'?'Inconsistent checks; no word delivered.':result.state==='corrected'?'Flipped position '+result.position+' under the single-error interpretation.':'All checks pass; no correction attempted.');
   const checkBox=$('checks');checkBox.replaceChildren();
   result.checks.forEach((v,i)=>{const card=document.createElement('div');card.className='check'+(v?' fail':'');const title=document.createElement('span');title.textContent=i===3?'Overall parity':'P'+[1,2,4][i];const group=document.createElement('div');group.textContent=C.groups[i].join(' · ');const status=document.createElement('strong');status.textContent=v?'Odd · fail':'Even · pass';card.append(title,status,group);checkBox.append(card)});
   text('syndrome','Syndrome: '+result.syndrome.toString(2).padStart(3,'0')+' (position '+result.syndrome+') · overall parity '+(result.overall?'odd':'even'));
   if(result.bits)showBits('repaired',result.bits,false,result.position);
   else $('repaired').hidden=true;
   const correctRaw=C.valueOf(received)===value,decoded=result.value===null?'held, not silently delivered':result.value===value?'matches the original':'WRONG WORD, despite the decoder verdict';
   text('comparison','Sent: '+words[value]+'. Without checks: '+(correctRaw?'matches':'wrong word')+'. Protected result: '+decoded+'.'+(flips.size>2?' More than two errors: the guarantee no longer applies.':''));
 }
 function reset(valueChanged=false){if(valueChanged)value=Number($('message').value);flips.clear();opened=false;render()}
 function disturbance(n){flips.clear();const positions=[1,2,3,4,5,6,7,8];for(let i=0;i<n;i++){let j=i+Math.floor(Math.random()*(8-i));[positions[i],positions[j]]=[positions[j],positions[i]];flips.add(positions[i])}opened=false;render()}
 $('message').addEventListener('change',()=>reset(true));
 $('random').addEventListener('click',()=>{$('message').value=String((value+1+Math.floor(Math.random()*15))%16);reset(true)});
 $('one').addEventListener('click',()=>disturbance(1));$('two').addEventListener('click',()=>disturbance(2));$('three').addEventListener('click',()=>disturbance(3));$('reset').addEventListener('click',()=>reset());$('inspect').addEventListener('click',()=>{opened=true;render()});
 render()
})()
