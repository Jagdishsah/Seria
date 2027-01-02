"use strict";
(() => {
  const m = window.Erasure;
  const $ = id => document.getElementById(id);
  const buttons = [], host = $("words");
  let state = m.empty(), label = "Untitled", active = 0, past=[], future=[];
  let veiled = false;
  for (const part of m.parts) {
    if (/^[A-Za-z]+$/.test(part)) {
      const id = buttons.length;
      const button = document.createElement("button");
      button.type="button";button.className="word";button.textContent=part;
      button.tabIndex=id===0?0:-1;
      button.addEventListener("focus",()=>setActive(id));
      button.addEventListener("click",()=>{
        setActive(id);
        change(m.toggle(state,id),"Your reading");
      });
      button.addEventListener("keydown",event=>{
        let next=id;
        if(event.key==="ArrowRight"||event.key==="ArrowDown") next=Math.min(buttons.length-1,id+1);
        else if(event.key==="ArrowLeft"||event.key==="ArrowUp") next=Math.max(0,id-1);
        else if(event.key==="Home") next=0;
        else if(event.key==="End") next=buttons.length-1;
        else if(event.shiftKey&&event.key==="Enter"){
          event.preventDefault();
          if(state.chosen.includes(id)) change(m.breakAfter(state,id),"Your reading");
          return;
        } else return;
        event.preventDefault();
        setActive(next);
        buttons[next].focus();
      });
      buttons.push(button);host.append(button);
    } else {
      const span=document.createElement("span");
      span.className="punct";span.textContent=part;host.append(span);
    }
  }
  function setActive(id){
    if(buttons[active]) buttons[active].tabIndex=-1;
    active=id;buttons[id].tabIndex=0;refreshLine();
  }
  function refreshLine(){
    const kept=state.chosen.includes(active), broken=state.breaks.includes(active);
    $("activeWord").textContent=kept?"Selected word: "+m.words[active]:"Keep a word to add a line ending.";
    $("lineBreak").disabled=!kept;
    $("lineBreak").textContent=broken?"Remove line break":"Add line break";
  }
  function refresh(){
    const kept=new Set(state.chosen),breaks=new Set(state.breaks);
    buttons.forEach((button,id)=>{
      button.setAttribute("aria-pressed",String(kept.has(id)));
      button.classList.toggle("break",breaks.has(id));
      button.setAttribute("aria-label",m.words[id]+(breaks.has(id)?", line ends here":""));
    });
    const poem=m.read(state);
    $("poem").textContent=poem||"Nothing has been kept yet.";
    $("poem").classList.toggle("empty",!poem);
    $("count").textContent=state.chosen.length+" of "+m.words.length+" words kept";
    $("reading").textContent=label;
    $("copy").disabled=!poem;$("download").disabled=!poem;
    $("undo").disabled=past.length===0;$("redo").disabled=future.length===0;
    $("manualCopy").hidden=true;$("manualCopy").value="";
    $("status").textContent="";
    refreshLine();
  }
  function change(next,nextLabel) {
    if(JSON.stringify(next)===JSON.stringify(state)&&label===nextLabel)return;
    past.push({state,label});if(past.length>100)past.shift();
    future=[];state=next;label=nextLabel;refresh();
  }
  $("room").addEventListener("click",()=>change(m.presets.room(),"I · The room"));
  $("road").addEventListener("click",()=>change(m.presets.road(),"II · The road"));
  $("blank").addEventListener("click",()=>change(m.empty(),"Untitled"));
  $("undo").addEventListener("click",()=>{
    if(!past.length)return;
    future.push({state,label});({state,label}=past.pop());refresh();
    if($("undo").disabled) $("redo").focus();
  });
  $("redo").addEventListener("click",()=>{
    if(!future.length)return;
    past.push({state,label});({state,label}=future.pop());refresh();
    if($("redo").disabled) $("undo").focus();
  });
  $("lineBreak").addEventListener("click",()=>{
    if(state.chosen.includes(active))change(m.breakAfter(state,active),"Your reading");
  });
  $("veil").addEventListener("click",()=>{
    veiled=!veiled;host.classList.toggle("veiled",veiled);
    $("veil").setAttribute("aria-pressed",String(veiled));
    $("veil").textContent=veiled?"Reveal the omissions":"Veil the omissions";
  });
  $("copy").addEventListener("click",async()=>{
    const poem=m.read(state);
    if(!poem)return;
    try {
      if(!navigator.clipboard)throw new Error("Unavailable");
      await navigator.clipboard.writeText(poem);
      $("status").textContent="Poem copied.";
    } catch {
      if(poem!==m.read(state))return;
      $("manualCopy").hidden=false;$("manualCopy").value=poem;
      $("manualCopy").focus();$("manualCopy").select();
      $("status").textContent="Clipboard unavailable. Select and copy the poem below.";
    }
  });
  $("download").addEventListener("click",()=>{
    const poem=m.read(state);if(!poem)return;
    const url=URL.createObjectURL(new Blob([poem+"\n"],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="what-remains.txt";
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    $("status").textContent="Text download requested.";
  });
  refresh();
})();
