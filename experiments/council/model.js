(function(root){
'use strict';
const names=Object.freeze(['A','B','C']);
const orders=Object.freeze(['ABC','ACB','BAC','BCA','CAB','CBA']);
const agendas=Object.freeze(['AB','BC','CA']);
const presets=Object.freeze({cycle:Object.freeze([5,0,0,4,4,0]),consensus:Object.freeze([6,4,1,0,1,0]),tie:Object.freeze([4,0,0,4,4,0]),deadlock:Object.freeze([1,0,0,0,0,1]),empty:Object.freeze([0,0,0,0,0,0])});
function validate(counts){if(!Array.isArray(counts)||counts.length!==6||counts.some(n=>!Number.isInteger(n)||n<0||n>20))throw new RangeError('Six integer bloc counts from 0 to 20 required');}
function tally(counts){
 validate(counts);
 const total=counts.reduce((a,b)=>a+b,0);
 const matrix=Object.fromEntries(names.map(a=>[a,Object.fromEntries(names.map(b=>[b,0]))]));
 const plurality={A:0,B:0,C:0},borda={A:0,B:0,C:0};
 orders.forEach((o,i)=>{
   plurality[o[0]]+=counts[i];
   for(let j=0;j<3;j++){borda[o[j]]+=(2-j)*counts[i];for(let k=j+1;k<3;k++)matrix[o[j]][o[k]]+=counts[i];}
 });
 const top=scores=>total?names.filter(n=>scores[n]===Math.max(...Object.values(scores))):[];
 const condorcet=total?names.filter(a=>names.every(b=>a===b||matrix[a][b]>matrix[b][a])):[];
 const cycle=total>0&&agendas.every(([a,b])=>matrix[a][b]>matrix[b][a])?'ABC':total>0&&agendas.every(([a,b])=>matrix[b][a]>matrix[a][b])?'ACB':null;
 return {total,matrix,plurality,borda,pluralityWinners:top(plurality),bordaWinners:top(borda),condorcet,cycle};
}
function agenda(counts,pair){
 if(!agendas.includes(pair))throw new RangeError('Unknown agenda');
 const t=tally(counts),[a,b]=pair,other=names.find(x=>x!==a&&x!==b);
 if(!t.total)return {pair,other,branches:[],winners:[]};
 const duel=(x,y)=>t.matrix[x][y]===t.matrix[y][x]?[x,y]:t.matrix[x][y]>t.matrix[y][x]?[x]:[y];
 const branches=duel(a,b).map(first=>({first,other,votes:[t.matrix[first][other],t.matrix[other][first]],winners:duel(first,other)}));
 return {pair,other,branches,winners:names.filter(n=>branches.some(branch=>branch.winners.includes(n)))};
}
const api={names,orders,agendas,presets,tally,agenda};
if(typeof module==='object'&&module.exports)module.exports=api;else root.CouncilModel=api;
})(typeof globalThis==='object'?globalThis:this);
