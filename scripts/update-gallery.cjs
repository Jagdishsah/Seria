// Build-time only: the published directory remains ordinary HTML, with no runtime scripts.
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const start='<!-- gallery-directory:start -->',end='<!-- gallery-directory:end -->';
function catalog(html){
  const entries=[...html.matchAll(/<article class="exhibit">([\s\S]*?)<\/article>/g)].map(([,article])=>{
    const label=article.match(/<span class="eyebrow">Experiment (\d{3}) · ([^<]+)<\/span>/);
    const title=article.match(/<h2>([^<]+)<\/h2>/);
    const link=article.match(/<a class="button" href="(experiments\/[a-z0-9-]+\/index\.html)">/);
    if(!label||!title||!link)throw new Error('Incomplete experiment exhibit');
    return {number:label[1],topic:label[2],title:title[1],link:link[1]};
  });
  if(!entries.length)throw new Error('Empty gallery');
  if(new Set(entries.map(e=>e.number)).size!==entries.length||new Set(entries.map(e=>e.link)).size!==entries.length)throw new Error('Duplicate number or experiment link');
  if(entries.some((e,i)=>Number(e.number)!==i+1))throw new Error('Exhibits must retain consecutive chronological numbering');
  return entries;
}
function directory(entries){
  return [
    start,'<nav class="directory" aria-labelledby="directory-title" id="directory">',
    '<div class="directory-header"><div><p class="eyebrow">The rooms · newest first</p><h2 id="directory-title">Find an experiment.</h2></div><a href="#exhibits">Browse the illustrated gallery ↓</a></div>',
    '<p class="directory-intro">Enter a room directly, or wander through the exhibits below.</p>',
    '<ol class="directory-list" reversed>',
    ...entries.slice().reverse().map((e,i)=>'<li><a href="'+e.link+'"><span class="room-number" aria-hidden="true">'+e.number+'</span><span class="room-info"><strong>'+e.title+'</strong><span>'+e.topic+(i===0?' · Latest':'')+'</span></span><span aria-hidden="true" class="room-arrow">↗</span></a></li>'),
    '</ol></nav>',end].join('\n');
}
function regenerate(html){
  const startIndex=html.indexOf(start),endIndex=html.indexOf(end);
  if(startIndex===-1||endIndex<=startIndex||html.indexOf(start,startIndex+1)!==-1||html.indexOf(end,endIndex+1)!==-1)throw new Error('Expected exactly one directory region');
  return html.slice(0,startIndex)+directory(catalog(html))+html.slice(endIndex+end.length);
}
if(require.main===module){
  const file=path.join(root,'index.html'),before=fs.readFileSync(file,'utf8'),after=regenerate(before);
  if(process.argv.includes('--check')){if(before!==after){console.error('Gallery directory is stale; run node scripts/update-gallery.cjs');process.exitCode=1;}else console.log('Gallery directory is current');}
  else if(before!==after)fs.writeFileSync(file,after);
}
module.exports={catalog,directory,regenerate};
