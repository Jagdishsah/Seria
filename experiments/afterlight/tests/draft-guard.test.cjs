const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
class Element{
 constructor(tag='div'){this.tag=tag;this.value='';this.children=[];this.handlers={};this.firstChild={textContent:''};this.dataset={};}
 append(...children){this.children.push(...children)} replaceChildren(...children){this.children=children}
 addEventListener(event,fn){(this.handlers[event]??=[]).push(fn)} click(){for(const f of this.handlers.click??[])f({preventDefault(){}})}
 setAttribute(){} focus(){}
}
function setup(){
const els=new Map(),get=id=>{if(!els.has(id))els.set(id,new Element());return els.get(id)},buttons=()=>get('entryList').children.map(el=>el.children.at(-1).children);
get('entryForm').reset=()=>{for(const id of ['entryTitle','entryBody','entryDate','evidence'])get(id).value='';get('kind').value='Idea'};
get('entryFilter').value='All';let allow=false,calls=[];
const records=[{id:'a',title:'First saved',kind:'Idea',date:'2026-12-29',body:'a body',evidence:''},{id:'b',title:'Second saved',kind:'Build',date:'2026-12-28',body:'b body',evidence:''}];
const context={document:{getElementById:get,createElement:t=>new Element(t),createElementNS:(ns,t)=>new Element(t),querySelectorAll:()=>[]},window:{addEventListener(){}},localStorage:{getItem:()=>JSON.stringify(records),setItem(){}},confirm:s=>{calls.push(s);return allow},console,Date,Math,JSON};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../app.js'),'utf8'),context);
return {get,buttons,calls,allow(v){allow=v}};
}
test('editing a different entry protects a dirty draft when declined and loads it when accepted',()=>{
const x=setup();x.buttons()[0][0].click();assert.equal(x.calls.length,0);x.get('entryBody').value='unsaved distinctive words';x.buttons()[1][0].click();assert.equal(x.calls.length,1);assert.equal(x.get('entryTitle').value,'First saved');assert.equal(x.get('entryBody').value,'unsaved distinctive words');x.allow(true);x.buttons()[1][0].click();assert.equal(x.get('entryTitle').value,'Second saved');assert.equal(x.get('entryBody').value,'b body');});
test('Cancel and Keep question also protect dirty drafts, while clean edits need no prompt',()=>{
const x=setup();x.buttons()[0][0].click();x.buttons()[1][0].click();assert.equal(x.calls.length,0);x.get('entryDate').value='2026-12-27';x.get('cancelEdit').click();assert.equal(x.get('entryTitle').value,'Second saved');x.get('keepQuestion').click();assert.equal(x.calls.length,2);assert.equal(x.get('entryDate').value,'2026-12-27');x.allow(true);x.get('keepQuestion').click();assert.equal(x.get('kind').value,'Question');assert.match(x.get('entryBody').value,/What would you build/);});
