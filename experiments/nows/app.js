'use strict';
(function(){
  const $=id=>document.getElementById(id);
  const X=x=>220+18*x,Y=t=>464-18*t;
  const num=n=>String(Number(n.toFixed(2)));
  const line=(x1,y1,x2,y2,cls)=>'<line class="'+cls+'" x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/>';
  const circle=(x,y,r,cls)=>'<circle class="'+cls+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const text=(x,y,cls,s,anchor='middle')=>'<text class="'+cls+'" x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+s+'</text>';
  let timer=null;
  let lattice='';
  for(let t=0;t<=24;t+=4){
    lattice+=line(X(-10),Y(t),X(10),Y(t),'gridline')+text(31,Y(t)+4,'axislabel',t,'end');
  }
  for(let x=-10;x<=10;x+=2){
    lattice+=line(X(x),Y(0),X(x),Y(24),'gridline');
    lattice+=text(X(x),Y(0)+19,'axislabel',x);
  }
  lattice+=text(220,503,'axis-title','DISTANCE (LIGHT-YEARS)')+text(25,18,'axis-title','YEAR','start');
  $('lattice').innerHTML=lattice;
  function state(){return Nows.scenario(...['observer','a','b','time'].map(id=>Number($(id).value)));}
  function draw(s){
    let paths=line(X(s.x),Y(0),X(s.x),Y(24),'worldline');
    let receipts='',present=line(X(-10),Y(s.time),X(10),Y(s.time),'now-line');
    for(const sig of s.signals){
      const cls='beacon-'+sig.name.toLowerCase();
      for(const dir of [-1,1]){
        const end=Nows.rayEnd(sig.origin,sig.sent,dir);
        const dt=Math.max(0,Math.min(s.time-sig.sent,end.t-sig.sent));
        paths+=line(X(sig.origin),Y(sig.sent),X(end.x),Y(end.t),'ray future '+cls);
        if(s.time>=sig.sent){
          paths+=line(X(sig.origin),Y(sig.sent),X(sig.origin+dir*dt),Y(sig.sent+dt),'ray '+cls);
          if(s.time<=end.t)present+=circle(X(sig.origin+dir*dt),Y(s.time),3,'emitter '+cls);
        }
      }
      paths+=circle(X(sig.origin),Y(sig.sent),4,'emitter '+cls);
      receipts+=circle(X(s.x),Y(sig.received),sig.name==='A'?6:3.2,'arrival '+cls);
    }
    paths+=text(X(-8),Y(24)-8,'axislabel','A')+text(X(8),Y(24)-8,'axislabel','B');
    present+=circle(X(s.x),Y(s.time),3,'now-dot');
    $('paths').innerHTML=paths;$('receipts').innerHTML=receipts;$('present').innerHTML=present;
    $('space').setAttribute('aria-label','Space-time diagram: observer at '+num(s.x)+' light-years. A arrives year '+num(s.signals[0].received)+', B arrives year '+num(s.signals[1].received)+'. Selected time '+num(s.time)+'.');
  }
  function render(announce=true){
    const s=state();
    for(const [key,value,unit] of [['observer',s.x,'ly'],['a',s.a,'yr'],['b',s.b,'yr'],['time',s.time,'yr']]){
      $(key+'-value').textContent=num(value)+' '+unit;
    }
    draw(s);
    $('scene-link').setAttribute('href',Nows.sceneQuery(s));
    $('cards').innerHTML=s.signals.map(sig=>'<article class="card '+sig.name.toLowerCase()+'"><b>Beacon '+sig.name+'</b><strong>Year '+num(sig.received)+'</strong><p>Emitted year '+num(sig.sent)+' · travels '+num(sig.delay)+' ly</p><p class="state">'+sig.state+'</p></article>').join('');
    const emissions=s.a===s.b?'The two beacons emit together in the model frame.':'Beacon '+(s.a<s.b?'A':'B')+' emits first in the model frame.';
    const arrival=s.first==='together'?'Both pulses arrive together.':'Beacon '+s.first+' arrives '+num(Math.abs(s.delta))+(Math.abs(s.delta)===1?' year':' years')+' before the other.';
    $('insight').textContent=emissions+' '+arrival;
    if(announce)$('status').textContent='Year '+num(s.time)+': '+s.signals.map(sig=>'A'===sig.name?'A '+sig.state:'B '+sig.state).join('; ')+'.';
  }
  function pause(){if(timer!==null)clearInterval(timer);timer=null;$('play').textContent='Play time';}
  function play(){
    if(timer!==null){pause();render();return;}
    if(Number($('time').value)>=24)$('time').value='0';
    $('play').textContent='Pause time';render(false);
    timer=setInterval(()=>{
      const next=Math.min(24,Number($('time').value)+.5);
      $('time').value=String(next);render(false);
      if(next>=24){pause();render();}
    },350);
  }
  function setScene(x,a,b,time){
    pause();$('observer').value=String(x);$('a').value=String(a);$('b').value=String(b);$('time').value=String(time);render();
  }
  for(const id of ['observer','a','b','time'])$(id).addEventListener('input',()=>{pause();render();});
  $('play').addEventListener('click',play);
  $('reset').addEventListener('click',()=>setScene(0,1,3,0));
  $('left').addEventListener('click',()=>setScene(-6,1,3,12));
  $('right').addEventListener('click',()=>setScene(6,1,3,12));
  $('together').addEventListener('click',()=>{const s=state();const when=Nows.scenario(s.equalAt,s.a,s.b,0).signals[0].received;setScene(s.equalAt,s.a,s.b,when);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();render();}});
  const initial=Nows.parseScene(window.location.search);
  if(initial)setScene(...initial);else render();
})();
