const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');const path=require('node:path');
(async()=>{const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});try{const context=await browser.newContext({viewport:{width:1280,height:800},offline:true});const page=await context.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
assert.equal(await page.locator('#cards article').count(),12);await page.locator('.planet[data-kind="markets"]').click();assert.equal(await page.locator('#cards article').count(),2);
await page.locator('#nextQuestion').click();const question=await page.locator('#question').textContent();await page.locator('#keepQuestion').click();assert.equal(await page.locator('#entryTitle').inputValue(),question);await page.locator('#saveEntry').click();assert.equal(await page.locator('#entryList article').count(),1);await page.reload();assert.equal(await page.locator('#entryList article').count(),1);
await page.locator('#entryList').getByRole('button',{name:'Edit'}).click();await page.locator('#entryTitle').fill('Smoke test edited');await page.locator('#saveEntry').click();assert.equal(await page.locator('#entryList h4').textContent(),'Smoke test edited');
let downloadP=page.waitForEvent('download');await page.locator('#export').click();const download=await downloadP;const file=await download.path();assert.ok(file);page.on('dialog',d=>d.accept());await page.locator('#entryList').getByRole('button',{name:'Delete'}).click();assert.equal(await page.locator('#entryList article').count(),0);await page.locator('#importFile').setInputFiles(file);await page.locator('#entryList article').waitFor();assert.equal(await page.locator('#entryList article').count(),1);
await page.locator('#entrySearch').fill('absent');assert.equal(await page.locator('#entryList article').count(),0);await page.locator('#entrySearch').clear();
await page.setViewportSize({width:390,height:844});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'mobile layout must not overflow');
assert.deepEqual(errors,[]);console.log('PASS: offline file entry, constellation, questions, create/edit/persist/search/delete, JSON round trip, mobile overflow, no uncaught errors.');

}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
