(function(){
'use strict';
const M=window.BellModel;
const $=id=>document.getElementById(id);
let mode='observed';
function tile(row){
  const el=document.createElement('span');
  el.className='night '+(row.light?'lit':'dark');
  el.textContent=String(row.id).padStart(2,'0')+' '+(row.bell?'R':'S')+' '+(row.light?'●':'○');
  el.setAttribute('aria-label','Night '+row.id+': bell '+(row.bell?'rang':'silent')+', lantern '+(row.light?'lit':'dark'));
  return el;
}
function fillTiles(container,rows){container.replaceChildren(...rows.map(tile));}
function pp(n){return (n>0?'+':'')+(n*100/16).toString()+' pp';}
const stateName=n=>n?'Lit':'Dark';
function render(){
  $('mode-status').textContent=mode==='observed'?'Identical observed archive in each possible world.':mode==='silent'?'The bell is held silent across all sixteen backgrounds.':'The bell is forced to ring across all sixteen backgrounds.';
  for(const b of $('modes').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  $('world-grid').replaceChildren(...M.worlds.map(w=>{
    const card=document.createElement('article');card.className='world';
    const title=document.createElement('h3');title.textContent=w.name;
    const description=document.createElement('p');description.textContent=w.description;
    const rows=M.replay(w.id,mode), count=M.count(rows);
    const metric=document.createElement('p');metric.className='metric';metric.textContent=count+' / 16 lit · '+(count*100/16)+'%';
    const cells=document.createElement('div');cells.className='mini-archive';fillTiles(cells,rows);
    const comparison=document.createElement('p');comparison.className='effect';const e=M.effects(w.id);comparison.textContent='All silent: '+e.silent+'/16 • All rung: '+e.rang+'/16 • Effect: '+pp(e.difference);
    card.append(title,description,metric,cells,comparison);return card;
  }));
  inspect();
}
function inspect(){
  const row=M.observed[Number($('night').value)-1]||M.observed[0];
  $('night-observed').textContent='Observed night '+row.id+': bell '+(row.bell?'rang':'silent')+'; lantern '+stateName(row.light).toLowerCase()+'.';
  $('night-table').replaceChildren(...M.worlds.map(w=>{
    const tr=document.createElement('tr'),name=document.createElement('th');
    name.scope='row';name.textContent=w.name;tr.append(name);
    M.potential(row,w.id).forEach((v,i)=>{
      const td=document.createElement('td');td.textContent=stateName(v)+(i===row.bell?' (observed)':' (unobserved prediction)');tr.append(td);
    });return tr;
  }));
}
fillTiles($('archive'),M.observed);
for(const r of M.observed){const option=document.createElement('option');option.value=String(r.id);option.textContent='Night '+r.id;$('night').append(option);}
$('night').addEventListener('change',inspect);
const bounds=M.effectBounds();
$('bounds').textContent='There are '+bounds.completions.toLocaleString('en-US')+' assignments of the sixteen missing binary outcomes. Their possible average causal effects span '+pp(bounds.min)+' to '+pp(bounds.max)+' in '+(100/16)+'-percentage-point steps ('+bounds.distinct+' distinct effects). The relay and brake realize the endpoints. These are possibilities, not probabilities.';
$('choices').addEventListener('click',event=>{
  const b=event.target.closest('button[data-choice]');if(!b)return;
  const answer=b.dataset.choice;
  $('feedback').textContent=answer==='unknown'?'Exactly. The archive alone cannot establish even the direction.':'That direction is compatible with the archive, but it is not established by it. Other worlds give different answers.';
  for(const c of $('choices').querySelectorAll('button')){c.setAttribute('aria-pressed',String(c===b));c.disabled=true;}
  $('worlds').hidden=false;render();$('worlds-heading').focus();
});
$('modes').addEventListener('click',event=>{const b=event.target.closest('button[data-mode]');if(!b)return;mode=b.dataset.mode;render();});
$('reset').addEventListener('click',()=>{
  mode='observed';$('night').value='1';$('worlds').hidden=true;
  for(const c of $('choices').querySelectorAll('button')){c.disabled=false;c.removeAttribute('aria-pressed');}
  $('feedback').textContent='Choose an answer to open the three possible worlds.';$('choices').querySelector('button').focus();
});
})();
