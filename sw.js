const CACHE='banger-fit-vera-v35';
const ASSETS=['./','./index.html','./style.css','./app.js','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
const EXERCISE_IMAGES=[
  'march', 'chair', 'wall', 'calf', 'shoulder', 'breath', 'walk', 'bridge',
  'cat', 'bird', 'heel', 'ankle', 'reach', 'hands', 'wrists', 'forearms'
].map(key=>`./assets/exercises/${key}.webp`);
const COACH_IMAGES=['portrait','avatar','welcome','rest','review'].map(key=>`./assets/coach/${key}.webp`);
const PRECACHE=[...ASSETS,...EXERCISE_IMAGES,...COACH_IMAGES];
const SHELL=new Set(PRECACHE.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE.map(path=>new Request(path,{cache:'reload'})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>/^banger-fit-vera-v\d+(?:-\d+)?$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url),scope=new URL(self.registration.scope);
  if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  if(e.request.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===scope.pathname+'index.html')){
    e.respondWith(caches.open(CACHE).then(c=>c.match('./index.html')).then(r=>r||fetch(e.request)));return;
  }
  if(SHELL.has(url.href))e.respondWith(caches.open(CACHE).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
});
