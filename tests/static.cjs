const assert = require('node:assert/strict');
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
for (const path of ['app.js','sw.js']) execFileSync(process.execPath,['--check',path]);
const m = JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
assert.equal(m.display,'standalone'); assert.equal(m.start_url,'./');
for (const item of m.icons) assert.ok(fs.existsSync(item.src),item.src);
for (const file of ['index.html','app.js','style.css','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png']) assert.ok(fs.readFileSync(file).length>0,file);
const html=fs.readFileSync('index.html','utf8');
for (const file of ['app.js','style.css','manifest.webmanifest']) assert.ok(html.includes(file));
const sw=fs.readFileSync('sw.js','utf8');
for (const file of ['index.html','app.js','style.css','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png']) assert.ok(sw.includes('./'+file));
console.log('PASS: JS syntax, manifest, app shell and offline asset references');
const coachImages=['portrait','avatar','welcome','rest','review'];
assert.ok(sw.includes('./assets/coach/'));
for(const key of coachImages){
  assert.ok(sw.includes("'"+key+"'"),'coach image in precache '+key);
  const bytes=fs.readFileSync('assets/coach/'+key+'.webp');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(bytes.length<30_000,'coach image budget '+key);
}
