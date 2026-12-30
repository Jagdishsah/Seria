(function(){
  'use strict';
  const M=globalThis.LakeModel;
  const byId=id=>document.getElementById(id);
  const els={};
  for(const id of ['reset','policy-note','season-label','lake-fill','lake-mark','stock','user-harvest','total-harvest','neighbour-summary','request','request-val','preview-you','preview-total','preview-growth','preview-stock','commit','undo','status','comp-period','compare-cards','timeline','chart-description','history']) els[id]=byId(id);
  const radio=[...document.querySelectorAll('input[name="policy"]')];
  let choices=[],policy='cooperative';
  const fmt=n=>n.toFixed(1);
  const txt=(id,s)=>{els[id].textContent=s;};
  const svgns='http://www.w3.org/2000/svg';
  function el(tag,attrs={},value){
    const n=document.createElementNS(svgns,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
    if(value!==undefined)n.textContent=value;
    return n;
  }
  function node(tag,value,css){
    const n=document.createElement(tag);
    if(value!==undefined)n.textContent=value;
    if(css)n.className=css;
    return n;
  }
  function updatePreview(result){
    const choice=Number(els.request.value);
    txt('request-val',choice);
    if(result.finished){
      txt('neighbour-summary','The twelve-season experiment is complete.');
      for(const id of ['preview-you','preview-total','preview-growth','preview-stock'])txt(id,'—');
      return;
    }
    const p=M.step(result.stock,choice,policy);
    txt('neighbour-summary','Neighbours request '+p.requests[1]+' units each this season.');
    txt('preview-you',fmt(p.actual[0]));txt('preview-total',fmt(p.taken));
    txt('preview-growth','+'+fmt(p.growth));txt('preview-stock',fmt(p.next));
  }
  const colors=['#21686b','#486047','#a74b27'];
  const patterns=['','8 6','2 6'];
  function chart(comp,n){
    const svg=els.timeline;
    const old=svg.querySelector('g');if(old)old.remove();
    const g=el('g',{'aria-hidden':'true'});
    const x=t=>45+525*t/M.SEASONS,y=s=>20+190*(1-s/M.CAPACITY);
    for(const stock of [0,25,50,75,100]){
      g.append(el('line',{x1:x(0),y1:y(stock),x2:x(M.SEASONS),y2:y(stock),stroke:'#c9d1c1','stroke-width':1}));
      g.append(el('text',{x:38,y:y(stock)+4,'text-anchor':'end',fill:'#52665e','font-size':12},stock));
    }
    for(const t of [0,3,6,9,12])g.append(el('text',{x:x(t),y:230,'text-anchor':'middle',fill:'#52665e','font-size':12},t));
    for(let k=2;k>=0;k--){
      const c=comp[k], points=[M.INITIAL,...c.rows.map(r=>r.next)];
      g.append(el('polyline',{points:points.map((s,t)=>x(t)+','+y(s)).join(' '),fill:'none',stroke:colors[k],'stroke-width':k===0?3.5:2.5,'stroke-dasharray':patterns[k],'stroke-linejoin':'round','stroke-linecap':'round'}));
      if(n>0)g.append(el('circle',{cx:x(n),cy:y(c.stock),r:k===0?4.5:3,fill:colors[k],stroke:'#faf8ee','stroke-width':1}));
    }
    txt('chart-description',n===0?'No seasons completed; all three paths start with 86 units.':comp.map(c=>c.label+': '+fmt(c.stock)+' units after '+n+' season'+(n===1?'':'s')).join('. ')+'.');
    svg.append(g);
  }
  function compare(){
    const n=choices.length, comp=M.comparison(choices,policy);
    txt('comp-period','same '+n+' completed season'+(n===1?'':'s'));
    els['compare-cards'].replaceChildren();
    comp.forEach((c,i)=>{
      const card=node('article',undefined,'card');
      const title=node('h3');
      title.append(node('span',undefined,'tag c'+i),document.createTextNode(c.label));
      card.append(title);
      const dl=node('dl');
      for(const [label,value] of [['Lake remaining',c.stock],['Your harvest',c.user],['Neighbours’ harvest',c.neighbours],['All harvest',c.community]]){
        const row=node('div');row.append(node('dt',label),node('dd',fmt(value)));dl.append(row);
      }
      card.append(dl);els['compare-cards'].append(card);
    });
    chart(comp,n);
  }
  function history(result){
    const b=els.history;b.replaceChildren();
    if(!result.rows.length){
      const row=node('tr'), cell=node('td','No seasons completed.');cell.colSpan=6;row.append(cell);b.append(row);return;
    }
    for(const r of result.rows){
      const tr=node('tr');
      for(const v of [r.season,r.requests[0],fmt(r.actual[0]),fmt(r.actual[1]+r.actual[2]),fmt(r.growth),fmt(r.next)])tr.append(node('td',v));
      b.append(tr);
    }
  }
  function render(){
    const result=M.simulate(choices,policy);
    txt('policy-note',M.POLICIES[policy].description+(choices.length?' Start over or undo every season to choose another rule.':''));
    radio.forEach(r=>{r.checked=r.value===policy;r.disabled=choices.length>0;});
    txt('season-label',result.finished?'After season 12 · complete':'Before season '+(choices.length+1)+' of '+M.SEASONS);
    els['lake-fill'].style.height=result.stock+'%';txt('lake-mark',fmt(result.stock));txt('stock',fmt(result.stock)+' units');
    txt('user-harvest',fmt(result.user));txt('total-harvest',fmt(result.community));
    els.request.disabled=result.finished;els.commit.disabled=result.finished;els.undo.disabled=!choices.length;
    updatePreview(result);compare();history(result);
  }
  els.request.addEventListener('input',()=>updatePreview(M.simulate(choices,policy)));
  radio.forEach(r=>r.addEventListener('change',()=>{
    if(!choices.length&&r.checked){policy=r.value;txt('status','Neighbour rule changed.');render();}
  }));
  els.commit.addEventListener('click',()=>{
    if(choices.length>=M.SEASONS)return;
    const choice=Number(els.request.value);
    choices.push(choice);const result=M.simulate(choices,policy);
    const row=result.rows.at(-1);
    txt('status','Season '+row.season+': your village harvested '+fmt(row.actual[0])+'; lake now '+fmt(row.next)+'.'+(result.finished?' Compare the three paths below.':''));
    render();
    if(result.finished)els.undo.focus();
  });
  els.undo.addEventListener('click',()=>{
    if(!choices.length)return;
    els.request.value=choices.pop();txt('status','Returned to the previous season.');render();
    if(!choices.length)els.commit.focus();
  });
  els.reset.addEventListener('click',()=>{
    choices=[];els.request.value=8;txt('status','New experiment started.');render();
  });
  render();
})();
