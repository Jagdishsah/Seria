"use strict";
const M=DictionaryModel,$=id=>document.getElementById(id);
let seed=120270101,w=M.world(seed),samples=[],round=0,mode="calibrate",target=null,clues=[null,null],choice=null;
const shapeSVG=['<circle cx="20" cy="20" r="14"/>','<path d="M20 4L36 34H4Z"/>','<rect x="6" y="6" width="28" height="28" rx="1"/>','<path d="M20 2L38 20 20 38 2 20Z"/>'];
const label=id=>M.SHAPES[M.OBJECTS[id].shape]+", "+(M.OBJECTS[id].pulse+1)+" beat"+(M.OBJECTS[id].pulse?"s":"");
const str=(ch,v)=>M.WORDS[ch][v];
const buttons=[];
for(const o of M.OBJECTS){
 const b=document.createElement("button");b.type="button";b.className="stone";b.setAttribute("aria-label",label(o.id));b.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true">'+shapeSVG[o.shape]+'</svg><span class="beats" aria-hidden="true">'+"•".repeat(o.pulse+1)+'</span><span class="name" aria-hidden="true">'+M.SHAPES[o.shape]+" · "+(o.pulse+1)+'</span>';
 b.addEventListener("click",()=>{if(mode==="calibrate")calibrate(o.id);else if(mode==="blind")finish(o.id);});$("stones").appendChild(b);buttons.push(b);
}
function status(s){$("status").textContent=s;}
function render(){
 const maps=M.infer(samples),possible=M.possible(maps,clues);
 $("count").textContent=String(maps[0].length*maps[1].length);$("tableFeedback").textContent=mode==="calibrate"?($("status").textContent+" · "+$("count").textContent+($("count").textContent==="1"?" possible dictionary":" possible dictionaries")):mode==="blind"?(clues.map((v,i)=>(i===0?"Lumen: ":"Echo: ")+(v===null?"—":str(i,v))).join(" · ")+" · "+possible.length+" compatible"): $("status").textContent;$("observed").textContent=String(samples.length);
 $("mode").textContent=mode==="calibrate"?"01 / CALIBRATE":mode==="blind"?"01 / BLIND TRIAL":"01 / REVEALED";
 $("tableTitle").textContent=mode==="calibrate"?"The table of stones":mode==="blind"?"Which stone is absent?":"The absent stone, revealed";
 $("tableHelp").textContent=mode==="calibrate"?"Choose stones to show both observers. Write down what each calls the same object.":mode==="blind"?"Outlined tiles are compatible with the words spoken and the learned dictionary. Select any stone to make a guess.":"The solid white border denotes the actual object; a dashed border denotes a different guess.";
 $("calibrate").hidden=mode!=="calibrate";$("trial").hidden=mode==="calibrate";
 $("samples").innerHTML=samples.length?samples.map(s=>'<div class="ledger-row"><span>'+label(s.id)+'</span><b>'+str(0,s.words[0])+' / '+str(1,s.words[1])+'</b></div>').join(""):'<p class="small">The notebook is empty.</p>';
 for(let i=0;i<2;i++){$("word"+i).textContent=clues[i]===null?"—":str(i,clues[i]);$("ask"+i).disabled=mode!=="blind"||clues[i]!==null;}
 $("possible").textContent=String(possible.length);$("possibleLabel").textContent=possible.length===1?"compatible stone":"compatible stones";$("trialNote").textContent=possible.length===1?"Exactly one stone is supported by the current evidence.":possible.length+" stones remain compatible. A correct guess alone would not uniquely establish identity.";
 $("abstain").hidden=mode==="done";$("return").hidden=mode!=="done";
 for(const o of M.OBJECTS){
  const b=buttons[o.id],seen=samples.some(s=>s.id===o.id);
  b.className="stone"+(mode==="calibrate"&&seen?" seen":"")+(mode!=="calibrate"?(possible.includes(o.id)?" compatible":" excluded"):"")+(mode==="done"&&target===o.id?" revealed":"")+(mode==="done"&&choice===o.id?" guessed":"");
  b.disabled=mode==="done";b.setAttribute("aria-label",label(o.id)+(mode==="calibrate"&&seen?", observed":"")+(mode!=="calibrate"?(possible.includes(o.id)?", compatible":", excluded"):"")+(mode==="done"&&target===o.id?", actual stone":"")+(mode==="done"&&choice===o.id?", your guess":""));
 }
 $("meaning").innerHTML=M.WORDS.map((ws,ch)=>'<div><strong>'+(ch===0?"Lumen":"Echo")+'</strong>'+ws.map((word,i)=>'<p><b>'+word+'</b> → '+M.meanings(maps,ch,i).map(v=>ch===0?M.SHAPES[v]:(v+1)+" beat"+(v?"s":"")).join(" / ")+'</p>').join("")+'</div>').join("");
}
function calibrate(id){
 const s=M.observe(w,id);
 if(!samples.some(x=>x.id===id)){samples.push(s);status(label(id)+": Lumen says “"+str(0,s.words[0])+"”; Echo says “"+str(1,s.words[1])+"”." );}
 else status("Already recorded: "+str(0,s.words[0])+" / "+str(1,s.words[1])+". No extra evidence.");
 render();
}
function finish(id){
 const possible=M.possible(M.infer(samples),clues);choice=id;mode="done";
 const actual=label(target);status(id===null?"Actual stone: "+actual+". You declined to guess with "+possible.length+" compatible possibilities.":id===target?"Correct: "+actual+". "+(possible.length===1?"The evidence uniquely identified it.":"Your guess was lucky or informed, but "+possible.length+" stones were still compatible."):"Actual stone: "+actual+". Your guess was "+label(id)+". "+(possible.includes(id)?"It was compatible, but not the actual stone.":"It contradicted the words and observations."));
 render();$("return").focus?.();
}
$("begin").addEventListener("click",()=>{target=w.deck[round%16];round++;clues=[null,null];choice=null;mode="blind";status("An unseen stone has been chosen. Ask for one or both words.");render();$("ask0").focus?.();});
for(let ch=0;ch<2;ch++)$("ask"+ch).addEventListener("click",()=>{if(mode!=="blind"||clues[ch]!==null)return;clues[ch]=M.observe(w,target).words[ch];status((ch===0?"Lumen":"Echo")+" says “"+str(ch,clues[ch])+"”.");render();});
$("abstain").addEventListener("click",()=>{if(mode==="blind")finish(null);});
$("return").addEventListener("click",()=>{mode="calibrate";target=null;choice=null;clues=[null,null];status("Back at the shared table. The previous trial did not teach the dictionary automatically.");render();buttons[0].focus?.();});
$("fresh").addEventListener("click",()=>{if(!window.confirm("Start a different dictionary and clear this notebook?"))return;seed=(seed+1)>>>0;w=M.world(seed);samples=[];round=0;mode="calibrate";target=null;clues=[null,null];choice=null;status("A new encounter. No words observed.");render();});
render();
