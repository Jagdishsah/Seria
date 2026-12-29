'use strict';
(function(){
  const $=id=>document.getElementById(id);
  const pct=x=>(x*100).toFixed(1).replace(/\.0$/,'')+'%';
  const name=id=>'#'+String(id+1).padStart(2,'0');
  const score=(label,value,cls='')=>'<div class="score '+cls+'"><span>'+label+'</span><strong>'+value+'</strong></div>';
  let garden,selected=null,locked=false;
  function reset(){
    const seed=Number($('seed').value);
    garden=Garden.experiment(seed,Number($('count').value),Number($('size').value),$('mode').value);
    selected=null;locked=false;
    $('active').textContent='Planted: '+garden.k+' candidates · '+garden.n+' tosses per round · '+(garden.mode==='null'?'pure chance':'one hidden signal')+' · seed '+garden.seed+'.';
    $('result').hidden=true;$('batch-result').hidden=true;
    $('reveal').disabled=true;$('choose-best').disabled=false;
    $('selection').textContent='No flower selected.';
    $('math').textContent='Under pure chance, with '+garden.k+' independent candidates and '+garden.n+' tosses each, the probability that at least one scores 70% or higher in training is '+pct(Garden.chanceAny(garden.n,garden.k,Math.ceil(garden.n*.7)))+'. This is the fair-coin baseline, even in signal mode.';
    renderGrid();
  }
  function renderGrid(){
    $('grid').replaceChildren(...garden.rows.map(row=>{
      const b=document.createElement('button');b.type='button';b.className='flower';
      b.setAttribute('aria-pressed',String(selected===row.id));b.disabled=locked;
      b.setAttribute('aria-label','Flower '+name(row.id)+', training '+pct(row.train/garden.n)+(locked?', test '+pct(row.test/garden.n):''));
      b.innerHTML='<span>'+name(row.id)+'</span><strong>'+pct(row.train/garden.n)+'</strong><span class="bar" aria-hidden="true"><i style="width:'+(row.train/garden.n*100)+'%"></i></span>'+(locked?'<span class="test">Test '+pct(row.test/garden.n)+(row.id===garden.trueId?' · signal':'')+'</span>':'');
      b.addEventListener('click',()=>select(row.id));return b;
    }));
  }
  function select(id){
    if(locked)return;
    selected=id;
    Array.from($('grid').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===id)));
    $('selection').textContent='Selected '+name(id)+' · '+garden.rows[id].train+' of '+garden.n+' heads in training ('+pct(garden.rows[id].train/garden.n)+').';
    $('reveal').disabled=false;
  }
  function reveal(){
    if(locked||selected===null)return;
    locked=true;$('reveal').disabled=true;$('choose-best').disabled=true;
    const row=garden.rows[selected], delta=(row.test-row.train)*100/garden.n;
    $('scores').innerHTML=score('Training',pct(row.train/garden.n))+score('Unseen test',pct(row.test/garden.n),'test')+score('True probability',pct(row.p));
    const change=delta===0?'matched its training score':(delta<0?'fell':'rose')+' by '+Math.abs(delta).toFixed(1).replace(/\.0$/,'')+' percentage points';
    $('verdict').textContent='Flower '+name(selected)+' '+change+'. '+(garden.trueId===-1?'Every flower had the same underlying 50% probability.':('The hidden 65% signal was '+name(garden.trueId)+'. '+(selected===garden.trueId?'You selected it.':'You selected a fair coin.')))+' One test round can still be lucky or unlucky.';
    $('result').hidden=false;renderGrid();
    $('result').setAttribute('tabindex','-1');$('result').focus();
  }
  function repeat(){
    const b=Garden.batch(garden.seed,garden.k,garden.n,garden.mode,500);
    $('batch-scores').innerHTML=score('Mean training winner',pct(b.train))+score('Mean unseen test',pct(b.test),'test')+score('Fixed candidate test',pct(b.fixed),'test');
    $('batch-verdict').textContent=pct(b.high)+' of gardens produced a training winner scoring at least 70%. '+(garden.mode==='signal'?'The training-winner rule found the genuine 65% signal in '+pct(b.discovered)+' of gardens.':'In a world with no signal, a selected winner is expected to score 50% on new evidence.');
    const bins=Array.from({length:21},()=>({train:0,test:0}));
    for(const row of b.bins){
      const i=Math.min(20,Math.floor(row.i*20/garden.n));
      bins[i].train+=row.train;bins[i].test+=row.test;
    }
    const max=Math.max(...bins.flatMap(x=>[x.train,x.test]),1);
    $('hist').innerHTML=bins.map((row,i)=>'<div class="bin" title="'+(i*5)+'%: '+row.train+' train, '+row.test+' test"><i style="height:'+row.train/max*100+'%"></i><i style="height:'+row.test/max*100+'%"></i>'+(i%5===0?'<small>'+i*5+'</small>':'')+'</div>').join('');
    $('hist-table').innerHTML=bins.map((row,i)=>'<tr><th scope="row">'+(i===20?'100%':i*5+'–<'+(i+1)*5+'%').replace('<','&lt;')+'</th><td>'+row.train+'</td><td>'+row.test+'</td></tr>').join('');
    $('batch-result').hidden=false;
  }
  $('settings').addEventListener('submit',e=>{e.preventDefault();if($('settings').reportValidity())reset();});
  $('new-seed').addEventListener('click',()=>{$('seed').value=String(Math.floor(Math.random()*4294967296));reset();});
  $('choose-best').addEventListener('click',()=>select(Garden.winner(garden.rows).id));
  $('reveal').addEventListener('click',reveal);
  $('repeat').addEventListener('click',repeat);
  reset();
})();
