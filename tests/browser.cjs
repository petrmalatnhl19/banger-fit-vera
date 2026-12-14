'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');
const url=process.env.APP_URL||'http://127.0.0.1:8765/';
(async()=>{
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
 const page=await context.newPage();page.setDefaultTimeout(15000);
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
 let count=0;
 const check=async(name,fn)=>{await fn();count++;console.log('PASS',name)};
 const nav=key=>page.locator('nav [data-page="'+key+'"]').click();
 const act=key=>page.locator('[data-act="'+key+'"]').click();
 const text=async(selector)=>await page.locator(selector).innerText();
 try{
  await check('startup and all five navigation tabs',async()=>{await page.goto(url);await page.locator('main h1').waitFor();assert.equal(await page.locator('nav button').count(),5);for(const k of ['train','plan','progress','profile','today']){await nav(k);assert.ok(await text('main h1'));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'horizontal overflow '+k)}});
  await check('profile and plan persist after reload',async()=>{await nav('profile');await page.locator('[name=name]').fill('Test');await page.locator('[name=duration]').selectOption('5');await page.locator('#profileform button[type=submit]').click();await nav('plan');await page.locator('[name=day0]').selectOption('walk');await page.locator('#scheduleform button[type=submit]').click();assert.match(await text('#schedule-status'),/Plán uložen/);await page.reload();await nav('plan');assert.equal(await page.locator('[name=day0]').inputValue(),'walk');await nav('profile');assert.equal(await page.locator('[name=name]').inputValue(),'Test')});
  await check('journal entry and reflection',async()=>{await nav('today');await act('page:habits');await page.locator('[name=mood]').selectOption('good');await page.locator('[name=sleep]').selectOption('rested');await page.locator('[name=note]').fill('Testovací poznámka');await page.locator('#journalform button[type=submit]').click();assert.match(await text('#journal-status'),/Záznam uložen/);await nav('progress');await act('period:all');assert.match(await text('main'),/Testovací poznámka/)});
  await check('library search and expandable equipment information',async()=>{await nav('train');await page.locator('#libraryform input').fill('chuze');await page.locator('#libraryform button[type=submit]').click();assert.equal(await page.locator('#movement-library details').count(),1);await page.locator('#movement-library details summary').click();assert.match(await text('#movement-library details'),/Bezpečná trasa/);await act('clearsearch');assert.equal(await page.locator('#movement-library details').count(),16)});
  await check('favorite persists after reload and can be removed',async()=>{await nav('train');await page.locator('[data-exercise="hands"] summary').click();await act('favorite:hands');await act('filter:favorites');assert.equal(await page.locator('#movement-library details').count(),1);await page.reload();await nav('train');await act('filter:favorites');assert.equal(await page.locator('#movement-library details').count(),1);await page.locator('[data-exercise="hands"] summary').click();await act('favorite:hands');assert.equal(await page.locator('#movement-library details').count(),0);await act('clearsearch')});
  await check('pain check blocks activity and can be cleared',async()=>{await nav('train');await page.locator('#pain').check();await act('preview:walk');assert.equal(await page.locator('[data-act="start:walk"]').count(),0);await page.locator('#pain').uncheck();await act('start:walk');assert.equal(await page.locator('#timer').count(),1)});
  await check('timer controls and feedback',async()=>{await act('toggle');await page.waitForFunction(()=>document.querySelector('#timer')?.textContent!=='5:00');await act('toggle');assert.match(await text('.timer-state'),/pozastavený/);await act('end');await act('feel:Příjemně');await act('record');assert.match(await text('main'),/Procházka/)});
  let backup;
  await check('export contains profile, journal and history',async()=>{await nav('profile');const d=page.waitForEvent('download');await act('export');const file=await d;backup=await fs.readFile(await file.path());const data=JSON.parse(backup.toString('utf8'));assert.equal(data.profile.name,'Test');assert.equal(data.journal[0].note,'Testovací poznámka');assert.equal(data.history.length,1)});
  await check('reset and reimport backup',async()=>{await act('reset');assert.match(await text('#status'),/Místní data smazána/);assert.equal(await page.locator('[name=name]').inputValue(),'');await page.locator('#importfile').setInputFiles({name:'test.json',mimeType:'application/json',buffer:backup});await page.waitForFunction(()=>document.querySelector('#status')?.textContent==='Záloha načtena.');assert.equal(await page.locator('[name=name]').inputValue(),'Test')});
  await check('service worker and offline reload',async()=>{await page.evaluate(()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('worker timeout')),15000))]));await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await page.reload();await page.locator('main h1').waitFor();await nav('profile');assert.equal(await page.locator('[name=name]').inputValue(),'Test');await context.setOffline(false)});
  await check('no uncaught page errors',async()=>assert.deepEqual(errors,[]));
  console.log(count+'/'+count+' browser checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
