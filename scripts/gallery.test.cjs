const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {catalog,regenerate}=require('./update-gallery.cjs');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),entries=catalog(html);
test('static room directory matches every exhibit and is current',()=>{
 assert.equal(regenerate(html),html);
 const nav=html.match(/<nav class="directory"[\s\S]*?<\/nav>/)[0];
 const links=[...nav.matchAll(/href="(experiments\/[^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(links,entries.map(e=>e.link).reverse());
 assert.equal((nav.match(/ · Latest/g)||[]).length,1);
});
test('exhibit, gallery and README destinations exist and cover the same rooms',()=>{
 const docs=fs.readFileSync(path.join(root,'README.md'),'utf8');
 for(const r of entries){assert.ok(fs.statSync(path.join(root,r.link)).isFile());assert.ok(docs.includes(']('+r.link.replace('index.html','')+')'),r.link);}
 const expected=fs.readdirSync(path.join(root,'experiments'),{withFileTypes:true}).filter(d=>d.isDirectory()&&fs.existsSync(path.join(root,'experiments',d.name,'index.html'))).map(d=>'experiments/'+d.name+'/index.html').sort();
 assert.deepEqual(entries.map(e=>e.link).sort(),expected);
});
test('directory rejects duplicate or malformed exhibit metadata',()=>{
 assert.throws(()=>catalog(html.replace('Experiment 002 ·','Experiment 001 ·')));
 assert.throws(()=>catalog(html.replace('href="experiments/afterlight/index.html">Enter Afterlight','href="missing.html">Enter Afterlight')));
});
test('all directory links are native, with no script needed to browse',()=>{
 assert.ok(html.includes('id="directory"')&&html.includes('id="exhibits"'));
 assert.match(html,/<a href="#exhibits">Browse the illustrated gallery/);
 assert.match(html,/<a href="#directory">↑ Back to the room directory/);
 assert.doesNotMatch(html,/<script\b/i);
});
