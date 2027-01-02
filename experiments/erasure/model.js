(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Erasure = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const source = "At last I understood that the house could keep its light without me. I had said, more than once, I would stay until the garden learned to bloom again. There was no promise that it would. Some evenings I counted the windows and called the empty ones a kind of waiting. Some mornings I counted the roads and called the open ones a kind of permission. Nothing outside the gate had changed. I was still free to close the door, and I was still free to open it.";
  const parts = Object.freeze(source.match(/[A-Za-z]+|[^A-Za-z]+/g));
  const words = Object.freeze(parts.filter(p => /^[A-Za-z]+$/.test(p)));
  function normalize(state) {
    const valid = id => Number.isInteger(id) && id >= 0 && id < words.length;
    const chosen = [...new Set(state.chosen.filter(valid))].sort((a,b)=>a-b);
    const set = new Set(chosen);
    return { chosen, breaks: [...new Set(state.breaks.filter(id=>set.has(id)))].sort((a,b)=>a-b) };
  }
  const empty = () => ({chosen:[],breaks:[]});
  function toggle(state, id) {
    if (!Number.isInteger(id) || id < 0 || id >= words.length) return normalize(state);
    const next = normalize(state);
    if (next.chosen.includes(id)) {
      next.chosen = next.chosen.filter(w=>w!==id);
      next.breaks = next.breaks.filter(w=>w!==id);
    } else next.chosen.push(id);
    return normalize(next);
  }
  function breakAfter(state,id) {
    const next = normalize(state);
    if (next.chosen.includes(id)) {
      next.breaks = next.breaks.includes(id) ? next.breaks.filter(w=>w!==id) : [...next.breaks,id];
    }
    return normalize(next);
  }
  function read(state) {
    const {chosen,breaks}=normalize(state), ends=new Set(breaks), lines=[];
    let line=[];
    chosen.forEach(id => {
      line.push(words[id]);
      if (ends.has(id)) { lines.push(line.join(" ")); line=[]; }
    });
    if(line.length) lines.push(line.join(" "));
    return lines.join("\n");
  }
  // Every phrase must exist contiguously in the original text after the preceding phrase.
  function compose(lines) {
    let cursor=0;const chosen=[],breaks=[];
    for (const line of lines) {
      for (const phrase of line) {
        const tokens=phrase.split(" ");
        let at=cursor;
        while(at<words.length && !tokens.every((word,j)=>words[at+j]===word)) at++;
        if(at===words.length) throw new Error("Invalid source phrase: "+phrase);
        tokens.forEach((_,j)=>chosen.push(at+j));
        cursor=at+tokens.length;
      }
      breaks.push(chosen[chosen.length-1]);
    }
    return normalize({chosen,breaks:breaks.slice(0,-1)});
  }
  const presets=Object.freeze({
    room:()=>compose([["I would stay"],["until the garden learned to bloom again"],["the windows","a kind of waiting"],["I was still free to close the door"]]),
    road:()=>compose([["I understood"],["the house could keep its light without me"],["I counted the roads","a kind of permission"],["I was still free to open it"]])
  });
  return Object.freeze({source,parts,words,empty,normalize,toggle,breakAfter,read,compose,presets});
});
