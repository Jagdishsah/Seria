(function(){
 'use strict';
 const M=Midnight, by=id=>document.getElementById(id), scrub=by('scrub'), radios=[...document.querySelectorAll('[name="year"]')];
 const write=(id,value)=>{by(id).textContent=value};
 function draw(){
  const key=radios.find(r=>r.checked).value,s=Number(scrub.value),p=M.pair(key,s),{now,previous}=p,missing=M.presets[key].after-M.presets[key].before;
  write('utc-time',now.utcLabel.time);write('utc-date',now.utcLabel.date);
  write('local-time',now.localLabel.time);write('local-date',now.localLabel.date);write('offset',M.offsetLabel(now.offset));
  write('position',s===0?'T = 0':s<0?'T − '+Math.abs(s)+' s':'T + '+s+' s');
  scrub.setAttribute('aria-valuetext',(s<0?Math.abs(s)+' seconds before':s===0?'At':s+' seconds after')+' the boundary');
  by('back').disabled=s<=-120;by('next').disabled=s>=120;
  write('ruler-text',missing?'The dashed labels never occurred during this clock transition.':'No local minute labels were skipped at this boundary.');
  const slots=M.minuteSlots(key);by('minute-slots').innerHTML=slots.map(m=>{
   const selected=!m.skipped&&m.label===now.localLabel.minute;
   return '<li class="'+(m.skipped?'skipped':'')+(selected?' current':'')+'" aria-label="'+m.day+' '+m.label+(m.skipped?', skipped':selected?', selected':'')+'"'+(selected?' aria-current="true"':'')+'>'+m.label+'</li>';
  }).join('');
  write('previous-local',previous.localLabel.time);write('current-local',now.localLabel.time);
  write('explanation',p.skippedSeconds?'One elapsed second. The civil clock advances '+p.civilSeconds+' seconds: '+(p.skippedSeconds/60)+' minutes of labels are skipped.':'One elapsed second. One second on the local clock.');
 }
 function move(s){scrub.value=String(Math.max(-120,Math.min(120,s)));draw()}
 radios.forEach(r=>r.addEventListener('change',()=>move(-1)));scrub.addEventListener('input',draw);
 by('back').addEventListener('click',()=>move(Number(scrub.value)-1));by('next').addEventListener('click',()=>move(Number(scrub.value)+1));by('before').addEventListener('click',()=>move(-1));by('after').addEventListener('click',()=>move(0));draw();
})();
