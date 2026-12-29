'use strict';
const PROJECTS=[
{kind:'systems',name:'NEPSE Floorsheet Archive',status:'Active',because:'A market without an accessible API should not prevent independent research.',view:'Make the source of a number inspectable, not merely impressive.',url:'https://github.com/jagdishsah126/nepse-floorsheet-archive'},
{kind:'systems',name:'Canteen',status:'Active',because:'A real hostel billing problem, solved on a phone without a server.',view:'An ordinary daily problem is a worthy engineering problem.',url:'https://canteen-wrc.vercel.app/'},
{kind:'systems',name:'Vedetta',status:'Active',because:'Understand the machine before asking it to do more.',view:'Make constraints visible instead of treating them as inconveniences.',url:'https://github.com/jagdishsah126/Vedetta'},
{kind:'systems',name:'Linux Data Monitor',status:'Active',because:'Know what uses network data without adding another heavy monitoring service.',view:'The best tool often consumes the least of what it measures.',url:'https://github.com/jagdishsah126/Linux_Data_Monitor'},
{kind:'systems',name:'MD File Reader',status:'Completed',because:'Read a simple text document without launching a heavy application.',view:'A tiny improvement repeated every day becomes significant.',url:'https://github.com/jagdishsah126/MD_File_Reader'},
{kind:'markets',name:'Broker Flow Visualizer',status:'Active',because:'Make raw floorsheet data easier to ask questions of.',view:'Broker activity suggests patterns; it does not establish future prices.',url:'https://jagdishsah126.github.io/nepse-floorsheet-archive-Visual/'},
{kind:'markets',name:'Risk before entry',status:'Published method',because:'A trading hypothesis should specify evidence, liquidity and the risk of being wrong.',view:'Preserve failed calls alongside successes. A journal is more valuable than hindsight.',url:'https://jagdishsah.com.np/topics/nepse-strategy/'},
{kind:'imagination',name:'Project Zara',status:'Active',because:'An imaginative interface can embody memory, conversation and companionship.',view:'Software can be an artistic medium without needing a commercial use.',url:'https://project.myzara.us.ci/'},
{kind:'imagination',name:'The Moon',status:'Active',because:'A poem made interactive, where distance and uncertainty become part of the experience.',view:'Not everything beautiful needs an explanation. Leave the original untouched.',url:'https://moon.jagdishsah.com.np/'},
{kind:'imagination',name:'Warp Drive',status:'Active',because:'The freedom to explore an imagined universe, built with browser primitives.',view:'Play is a legitimate way to learn what software can do.',url:'https://warp-drive.myzara.us.ci/'},
{kind:'questions',name:'Human and agent',status:'Open question',because:'What happens when a person directs an AI to create beyond a predefined task?',view:'Creative freedom and responsibility should grow together.',url:'https://jagdishsah.com.np/about/'},
{kind:'questions',name:'The evidence habit',status:'Open question',because:'How do we know when a strong conviction is really a justified one?',view:'Carry intellectual honesty across engineering, markets and the personal world.',url:'https://jagdishsah.com.np/topics/life/'}
];
const TIMELINE=[
['Origins','Bishnupur, Siraha','Home, language, culture and family are the point of departure, not a footnote.','Public account'],
['Early years','Bardiya','Learning to question the world through his father’s science teaching.','Public account'],
['2022','School in Mirchaiya','Completes SEE at Sagarmatha HSS. The portfolio describes a strong science and mathematics foundation.','Public account'],
['2022–24','Kathmandu valley','+2 Science at Prasadi Academy; the Nepal Mobile Store project becomes an early software milestone.','Public account'],
['2025–26','Engineering in Pokhara','Begins BCT at IOE WRC, builds hostel tools, market pipelines and Linux utilities.','Public account'],
['2026','Four digital identities','Separates formal projects, personal history, market research and AI-driven creative experiments.','Public account'],
['29 Dec 2026','First Light','Seria imagines a website as something more than a professional portfolio. This edition begins.','This project'],
['2035','A blank chapter','The future edition is not written yet.','Open']
];
const QUESTIONS=[
'What would you build if nobody could see who built it?',
'What do you want to understand rather than possess?',
'Which belief would you be willing to leave behind if the evidence changed?',
'Can an unfinished thing still be a complete experience?',
'If your work survived you, what would you hope it said about you?',
'What is worth keeping even when it cannot be measured?',
'When a tool gives you freedom, what will you choose to do with it?'
];
const TYPES=['Idea','Build','Failure','Market hypothesis','Question','Reflection'];
const KEY='afterlight.entries.v1';
function validEntry(e){
return !!e&&typeof e.id==='string'&&e.id.length>0&&e.id.length<=200&&typeof e.title==='string'&&e.title.trim().length>0&&e.title.length<=120&&TYPES.includes(e.kind)&&typeof e.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&!isNaN(Date.parse(e.date))&&new Date(e.date).toISOString().slice(0,10)===e.date&&typeof e.body==='string'&&e.body.trim().length>0&&e.body.length<=8000&&typeof e.evidence==='string'&&e.evidence.length<=4000&&(e.kind!=='Market hypothesis'||e.evidence.trim().length>0);
}
function normalizeSnapshot(data){
if(!data||data.format!=='afterlight-v1'||!Array.isArray(data.entries)||data.entries.length>500||!data.entries.every(validEntry))throw Error('This is not a valid Afterlight snapshot.');
const ids=new Set();return data.entries.map(e=>{if(ids.has(e.id))throw Error('Snapshot contains duplicate entry IDs.');ids.add(e.id);return {id:e.id,title:e.title,kind:e.kind,date:e.date,body:e.body,evidence:e.evidence};});
}
function mergeEntries(existing,incoming){const next=new Map(existing.map(e=>[e.id,e]));let added=0;for(const e of incoming){if(next.has(e.id)){if(JSON.stringify(next.get(e.id))!==JSON.stringify(e))throw Error('An imported entry conflicts with a local entry. Export a backup and resolve it before importing.');continue;}next.set(e.id,e);added++;}if(next.size>500)throw Error('Notebook limit is 500 entries. Export and archive older entries.');return {entries:[...next.values()],added};}
function selectEntries(entries,kind,query){let q=query.trim().toLowerCase();return entries.filter(e=>(kind==='All'||e.kind===kind)&&[e.title,e.body,e.evidence,e.date].join(' ').toLowerCase().includes(q)).sort((a,b)=>b.date.localeCompare(a.date));}
function localDate(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');}
const DRAFT_FIELDS=['title','kind','date','body','evidence'];
function draftChanged(current,baseline){return DRAFT_FIELDS.some(field=>current[field]!==baseline[field]);}
if(typeof module!=='undefined')module.exports={draftChanged,validEntry,normalizeSnapshot,mergeEntries,selectEntries,localDate,PROJECTS,QUESTIONS};
if(typeof document!=='undefined'){
const $=id=>document.getElementById(id);
const node=(tag,cls,text)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
let active='all',entries=[],editing=null,questionIndex=0,storageOk=true,baseline=null;
try{const raw=localStorage.getItem(KEY);if(raw)entries=normalizeSnapshot({format:'afterlight-v1',entries:JSON.parse(raw)});}catch(e){storageOk=false;$('formNotice').textContent='Local storage is unavailable or invalid. Export any new notes before closing.';}
function persist(next){try{if(!storageOk)throw Error('unavailable');localStorage.setItem(KEY,JSON.stringify(next));entries=next;return true;}catch(e){entries=next;storageOk=false;return false;}}
function renderProjects(kind='all'){
active=kind;const list=kind==='all'?PROJECTS:PROJECTS.filter(p=>p.kind===kind);
document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===kind)));document.querySelectorAll('.planet').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)));
$('cards').replaceChildren(...list.map((p,i)=>{let c=node('article','card');let top=node('div','top');top.append(node('span','num',String(PROJECTS.indexOf(p)+1).padStart(2,'0')),node('span','tag',p.status));let h=node('h3','',p.name),b=node('p','',p.because),v=node('p','distinction',p.view),a=node('a','','Open source / original ↗');a.href=p.url;a.target='_blank';a.rel='noopener noreferrer';c.append(top,h,b,v,a);return c;}));}
for(const [val,label] of [['all','Every orbit'],['systems','Systems'],['markets','Markets'],['imagination','Imagination'],['questions','Questions']]){let b=node('button','',label);b.dataset.filter=val;b.type='button';b.addEventListener('click',()=>renderProjects(val));$('filters').append(b);}
document.querySelectorAll('.planet').forEach(b=>b.addEventListener('click',()=>{renderProjects(b.dataset.kind);$('constellation').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}));
for(let i=0;i<77;i++){let s=document.createElementNS('http://www.w3.org/2000/svg','circle');s.setAttribute('cx',(17+i*137.51)%400);s.setAttribute('cy',(43+i*89.77)%400);s.setAttribute('r',i%7===0?1.5:.6);s.setAttribute('class','spark');$('sparks').append(s);}
renderProjects();
for(const [date,title,body,tag] of TIMELINE){let a=node('div','date',date),b=node('article','event');b.append(node('h3','',title),node('p','',body),node('span','tag',tag));$('timeline').append(a,b);}
$('question').textContent=QUESTIONS[0];$('nextQuestion').addEventListener('click',()=>{questionIndex=(questionIndex+1)%QUESTIONS.length;$('question').textContent=QUESTIONS[questionIndex];});
function readDraft(){return {title:$('entryTitle').value,kind:$('kind').value,date:$('entryDate').value,body:$('entryBody').value,evidence:$('evidence').value};}
function isDirty(){return baseline!==null&&draftChanged(readDraft(),baseline);}
function allowDiscard(){return !isDirty()||confirm('Discard your unsaved changes?');}
function resetForm(){editing=null;$('entryForm').reset();$('entryDate').value=localDate();$('saveEntry').textContent='Save local entry';$('cancelEdit').hidden=true;$('evidence').required=false; $('evidenceLabel').firstChild.textContent='Evidence or what would change your mind';baseline=readDraft();}
function renderEntries(){const found=selectEntries(entries,$('entryFilter').value,$('entrySearch').value);$('entryList').replaceChildren();if(!found.length){$('entryList').append(node('p','empty',entries.length?'No entries match.':'There is nothing here yet. This part belongs to you.'));return;}for(const e of found){let el=node('article','entry');el.append(node('div','meta',e.date+' · '+e.kind),node('h4','',e.title),node('div','body',e.body));if(e.evidence)el.append(node('div','body','Evidence / falsifier: '+e.evidence));let edit=node('button','','Edit'),del=node('button','danger','Delete'),tools=node('div','tools');edit.type=del.type='button';edit.addEventListener('click',()=>{if(!allowDiscard())return;editing=e.id;$('entryTitle').value=e.title;$('kind').value=e.kind;$('entryDate').value=e.date;$('entryBody').value=e.body;$('evidence').value=e.evidence;$('evidence').required=e.kind==='Market hypothesis';$('saveEntry').textContent='Update entry';$('cancelEdit').hidden=false;baseline=readDraft();$('entryTitle').focus();});del.addEventListener('click',()=>{if(!confirm(editing===e.id&&isDirty()?'Delete this local entry and discard its unsaved changes?':'Delete this local entry? Export a backup first if needed.'))return;const ok=persist(entries.filter(x=>x.id!==e.id));if(editing===e.id)resetForm();$('formNotice').textContent=ok?'Entry deleted.':'Entry deleted for this session only.';renderEntries();});tools.append(edit,del);el.append(tools);$('entryList').append(el);}}
resetForm();$('kind').addEventListener('change',()=>{$('evidence').required=$('kind').value==='Market hypothesis';});
$('entryForm').addEventListener('submit',ev=>{ev.preventDefault();let e={id:editing||((globalThis.crypto?.randomUUID?.())??(Date.now()+'-'+Math.random().toString(36).slice(2))),title:$('entryTitle').value.trim(),kind:$('kind').value,date:$('entryDate').value,body:$('entryBody').value.trim(),evidence:$('evidence').value.trim()};if(!validEntry(e)){$('formNotice').textContent='Please enter valid text, a date, and evidence for market hypotheses.';return;}if(!editing&&entries.length>=500){$('formNotice').textContent='Notebook limit reached. Export before deleting older entries.';return;}let next=editing?entries.map(x=>x.id===editing?e:x):[...entries,e];const ok=persist(next);resetForm();$('formNotice').textContent=ok?'Saved on this device.':'Saved for this session only. Export before closing.';renderEntries();});
$('cancelEdit').addEventListener('click',()=>{if(allowDiscard())resetForm();});$('entrySearch').addEventListener('input',renderEntries);$('entryFilter').addEventListener('change',renderEntries);
$('keepQuestion').addEventListener('click',()=>{if(!allowDiscard())return;resetForm();$('kind').value='Question';$('entryTitle').value=QUESTIONS[questionIndex];$('entryBody').value=QUESTIONS[questionIndex];$('entryTitle').focus();});
$('export').addEventListener('click',()=>{let snapshot={format:'afterlight-v1',edition:'2026-12-29 First Light',exportedAt:new Date().toISOString(),entries};let a=node('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot,null,2)],{type:'application/json'}));a.download='afterlight-'+localDate()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);$('archiveNotice').textContent='Snapshot exported.';});
$('import').addEventListener('click',()=>$('importFile').click());$('importFile').addEventListener('change',async()=>{let f=$('importFile').files[0];if(!f)return;try{if(f.size>7_000_000)throw Error('Snapshot is too large.');let incoming=normalizeSnapshot(JSON.parse(await f.text()));let result=mergeEntries(entries,incoming);let ok=persist(result.entries);renderEntries();$('archiveNotice').textContent=result.added+' entries imported. '+(ok?'Saved locally.':'Export before closing; storage unavailable.');}catch(e){$('archiveNotice').textContent=e.message||'Import failed.';}finally{$('importFile').value='';}});
renderEntries();
window.addEventListener('beforeunload',event=>{if(isDirty()){event.preventDefault();event.returnValue='';}});
}
