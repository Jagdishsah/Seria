'use strict';
// Extended Hamming (8,4), even parity, positions 1,2,4 and 8 reserved.
(function(root){
  const data=[3,5,6,7], groups=[[1,3,5,7],[2,3,6,7],[4,5,6,7],[1,2,3,4,5,6,7,8]];
  const check=(bits)=>{if(!Array.isArray(bits)||bits.length!==8||bits.some(b=>b!==0&&b!==1))throw new TypeError('Expected exactly eight binary bits');return bits};
  function parity(bits,positions){return positions.reduce((x,p)=>x^bits[p-1],0)}
  function valueOf(bits){check(bits);return data.reduce((n,p)=>2*n+bits[p-1],0)}
  function encode(value){
    if(!Number.isInteger(value)||value<0||value>15)throw new RangeError('Expected 0–15');
    const bits=Array(8).fill(0);
    data.forEach((p,i)=>{bits[p-1]=(value>>(3-i))&1});
    [1,2,4].forEach((p,i)=>{bits[p-1]=parity(bits,groups[i])});
    bits[7]=parity(bits,groups[3]);return bits
  }
  function decode(received){
    check(received);const checks=groups.map(g=>parity(received,g));
    const syndrome=checks[0]+2*checks[1]+4*checks[2],overall=checks[3];
    if(syndrome!==0&&overall===0)return {checks,syndrome,overall,state:'held',position:null,bits:null,value:null};
    const position=overall?(syndrome||8):null;
    const bits=received.slice();if(position)bits[position-1]^=1;
    return {checks,syndrome,overall,state:position?'corrected':'clear',position,bits,value:valueOf(bits)}
  }
  function corrupt(bits,positions){
    check(bits);if(!Array.isArray(positions)||new Set(positions).size!==positions.length||positions.some(p=>!Number.isInteger(p)||p<1||p>8))throw new RangeError('Unique bit positions 1–8 required');
    const result=bits.slice();positions.forEach(p=>result[p-1]^=1);return result
  }
  function distance(a,b){check(a);check(b);return a.reduce((n,v,i)=>n+(v!==b[i]?1:0),0)}
  const api={encode,decode,corrupt,distance,valueOf,data:Object.freeze(data.slice()),groups:Object.freeze(groups.map(g=>Object.freeze(g.slice())))};
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.LetterCodec=api
})(typeof globalThis==='object'?globalThis:this)
