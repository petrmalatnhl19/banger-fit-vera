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

const reviewCatalog=JSON.parse(fs.readFileSync('docs/exercise-library-4.1-candidates.json','utf8'));
assert.equal(reviewCatalog.status,'draft-not-runtime');
assert.equal(reviewCatalog.entries.length,24);
const candidateIds=new Set();
for(const e of reviewCatalog.entries){
  assert.match(e.id,/^[a-z]+(?:-[a-z]+)*$/);
  assert.ok(!candidateIds.has(e.id),'duplicate candidate ID');
  candidateIds.add(e.id);
  for(const field of ['name','description','instructions','mistakes','easier','safety','category','level']) assert.ok(typeof e[field]==='string'&&e[field].trim(),e.id+' '+field);
  assert.ok(Array.isArray(e.gear)&&e.gear.length,e.id+' gear');
  assert.equal(e.artwork.path,'assets/exercises/'+e.id+'.webp');
  assert.equal(e.artwork.status,'missing-unreviewed');
  assert.ok(!fs.existsSync(e.artwork.path),'unreviewed candidate in runtime directory: '+e.id);
}
assert.equal(fs.readdirSync('assets/exercises').filter(x=>x.endsWith('.webp')).length,16);
console.log('PASS: 24 review-only candidates isolated from the 16 runtime exercises');
execFileSync('python3',['-B','tests/artwork_gate.py'],{stdio:'inherit'});
