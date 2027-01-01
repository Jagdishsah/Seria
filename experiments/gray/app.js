'use strict';
(()=>{
  const M=globalThis.GrayLab,$=id=>document.getElementById(id);
  let index=0,value=M.rounds[0].start,revealed=false,neutral=true,equal=false,records=[];
  const draw=()=>{
    const round=M.rounds[index],v=M.presentation(round,value,revealed,neutral,equal);
    $('left').style.backgroundColor=v.leftBackground;$('right').style.backgroundColor=v.rightBackground;
    $('left-patch').style.backgroundColor=v.leftPatch;$('right-patch').style.backgroundColor=v.rightPatch;
    $('trial').textContent=(index+1)+' / '+M.rounds.length;
    $('slider').value=String(value);
    $('match-controls').hidden=revealed;$('proof').hidden=!revealed;
    $('context').textContent=neutral?'Restore original surrounds':'Put both on the same surround';
    $('context').setAttribute('aria-pressed',String(neutral));
    $('equal').textContent=equal?'Restore your selected value':'Set both circles to the reference';
    $('equal').setAttribute('aria-pressed',String(equal));
    if(revealed){
      const item=records[index],delta=value-round.target;
      $('measurement').textContent='Reference '+M.gray(round.target)+' ('+round.target+'); chosen '+M.gray(value)+' ('+value+').\nDifference: '+(delta>0?'+':'')+delta+' channel-value steps.'+(item.match===null?' Not recorded.':'');
      $('proof-note').textContent=(neutral?'Both surrounds now have the same gray value.':'The original contrasting surrounds are shown.')+' '+(equal?'Both circle colors are encoded identically. Your recorded choice is unchanged.':'The circle colors show your selected values.');
      $('next').textContent=index===M.rounds.length-1?'View your record →':'Next trial →';
    }
  };
  const reveal=skipped=>{
    if(revealed)return;
    records.push(M.evidence(M.rounds[index],value,skipped));
    revealed=true;neutral=true;equal=false;draw();$('measurement').focus();
  };
  const start=()=>{
    index=0;value=M.rounds[0].start;revealed=false;neutral=true;equal=false;records=[];
    $('record').hidden=true;$('rows').replaceChildren();$('summary').textContent='';draw();
  };
  $('slider').addEventListener('input',()=>{if(!revealed){value=Number($('slider').value);draw();}});
  $('commit').addEventListener('click',()=>reveal(false));
  $('skip').addEventListener('click',()=>reveal(true));
  $('context').addEventListener('click',()=>{if(revealed){neutral=!neutral;draw();}});
  $('equal').addEventListener('click',()=>{if(revealed){equal=!equal;draw();}});
  $('next').addEventListener('click',()=>{
    if(!revealed)return;
    if(index<M.rounds.length-1){index++;value=M.rounds[index].start;revealed=false;neutral=true;equal=false;draw();$('slider').focus();return;}
    $('rows').replaceChildren();
    records.forEach((r,i)=>{
      const tr=document.createElement('tr');
      [String(i+1)+' · '+r.name,String(r.target),r.match===null?'Skipped':String(r.match),r.delta===null?'—':(r.delta>0?'+':'')+r.delta].forEach(t=>{
        const td=document.createElement('td');td.textContent=t;tr.append(td);
      });$('rows').append(tr);
    });
    const completed=records.filter(r=>r.match!==null);
    $('summary').textContent=completed.length?completed.length+' recorded match'+(completed.length===1?'':'es')+' out of '+M.rounds.length+'. Look at the pairs with the same reference but reversed surrounds. Do you notice a difference?':'No matches recorded. You explored the encoded colors without scoring your perception.';
    $('record').hidden=false;$('record-title').focus();
  });
  $('restart').addEventListener('click',start);
  $('again').addEventListener('click',()=>{start();$('slider').focus();});
  start();
})();
