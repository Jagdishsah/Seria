"use strict";
(()=>{
  const m=window.Wheel,$=id=>document.getElementById(id);
  let speed=330,rate=1,alternate=null,tick=60;
  const svgNS="http://www.w3.org/2000/svg";
  const number=v=>Number(v.toFixed(2)).toString();
  const speedText=v=>(v>0?"+":v<0?"−":"")+number(Math.abs(v))+"°/s";
  const angleText=units=>number(units/m.TICKS)+"°";
  function dial(angle,color){
    const d=document.createElementNS(svgNS,"svg");d.setAttribute("viewBox","0 0 120 120");d.setAttribute("aria-hidden","true");
    function el(name,attrib,parent=d){const e=document.createElementNS(svgNS,name);for(const [key,val] of Object.entries(attrib)) e.setAttribute(key,String(val));parent.append(e);return e;}
    el("circle",{cx:60,cy:60,r:56,fill:"#12222c",stroke:"#7595a2","stroke-width":1.1});
    el("circle",{cx:60,cy:60,r:46,fill:"none",stroke:"#617e8c","stroke-dasharray":"1 5"});
    for(let a=0;a<360;a+=30){
      const g=el("g",{transform:"rotate("+a+" 60 60)"});
      el("line",{x1:60,y1:5,x2:60,y2:a%90===0?14:10,stroke:"#a4b5b8","stroke-width":a%90===0?1.5:1},g);
    }
    const g=el("g",{transform:"rotate("+angle/m.TICKS+" 60 60)"});
    el("path",{d:"M60 60L60 16",stroke:color,"stroke-width":5,"stroke-linecap":"round"},g);
    el("circle",{cx:60,cy:16,r:5,fill:color},g);
    el("circle",{cx:60,cy:60,r:5,fill:"#c7d6d3",stroke:"#10212c","stroke-width":1.5});
    return d;
  }
  function rebuild(resetCandidate=false){
    speed=Number($("speed").value);rate=Number($("rate").value);
    $("speedLabel").textContent=speedText(speed);
    const list=m.candidates(speed,rate);
    if(resetCandidate||!list.includes(alternate))alternate=list[0]??null;
    $("alternative").replaceChildren();
    for(const v of list){const op=document.createElement("option");op.value=String(v);op.textContent=speedText(v)+(v===0?" · stationary":v<0?" · counterclockwise":" · clockwise");$("alternative").append(op);}
    if(alternate===null){const op=document.createElement("option");op.textContent="No alternative within range";$("alternative").append(op);}
    else $("alternative").value=String(alternate);
    $("alternative").disabled=alternate===null;
    $("candidateCount").textContent=list.length+" alternative"+(list.length===1?"":"s");
    $("compatibility").textContent=list.length? "All "+list.length+" listed constant speeds produce exactly the same photographs. Displayed speeds are bounded to ±1,440°/s.":"No other constant speed within ±1,440°/s fits these photographs. Without a speed bound, other possibilities still exist.";
    const shortest=m.shortest(speed,rate);
    $("apparent").textContent=shortest.speeds.map(speedText).join(" or ");
    $("apparentNote").textContent=shortest.tie?"Each adjacent photograph differs by exactly half a turn; either direction has the same length.":shortest.speeds[0]===0?"Every photograph shows the same spoke direction; the shortest-turn inference assumes the wheel stood still.": "If the wheel took the shortest arc between exposures, it would turn "+(shortest.speeds[0]<0?"counterclockwise.":"clockwise.");
    $("frames").replaceChildren();
    const ticks=m.sampleTicks(rate);$("frameCount").textContent=ticks.length+" frames";
    for(const t of ticks){const b=document.createElement("button");b.className="frame";b.type="button";b.dataset.tick=t;
      const time=document.createElement("span");time.textContent=(t/m.TICKS).toFixed(3)+" s";
      const a=document.createElement("strong");a.textContent=angleText(m.phase(speed,t));
      b.append(dial(m.phase(speed,t),"#ebbf83"),time,a);b.setAttribute("aria-label","Photograph "+time.textContent+", orientation "+a.textContent);
      b.addEventListener("click",()=>setTime(t));$("frames").append(b);}
    render();
  }
  function setTime(t){tick=t;$("time").value=String(t);render();}
  function render(){
    const actual=m.phase(speed,tick),sampled=m.sampleTicks(rate).includes(tick);
    $("timeLabel").textContent=(tick/m.TICKS).toFixed(3)+" s";
    $("actualSpeed").textContent=speedText(speed);$("actualDial").replaceChildren(dial(actual,"#ebbf83"));$("actualAngle").textContent=angleText(actual);
    for(const b of $("frames").children)b.setAttribute("aria-pressed",String(Number(b.dataset.tick)===tick));
    if(alternate===null){$("otherSpeed").textContent="—";const p=document.createElement("p");p.textContent="No alternative in the displayed speed range."; $("otherDial").replaceChildren(p);$("otherAngle").textContent="—";$("witness").textContent=sampled?"Recorded photograph. No bounded alternative fits the whole record.":"Between photographs. The unbounded-speed ambiguity remains.";}
    else {
      const other=m.phase(alternate,tick),difference=m.separation(speed,alternate,tick);
      $("otherSpeed").textContent=speedText(alternate);$("otherDial").replaceChildren(dial(other,"#a1d4ca"));$("otherAngle").textContent=angleText(other);
      $("witness").textContent=sampled?"Recorded photograph: both possible motions agree exactly.":difference===0?"Between photographs: even this extra exposure would not distinguish these two speeds. Try another moment.":"Between photographs: the two spokes differ by "+angleText(difference)+". An extra exposure at this moment would distinguish them.";
    }
    $("next").disabled=tick>=m.TICKS;
  }
  $("speed").addEventListener("input",()=>rebuild(true));$("rate").addEventListener("change",()=>rebuild(true));
  $("alternative").addEventListener("change",()=>{alternate=Number($("alternative").value);render();});
  $("time").addEventListener("input",()=>setTime(Number($("time").value)));
  $("midpoint").addEventListener("click",()=>setTime(m.firstMidpoint(rate)));
  $("next").addEventListener("click",()=>{const next=m.sampleTicks(rate).find(t=>t>tick);if(next!==undefined)setTime(next);});
  $("reset").addEventListener("click",()=>{$("speed").value="330";$("rate").value="1";tick=60;$("time").value="60";rebuild(true);});
  rebuild(true);
})();
