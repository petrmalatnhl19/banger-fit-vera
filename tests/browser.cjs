'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const {chromium}=require('playwright');
const url=process.env.APP_URL||'http://127.0.0.1:8765/';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
 const page=await context.newPage();page.setDefaultTimeout(15000);
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('dialog',d=>d.accept());
 let count=0;
 const check=async(name,fn)=>{await fn();count++;console.log('PASS',name)};
 const nav=key=>page.locator('nav [data-page="'+key+'"]').click();
 const act=key=>page.locator('[data-act="'+key+'"]').click();
 const openBackups=async()=>{const panel=page.locator('#profile-backups');if(!await panel.evaluate(el=>el.open))await panel.locator('summary').click();assert.equal(await panel.evaluate(el=>el.open),true)};
 const text=async(selector)=>await page.locator(selector).innerText();
 try{
  await check('startup and all five navigation tabs',async()=>{await page.goto(url);await page.locator('main h1').waitFor();assert.equal(await page.locator('nav button').count(),5);for(const k of ['train','plan','progress','profile','today']){await nav(k);assert.ok(await text('main h1'));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'horizontal overflow '+k)}});
  await check('profile and plan persist after reload',async()=>{await nav('profile');await page.locator('[name=name]').fill('Test');await page.locator('[name=duration]').selectOption('5');await page.locator('#profileform button[type=submit]').click();await nav('plan');await page.locator('#plan-editor summary').click();await page.locator('[name=day0]').selectOption('walk');await page.locator('#scheduleform button[type=submit]').click();assert.match(await text('#schedule-status'),/Plán uložen/);await page.reload();await nav('plan');await page.locator('#plan-editor summary').click();assert.equal(await page.locator('[name=day0]').inputValue(),'walk');await nav('profile');assert.equal(await page.locator('[name=name]').inputValue(),'Test')});
  await check('journal entry and reflection',async()=>{await nav('today');await act('page:habits');await page.locator('[name=mood]').selectOption('good');await page.locator('[name=sleep]').selectOption('rested');await page.locator('[name=note]').fill('Testovací poznámka');await page.locator('#journalform button[type=submit]').click();assert.match(await text('#journal-status'),/Záznam uložen/);await nav('progress');await act('period:all');assert.match(await text('main'),/Testovací poznámka/)});
  await check('library search and expandable equipment information',async()=>{await nav('train');await act('trainsection:library');await page.locator('#libraryform input').fill('chuze');await page.waitForFunction(()=>document.querySelectorAll('#movement-library details').length===1);assert.equal(await page.locator('#libraryform input').evaluate(el=>document.activeElement===el),true);assert.equal(await page.locator('#movement-library details').count(),1);await page.locator('#movement-library details summary').click();assert.match(await text('#movement-library details'),/Bezpečná trasa/);await act('clearsearch');assert.equal(await page.locator('#movement-library details').count(),16)});
  await check('favorite persists after reload and can be removed',async()=>{await nav('train');await act('trainsection:library');await page.locator('[data-exercise="hands"] summary').click();await act('favorite:hands');await act('filter:favorites');assert.equal(await page.locator('#movement-library details').count(),1);await page.reload();await nav('train');await act('trainsection:library');await act('filter:favorites');assert.equal(await page.locator('#movement-library details').count(),1);await page.locator('[data-exercise="hands"] summary').click();await act('favorite:hands');assert.equal(await page.locator('#movement-library details').count(),0);await act('clearsearch')});
  await check('environment preferences persist and open correct library category',async()=>{await nav('profile');await page.locator('#preferencesform select').selectOption('outside');await page.locator('#preferencesform button[type=submit]').click();assert.match(await text('#preferences-status'),/Preference uloženy/);await page.reload();await act('openlibrary:outdoor');assert.equal(await page.locator('#movement-library details').count(),1);await act('clearsearch');await nav('profile');assert.equal(await page.locator('#preferencesform select').inputValue(),'outside')});
  await check('pain check blocks activity and can be cleared',async()=>{await nav('train');await page.locator('#pain').check();await act('preview:walk');assert.equal(await page.locator('[data-act="start:walk"]').count(),0);await page.locator('#pain').uncheck();await act('start:walk');assert.equal(await page.locator('#timer').count(),1)});
  await check('timer controls and feedback',async()=>{await act('toggle');await page.waitForFunction(()=>document.querySelector('#timer')?.textContent!=='5:00');await act('toggle');assert.match(await text('.timer-state'),/pozastavený/);await act('end');await act('feel:Příjemně');await act('record');assert.match(await text('main'),/Procházka/)});
  let backup;
  await check('export contains profile, journal and history',async()=>{await nav('profile');await openBackups();const d=page.waitForEvent('download');await act('export');const file=await d;backup=await fs.readFile(await file.path());const data=JSON.parse(backup.toString('utf8'));assert.equal(data.profile.name,'Test');assert.equal(data.journal[0].note,'Testovací poznámka');assert.equal(data.history.length,1)});
  await check('reset and reimport backup',async()=>{await act('reset');assert.match(await text('#status'),/Místní data smazána/);assert.equal(await page.locator('[name=name]').inputValue(),'');await page.locator('#importfile').setInputFiles({name:'test.json',mimeType:'application/json',buffer:backup});await page.waitForFunction(()=>document.querySelector('#status')?.textContent==='Záloha načtena.');assert.equal(await page.locator('[name=name]').inputValue(),'Test')});
  await check('encrypted backup roundtrip, wrong password and tamper rejection',async()=>{await nav('profile');const result=await page.evaluate(async()=>{const p='test-only phrase 12345';const a=await encryptBackup(state,p),b=await encryptBackup(state,p);let wrong=false,tamper=false;try{await decryptBackup(a,'different test password')}catch{wrong=true}try{const changed={...a,data:(a.data[0]==='A'?'B':'A')+a.data.slice(1)};await decryptBackup(changed,p)}catch{tamper=true}const restored=await decryptBackup(a,p);return {wrong,tamper,unique:a.salt!==b.salt&&a.iv!==b.iv,secretAbsent:!JSON.stringify(a).includes('Testovací poznámka'),restored:restored.profile.name==='Test'}});assert.deepEqual(result,{wrong:true,tamper:true,unique:true,secretAbsent:true,restored:true})});
  await check('encrypted file export and import through profile',async()=>{await nav('profile');await openBackups();await page.locator('#encryptedform [name=passphrase]').fill('test-only phrase 12345');const d=page.waitForEvent('download');await page.locator('#encryptedform button[value=encrypt]').click();const file=await d;const encrypted=await fs.readFile(await file.path());await act('reset');await page.locator('#encryptedform [name=encryptedfile]').setInputFiles({name:'test.banger',mimeType:'application/json',buffer:encrypted});await page.locator('#encryptedform [name=passphrase]').fill('test-only phrase 12345');await page.locator('#encryptedform button[value=decrypt]').click();await page.waitForFunction(()=>document.querySelector('#encrypted-status')?.textContent==='Šifrovaná záloha obnovena.');assert.equal(await page.locator('#profileform [name=name]').inputValue(),'Test');assert.equal(await page.locator('#encryptedform [name=passphrase]').inputValue(),'')});
  await check('service worker and offline reload',async()=>{await page.evaluate(()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('worker timeout')),15000))]));await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);await context.setOffline(true);await page.reload();await page.locator('main h1').waitFor();await nav('profile');assert.equal(await page.locator('[name=name]').inputValue(),'Test');await context.setOffline(false)});
  await check('responsive layout at 320, 390 and 768 pixels',async()=>{for(const width of [320,390,768]){await page.setViewportSize({width,height:844});for(const key of ['today','train','plan','progress','profile']){await nav(key);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'horizontal overflow '+width+' '+key)}await nav('today');await act('page:habits');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'journal overflow '+width)}await page.setViewportSize({width:390,height:844})});
  await check('reduced motion preference disables transitions',async()=>{await page.emulateMedia({reducedMotion:'reduce'});await nav('today');assert.equal(await page.locator('nav button').first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s');await page.emulateMedia({reducedMotion:'no-preference'})});
  await check('short session and manual-phase controls',async()=>{await nav('profile');await page.locator('#profileform [name=duration]').selectOption('15');await page.locator('#profileform button[type=submit]').click();await nav('train');await act('preview:strength');assert.match(await text('.preparation'),/Stabilní židle/);await act('startshort:strength');assert.equal(await page.evaluate(()=>session.phases.reduce((n,x)=>n+x.seconds,0)),300);await act('manualphase');assert.equal(await page.locator('[data-act=manualphase]').getAttribute('aria-pressed'),'true');await act('skip');assert.match(await text('.timer-state'),/pozastavený/);await act('end');await act('discard');await nav('profile');assert.equal(await page.locator('#profileform [name=duration]').inputValue(),'15')});
  await check('home mood persists without losing journal and shortcuts navigate',async()=>{await nav('today');await act('homemood:neutral');assert.equal(await page.locator('[data-act="homemood:neutral"]').getAttribute('aria-pressed'),'true');await page.reload();assert.equal(await page.locator('[data-act="homemood:neutral"]').getAttribute('aria-pressed'),'true');await act('page:habits');assert.equal(await page.locator('[name=note]').inputValue(),'Testovací poznámka');assert.equal(await page.locator('[name=sleep]').inputValue(),'rested');await nav('today');await act('homemood:');await act('openlibrary:rest');assert.equal(await page.locator('[data-act="filter:rest"]').getAttribute('aria-pressed'),'true');await nav('today');await act('openlibrary:favorites');assert.equal(await page.locator('[data-act="filter:favorites"]').getAttribute('aria-pressed'),'true');await nav('today');await act('page:plan');assert.equal(await page.locator('#scheduleform').count(),1);await nav('today');await page.locator('.home-settings').click();assert.equal(await page.locator('#preferencesform').count(),1)});
  await check('home calendar expands selected day without starting activity',async()=>{await nav('today');await act('homeday:0');assert.equal(await page.locator('[data-act="homeday:0"]').getAttribute('aria-expanded'),'true');assert.match(await text('#home-day-detail'),/Procházka/);assert.equal(await page.locator('#timer').count(),0);await act('homeday:1');assert.match(await text('#home-day-detail'),/Odpočinek/);await act('closeday');assert.equal(await page.locator('#home-day-detail').isVisible(),false);assert.equal(await page.locator('.mood-icon').count(),3);assert.equal(await page.locator('.hero-date').evaluate(el=>getComputedStyle(el).textTransform),'none')});
  await check('training tabs separate routines and library on mobile',async()=>{await nav('train');assert.equal(await page.locator('.routine-select').count(),4);assert.equal(await page.locator('#movement-library').count(),0);await act('trainsection:library');assert.equal(await page.locator('.routine-select').count(),0);await act('clearsearch');assert.equal(await page.locator('#movement-library details').count(),16);await act('trainsection:routines');assert.equal(await page.locator('#pain').count(),1);await act('preview:walk');assert.equal(await page.locator('#activity-preview').count(),1);await act('closepreview')});
  await check('favorite star works on a closed library card',async()=>{await nav('train');await act('trainsection:library');await act('clearsearch');await act('favorite:chair');assert.equal(await page.locator('[data-exercise="chair"]').evaluate(el=>el.open),false);assert.equal(await page.locator('[data-act="favorite:chair"]').getAttribute('aria-pressed'),'true');await act('favorite:chair');assert.equal(await page.locator('[data-act="favorite:chair"]').getAttribute('aria-pressed'),'false')});
  await check('all illustrated surfaces and exercise phases work offline on mobile',async()=>{
    const image=async(selector,key)=>{
      const art=page.locator(selector);
      await art.scrollIntoViewIfNeeded();
      await art.evaluate(el=>el.decode());
      assert.match(await art.getAttribute('src'),new RegExp('/'+key+'[.]webp$'));
      assert.ok(await art.evaluate(el=>el.naturalWidth===720));
    };
    await page.setViewportSize({width:320,height:760});
    await context.setOffline(true);
    try{
      await page.reload();
      const scheduled=await page.evaluate(()=>coachDailyAdvice(state).activity);
      if(scheduled)await image('.coach-home-advice .exercise-art',await page.evaluate(key=>activityCovers[key],scheduled));
      else await page.locator('.coach-home-advice .coach-art-rest').evaluate(el=>el.decode());
      await nav('train');
      await act('trainsection:library');
      await act('clearsearch');
      const cards=page.locator('#movement-library details');
      assert.equal(await cards.count(),16);
      for(const card of await cards.all()){
        const key=await card.getAttribute('data-exercise');
        await image(`[data-exercise="${key}"] summary img`,key);
      }
      await page.locator('[data-exercise="chair"] summary').click();
      await image('[data-exercise="chair"] .exercise-detail-art img','chair');
      await act('trainsection:routines');
      await image('[data-act="preview:strength"] img','march');
      await act('preview:strength');
      const chairPhase=page.locator('.phase-list details').nth(1);
      await chairPhase.locator('summary').click();
      await image('.phase-list details[open] img','chair');
      await act('start:strength');
      await image('.session-art img','march');
      await act('skip');
      await image('.session-art img','breath');
      await act('skip');
      await image('.session-art img','chair');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
      await act('end');
      await act('discard');
    }finally{
      await context.setOffline(false);
      await page.setViewportSize({width:390,height:844});
    }
  });
  await check('illustration sizes and independent star controls on mobile',async()=>{
    for(const width of [320,390]){
      await page.setViewportSize({width,height:844});await nav('train');await act('trainsection:library');await act('clearsearch');
      const card=page.locator('[data-exercise="chair"]'),img=card.locator('summary img');
      await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());
      const imageBox=await img.boundingBox(),starBox=await page.locator('[data-act="favorite:chair"]').boundingBox();
      assert.ok(imageBox.width>=(width===390?96:72));assert.ok(imageBox.x+imageBox.width<starBox.x);
      await card.locator('summary').click();const art=card.locator('.exercise-detail-art img');
      await art.scrollIntoViewIfNeeded();await art.evaluate(el=>el.decode());
      assert.ok(await art.evaluate(el=>el.clientWidth>=el.parentElement.clientWidth-2&&getComputedStyle(el).objectFit==='contain'));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
      await act('trainsection:routines');await act('preview:walk');await act('start:walk');
      assert.ok(await page.locator('.session-art img').evaluate(el=>getComputedStyle(el).objectFit==='contain'));
      await act('end');await act('discard');
      assert.ok(await page.locator('.coach-home-banner img').evaluate(el=>el.naturalWidth===560));
    }
    await page.setViewportSize({width:390,height:844});
  });
  await check('illustrated plan shows seven days, rest and safe editing',async()=>{
    await nav('plan');assert.equal(await page.locator('.plan-day').count(),7);assert.equal(await page.locator('.plan-day img').count(),7);assert.equal(await page.locator('.plan-today').count(),1);
    assert.equal(await page.locator('#plan-editor').evaluate(el=>el.open),false);
    const rest=page.locator('.plan-rest').first();assert.match(await rest.innerText(),/Odpočinek/);assert.equal(await rest.locator('[data-act^="prepare:"]').count(),0);
    await page.locator('#plan-editor summary').click();assert.equal(await page.locator('#scheduleform select').count(),7);
    const current=await page.locator('[name=day0]').inputValue();await page.locator('#scheduleform button[type=submit]').click();assert.match(await text('#schedule-status'),/Plán uložen/);
    await page.reload();await nav('plan');await page.locator('#plan-editor summary').click();assert.equal(await page.locator('[name=day0]').inputValue(),current);
    await page.setViewportSize({width:320,height:760});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));await page.setViewportSize({width:390,height:844});
  });
  await check('progress design preserves records, filters and notes',async()=>{
    await nav('progress');await act('period:all');assert.equal(await page.locator('.progress-reflections .reflection-card').count(),2);
    assert.match(await text('.progress-memories'),/Testovací poznámka/);
    const history=page.locator('.progress-history-item');assert.ok(await history.count()>0);await history.first().locator('img').evaluate(el=>el.decode());
    assert.match(await history.first().locator('img').getAttribute('src'),/assets\/exercises\/walk[.]webp$/);
    for(const period of ['week','month','all']){await act('period:'+period);assert.equal(await page.locator('[data-act="period:'+period+'"]').getAttribute('aria-pressed'),'true')}
    await page.setViewportSize({width:320,height:760});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
    await act('page:habits');assert.equal(await page.locator('[name=note]').inputValue(),'Testovací poznámka');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));await page.setViewportSize({width:390,height:844});
  });
  await check('profile privacy section is collapsible and preserves settings',async()=>{
    await nav('profile');assert.equal(await page.locator('#profile-backups').evaluate(el=>el.open),false);
    assert.equal(await page.locator('#profileform [name=name]').inputValue(),'Test');assert.match(await text('.profile-identity'),/Test/);
    await page.locator('#profile-backups summary').click();assert.equal(await page.locator('[data-act=reset]').isVisible(),true);assert.equal(await page.locator('#encryptedform').isVisible(),true);
    await page.setViewportSize({width:320,height:760});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
    await page.locator('#profile-backups summary').click();assert.equal(await page.locator('[data-act=reset]').isVisible(),false);await page.setViewportSize({width:390,height:844});
  });
  await check('invalid import and failed profile save keep existing data',async()=>{
    await nav('today');await nav('profile');await openBackups();
    await page.locator('#importfile').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
    await page.waitForFunction(()=>document.querySelector('#status')?.textContent.includes('Neplatná záloha'));
    assert.equal(await page.locator('[name=name]').inputValue(),'Test');
    await page.evaluate(()=>{window.originalStorageSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===KEY)throw Error('test storage failure');return window.originalStorageSet.call(this,k,v)}});
    try{
      await page.locator('#profileform [name=name]').fill('Neuložené');
      await page.locator('#profileform button[type=submit]').click();
      assert.match(await text('#profile-status'),/nepodařilo uložit/);
      assert.equal(await page.locator('#profileform [name=name]').inputValue(),'Test');
    }finally{await page.evaluate(()=>{Storage.prototype.setItem=window.originalStorageSet;delete window.originalStorageSet})}
    await page.reload();await nav('profile');assert.equal(await page.locator('#profileform [name=name]').inputValue(),'Test');
  });
  await check('optional coach questionnaire persists without changing plan',async()=>{
    await nav('today');const original=await page.evaluate(()=>JSON.stringify([state.profile.schedule,state.profile.duration,state.history,state.journal]));
    await act('page:coach');await act('coachsection:preferences');await act('coachbegin');assert.equal(await page.locator('[data-act=coachnext]').isDisabled(),true);
    await act('coachanswer:begin');await act('coachnext');await act('coachanswer:skip');await act('coachnext');await act('coachanswer:both');await act('coachnext');await act('coachanswer:walk');await act('coachnext');await act('coachanswer:flex');await act('coachnext');
    assert.match(await text('#coach-status'),/Odpovědi uloženy/);assert.equal(await page.evaluate(()=>JSON.stringify([state.profile.schedule,state.profile.duration,state.history,state.journal])),original);
    await page.reload();await act('page:coach');await act('coachsection:preferences');assert.match(await text('.coach-summary'),/Procházky/);assert.match(await text('.coach-summary'),/Bez odpovědi/);
    await act('coachbegin');await act('coachanswer:regular');await act('coachcancel');assert.match(await text('.coach-summary'),/Teprve začínám/);
    await act('coachdelete');assert.equal(await page.evaluate(()=>Object.hasOwn(state.profile,'coach')),false);assert.equal(await page.evaluate(()=>JSON.stringify([state.profile.schedule,state.profile.duration,state.history,state.journal])),original);
  });
  await check('discovery feedback is optional, editable and does not change plan',async()=>{
    await nav('today');await act('page:coach');await act('coachsection:discovery');const before=await page.evaluate(()=>JSON.stringify([state.profile.schedule,state.profile.duration,state.history,state.journal]));
    assert.equal(await page.locator('#discoveryform select').count(),4);assert.equal(await page.locator('.discovery-item img').count(),4);
    await page.locator('#discoveryform [name=walk]').selectOption('comfortable');await page.locator('#discoveryform [name=chair]').selectOption('avoid');
    await page.locator('#discoveryform button[type=submit]').click();assert.match(await text('#discovery-status'),/Zkušenosti uloženy/);
    await page.reload();await act('page:coach');await act('coachsection:discovery');assert.equal(await page.locator('#discoveryform [name=chair]').inputValue(),'avoid');assert.equal(await page.locator('#discoveryform [name=breath]').inputValue(),'');
    await page.setViewportSize({width:320,height:760});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
    await act('discoverydelete');assert.equal(await page.evaluate(()=>Object.hasOwn(state.profile,'discovery')),false);assert.equal(await page.evaluate(()=>JSON.stringify([state.profile.schedule,state.profile.duration,state.history,state.journal])),before);
    await page.setViewportSize({width:390,height:844});
  });
  await check('personal plan preview never changes data until confirmed',async()=>{
    await nav('today');await act('page:coach');await act('coachsection:preferences');await act('coachbegin');
    await act('coachanswer:begin');await act('coachnext');await act('coachanswer:comfortable');await act('coachnext');await act('coachanswer:both');await act('coachnext');await act('coachanswer:walk');await act('coachnext');await act('coachanswer:short');await act('coachnext');
    const before=await page.evaluate(()=>JSON.stringify([state.profile.schedule,state.profile.duration]));
    await act('coachsection:plan');assert.equal(await page.locator('#coachplanform select').count(),7);assert.equal(await page.evaluate(()=>JSON.stringify([state.profile.schedule,state.profile.duration])),before);
    await page.locator('#coachplanform [name=day0]').selectOption('');assert.match(await page.locator('.coach-plan-day img').first().getAttribute('src'),/breath[.]webp$/);
    await page.locator('#coachplanform button[type=submit]').click();assert.match(await text('#coach-plan-status'),/Osobní plán uložen/);
    await page.reload();await nav('plan');assert.equal(await page.evaluate(()=>state.profile.schedule[0]),null);assert.equal(await page.evaluate(()=>state.profile.duration),5);
    await nav('today');await act('page:coach');await act('coachsection:preferences');await act('coachdelete');
  });
  await check('daily coach adapts to journal without editing schedule',async()=>{
    await nav('today');await act('page:coach');await act('coachsection:preferences');await act('coachbegin');
    await act('coachanswer:begin');await act('coachnext');await act('coachanswer:comfortable');await act('coachnext');await act('coachanswer:both');await act('coachnext');await act('coachanswer:walk');await act('coachnext');await act('coachanswer:flex');await act('coachnext');
    const before=await page.evaluate(()=>JSON.stringify([state.profile.schedule,state.profile.duration]));
    await act('coachsection:overview');await act('page:habits');await page.locator('#journalform [name=sleep]').selectOption('tired');await page.locator('#journalform button[type=submit]').click();
    await nav('today');assert.match(await text('.coach-home-advice'),/Den pro odpočinek/);await act('page:coach');assert.match(await text('.coach-daily'),/po spánku cítíš unaveně/);
    assert.equal(await page.evaluate(()=>JSON.stringify([state.profile.schedule,state.profile.duration])),before);
    await act('page:habits');await page.locator('#journalform [name=sleep]').selectOption('rested');await page.locator('#journalform button[type=submit]').click();await nav('today');await act('page:coach');await act('coachsection:preferences');await act('coachdelete');
  });
  await check('coach-first home and compact coach center',async()=>{
    await nav('today');assert.equal(await page.locator('.home-mood').count(),1);assert.equal(await page.locator('.home-coach').count(),0);
    assert.equal(await page.locator('.coach-priority .coach-home-advice').count(),1);
    assert.equal(await page.locator('.coach-home-banner .coach-art-portrait').count(),1);
    await act('page:coach');assert.equal(await page.locator('#discoveryform').count(),0);assert.equal(await page.locator('.coach-daily').count(),1);
    await act('coachsection:discovery');assert.equal(await page.locator('#discoveryform select').count(),4);
    await act('coachsection:overview');assert.equal(await page.locator('#discoveryform').count(),0);
    await page.setViewportSize({width:320,height:760});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));await page.setViewportSize({width:390,height:844});
  });
  await check('coach plan draft survives internal tabs but is not saved automatically',async()=>{
    await nav('today');await act('page:coach');await act('coachsection:preferences');await act('coachbegin');
    await act('coachanswer:begin');await act('coachnext');await act('coachanswer:comfortable');await act('coachnext');await act('coachanswer:both');await act('coachnext');await act('coachanswer:walk');await act('coachnext');await act('coachanswer:flex');await act('coachnext');
    const before=await page.evaluate(()=>JSON.stringify([state.profile.schedule,state.profile.duration]));
    await act('coachsection:plan');
    const day=await page.evaluate(()=>coachPlanProposal(state.profile,state.check,state).schedule.findIndex(v=>v!==null));
    assert.ok(day>=0);const selector='#coachplanform [name=day'+day+']';const initial=await page.locator(selector).inputValue();
    await page.locator(selector).selectOption('');await act('coachsection:overview');await act('coachmenu:plan');
    assert.equal(await page.locator(selector).inputValue(),'');assert.equal(await page.evaluate(()=>JSON.stringify([state.profile.schedule,state.profile.duration])),before);
    await act('coachplanreset');assert.equal(await page.locator(selector).inputValue(),initial);
    await act('coachsection:preferences');await act('coachdelete');
  });
  await check('all six coach tabs fit at 320, 390 and 768 pixels',async()=>{
    for(const width of [320,390,768]){
      await page.setViewportSize({width,height:844});await nav('today');await act('page:coach');
      for(const tab of ['overview','plan','preferences','discovery','knowledge','review']){
        await act('coachsection:'+tab);
        assert.equal(await page.locator('[data-act="coachsection:'+tab+'"]').getAttribute('aria-pressed'),'true');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),width+' '+tab);
      }
    }
    await page.setViewportSize({width:390,height:844});
  });
  await check('editable coach knowledge keeps individual answers and activity records',async()=>{
    await nav('today');await act('page:coach');await act('coachsection:knowledge');
    const edit=async(key,value,remove=false)=>{
      const form=page.locator(`[data-coach-edit="${key}"]`);
      const details=form.locator('..');
      if(!await details.evaluate(el=>el.open))await details.locator('summary').click();
      if(remove)await form.getByRole('button',{name:'Odstranit'}).click();
      else{await form.locator('select').selectOption(value);await form.getByRole('button',{name:'Uložit'}).click()}
    };
    await edit('answer:experience','sometimes');await edit('answer:environment','both');
    await edit('answer:experience',null,true);
    await edit('discovery:chair','avoid');
    await edit('rest','rest');
    const index=await page.evaluate(()=>state.history.findIndex(h=>h.feel==='Příjemně'));
    const record=await page.evaluate(i=>{const {feel,...rest}=state.history[i];return rest},index);
    await edit('feel:'+index,'Nepohodlí');
    await act('coachsection:review');
    assert.match(await text('.coach-review'),/Procházka/);
    assert.match(await text('.coach-review'),/Nepohodlí/);
    assert.match(await text('.coach-review'),/Vstávání ze židle/);
    await act('coachweek:-1');
    assert.doesNotMatch(await text('.coach-review'),/Nepohodlí/);
    await act('coachweek:0');
    await act('coachsection:knowledge');await edit('feel:'+index,null,true);
    await page.reload();await act('page:coach');await act('coachsection:knowledge');
    assert.deepEqual(await page.evaluate(i=>({profile:state.profile.coach,rest:state.profile.coachRest,record:state.history[i],mirror:JSON.parse(localStorage.getItem(BACKUP_KEY)).history[i].feel}),index),
      {profile:{experience:'skip',comfort:'skip',environment:'both',activity:'skip',time:'skip'},rest:'rest',record:{...record,feel:''},mirror:''});
    await edit('rest',null,true);
    assert.equal(await page.evaluate(()=>state.profile.coachRest),undefined);
  });
  await check('coach uses the same recommendation and time cap from home to timer',async()=>{
    const isolated=await browser.newContext();
    try{
      const fresh=await isolated.newPage();
      await fresh.goto(url);
      await fresh.evaluate(()=>{
        setCoach({experience:'sometimes',comfort:'comfortable',environment:'both',activity:'walk',time:'short'});
        const schedule=Array(7).fill(null);schedule[todayIndex()]='walk';setSchedule(schedule);
        render();
      });
      const heading=await fresh.locator('.coach-home-advice h2').innerText();
      assert.match(heading,/Procházka 5 min/);
      await fresh.locator('[data-act="page:coach"]').click();
      assert.equal(await fresh.locator('.coach-daily h2').innerText(),heading);
      await fresh.locator('[data-act="preparecoach"]').click();
      assert.match(await fresh.locator('#activity-preview').innerText(),/5 min/);
      await fresh.locator('[data-act="start:walk"]').click();
      assert.equal(await fresh.locator('#timer').innerText(),'5:00');
      assert.equal(await fresh.evaluate(()=>state.profile.duration),12);
    }finally{await isolated.close()}
  });
  await check('all five coach illustrations are cached and available offline',async()=>{
    await nav('today');await context.setOffline(true);
    try{
      await page.reload();
      assert.equal(await page.locator('.coach-art-portrait').evaluate(async img=>{await img.decode();return img.naturalWidth}),560);
      await act('page:coach');await act('coachsection:review');
      assert.equal(await page.locator('.coach-art-review').evaluate(async img=>{await img.decode();return img.naturalWidth}),470);
      assert.deepEqual(await page.evaluate(async()=>Promise.all(['avatar','portrait','rest','review','welcome'].map(async name=>(await fetch('./assets/coach/'+name+'.webp')).ok))),[true,true,true,true,true]);
    }finally{await context.setOffline(false)}
  });
  await check('no uncaught page errors',async()=>assert.deepEqual(errors,[]));
  console.log(count+'/'+count+' browser checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
