"use strict";
const M=RoadModel,$=id=>document.getElementById(id);
let flow=[2000,2000,0],open=false;
const format=n=>n===null?"Closed":n.toLocaleString("en-US",{maximumFractionDigits:2});
const signed=n=>n===0?"0.00":(n>0?"+":"−")+Math.abs(n).toFixed(2);
const say=text=>$("log").textContent=text;
function render(){
 const s=M.evaluate(flow,open);
 for(let i=0;i<3;i++){
   $("f"+i).textContent=flow[i].toLocaleString("en-US");
   $("c"+i).textContent=format(s.costs[i]);
   $("bar"+i).style.width=(flow[i]/M.TOTAL*100)+"%";
 }
 const minutes=[s.roads[0]/100,45,45,s.roads[3]/100,0];
 for(let i=0;i<5;i++){
   const closed=i===4&&!open;
   $("r"+i).setAttribute("stroke-width",closed?1.3:2+s.roads[i]/M.TOTAL*11);
   $("r"+i).setAttribute("opacity",closed?0.35:0.9);
   $("r"+i).setAttribute("stroke-dasharray",closed?"4 5":"none");
   $("t"+i).textContent=closed?"closed":format(minutes[i])+" min";
 }
 $("mean").textContent=s.mean.toFixed(2);$("delta").textContent=signed(s.mean-65);
 $("gap").textContent=s.gap===0?"No individual incentive to switch":format(s.gap)+" min individual incentive gap";
 $("gapText").textContent=s.gap===0?"At these flows, no infinitesimal traveler has a cheaper available route.":"The longest used route exceeds the cheapest available route at current flows.";
 $("bridge").textContent=open?"Close the shortcut":"Open the shortcut";
 $("bridge").setAttribute("aria-pressed",String(open));
 for(const id of ["from","to"]){const select=$(id);select.options[2].disabled=!open;if(!open&&select.value==="2")select.value=id==="from"?"0":"1";}
 $("move").disabled=!M.transfer(flow,open,Number($("from").value),Number($("to").value));
 const movable=Boolean(M.greedyStep(flow,open));$("self").disabled=!movable;$("ten").disabled=!movable;
 $("bestContext").textContent=open?"The search includes all three routes.":"The search includes the two available routes.";
}
$("to").value="1";
$("from").addEventListener("change",render);$("to").addEventListener("change",render);
$("bridge").addEventListener("click",()=>{
 if(open){const redistributed=flow[2];flow=M.closeBridge(flow);open=false;say(redistributed?redistributed.toLocaleString("en-US")+" shortcut commuters were redistributed as evenly as possible to North and South.":"Shortcut closed. No commuters needed to move.");}
 else{open=true;say("The new road is open. No one has changed routes yet. Compare the available journey times.");}
 render();
});
$("move").addEventListener("click",()=>{
 const a=Number($("from").value),b=Number($("to").value),next=M.transfer(flow,open,a,b);
 if(!next)return;
 const old=M.evaluate(flow,open).costs[a],now=M.evaluate(next,open).costs[b];flow=next;
 say("Moved 50: "+M.ROUTES[a]+" → "+M.ROUTES[b]+". Their journey changed from "+format(old)+" to "+format(now)+" minutes.");render();
});
function choose(max){
 const start=M.evaluate(flow,open).mean;let steps=0,last=null;
 while(steps<max){const move=M.greedyStep(flow,open);if(!move)break;flow=move.flow;last=move;steps++;}
 if(last)say((steps*M.BATCH).toLocaleString("en-US")+" traveler-moves across "+steps+" group"+(steps===1?"":"s")+". Last: "+M.ROUTES[last.from]+" → "+M.ROUTES[last.to]+", saving "+format(last.improvement)+" min for that group. City average: "+start.toFixed(2)+" → "+M.evaluate(flow,open).mean.toFixed(2)+" min.");
 else say("No 50-person move improves the movers' own journey.");
 render();
}
$("self").addEventListener("click",()=>choose(1));$("ten").addEventListener("click",()=>choose(10));
$("best").addEventListener("click",()=>{const best=M.bestSystem(open);flow=best.flow;say("Coordinated minimum: "+best.mean.toFixed(4)+" minutes per commuter. This minimizes total time, not each person's incentive to switch.");render();});
$("reset").addEventListener("click",()=>{flow=[2000,2000,0];open=false;$("from").value="0";$("to").value="1";say("Morning reset to two equally used routes.");render();});
render();
