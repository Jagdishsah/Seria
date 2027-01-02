(function(){
'use strict';
const M=window.CouncilModel,$=id=>document.getElementById(id);
let counts=M.presets.cycle.slice(),selected='AB';
const str=xs=>xs.length?xs.join(' or '):'No vote';
function e(tag,content,cls){const x=document.createElement(tag);if(content!==undefined)x.textContent=content;if(cls)x.className=cls;return x;}
const inputs=M.orders.map((order,i)=>{
 const group=e('div',undefined,'bloc');const label=e('label',order.split('').join(' > '));label.htmlFor='bloc-'+i;const controls=e('div',undefined,'stepper');const input=e('input');input.id=label.htmlFor;input.type='number';input.min='0';input.max='20';input.step='1';input.inputMode='numeric';input.value=counts[i];
 const change=()=>{let n=Number(input.value);n=Number.isFinite(n)?Math.max(0,Math.min(20,Math.round(n))):0;counts[i]=n;input.value=n;render();};
 input.addEventListener('change',change);
 for(const n of [-1,1]){const b=e('button',n<0?'−':'+');b.type='button';b.setAttribute('aria-label',(n<0?'Remove':'Add')+' one resident ranking '+order.split('').join(', '));b.addEventListener('click',()=>{counts[i]=Math.min(20,Math.max(0,counts[i]+n));input.value=counts[i];render();});if(n<0)controls.append(b,input);else controls.append(b);}
 group.append(label,controls);$('blocs').append(group);return input;
});
function row(values){const tr=e('tr');values.forEach((v,i)=>{const cell=e(i===0?'th':'td',String(v));if(i===0)cell.scope='row';tr.append(cell);});return tr;}
function scoreRow(name,scores,winner,total){return row([name,...M.names.map(k=>total?scores[k]:'—'),str(winner)]);}
function render(){
 const t=M.tally(counts);$('total').textContent=t.total+' resident'+(t.total===1?'':'s')+' in the hall.';
 $('pairs').replaceChildren(...M.agendas.map(pair=>{
   const [a,b]=pair,va=t.matrix[a][b],vb=t.matrix[b][a];const card=e('article',undefined,'duel');card.append(e('h3',a+' versus '+b),e('p',va+' choose '+a+' · '+vb+' choose '+b,'tally'));
   const bar=e('div',undefined,'bar');bar.setAttribute('aria-hidden','true');if(t.total){const left=e('span',undefined,'a');left.style.width=va/t.total*100+'%';const right=e('span',undefined,'b');right.style.width=vb/t.total*100+'%';bar.append(left,right);}
   card.append(bar,e('p',!t.total?'No vote':va===vb?'Tie · no majority':va>vb?a+' → '+b:b+' → '+a,'arrow'));return card;
 }));
 $('majority').textContent=!t.total?'No residents, so there is no majority result.':t.cycle?'A cycle: '+t.cycle.split('').concat(t.cycle[0]).join(' → ')+'. Each winner defeats one rival and loses to another.':t.condorcet.length?t.condorcet[0]+' strictly defeats both rivals.':'No strict majority cycle and no candidate strictly defeats both rivals (one or more ties).';
 for(const b of $('agendas').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.agenda===selected));
 const a=M.agenda(counts,selected),[x,y]=selected;const children=[e('h3',x+' vs '+y+' first')];
 if(!a.branches.length)children.push(e('p','No residents voted. No winner.'));
 else{children.push(e('p','First vote: '+t.matrix[x][y]+' to '+t.matrix[y][x]+'.'));for(const branch of a.branches)children.push(e('p',branch.first+' advances vs '+branch.other+': '+branch.votes.join(' to ')+' → '+str(branch.winners)+'.'));children.push(e('p','Possible eventual winner'+(a.winners.length===1?'':'s')+': '+str(a.winners),'winner'));}
 $('result').replaceChildren(...children);
 $('agenda-table').replaceChildren(...M.agendas.map(p=>row([p.split('').join(' vs '),str(M.agenda(counts,p).winners)])));
 $('rules').replaceChildren(scoreRow('Plurality',t.plurality,t.pluralityWinners,t.total),scoreRow('Borda (2, 1, 0)',t.borda,t.bordaWinners,t.total));
 $('condorcet').textContent='Condorcet winner: '+(t.condorcet.length?str(t.condorcet):t.total?'None':'No vote')+'.';
}
$('presets').addEventListener('click',event=>{const b=event.target.closest('button[data-preset]');if(!b)return;counts=M.presets[b.dataset.preset].slice();selected='AB';inputs.forEach((input,i)=>input.value=counts[i]);render();});
$('agendas').addEventListener('click',event=>{const b=event.target.closest('button[data-agenda]');if(!b)return;selected=b.dataset.agenda;render();});
render();
})();
