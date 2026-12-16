'use strict';
const KEY='banger-fit-vera-v1', BACKUP_KEY=KEY+'-mirror';
const days=['Po','Út','St','Čt','Pá','So','Ne'];
const activities={strength:{name:'První krok',desc:'Jemný pohyb celého těla',icon:'✦',ex:['march','chair','wall','calf','shoulder','breath']},walk:{name:'Procházka',desc:'Pohyb v příjemném tempu',icon:'↗',ex:['walk']},mat:{name:'Pohyb na podložce',desc:'Stabilita a pohyblivost',icon:'◇',ex:['breath','bridge','cat','bird','heel','breath']},mobility:{name:'Klidná mobilita',desc:'Jemné uvolnění a protažení',icon:'☾',ex:['shoulder','ankle','cat','reach','breath']}};
const exercise={march:['Pochod na místě','Stůj vzpřímeně a střídavě zvedej chodidla.','Zpomal nebo se přidrž stabilní opory.'],chair:['Vstávání ze židle','Ze stabilní židle vstávej a pomalu se vracej.','Použij ruce jako oporu.'],wall:['Kliky o stěnu','Dlaně opři o stěnu, pomalu ohni lokty a vrať se.','Postav se blíže ke stěně.'],calf:['Výpony na špičky','S oporou zvedni paty a pomalu je polož.','Zvedej paty jen trochu.'],shoulder:['Kroužení ramen','Pomalu pohybuj rameny v malých kruzích.','Zmenši rozsah.'],breath:['Klidné dýchání','V pohodlné poloze dýchej přirozeně a uvolni ramena.','Zůstaň sedět, pokud je to pohodlnější.'],walk:['Klidná chůze','Jdi tempem, při kterém můžeš pohodlně mluvit.','Zkrať aktivitu nebo si odpočiň.'],bridge:['Zvedání pánve','Vleže na zádech s pokrčenými koleny jemně zvedni pánev a polož ji.','Zvedni ji jen kousek nebo cvik vynech.'],cat:['Kočičí hřbet','Na všech čtyřech jemně zakulať a uvolni záda.','Použij malý, příjemný rozsah.'],bird:['Stabilita na čtyřech','Na všech čtyřech pomalu posuň jednu končetinu a vrať ji.','Pouze přesuň váhu bez zvedání končetin.'],heel:['Posun paty','Vleže na zádech pomalu posuň patu po podložce a vrať ji.','Použij kratší pohyb.'],ankle:['Pohyby kotníků','Vsedě pomalu pohybuj chodidly nahoru a dolů.','Pohybuj jedním chodidlem po druhém.'],reach:['Jemné protažení do stran','Vsedě nebo vestoje se jemně nakloň do strany, pak vystřídej.','Drž ruce podél těla a zmenši rozsah.'],hands:['Otevírání dlaní','Vsedě volně otevři a zase uvolni dlaně.','Pohybuj jen prsty v pohodlném rozsahu.'],wrists:['Jemné pohyby zápěstí','S uvolněným předloktím jemně pohybuj zápěstím v pohodlném rozsahu.','Nech ruce odpočívat, pokud pohyb není příjemný.'],forearms:['Otáčení předloktí','Vsedě s lokty pohodlně u těla pomalu otoč dlaně nahoru a zpět.','Použij menší rozsah nebo pohyb vynech.']};
// Library metadata is additive; existing exercise IDs, routines and schema remain unchanged.
const exerciseCategories={"mobility":"Mobilita","stability":"Stabilita","balance":"Rovnováha","upper":"Horní část těla","lower":"Dolní část těla","core":"Střed těla","conditioning":"Nenáročná kondice","stretching":"Protažení","breathing":"Dechová cvičení","recovery":"Regenerace"};
const exerciseLevels={all:'Všechny',gentle:'Velmi jemná',easy:'Základní'};
const exerciseGear={all:'Všechny',none:'Bez zvláštních pomůcek',chair:'Židle',wall:'Stěna',support:'Pevná opora',mat:'Podložka'};
const exerciseMeta={
  "march": {
    "category": "conditioning",
    "level": "easy",
    "gear": [
      "none",
      "support"
    ],
    "mistakes": "Příliš rychlé tempo nebo vysoké zvedání kolen.",
    "safety": "Při nejistotě používej pevnou oporu."
  },
  "chair": {
    "category": "lower",
    "level": "easy",
    "gear": [
      "chair"
    ],
    "mistakes": "Nestabilní židle nebo rychlé dosednutí.",
    "safety": "Použij pevnou židli bez koleček."
  },
  "wall": {
    "category": "upper",
    "level": "easy",
    "gear": [
      "wall"
    ],
    "mistakes": "Příliš vzdálená chodidla nebo zadržování dechu.",
    "safety": "Dlaně opři o pevnou stěnu, nikoli dveře."
  },
  "calf": {
    "category": "balance",
    "level": "easy",
    "gear": [
      "support"
    ],
    "mistakes": "Pohupování nebo spěch.",
    "safety": "Po celou dobu měj k dispozici pevnou oporu."
  },
  "shoulder": {
    "category": "mobility",
    "level": "gentle",
    "gear": [
      "none"
    ],
    "mistakes": "Křečovité zvedání ramen.",
    "safety": "Pohybuj se jen v příjemném rozsahu."
  },
  "breath": {
    "category": "breathing",
    "level": "gentle",
    "gear": [
      "none"
    ],
    "mistakes": "Nucené hluboké nádechy nebo zadržování dechu.",
    "safety": "Při závrati se vrať k běžnému dýchání a odpočiň si."
  },
  "walk": {
    "category": "conditioning",
    "level": "easy",
    "gear": [
      "none"
    ],
    "mistakes": "Tempo, při kterém už není příjemné mluvit.",
    "safety": "Vyber bezpečnou trasu a přeruš chůzi při nepohodlí."
  },
  "bridge": {
    "category": "lower",
    "level": "easy",
    "gear": [
      "mat"
    ],
    "mistakes": "Přílišné prohýbání zad.",
    "safety": "Při bolesti zad cvik vynech."
  },
  "cat": {
    "category": "mobility",
    "level": "gentle",
    "gear": [
      "mat"
    ],
    "mistakes": "Tlačení zad do krajních poloh.",
    "safety": "Při nepohodlí v zápěstí zvol jiný pohyb."
  },
  "bird": {
    "category": "stability",
    "level": "easy",
    "gear": [
      "mat"
    ],
    "mistakes": "Zadržování dechu nebo otáčení trupu.",
    "safety": "Zůstaň u jednoduchého přenášení váhy, pokud je pohyb nejistý."
  },
  "heel": {
    "category": "core",
    "level": "gentle",
    "gear": [
      "mat"
    ],
    "mistakes": "Pohyb přes nepříjemný rozsah.",
    "safety": "Zmenši rozsah nebo pohyb vynech."
  },
  "ankle": {
    "category": "mobility",
    "level": "gentle",
    "gear": [
      "chair"
    ],
    "mistakes": "Rychlé švihání chodidlem.",
    "safety": "Neprováděj pohyb přes bolest."
  },
  "reach": {
    "category": "stretching",
    "level": "gentle",
    "gear": [
      "none",
      "chair"
    ],
    "mistakes": "Násilný úklon nebo zadržování dechu.",
    "safety": "Zvol stabilní polohu vsedě, pokud je stoj nejistý."
  },
  "hands": {
    "category": "recovery",
    "level": "gentle",
    "gear": [
      "none"
    ],
    "mistakes": "Silové svírání dlaní.",
    "safety": "Nech prsty odpočinout při nepohodlí."
  },
  "wrists": {
    "category": "mobility",
    "level": "gentle",
    "gear": [
      "none"
    ],
    "mistakes": "Tlačení zápěstí do krajní polohy.",
    "safety": "Při bolesti nebo brnění pohyb ukonči."
  },
  "forearms": {
    "category": "upper",
    "level": "gentle",
    "gear": [
      "none"
    ],
    "mistakes": "Vytáčení paží silou.",
    "safety": "Pohyb prováděj bez zátěže a jen v pohodlném rozsahu."
  }
};
const moodOptions={'':'Neuvedeno',good:'Příjemně',neutral:'Neutrálně',hard:'Náročný den'};
const sleepOptions={'':'Neuvedeno',rested:'Odpočatě',mixed:'Proměnlivě',tired:'Unaveně'};
function localDay(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function validDay(k){if(typeof k!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(k))return false;const d=new Date(k+'T12:00:00');return !isNaN(+d)&&localDay(d)===k}
function validJournal(j){return Array.isArray(j)&&j.length<=1000&&new Set(j.map(x=>x?.day)).size===j.length&&j.every(x=>x&&validDay(x.day)&&typeof x.mood==='string'&&Object.hasOwn(moodOptions,x.mood)&&typeof x.sleep==='string'&&Object.hasOwn(sleepOptions,x.sleep)&&typeof x.note==='string'&&x.note.length<=500)}
function scheduleFromDays(values){const sorted=[...values].sort((a,b)=>a-b);return Array.from({length:7},(_,i)=>{const index=sorted.indexOf(i);return index<0?null:['strength','walk','mat','mobility'][index%4]})}
function validSchedule(values){return Array.isArray(values)&&values.length===7&&Array.from(values).every(v=>v===null||(typeof v==='string'&&Object.hasOwn(activities,v)))}
function daysFromSchedule(values){return values.flatMap((v,i)=>v===null?[]:[i])}
function validFavorites(values){return Array.isArray(values)&&values.length<=Object.keys(exercise).length&&new Set(values).size===values.length&&Array.from(values).every(v=>typeof v==='string'&&Object.hasOwn(exercise,v))}
const environmentOptions={any:'Bez preference',home:'Doma',outside:'Venku'};
const coachQuestions=[
{key:'experience',title:'Jaké máš zkušenosti s pohybem?',options:{begin:'Teprve začínám',sometimes:'Občas se hýbu',regular:'Pohyb je součástí mého života'}},
{key:'comfort',title:'Jak se cítíš při běžné chůzi?',options:{comfortable:'Příjemně',breaks:'Někdy potřebuji přestávku',discomfort:'Někdy cítím nepohodlí'}},
{key:'environment',title:'Kde je ti pohyb příjemný?',options:{home:'Doma',outside:'Venku',both:'Doma i venku'}},
{key:'activity',title:'Co tě láká vyzkoušet?',options:{walk:'Procházky',mat:'Pohyb na podložce',mobility:'Jemná mobilita',strength:'Jemný pohyb celého těla',rest:'Spíš klid a odpočinek',unknown:'Zatím nevím'}},
{key:'time',title:'Kolik času si obvykle chceš vyhradit?',options:{short:'Pár minut',ten:'Asi 10 minut',fifteen:'Asi 15 minut',flex:'Podle aktuálního pocitu'}}
];
const discoveryItems={walk:'Klidná chůze',chair:'Vstávání ze židle',shoulder:'Jemná mobilita',breath:'Klid a dýchání'};
const discoveryOptions={'':'Bez záznamu',comfortable:'Je mi to příjemné',adjust:'Vyhovuje mi s úpravou',avoid:'Raději vynechám',unknown:'Nevím / nechci hodnotit'};
function validDiscovery(value){return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===Object.keys(discoveryItems).length&&Object.keys(discoveryItems).every(k=>Object.hasOwn(value,k)&&typeof value[k]==='string'&&Object.hasOwn(discoveryOptions,value[k]))}
function validCoach(value){return value!==null&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).length===coachQuestions.length&&coachQuestions.every(q=>Object.hasOwn(value,q.key)&&typeof value[q.key]==='string'&&(value[q.key]==='skip'||Object.hasOwn(q.options,value[q.key])))}
const coachRestOptions={'':'Bez vlastní preference',rest:'Teď dávám přednost odpočinku'};
const activityFeelOptions={'':'Bez záznamu','Příjemně':'Příjemně','Stejně':'Stejně','Unaveně':'Unaveně','Nepohodlí':'Nepohodlí'};
const coachChangeLabels={experience:'Zkušenosti s pohybem',comfort:'Pocit při chůzi',environment:'Prostředí z dotazníku',activity:'Volba aktivity',time:'Čas z dotazníku',profileEnvironment:'Prostředí z profilu',duration:'Délka v profilu',rest:'Odpočinek',...discoveryItems};
function validCoachChanges(entries){
  return Array.isArray(entries)&&entries.length<=180&&entries.every(x=>x&&validDay(x.day)&&Object.hasOwn(coachChangeLabels,x.key));
}
function normalized(s){return {...s,profile:{...s.profile,schedule:s.profile.schedule??scheduleFromDays(s.profile.days),favorites:s.profile.favorites??[],environment:s.profile.environment??'any',welcomeSeen:s.profile.welcomeSeen??false},journal:s.journal??[]}}
const defaults=()=>({version:1,profile:{name:'',duration:12,days:[0,2,4,6],schedule:scheduleFromDays([0,2,4,6]),favorites:[],environment:'any',welcomeSeen:false,voice:false},history:[],check:{energy:'normal',pain:false},notes:'',journal:[]});
function valid(s){return s&&s.version===1&&s.profile&&typeof s.profile.name==='string'&&s.profile.name.length<=60&&[5,10,12,15,20].includes(s.profile.duration)&&Array.isArray(s.profile.days)&&s.profile.days.length<=7&&new Set(s.profile.days).size===s.profile.days.length&&s.profile.days.every(n=>Number.isInteger(n)&&n>=0&&n<=6)&&typeof s.profile.voice==='boolean'&&(!Object.hasOwn(s.profile,'environment')||(typeof s.profile.environment==='string'&&Object.hasOwn(environmentOptions,s.profile.environment)))&&(!Object.hasOwn(s.profile,'coach')||validCoach(s.profile.coach))&&(!Object.hasOwn(s.profile,'discovery')||validDiscovery(s.profile.discovery))&&(!Object.hasOwn(s.profile,'coachRest')||s.profile.coachRest==='rest')&&(!Object.hasOwn(s.profile,'coachChanges')||validCoachChanges(s.profile.coachChanges))&&(!Object.hasOwn(s.profile,'welcomeSeen')||typeof s.profile.welcomeSeen==='boolean')&&(!Object.hasOwn(s.profile,'favorites')||validFavorites(s.profile.favorites))&&(!Object.hasOwn(s.profile,'schedule')||(validSchedule(s.profile.schedule)&&daysFromSchedule(s.profile.schedule).join(',')===[...s.profile.days].sort((a,b)=>a-b).join(',')))&&Array.isArray(s.history)&&s.history.length<=10000&&s.history.every(h=>h&&typeof h.date==='string'&&!isNaN(Date.parse(h.date))&&Object.hasOwn(activities,h.type)&&Number.isFinite(h.seconds)&&h.seconds>=0&&h.seconds<=86400&&typeof h.finished==='boolean'&&typeof h.feel==='string')&&s.check&&['low','normal','good'].includes(s.check.energy)&&typeof s.check.pain==='boolean'&&typeof s.notes==='string'&&s.notes.length<=2000&&(!Object.hasOwn(s,'journal')||validJournal(s.journal))}
function decodeState(raw){try{const x=JSON.parse(raw);return valid(x)?normalized(x):null}catch{return null}}
function loadState(store){
  try{const primary=store.getItem(KEY),mirror=store.getItem(BACKUP_KEY),a=decodeState(primary),b=decodeState(mirror);
    if(a)return {data:a,primary,kind:'primary'};
    if(b)return {data:b,primary,kind:'recovered'};
    return {data:defaults(),primary,kind:primary===null&&mirror===null?'new':'damaged'};
  }catch{return {data:defaults(),primary:null,kind:'unavailable'}}
}
const loaded=(()=>{try{return loadState(localStorage)}catch{return {data:defaults(),primary:null,kind:'unavailable'}}})();
let state=loaded.data,observedRaw=loaded.primary,storageKind=loaded.kind,storageOK=['primary','new'].includes(loaded.kind),mirrorOK=true;
function save({replace=false}={}){
  try{
    if(!valid(state))throw Error('invalid');
    if(!replace&&['damaged','unavailable','recovered','conflict'].includes(storageKind)){storageOK=false;return false}
    const current=localStorage.getItem(KEY);
    if(current!==observedRaw){storageKind='conflict';storageOK=false;return false}
    const raw=JSON.stringify(state);
    // Remove an older mirror first so deleted notes are not kept in a stale copy.
    const preserveMirror=storageKind==='recovered';
    if(!preserveMirror)localStorage.removeItem(BACKUP_KEY);
    localStorage.setItem(KEY,raw);
    observedRaw=raw;storageKind='primary';storageOK=true;
    try{if(preserveMirror)localStorage.removeItem(BACKUP_KEY);localStorage.setItem(BACKUP_KEY,raw);mirrorOK=true}catch{mirrorOK=false}
    return true;
  }catch{storageOK=false;return false}
}
function restoreFromMirror(){
  if(storageKind!=='recovered')return false;
  return save({replace:true});
}
function resetLocal(){
  try{
    if(localStorage.getItem(KEY)!==observedRaw){storageKind='conflict';storageOK=false;return false}
    localStorage.removeItem(BACKUP_KEY);localStorage.removeItem(KEY);
    observedRaw=null;state=defaults();coachPauseDay=null;storageKind='new';storageOK=true;mirrorOK=true;return true;
  }catch{storageOK=false;return false}
}
function storageMessage(){
  if(storageKind==='conflict')return 'Data se změnila v jiné kartě. Exportuj své rozpracované údaje a poté znovu načti aplikaci.';
  if(storageKind==='recovered')return 'Hlavní záznam není čitelný. Načetla se místní záložní kopie. V profilu ji můžeš potvrdit nebo exportovat.';
  if(storageKind==='damaged')return 'Uložená data nejsou čitelná. Automatický zápis je zablokován, aby nedošlo k přepsání. V profilu můžeš importovat vlastní zálohu.';
  if(!storageOK)return 'Zápis do úložiště selhal. Rozpracované údaje mohou být pouze v paměti. Exportuj zálohu před zavřením.';
  if(!mirrorOK)return 'Hlavní záznam je uložený, ale místní záložní kopie se nepodařila vytvořit.';
  return '';
}
const app=document.querySelector('#app'),nav=document.querySelector('#nav');let page='today',session=null,tick=null,selected='strength',libraryFilter='all',libraryQuery='',libraryGear='all',libraryLevel='all',preview=null,trainSection='routines';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function todayIndex(){return(new Date().getDay()+6)%7}function typeFor(i){return (state.profile.schedule??scheduleFromDays(state.profile.days))[i]??null}
function weekStart(now=new Date()){const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()}
function weekDay(i,now=new Date()){const d=new Date(weekStart(now));d.setDate(d.getDate()+i);return d}
function recordsForDay(i,now=new Date()){const from=+weekDay(i,now),to=+weekDay(i+1,now);return state.history.filter(h=>{const t=Date.parse(h.date);return t>=from&&t<to&&h.seconds>0})}
function weekRecords(now=new Date()){return Array.from({length:7},(_,i)=>recordsForDay(i,now)).flat()}
function shortDate(d){return d.toLocaleDateString('cs-CZ',{day:'numeric',month:'numeric'})}
function latestRecord(){return state.history.filter(h=>h.seconds>0&&Date.parse(h.date)<=Date.now()).reduce((latest,h)=>!latest||Date.parse(h.date)>=Date.parse(latest.date)?h:latest,null)}
function feedback(feel){switch(feel){case 'Nepohodlí':return 'Při nepohodlí aktivitu odlož. Pokud potíže trvají, poraď se se zdravotníkem.';case 'Unaveně':return 'Dopřej si odpočinek. Příště můžeš zvolit kratší aktivitu nebo volno.';case 'Příjemně':return 'Je v pořádku zůstat u toho, co ti bylo příjemné. Zátěž nemusíš zvyšovat.';case 'Stejně':return 'I běžný pocit po pohybu je v pořádku. Řiď se tím, jak se cítíš dnes.';default:return 'Vyber si podle aktuálního pocitu. Odpočinek je stejně platná volba.'}}
let homeDay=null;
function weekStrip(now=new Date(),interactive=false){return `<div class="days">${days.map((d,i)=>{const logged=recordsForDay(i,now).length>0,planned=state.profile.days.includes(i),isToday=i===(now.getDay()+6)%7;const tag=interactive?'button':'div';return `<${tag} class="day ${logged?'logged':planned?'on':''} ${isToday?'current-day':''}" ${interactive?`type="button" data-act="homeday:${i}" aria-expanded="${homeDay===i}" aria-controls="home-day-detail"`:''} ${isToday?'aria-current="date"':''} aria-label="${d} ${shortDate(weekDay(i,now))}, ${logged?'zaznamenaná aktivita':planned?'v plánu':'volno'}"><span class="day-name">${d}</span><small>${shortDate(weekDay(i,now))}</small><span aria-hidden="true">${logged?'✓':planned?'◇':'–'}</span></${tag}>`}).join('')}</div><p class="week-legend muted">✓ Záznam · ◇ Plán · – Volno</p>${interactive?homeDayDetail(now):''}`}
function homeDayDetail(now=new Date()){if(!Number.isInteger(homeDay)||homeDay<0||homeDay>6)return '<div id="home-day-detail" hidden></div>';const t=typeFor(homeDay),logs=recordsForDay(homeDay,now);return `<div id="home-day-detail" class="home-day-detail"><div class="row spread"><strong>${esc(weekDay(homeDay,now).toLocaleDateString('cs-CZ',{weekday:'long',day:'numeric',month:'long'}))}</strong><button type="button" class="day-close" data-act="closeday" aria-label="Zavřít detail dne">×</button></div><p>${t?esc(activities[t].name):'Odpočinek / volno'}</p>${logs.length?`<p class="muted">Záznam: ${logs.map(h=>esc(activities[h.type].name)).join(' · ')}</p>`:''}${t?button('Prohlédnout aktivitu','prepare:'+t,'wide'):button('Otevřít plán','page:plan','wide')}</div>`}
function head(title,subtitle='',home=false){return `<header class="page-header"><div class="brand"><span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M10 12h8l6 19 6-19h8L27 38h-6z" fill="currentColor"/><path d="M32 10h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span><p class="eyebrow">BANGER FIT <span>VĚRA EDITION</span></p>${home?`<button class="home-settings" data-act="page:profile" aria-label="Nastavení profilu">${homeIcon('settings')}</button>`:''}</div><h1>${esc(title)}</h1>${subtitle?`<p class="muted ${home?'hero-date':''}">${esc(subtitle)}</p>`:''}</header>${storageMessage()?`<p class="notice" role="status">${esc(storageMessage())}</p>`:''}`}
function button(label,act,cls=''){return `<button class="${cls}" data-act="${act}">${esc(label)}</button>`}
const navPaths={today:'<path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/>',train:'<path d="M4 9v6m4-8v10m8-10v10m4-8v6M8 12h8"/>',plan:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m4 5h2m4 0h2"/>',progress:'<path d="M4 19V5m0 14h16M8 15l4-4 3 2 5-6"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>'};
function navIcon(key){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${navPaths[key]||''}</svg>`}
const activityCovers={strength:'march',walk:'walk',mat:'bridge',mobility:'reach'};
function exerciseArt(key,loading='lazy'){
  return `<img class="exercise-art" src="./assets/exercises/${key}.webp" width="720" height="480" loading="${loading}" decoding="async" alt="">`;
}
function render(){app.className=session?'':page==='today'?'home-view':page==='train'?'train-view':page==='plan'?'plan-view':page==='progress'?'progress-view':page==='habits'?'habits-view':page==='profile'?'profile-view':page==='coach'?'coach-view':'';nav.innerHTML=[['today','⌂','Dnes'],['train','◇','Trénink'],['plan','▦','Plán'],['progress','▥','Pokrok'],['profile','◎','Profil']].map(([p,i,t])=>`<button data-page="${p}" ${(page===p||(['habits','coach'].includes(page)&&p==='today'))?'aria-current="page"':''}>${navIcon(p)}<span class="nav-label">${t}</span></button>`).join('');if(session){renderSession();return}const views={today,train,plan,progress,profile,habits,coach};const keepBackups=page==='profile'&&app.querySelector('#profile-backups')?.open;app.innerHTML=views[page]();if(keepBackups){const panel=app.querySelector('#profile-backups');if(panel)panel.open=true}}
function journalEntry(day=localDay()){return state.journal.find(x=>x.day===day)||{day,mood:'',sleep:'',note:''}}
function setJournal(entry){if(!validJournal([entry]))return false;const next=state.journal.filter(x=>x.day!==entry.day);if(entry.mood||entry.sleep||entry.note.trim())next.push({...entry,note:entry.note.trim()});if(!validJournal(next))return false;state.journal=next;save();return true}
function journalMessage(entry){if(entry.sleep==='tired'||entry.mood==='hard')return 'Dnes si můžeš dopřát klid a podporu. Nemusíš nic dohánět.';return 'Všímej si, co ti dělá dobře. Záznam je jen pro tebe a nemusíš ho vyplňovat každý den.'}
function selectOptions(options,selected){return Object.entries(options).map(([k,v])=>`<option value="${k}" ${k===selected?'selected':''}>${esc(v)}</option>`).join('')}
function habits(){const day=localDay(),e=journalEntry(day),past=[...state.journal].filter(x=>x.day!==day).sort((a,b)=>b.day.localeCompare(a.day)).slice(0,14);return head('Pro sebe','Dobrovolný prostor pro odpočinek, jídlo a vlastní pocity.')+`<section class="card journal-card"><p class="eyebrow">DENNÍ ZÁZNAM · ${esc(day)}</p><h2>Jak se dnes máš?</h2><form id="journalform"><label class="field">Nálada<select name="mood">${selectOptions(moodOptions,e.mood)}</select></label><label class="field">Jak se cítíš po spánku?<select name="sleep">${selectOptions(sleepOptions,e.sleep)}</select></label><label class="field">Poznámka (nepovinná)<textarea name="note" maxlength="500" rows="4" placeholder="Co mi dnes udělalo dobře?">${esc(e.note)}</textarea></label><button class="primary wide" type="submit">Uložit dnešní záznam</button></form><p class="notice journal-tip">${esc(journalMessage(e))}</p><p id="journal-status" role="status"></p>${button('Smazat dnešní záznam','journaldelete:'+day,'wide')}</section><section class="card"><h2>Regenerace</h2><p>Odpočívej podle potřeby. Pravidelný spánek, chvíle klidu a čas s blízkými mohou pomoci cítit se lépe.</p></section><section class="card"><h2>Inspirace na jídlo</h2><p>Jídlo je zdrojem energie i potěšení. Jez pravidelně podle hladu a potřeb. Následující nápady jsou jen inspirací, ne jídelníčkem.</p><div class="meal-ideas"><div><strong>Jogurt, ovoce a vločky</strong><p>Snadná snídaně nebo svačina.</p></div><div><strong>Rýže, zelenina a vejce nebo tofu</strong><p>Jednoduchý oběd podle chuti.</p></div><div><strong>Pečivo, pomazánka a zelenina</strong><p>Varianta na večeři nebo svačinu.</p></div></div><p class="muted">Pij podle žízně a měj pití po ruce.</p></section><section class="card"><h2>Poslední záznamy</h2>${past.length?past.map(x=>`<details class="listitem"><summary>${esc(x.day)} · ${esc(moodOptions[x.mood])}</summary><p>${esc(sleepOptions[x.sleep])}</p><p class="journal-note">${esc(x.note)}</p>${button('Smazat záznam','journaldelete:'+x.day)}</details>`).join(''):'<p class="muted">Zatím žádné starší záznamy.</p>'}<p class="muted">Zobrazuje se nejvýše 14 starších záznamů. Úplná historie je v exportu zálohy.</p></section>${button('Zpět na hlavní obrazovku','page:today','wide')}`}
function setPreferences(environment,welcomeSeen=true){if(typeof environment!=='string'||!Object.hasOwn(environmentOptions,environment)||typeof welcomeSeen!=='boolean')return false;return saveCoachProfile({...state.profile,environment,welcomeSeen},state.profile.environment===environment?{}:{profileEnvironment:environment!=='any'})}
function preferenceCard(){const env=state.profile.environment??'any';const seen=state.profile.welcomeSeen??false;return `<section class="card preferences-card"><p class="eyebrow">${seen?'MOJE PREFERENCE':'ZAČÍNÁME'}</p><h2>${seen?'Moje prostředí':'Přizpůsob si aplikaci'}</h2><p class="muted">Vyber si prostředí pro rychlejší orientaci. Plán ani délka aktivit se tím nemění.</p><form id="preferencesform"><label class="field">Kde je ti pohyb příjemný?<select name="environment">${selectOptions(environmentOptions,env)}</select></label><button class="wide" type="submit">Uložit preference</button></form><p id="preferences-status" role="status"></p></section>`}
function favoriteShortcut(){const items=state.profile.favorites??[];return `<section class="card shortcut-card"><p class="eyebrow">MOJE KNIHOVNA</p><h2>Oblíbené položky</h2>${items.length?`<p>${items.slice(0,3).map(k=>esc(exercise[k][0])).join(' · ')}</p>`:'<p class="muted">Oblíbené položky si můžeš označit v knihovně.</p>'}${button(items.length?'Otevřít oblíbené':'Otevřít knihovnu',items.length?'openlibrary:favorites':'openlibrary:all','wide')}</section>`}
function environmentShortcut(){const env=state.profile.environment??'any';if(env==='any')return '';return `<section class="card shortcut-card"><p class="eyebrow">PREFEROVANÉ PROSTŘEDÍ</p><h2>${esc(environmentOptions[env])}</h2><p class="muted">Prohlédni si možnosti v tomto prostředí, pokud máš chuť. Odpočinek je vždy v pořádku.</p>${button('Prohlédnout možnosti','openlibrary:'+(env==='outside'?'outdoor':'home'),'wide')}</section>`}
const homePaths={settings:'<path d="M9 2h6l.5 3 1.5.8 2.7-1.1 3 5.2-2.3 2 .0 1.7 2.3 2-3 5.2-2.7-1.1-1.5.8-.5 3H9l-.5-3-1.5-.8-2.7 1.1-3-5.2 2.3-2v-1.7l-2.3-2 3-5.2L7 5.8l1.5-.8z" transform="translate(1 .3) scale(.92)"/><circle cx="12" cy="12" r="3"/>',journal:'<path d="M5 4h13a1 1 0 0 1 1 1v15H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Zm-2 13h15M8 9h6m-6 4h4"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9Z"/>',relax:'<path d="M12 21c-6 0-9-5-9-10 4 0 7 2 9 6 2-4 5-6 9-6 0 5-3 10-9 10Zm0-4c-4-5-4-9 0-14 4 5 4 9 0 14Z"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m4 5h2m4 0h2"/>'};
function homeIcon(k){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${homePaths[k]??''}</svg>`}
function setHomeMood(mood){if(!Object.hasOwn(moodOptions,mood))return false;const entry=journalEntry(),next=state.journal.filter(x=>x.day!==entry.day);if(mood||entry.sleep||entry.note)next.push({...entry,mood});if(!validJournal(next))return false;const prior=state.journal;state.journal=next;if(save())return true;state.journal=prior;return false}
const moodPaths={hard:'M8 16q4-5 8 0',neutral:'M8 14h8',good:'M8 13q4 5 8 0'};
function moodIcon(k){return `<svg class="mood-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" fill-opacity=".12"/><circle cx="8.5" cy="9" r=".75" fill="currentColor"/><circle cx="15.5" cy="9" r=".75" fill="currentColor"/><path d="${moodPaths[k]}"/></svg>`}
function homeMood(embedded=false){const selected=journalEntry().mood;return `<section class="${embedded?'home-mood embedded-mood':'card home-mood'}"><div class="row spread"><h2>Jak se dnes cítíš?</h2>${selected?`<button class="mood-clear" data-act="homemood:">Zrušit</button>`:''}</div><div class="mood-options">${[['hard','Náročně'],['neutral','Neutrálně'],['good','Příjemně']].map(([key,label])=>`<button data-act="homemood:${key}" aria-pressed="${selected===key}">${moodIcon(key)}<small>${label}</small></button>`).join('')}</div><p id="home-mood-status" role="status">${selected?'Nálada zaznamenaná v deníku.':'Dobrovolný záznam do deníku.'}</p></section>`}
function homeShortcuts(){const env=state.profile.environment??'any';return `<section class="home-shortcuts"><h2>Rychlé odkazy</h2><div class="home-link-grid">${[['journal','Můj deník','page:habits'],['star','Oblíbené','openlibrary:favorites'],['relax','Relaxace','openlibrary:rest'],['calendar','Můj plán','page:plan']].map(([icon,label,action])=>`<button class="home-link" data-act="${action}">${homeIcon(icon)}<span>${label}</span></button>`).join('')}</div>${env!=='any'?`<button class="wide home-environment" data-act="openlibrary:${env==='outside'?'outdoor':'home'}">Možnosti · ${esc(environmentOptions[env])}</button>`:''}</section>`}
let coachStep=0,coachDraft={},coachEditing=false,coachStatus='',coachSection='overview',coachPlanDraft=null,coachPauseDay=null;
function saveCoachProfile(next,changes={}){
  const previous=state.profile,day=localDay();
  let entries=previous.coachChanges??[];
  for(const [key,record] of Object.entries(changes)){
    entries=entries.filter(x=>x.key!==key||(record&&x.day!==day));
    if(record)entries.push({key,day});
  }
  if(entries.length)next.coachChanges=entries.slice(-180);
  else delete next.coachChanges;
  state.profile=next;
  if(save())return true;
  state.profile=previous;
  return false;
}
function setCoach(value){
  if(value!==null&&!validCoach(value))return false;
  const previous=state.profile.coach,next={...state.profile},changes={};
  if(value===null)delete next.coach;
  else next.coach={...value};
  for(const {key} of coachQuestions){
    const was=previous?.[key]??'skip',is=value?.[key]??'skip';
    if(was!==is)changes[key]=is!=='skip';
  }
  return saveCoachProfile(next,changes);
}
function setCoachRest(value){
  if(!Object.hasOwn(coachRestOptions,value))return false;
  const next={...state.profile};
  if(value)next.coachRest=value;
  else delete next.coachRest;
  return saveCoachProfile(next,(state.profile.coachRest??'')===value?{}:{rest:!!value});
}
function setActivityFeel(index,value){
  const item=state.history[index];
  if(!item||(!Object.hasOwn(activityFeelOptions,value)&&value!==item.feel))return false;
  const previous=state.history;
  state.history=previous.map((h,i)=>i===index?{...h,feel:value}:h);
  if(save())return true;
  state.history=previous;
  return false;
}
function beginCoach(){coachSection='preferences';coachDraft={...(state.profile.coach??{})};coachStep=0;coachEditing=true;coachStatus='';render()}
function coachAnswer(value){const q=coachQuestions[coachStep];if(!coachEditing||!q||!(value==='skip'||Object.hasOwn(q.options,value)))return false;coachDraft={...coachDraft,[q.key]:value};return true}
function setDiscovery(value){
  if(value!==null&&!validDiscovery(value))return false;
  const previous=state.profile.discovery,next={...state.profile},changes={};
  if(value===null||Object.values(value).every(v=>v===''))delete next.discovery;
  else next.discovery={...value};
  for(const key of Object.keys(discoveryItems)){
    const was=previous?.[key]??'',is=value?.[key]??'';
    if(was!==is)changes[key]=!!is;
  }
  return saveCoachProfile(next,changes);
}
function discoveryPanel(){const saved=state.profile.discovery??{};return `<section class="card coach-discovery"><p class="eyebrow">SEZNAMOVACÍ AKTIVITY</p><h2>Co mi vyhovuje?</h2><p class="muted">Vycházej ze své dosavadní zkušenosti. Nemusíš žádný pohyb zkoušet ani nic dokazovat. Každou položku můžeš nechat bez odpovědi.</p><form id="discoveryform">${Object.entries(discoveryItems).map(([k,label])=>`<div class="discovery-item">${exerciseArt(k)}<label class="field"><span>${esc(label)}</span><select name="${k}">${selectOptions(discoveryOptions,saved[k]??'')}</select></label></div>`).join('')}<button class="primary wide" type="submit">Uložit zkušenosti</button></form><p id="discovery-status" role="status"></p>${state.profile.discovery?button('Odstranit zkušenosti','discoverydelete','wide'):''}<p class="muted discovery-note">Nepohodlí není výzva k překonání. Odpočinek nebo vynechání jsou v pořádku. Ilustrace nejsou ověřený návod k technice. Uložení nezmění plán.</p></section>`}
function coachRecentFeedback(data,now=new Date()){
  const from=new Date(now);from.setDate(from.getDate()-13);from.setHours(0,0,0,0);
  const recent=(data.history??[]).filter(h=>{const time=Date.parse(h.date);return time>=+from&&time<=+now&&Object.hasOwn(activities,h.type)});
  const avoided=Object.keys(activities).filter(k=>recent.some(h=>h.type===k&&h.feel==='Nepohodlí'));
  const day=localDay(now),entry=(data.journal??[]).find(e=>e.day===day);
  const tiredToday=recent.some(h=>localDay(new Date(h.date))===day&&['Unaveně','Nepohodlí'].includes(h.feel));
  return {avoided,entry,tiredToday};
}
function coachTimeCap(profile){
  return Math.min(profile.duration,({short:5,ten:10,fifteen:15})[profile.coach?.time]??profile.duration);
}
function coachEnvironment(profile){
  const answer=profile.coach?.environment;
  return answer&&answer!=='skip'?answer:profile.environment;
}
function coachActivityReasons(profile,key,recent){
  const reasons=[];
  const environment=coachEnvironment(profile);
  if((environment==='outside'&&key!=='walk')||(environment==='home'&&key==='walk'))reasons.push('Tahle aktivita neodpovídá uložené volbě prostředí.');
  if(recent.avoided.includes(key))reasons.push('U této aktivity je v posledních 14 dnech zaznamenané nepohodlí.');
  if(activities[key].ex.some(k=>['avoid','adjust'].includes(profile.discovery?.[k])))reasons.push('Aktivita obsahuje pohyb, který raději vynecháš nebo chceš upravit.');
  if(key==='walk'&&profile.coach?.comfort==='breaks')reasons.push('U chůze jsi uvedla, že někdy potřebuješ přestávku.');
  return reasons;
}
function coachRestReasons(data,recent){
  const reasons=[];
  if(data.check.pain)reasons.push('Máš zaznamenanou bolest nebo neobvyklé potíže.');
  if(data.profile.coachRest==='rest')reasons.push('V preferencích sis zvolila odpočinek.');
  if(data.check.energy==='low')reasons.push('Zvolila jsi nízkou energii. Klidnější den je v pořádku.');
  if(recent.entry?.sleep==='tired')reasons.push('Dnes se po spánku cítíš unaveně.');
  if(recent.entry?.mood==='hard')reasons.push('Do deníku sis dnes zapsala náročný den.');
  if(recent.tiredToday)reasons.push('Po dnešním pohybu je zaznamenaná únava nebo nepohodlí.');
  if(data.profile.coach?.comfort==='discomfort')reasons.push('V dotazníku uvádíš nepohodlí při chůzi.');
  if(data.profile.coach?.activity==='rest')reasons.push('V dotazníku dáváš přednost klidu a odpočinku.');
  return reasons;
}
function coachDailyAdvice(data,now=new Date(),pauseDay=null){
  const pausedToday=pauseDay===localDay(now);
  const recent=coachRecentFeedback(data,now);
  const planned=(data.profile.schedule??scheduleFromDays(data.profile.days))[(now.getDay()+6)%7];
  const reasons=coachRestReasons(data,recent);
  if(pausedToday)reasons.unshift('Pro dnešek sis zvolila pauzu od doporučení trenéra.');
  if(planned)reasons.push(...coachActivityReasons(data.profile,planned,recent));
  const activity=reasons.length?null:planned,duration=coachTimeCap(data.profile);
  if(!reasons.length){
    if(!planned)reasons.push('V rozpisu máš dnes volno. Můžeš si ho nechat pro sebe.');
    else if(duration<data.profile.duration)reasons.push('Z rozpisu vybírám dnešní aktivitu v kratší verzi podle tvé časové preference.');
    else if(data.profile.coach?.activity===planned)reasons.push('Tuhle aktivitu máš v rozpisu a vybrala sis ji v dotazníku.');
    else reasons.push('Tuhle možnost máš v dnešním rozpisu. Sama rozhodneš, jestli se ti hodí.');
  }
  return {rest:!activity,activity,duration,reasons,pausedToday,title:activity?activities[activity].name:'Den pro odpočinek'};
}
// Substitutions can keep a routine or move to the same or a gentler preset.
const coachEffort={mobility:0,walk:1,mat:2,strength:2};
function coachPlanProposal(profile,check,data=null,now=new Date()){
  if(!validCoach(profile.coach))return null;
  const answers=profile.coach,current=profile.schedule??scheduleFromDays(profile.days);
  const recent=data?coachRecentFeedback(data,now):{avoided:[]};
  const duration=coachTimeCap(profile);
  const rest=check?.pain||answers.comfort==='discomfort'||answers.activity==='rest'||profile.coachRest==='rest';
  const todayRest=check?.energy==='low'||recent.tiredToday||recent.entry?.sleep==='tired'||recent.entry?.mood==='hard';
  const today=(now.getDay()+6)%7;
  const allowed=rest?[]:Object.keys(activities).filter(k=>coachActivityReasons(profile,k,recent).length===0);
  const choices=current.map((key,i)=>!key||(i===today&&todayRest)?[]:allowed.filter(k=>coachEffort[k]<=coachEffort[key]));
  let preferredUsed=false;
  const schedule=current.map((key,i)=>{
    const options=choices[i],preferred=answers.activity;
    if(!preferredUsed&&options.includes(preferred)){preferredUsed=true;return preferred}
    if(options.includes(key))return key;
    return options.includes(preferred)?preferred:null;
  });
  const reasons=[];
  if(rest)reasons.push('Podle tvých údajů nabízím týden s prostorem na odpočinek.');
  else {
    if(preferredUsed)reasons.push('Do návrhu se vešla zvolená aktivita: '+activities[answers.activity].name+'.');
    if(todayRest&&current[today])reasons.push('Dnes nabízím volno podle zaznamenané nálady, energie nebo zpětné vazby.');
    if(!schedule.some(Boolean))reasons.push('Pro zadané preference a rozpis nemám vhodnou aktivitu.');
    const exclusions=[...new Set(current.filter(Boolean).flatMap(k=>coachActivityReasons(profile,k,recent)))];
    reasons.push(...exclusions);
  }
  if(duration<profile.duration)reasons.push('Preferovanou délku zkracuji podle tvé časové odpovědi.');
  if(!reasons.length)reasons.push('Uložený rozpis odpovídá zadaným preferencím. Můžeš si ho ponechat.');
  return {schedule,duration,allowed,choices,current,reasons};
}
function validCoachPlanValues(proposal,values){
  return validSchedule(values)&&values.every((v,i)=>v===null||proposal.choices[i].includes(v));
}
function applyCoachPlan(values){
  const proposal=coachPlanProposal(state.profile,state.check,state);
  if(!proposal||!validCoachPlanValues(proposal,values))return false;
  return saveCoachProfile({...state.profile,schedule:[...values],days:daysFromSchedule(values),duration:proposal.duration});
}
function coachPlanDraftKey(proposal){return JSON.stringify([proposal.current,proposal.schedule,proposal.duration,proposal.choices])}
function coachPlanValues(proposal,draft){return draft?.key===coachPlanDraftKey(proposal)&&validCoachPlanValues(proposal,draft.values)?[...draft.values]:[...proposal.schedule]}
function coachPlanPanel(){const proposal=coachPlanProposal(state.profile,state.check,state);if(!proposal)return `<section class="card coach-plan"><p class="eyebrow">OSOBNÍ PLÁN</p><h2>Návrh týdne</h2><p class="muted">Nejdřív si ulož odpovědi v dotazníku. Pak ti trenér nabídne upravitelný návrh.</p></section>`;const values=coachPlanValues(proposal,coachPlanDraft);return `<section class="card coach-plan"><p class="eyebrow">OSOBNÍ PLÁN</p><h2>Tvůj návrh týdne</h2><p class="muted">Návrh vychází z odpovědí a aktuálního rozpisu. Nic se nezmění bez uložení.</p><div class="coach-plan-reasons">${proposal.reasons.map(r=>`<p>${esc(r)}</p>`).join('')}</div><p class="muted">Navržená preferovaná délka: <strong>${proposal.duration} min</strong>. Kdykoliv můžeš skončit dříve.</p><form id="coachplanform">${fullDays.map((day,i)=>`<div class="coach-plan-day">${exerciseArt(activityCovers[values[i]]??'breath')}<label class="field"><span>${esc(day)}</span><select name="day${i}"><option value="">Odpočinek / volno</option>${proposal.choices[i].map(k=>`<option value="${k}" ${values[i]===k?'selected':''}>${esc(activities[k].name)}</option>`).join('')}</select></label></div>`).join('')}<button type="submit" class="primary wide">Přijmout a uložit návrh</button></form>${coachPlanDraft?button('Obnovit původní návrh','coachplanreset','wide'):''}<p id="coach-plan-status" role="status"></p>${button('Ponechat stávající plán','page:plan','wide')}</section>`}
const coachSections={overview:'Přehled',plan:'Osobní plán',preferences:'Preference',discovery:'Zkušenosti',knowledge:'Co o mně ví',review:'Týdenní ohlédnutí'};
function coachSectionNav(){
  const icons={overview:'relax',plan:'calendar',preferences:'settings',discovery:'star',knowledge:'journal',review:'calendar'};
  return `<div class="coach-tabs" role="group" aria-label="Centrum trenéra">${Object.entries(coachSections).map(([k,label])=>`<button data-act="coachsection:${k}" aria-pressed="${coachSection===k}">${homeIcon(icons[k])}<span>${esc(label)}</span></button>`).join('')}</div>`;
}
const coachImageSize={portrait:560,avatar:144,welcome:520,rest:320,review:470};
function coachArt(key,priority='lazy'){
  const size=coachImageSize[key];
  return `<img class="coach-art coach-art-${key}" src="./assets/coach/${key}.webp" width="${size}" height="${size}" alt="" loading="${priority}" decoding="async">`;
}
function coachDailyPanel(advice,home=false){
  const summary=home?advice.reasons.slice(0,1):advice.reasons;
  const image=advice.rest?coachArt('rest',home?'eager':'lazy'):exerciseArt(activityCovers[advice.activity],home?'eager':'lazy');
  return `<section class="${home?'coach-home-advice':'card coach-daily'}">${image}<div class="coach-advice-copy"><p class="eyebrow">DNEŠNÍ DOPORUČENÍ</p><h2>${esc(advice.title)}${advice.activity?` <span class="coach-duration">${advice.duration} min</span>`:''}</h2>${summary.map(r=>`<p>${esc(r)}</p>`).join('')}${advice.activity?button('Připravit aktivitu','preparecoach','coach-action'):''}${button(advice.pausedToday?'Zrušit dnešní pauzu':'Dnes si dám pauzu',advice.pausedToday?'coachunpause':'coachpause','wide')}<p class="muted">Pauza mění pouze dnešní doporučení do zavření nebo obnovení aplikace. Uložený plán zůstává stejný.</p>${home?'':`<div class="coach-inline-actions">${button('Upravit záznam v deníku','page:habits')}${button('Nastavit energii','page:train')}</div>`}</div></section>`;
}
function coachRestPanel(){
  return `<section class="card coach-rest-settings">${coachArt('rest')}<div><h2>Odpočinek</h2><p class="muted">Tahle volba platí, dokud ji nezměníš.</p><form data-coach-edit="rest"><label class="field">Moje preference<select name="value">${selectOptions(coachRestOptions,state.profile.coachRest??'')}</select></label><button type="submit">Uložit</button></form></div></section>`;
}
function coachEditRow(label,key,options,value,remove=''){
  return `<details class="coach-edit-row"><summary><span>${esc(label)}</span><strong>${esc(options[value]??'Bez záznamu')}</strong></summary><form data-coach-edit="${key}"><label class="field">Nová hodnota<select name="value">${selectOptions(options,value)}</select></label><div class="coach-inline-actions"><button type="submit">Uložit</button>${value!==remove?`<button type="submit" name="remove" value="yes">Odstranit</button>`:''}</div></form></details>`;
}
let coachHistoryLimit=12,coachReviewOffset=0,coachPrepared=null;
function coachKnowledge(){
  const profile=state.profile,answers=profile.coach??{};
  const feedback=state.history.map((h,i)=>({h,i})).filter(({h})=>h.feel).sort((a,b)=>Date.parse(b.h.date)-Date.parse(a.h.date));
  const durationOptions={5:'5 minut',10:'10 minut',12:'12 minut (výchozí)',15:'15 minut',20:'20 minut'};
  return `<section class="card coach-knowledge"><h2>Co o mně trenér ví</h2><p class="muted">Tady vidíš vlastní odpovědi a nastavení. Každou položku můžeš otevřít a upravit.</p><h3>Odpovědi z dotazníku</h3>${coachQuestions.map(q=>coachEditRow(coachChangeLabels[q.key],'answer:'+q.key,{skip:'Bez odpovědi',...q.options},answers[q.key]??'skip','skip')).join('')}
  <h3>Preference z profilu</h3>${coachEditRow('Prostředí','environment',environmentOptions,profile.environment??'any','any')}${coachEditRow('Délka aktivity','duration',durationOptions,String(profile.duration),'12')}${coachEditRow('Odpočinek','rest',coachRestOptions,profile.coachRest??'')}${profile.favorites.length?`<ul class="coach-favorites">${profile.favorites.map(k=>`<li><span>${esc(exercise[k][0])}</span>${button('Odebrat z oblíbených','coachunstar:'+k)}</li>`).join('')}</ul>`:''}${button('Oblíbené pohyby v knihovně','openlibrary:favorites','coach-action')}
  <h3>Zkušenosti s pohyby</h3>${Object.entries(discoveryItems).map(([k,label])=>coachEditRow(label,'discovery:'+k,discoveryOptions,profile.discovery?.[k]??'')).join('')}
  <h3>Pocity po aktivitách</h3>${feedback.length?feedback.slice(0,coachHistoryLimit).map(({h,i})=>coachEditRow(activities[h.type].name+' · '+new Date(h.date).toLocaleDateString('cs-CZ'),'feel:'+i,Object.hasOwn(activityFeelOptions,h.feel)?activityFeelOptions:{...activityFeelOptions,legacy:h.feel},Object.hasOwn(activityFeelOptions,h.feel)?h.feel:'legacy')).join(''):'<p class="muted">Zatím tu nejsou zapsané pocity po aktivitách.</p>'}${feedback.length>coachHistoryLimit?button('Zobrazit starší pocity','coacholder','coach-action'):''}
  </section><section class="card coach-derived"><h2>Odvozené doporučení</h2><p class="muted">Výsledek pravidel nad uloženými údaji. Po úpravě podkladů se přepočítá.</p>${button('Zobrazit dnešní doporučení','coachsection:overview','coach-action')}</section>`;
}
function coachWeekSummary(data,now=new Date(),offset=0){
  const anchor=new Date(now);anchor.setDate(anchor.getDate()+offset*7);
  const from=weekDay(0,anchor),end=weekDay(7,anchor),first=localDay(from),last=localDay(weekDay(6,anchor));
  const history=data.history.filter(h=>{const t=Date.parse(h.date);return t>=+from&&t<+end&&t<=+now});
  const journal=data.journal.filter(x=>x.day>=first&&x.day<=last&&x.day<=localDay(now)&&(x.mood||x.sleep)).sort((a,b)=>a.day.localeCompare(b.day));
  const changes=(data.profile.coachChanges??[]).filter(x=>x.day>=first&&x.day<=last&&x.day<=localDay(now)).sort((a,b)=>a.day.localeCompare(b.day));
  return {from,last,history,journal,changes};
}
function coachReview(){
  const summary=coachWeekSummary(state,new Date(),coachReviewOffset);
  const {history,journal,changes}=summary;
  const byType=Object.keys(activities).map(k=>({name:activities[k].name,entries:history.filter(h=>h.type===k)})).filter(x=>x.entries.length);
  const namesForFeel=feel=>byType.filter(x=>x.entries.some(h=>h.feel===feel)).map(x=>x.name);
  const comfortable=namesForFeel('Příjemně'),uncomfortable=namesForFeel('Nepohodlí'),tired=namesForFeel('Unaveně');
  const discovery=Object.entries(state.profile.discovery??{});
  const preferred=discovery.filter(([,v])=>['comfortable','adjust'].includes(v)).map(([k,v])=>discoveryItems[k]+(v==='adjust'?' s úpravou':''));
  const excluded=discovery.filter(([,v])=>v==='avoid').map(([k])=>discoveryItems[k]);
  const suggestion=uncomfortable.length||excluded.length?'Pokud chceš, v dalším návrhu si nech prostor vynechat pohyby, u kterých máš uložené nepohodlí nebo přání je vynechat.':tired.length?'Pokud chceš, dopřej si v příštím rozpisu víc prostoru na odpočinek.':comfortable.length?'Pokud chceš, můžeš v rozpisu ponechat aktivitu, po které ses cítila příjemně.':'';
  return `<section class="card coach-review-head">${coachArt('review')}<div><h2>Týdenní ohlédnutí</h2><p class="muted">${shortDate(summary.from)} – ${shortDate(new Date(summary.last+'T12:00:00'))}</p></div></section><div class="coach-period" role="group" aria-label="Období ohlédnutí">${[[-1,'Minulý týden'],[0,'Tento týden']].map(([k,label])=>`<button data-act="coachweek:${k}" aria-pressed="${coachReviewOffset===k}">${label}</button>`).join('')}</div>
  <section class="card coach-review"><h3>Zaznamenané aktivity a pocity</h3>${byType.length?`<ul>${byType.map(({name,entries})=>`<li><strong>${esc(name)}</strong> · ${entries.length}×${entries.some(h=>h.feel)?`<small>${esc([...new Set(entries.map(h=>h.feel).filter(Boolean))].join(' · '))}</small>`:''}</li>`).join('')}</ul>`:'<p class="muted">Pro tento týden tu zatím nejsou záznamy aktivit.</p>'}
  ${journal.length?`<h3>Pocity z deníku</h3><ul>${journal.map(x=>`<li>${shortDate(new Date(x.day+'T12:00:00'))} · ${esc([x.mood&&moodOptions[x.mood],x.sleep&&'Po spánku '+sleepOptions[x.sleep].toLocaleLowerCase('cs-CZ')].filter(Boolean).join(' · '))}</li>`).join('')}</ul>`:''}
  ${comfortable.length?`<h3>Po čem ti bylo příjemně</h3><p>${esc(comfortable.join(', '))}</p>`:''}${uncomfortable.length?`<h3>U čeho jsi zapsala nepohodlí</h3><p>${esc(uncomfortable.join(', '))}</p>`:''}
  ${preferred.length?`<h3>Co ti vyhovuje podle aktuálních odpovědí</h3><p>${esc(preferred.join(', '))}</p>`:''}${excluded.length?`<h3>Co chceš podle aktuálních odpovědí vynechat</h3><p>${esc(excluded.join(', '))}</p>`:''}
  <h3>Změny preferencí ve vybraném týdnu</h3>${changes.length?`<ul>${changes.map(x=>`<li>${shortDate(new Date(x.day+'T12:00:00'))} · ${esc(coachChangeLabels[x.key])}</li>`).join('')}</ul>`:'<p class="muted">Nejsou uložené žádné změny.</p>'}
  ${suggestion?`<details class="coach-review-suggestion"><summary>Návrh pro příští týden</summary><p>${esc(suggestion)}</p>${button('Prohlédnout návrh plánu','coachsection:plan','coach-action')}</details>`:''}</section>`;
}
function coachOverview(){
  const hasAnswers=coachQuestions.some(q=>state.profile.coach?.[q.key]&&state.profile.coach[q.key]!=='skip');
  const welcome=hasAnswers
    ?`<div class="coach-identity">${coachArt('avatar','eager')}<div><h2>Tvůj trenérský přehled</h2><p class="muted">Plán i doporučení vycházejí z údajů, které sis uložila.</p></div></div>`
    :`${coachArt('welcome','eager')}<div><h2>Ráda tě poznávám</h2><p class="muted">Můžeš mi říct, jaký pohyb ti vyhovuje a kdy chceš odpočívat.</p>${button('Otevřít vstupní dotazník','coachbegin','coach-action')}</div>`;
  return `<section class="card coach-welcome ${hasAnswers?'':'coach-welcome-new'}">${welcome}</section>${coachDailyPanel(coachDailyAdvice(state,new Date(),coachPauseDay))}<section class="card coach-overview-week"><h2>Můj aktuální týden</h2>${weekStrip(new Date())}<div class="coach-inline-actions">${button('Otevřít uložený plán','page:plan')}${button('Upravit návrh týdne','coachmenu:plan')}</div></section>`;
}
function coach(){const base=head('BANGER COACH');const saved=state.profile.coach;const status=`<p id="coach-status" role="status">${esc(coachStatus)}</p>`;if(!coachEditing){const preferences=`<section class="card coach-intro"><p class="eyebrow">OSOBNÍ TRENÉR · SEZNÁMENÍ</p><h2>${saved?'Moje preference':'Poznejme se'}</h2><p>${saved?'Odpovědi můžeš kdykoliv změnit nebo odstranit.':'Pět krátkých otázek nám pomůže zjistit, jaký pohyb a odpočinek ti vyhovují.'}</p><p class="muted">Dobrovolné, bez hodnocení kondice. Odpovědi zůstanou v tomto prohlížeči a současný plán se nezmění.</p>${saved?`<dl class="coach-summary">${coachQuestions.map(q=>`<dt>${esc(q.title)}</dt><dd>${esc(saved[q.key]==='skip'?'Bez odpovědi':q.options[saved[q.key]])}</dd>`).join('')}</dl>`:''}${button(saved?'Upravit odpovědi':'Začít dotazník','coachbegin','primary wide')}${saved?button('Odstranit odpovědi','coachdelete','wide'):''}</section>`+coachRestPanel();const panels={preferences:()=>preferences,discovery:discoveryPanel,plan:coachPlanPanel,knowledge:coachKnowledge,review:coachReview,overview:coachOverview};return base+coachSectionNav()+panels[coachSection]()+(['preferences','knowledge'].includes(coachSection)?status:'')+button('Zpět na Dnes','page:today','wide')} const q=coachQuestions[coachStep];const choices={...q.options,skip:'Raději neodpovím'};return base+`<section class="card coach-question">${coachArt('avatar')}<div class="row spread"><p class="eyebrow">OTÁZKA ${coachStep+1} Z ${coachQuestions.length}</p><small>Dobrovolné</small></div><div class="bar" aria-hidden="true"><span style="width:${100*(coachStep+1)/coachQuestions.length}%"></span></div><h2 tabindex="-1" id="coach-question-title">${esc(q.title)}</h2><div class="coach-options" role="group" aria-labelledby="coach-question-title">${Object.entries(choices).map(([k,label])=>`<button type="button" data-act="coachanswer:${k}" aria-pressed="${coachDraft[q.key]===k}">${esc(label)}</button>`).join('')}</div><div class="coach-controls"><button type="button" data-act="coachback" ${coachStep===0?'disabled':''}>Zpět</button><button type="button" class="primary" data-act="coachnext" ${Object.hasOwn(coachDraft,q.key)?'':'disabled'}>${coachStep===coachQuestions.length-1?'Uložit odpovědi':'Pokračovat'}</button></div>${status}<p class="muted">Nejde o zdravotní posouzení. Pokud pohyb vyvolává bolest nebo nepohodlí, nemusíš ho zkoušet.</p></section>${button('Zrušit bez uložení','coachcancel','wide')}`}
function today(){
  const now=new Date(),name=state.profile.name,advice=coachDailyAdvice(state,now,coachPauseDay);
  return head(name?`Ahoj, ${name==='Věra'?'Věro':name}!`:'Vítej!',now.toLocaleDateString('cs-CZ',{weekday:'long',day:'numeric',month:'long'}),true)
    +`<section class="card coach-priority"><div class="coach-home-banner">${coachArt('portrait','eager')}<div class="coach-home-copy"><h2>BANGER<br>COACH</h2>${button('Otevřít trenérské centrum','page:coach','primary')}</div></div>${coachDailyPanel(advice,true)}${homeMood(true)}</section><section class="card calendar-card"><div class="row spread"><h2>Můj týden</h2><small>${weekRecords(now).length?weekRecords(now).length+' zaznamenaných aktivit':''}</small></div>${weekStrip(now,true)}</section>${homeShortcuts()}`;
}

function searchText(value){return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('cs-CZ')}
function libraryItems(filter=libraryFilter,query=libraryQuery,gear=libraryGear,level=libraryLevel){const words=searchText(query).trim().split(/\s+/).filter(Boolean);return Object.entries(exercise).filter(([k,x])=>{const m=exerciseMeta[k];return (filter==='all'||(filter==='favorites'?(state.profile.favorites??[]).includes(k):filter==='home'?libraryTags[k]!=='outdoor':libraryTags[k]===filter||'category-'+m.category===filter))&&(gear==='all'||m.gear.includes(gear))&&(level==='all'||m.level===level)&&words.every(w=>searchText([x[0],x[1],libraryGroups[libraryTags[k]],exerciseCategories[m.category],equipment[k]].join(' ')).includes(w))})}
function toggleFavorite(k){if(!Object.hasOwn(exercise,k))return false;const previous=state.profile;const old=previous.favorites??[];state.profile={...previous,favorites:old.includes(k)?old.filter(x=>x!==k):[...old,k]};if(save())return true;state.profile=previous;return false}
function favoriteButton(k){const active=(state.profile.favorites??[]).includes(k);return `<button type="button" class="favorite-toggle" data-act="favorite:${k}" aria-pressed="${active}" aria-label="${active?'Odebrat z oblíbených: ':'Přidat do oblíbených: '}${esc(exercise[k][0])}"><svg viewBox="0 0 24 24" fill="${active?'currentColor':'none'}" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9Z"/></svg></button>`}
const libraryGroups={all:'Vše',standing:'Ve stoje',mat:'Na podložce',seated:'Vsedě',outdoor:'Chůze',rest:'Relaxace',home:'Doma',favorites:'Oblíbené',...Object.fromEntries(Object.entries(exerciseCategories).map(([k,v])=>['category-'+k,v]))};
const libraryTags={march:'standing',chair:'seated',wall:'standing',calf:'standing',shoulder:'standing',breath:'rest',walk:'outdoor',bridge:'mat',cat:'mat',bird:'mat',heel:'mat',ankle:'seated',reach:'seated',hands:'seated',wrists:'seated',forearms:'seated'};
const equipment={march:'Volný prostor; případně stabilní opora',chair:'Stabilní židle',wall:'Pevná stěna',calf:'Stabilní opora',shoulder:'Bez pomůcek',breath:'Pohodlné místo',walk:'Bezpečná trasa',bridge:'Podložka',cat:'Podložka',bird:'Podložka',heel:'Podložka',ankle:'Židle',reach:'Židle nebo volný prostor',hands:'Pohodlné místo k sezení',wrists:'Pohodlné místo k sezení',forearms:'Pohodlné místo k sezení'};
function exerciseCard(k){const x=exercise[k];if(!x)return '';return `<div class="exercise-info"><div class="exercise-detail-art">${exerciseArt(k)}<span class="pill">${esc(libraryGroups[libraryTags[k]])}</span></div><p><strong>Prostředí a pomůcky:</strong> ${esc(equipment[k])}</p><p><strong>Kategorie:</strong> ${esc(exerciseCategories[exerciseMeta[k].category])} · ${esc(exerciseLevels[exerciseMeta[k].level])}</p><p><strong>Provedení:</strong> ${esc(x[1])}</p><p><strong>Časté chyby:</strong> ${esc(exerciseMeta[k].mistakes)}</p><p class="muted">Lehčí možnost: ${esc(x[2])}</p><p><strong>Bezpečnost:</strong> ${esc(exerciseMeta[k].safety)} Při bolesti nebo neobvyklých potížích pohyb přeruš.</p><small>Ilustrace zachycuje typ pohybu. Technika na obrázku nebyla odborně ověřena.</small></div>`}
function libraryResults(){const items=libraryItems();return `<p class="muted result-count" role="status">${items.length} položek</p>${items.length?items.map(([k,x])=>`<div class="library-entry"><details class="listitem" data-exercise="${k}"><summary>${exerciseArt(k)}<span class="library-copy"><strong>${esc(x[0])}</strong><small>${esc(libraryGroups[libraryTags[k]])} · ${esc(equipment[k])}</small></span><svg class="library-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></summary>${exerciseCard(k)}</details>${favoriteButton(k)}</div>`).join(''):`<p class="notice">${libraryFilter==='favorites'&&!libraryQuery?'Zatím nemáš žádné oblíbené položky. Přidáš je v kategorii Vše.':'Nic nenalezeno. Zkus jiné slovo nebo zruš filtry.'}</p>`}`}
function libraryView(){return `<section class="card" id="movement-library"><h2>Knihovna pohybu</h2><p class="muted">Vyber pohyb podle toho, co je ti příjemné. Odpočinek je stejně platná volba.</p><form id="libraryform"><label class="field">Najít pohyb<div class="library-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/></svg><input name="query" type="search" maxlength="80" value="${esc(libraryQuery)}" placeholder="Například podložka nebo chůze"></div></label><label class="field">Pomůcky<select name="library-gear">${Object.entries(exerciseGear).map(([k,v])=>`<option value="${k}" ${libraryGear===k?'selected':''}>${esc(v)}</option>`).join('')}</select></label><label class="field">Náročnost<select name="library-level">${Object.entries(exerciseLevels).map(([k,v])=>`<option value="${k}" ${libraryLevel===k?'selected':''}>${esc(v)}</option>`).join('')}</select></label><button type="button" class="search-clear" data-act="clearsearch">Zrušit hledání a filtry</button></form><div class="row filters" aria-label="Kategorie aktivit">${Object.entries(libraryGroups).map(([k,v])=>`<button data-act="filter:${k}" aria-pressed="${libraryFilter===k}">${v}</button>`).join('')}</div><p id="favorite-status" role="status"></p><div id="library-results">${libraryResults()}</div></section>`}
function refreshLibraryResults(){const el=app.querySelector('#library-results');if(el)el.innerHTML=libraryResults()}
function routineEquipment(k){return Object.hasOwn(activities,k)?[...new Set(activities[k].ex.map(x=>equipment[x]))]:[]}
function plannedDuration(short=false,key=null){return short||state.check.energy==='low'?5:key&&key===coachPrepared?coachTimeCap(state.profile):state.profile.duration}
function preparationCard(k){return `<div class="preparation"><h3>Před zahájením</h3><p class="muted">Připrav si pohodlný prostor. Pokud pomůcku nemáš, příslušnou část můžeš vynechat.</p><ul>${routineEquipment(k).map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="muted">Plánovaný čas včetně přestávek: ${plannedDuration(false,k)} min. Kdykoliv můžeš skončit.</p></div>`}
function activityPreview(k){const a=activities[k];if(!a)return '';return `<section class="card preview" id="activity-preview"><p class="eyebrow">PŘEHLED AKTIVITY</p><h2>${esc(a.name)}</h2><p>${esc(a.desc)}</p><p class="muted">Jednotlivé části můžeš přeskočit nebo kdykoliv skončit.</p>${preparationCard(k)}<ol class="phase-list">${a.ex.map(key=>`<li><details><summary>${esc(exercise[key][0])}</summary>${exerciseCard(key)}</details></li>`).join('')}</ol>${state.check.pain?'<p class="notice">Při bolesti aktivitu odlož.</p>':button('Připravit časovač','start:'+k,'primary wide')+(plannedDuration(false,k)>5?button('Kratší varianta · 5 min','startshort:'+k,'wide'):'')}${button('Zavřít přehled','closepreview','wide')}</section>`}
function trainTabs(){return `<div class="train-tabs" role="group" aria-label="Obsah tréninku"><button data-act="trainsection:routines" aria-pressed="${trainSection==='routines'}">${navIcon('train')}<span>Aktivity</span></button><button data-act="trainsection:library" aria-pressed="${trainSection==='library'}">${homeIcon('journal')}<span>Knihovna</span><small>${Object.keys(exercise).length}</small></button></div>`}
const energyPaths={low:'<rect x="3" y="6" width="17" height="12" rx="3"/><path d="M22 10v4M6 9v6"/>',normal:'<rect x="3" y="6" width="17" height="12" rx="3"/><path d="M22 10v4M6 9v6m4-6v6"/>',good:'<rect x="3" y="6" width="17" height="12" rx="3"/><path d="M22 10v4M6 9v6m4-6v6m4-6v6"/>'};
function energyIcon(k){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">${energyPaths[k]??''}</svg>`}
function energyPanel(){return `<section class="card energy-card"><h2>Jaká je dnes tvoje energie?</h2><div class="energy-options">${[['low','Nízká'],['normal','Běžná'],['good','Dobrá']].map(([k,v])=>`<button data-act="energy:${k}" aria-pressed="${state.check.energy===k}">${energyIcon(k)}<span>${v}</span></button>`).join('')}</div><label class="check"><input type="checkbox" id="pain" ${state.check.pain?'checked':''}> Mám bolest nebo neobvyklé potíže</label><p class="notice">${state.check.pain?'Dnes aktivitu raději vynech. Pokud potíže trvají, poraď se se zdravotníkem.':state.check.energy==='low'?'Klidně odpočívej nebo zvol kratší, pohodlnou aktivitu.':'Vyber příjemnou aktivitu, bez tlaku na výkon.'}</p></section>`}
function routineCards(){return `<section class="routine-list"><h2>Vyber aktivitu</h2>${Object.entries(activities).map(([k,a])=>`<section class="card activity-card"><button class="routine-select" data-act="preview:${k}" aria-expanded="${preview===k}">${exerciseArt(activityCovers[k])}<span class="routine-copy"><strong>${esc(a.name)}</strong><small>${esc(a.desc)}</small><span class="pill">${plannedDuration(false,k)} min</span></span><svg class="routine-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>${preview===k?activityPreview(k):''}</section>`).join('')}</section>`}
function train(){return head('Trénink','Pohyb podle tvého aktuálního pocitu.')+trainTabs()+(trainSection==='library'?libraryView():energyPanel()+routineCards())}
const fullDays=['Pondělí','Úterý','Středa','Čtvrtek','Pátek','Sobota','Neděle'];
function scheduleOptions(value){return `<option value="" ${value===null?'selected':''}>Odpočinek / volno</option>${Object.entries(activities).map(([k,a])=>`<option value="${k}" ${k===value?'selected':''}>${esc(a.name)}</option>`).join('')}`}
function scheduleEditor(){return `<details class="card plan-editor" id="plan-editor"><summary><span>${homeIcon('calendar')}<strong>Upravit týdenní plán</strong></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></summary><p class="muted">Vyber, co ti vyhovuje. Plán je nabídka, ne povinnost.</p><form id="scheduleform">${fullDays.map((d,i)=>`<label class="field schedule-field"><span>${d}</span><select name="day${i}">${scheduleOptions(typeFor(i))}</select></label>`).join('')}<button type="submit" class="primary wide">Uložit plán</button></form><p id="schedule-status" role="status"></p></details>`}
function setSchedule(values){if(!validSchedule(values))return false;const previous=state.profile;state.profile={...previous,schedule:[...values],days:daysFromSchedule(values)};if(save())return true;state.profile=previous;return false}
function planDayCard(i,now=new Date()){const t=typeFor(i),logs=recordsForDay(i,now),isToday=i===(now.getDay()+6)%7;return `<section class="card plan-day ${isToday?'plan-today':''} ${t?'':'plan-rest'}"><div class="plan-day-head"><span class="plan-day-date">${fullDays[i]} · ${shortDate(weekDay(i,now))}</span>${isToday?'<span class="plan-today-label">Dnes</span>':''}</div><div class="plan-day-content">${exerciseArt(t?activityCovers[t]:'breath')}<div class="plan-day-copy"><h3>${t?esc(activities[t].name):'Odpočinek'}</h3><p class="muted">${t?esc(activities[t].desc):'Prostor na odpočinek.'}</p>${t?`<span class="pill">${state.profile.duration} min · plán</span>`:''}</div></div>${logs.length?`<p class="plan-log">✓ Záznam: ${logs.map(h=>esc(activities[h.type].name)).join(' · ')}</p>`:''}${t?button('Prohlédnout aktivitu','prepare:'+t,'wide plan-open'):''}</section>`}
function plan(){const now=new Date();return head('Můj plán','Pohyb a odpočinek podle tvých možností.')+`<section class="card plan-overview"><p class="eyebrow">MŮJ TÝDEN</p><h2>${shortDate(weekDay(0,now))} – ${shortDate(weekDay(6,now))}</h2>${weekStrip(now)}<p class="plan-duration">Preferovaná délka: <strong>${state.profile.duration} min</strong></p>${button('Upravit délku','page:profile','wide')}</section>${scheduleEditor()}<section class="plan-days"><h2>Den po dni</h2>${days.map((_,i)=>planDayCard(i,now)).join('')}</section>`}
const periodLabels={week:'Tento týden',month:'Tento měsíc',all:'Celá historie'};
let progressPeriod='week',historyLimit=20;
function periodBounds(period,now=new Date()){
  if(period==='week')return [weekStart(now),+weekDay(7,now)];
  if(period==='month')return [+new Date(now.getFullYear(),now.getMonth(),1),+new Date(now.getFullYear(),now.getMonth()+1,1)];
  return [-Infinity,Infinity];
}
function periodSummary(period,now=new Date()){
  const [from,to]=periodBounds(period,now);
  const records=state.history.filter(x=>{const t=Date.parse(x.date);return t>=from&&t<to&&t<=+now}).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date));
  const entries=state.journal.filter(x=>{const t=+new Date(x.day+'T00:00:00');return t>=from&&t<to&&x.day<=localDay(now)}).sort((a,b)=>b.day.localeCompare(a.day));
  const countOptions=(key,options)=>Object.entries(options).filter(([k])=>k!=='').map(([k,label])=>({label,count:entries.filter(e=>e[key]===k).length}));
  return {records,entries,moods:countOptions('mood',moodOptions),sleep:countOptions('sleep',sleepOptions)};
}
function reflectionRows(items){return items.filter(x=>x.count>0).map(x=>`<div class="row spread reflection-row"><span>${esc(x.label)}</span><span class="pill">${x.count} záz.</span></div>`).join('')||'<p class="muted">Zatím bez záznamů.</p>'}
function progressDate(value,dayOnly=false){return new Date(dayOnly?value+'T00:00:00':value).toLocaleDateString('cs-CZ',{day:'numeric',month:'long',year:'numeric'})}
function progressHeading(icon,label){return `<div class="progress-heading">${homeIcon(icon)}<h2>${esc(label)}</h2></div>`}
function progressHistory(records){return records.length?records.slice(0,historyLimit).map(x=>`<article class="progress-history-item">${exerciseArt(activityCovers[x.type])}<div class="progress-item-copy"><small>${esc(progressDate(x.date))}</small><strong>${esc(activities[x.type].name)}</strong><p>${x.feel?esc(x.feel):'Pocit neuveden'}</p></div></article>`).join(''):'<p class="muted progress-empty">V tomto období nejsou žádné záznamy. Odpočinek je v pořádku.</p>'}
function progress(){
  const {records,entries,moods,sleep}=periodSummary(progressPeriod);
  const notes=entries.filter(e=>e.note.trim()).slice(0,3);
  return head('Můj pokrok','Moje vzpomínky, pocity a pohoda.')+`<section class="card progress-overview"><p class="eyebrow">MŮJ PŘEHLED</p><h2>${esc(periodLabels[progressPeriod])}</h2><div class="progress-period" role="group" aria-label="Období přehledu">${Object.entries(periodLabels).map(([k,v])=>`<button data-act="period:${k}" aria-pressed="${progressPeriod===k}">${esc({week:'Týden',month:'Měsíc',all:'Historie'}[k])}</button>`).join('')}</div><p class="muted">Pouze vlastní uložené záznamy, bez hodnocení zdraví nebo výkonu.</p></section><div class="progress-reflections"><section class="card reflection-card">${progressHeading('relax','Nálada')}${reflectionRows(moods)}</section><section class="card reflection-card">${progressHeading('relax','Pocit po spánku')}${reflectionRows(sleep)}</section></div><p class="progress-note muted">Každý pocit je v pořádku. Chybějící záznamy se nehodnotí.</p><section class="card progress-memories">${progressHeading('journal','Moje vzpomínky')}${notes.length?notes.map(e=>`<article class="progress-memory"><small>${esc(progressDate(e.day,true))}</small><p class="journal-note">${esc(e.note)}</p></article>`).join(''):'<p class="muted progress-empty">Poznámky z deníku se zobrazí zde.</p>'}${button('Otevřít deník','page:habits','wide')}</section><section class="card progress-history">${progressHeading('calendar','Historie aktivit')}${progressHistory(records)}${records.length>historyLimit?button('Zobrazit další záznamy','morehistory','wide'):''}</section>`
}
const ENC_FORMAT='banger-fit-vera-encrypted-v1',ENC_ROUNDS=600000,MAX_BACKUP=2000000;
function encryptionAvailable(){return !!globalThis.crypto?.subtle&&typeof globalThis.crypto?.getRandomValues==='function'}
function validPassphrase(p){return typeof p==='string'&&p.length>=14&&p.length<=256}
function validEnvelope(e){return !!e&&e.format===ENC_FORMAT&&e.kdf==='PBKDF2-SHA256'&&e.rounds===ENC_ROUNDS&&e.cipher==='AES-GCM-256'&&typeof e.salt==='string'&&/^[A-Za-z0-9+/]{22}==$/.test(e.salt)&&typeof e.iv==='string'&&/^[A-Za-z0-9+/]{16}$/.test(e.iv)&&typeof e.data==='string'&&e.data.length>=24&&e.data.length<=4*Math.ceil((MAX_BACKUP+16)/3)&&e.data.length%4===0&&/^[A-Za-z0-9+/]+={0,2}$/.test(e.data)}
function toB64(bytes){let str='';for(let i=0;i<bytes.length;i+=16384)str+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(str)}
function fromB64(value){return Uint8Array.from(atob(value),c=>c.charCodeAt(0))}
async function backupKey(pass,salt){if(!encryptionAvailable()||!validPassphrase(pass))throw Error('passphrase');const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:ENC_ROUNDS,hash:'SHA-256'},key,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function encryptBackup(data,pass){if(!valid(data))throw Error('invalid data');const plain=new TextEncoder().encode(JSON.stringify(data));if(plain.length>MAX_BACKUP)throw Error('size');const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const key=await backupKey(pass,salt);const result=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(ENC_FORMAT),tagLength:128},key,plain);return {format:ENC_FORMAT,kdf:'PBKDF2-SHA256',rounds:ENC_ROUNDS,cipher:'AES-GCM-256',salt:toB64(salt),iv:toB64(iv),data:toB64(new Uint8Array(result))}}
async function decryptBackup(e,pass){if(!validEnvelope(e))throw Error('format');const salt=fromB64(e.salt),iv=fromB64(e.iv),data=fromB64(e.data);if(salt.length!==16||iv.length!==12||data.length<16||data.length>MAX_BACKUP+16)throw Error('size');const key=await backupKey(pass,salt);const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(ENC_FORMAT),tagLength:128},key,data);const decoded=decodeState(new TextDecoder('utf-8',{fatal:true}).decode(plain));if(!decoded)throw Error('invalid backup');return decoded}
function nativeBackupShell(){return globalThis.location?.origin==='https://appassets.androidplatform.net'}
function nativeBackupAvailable(){return nativeBackupShell()&&typeof globalThis.BangerBackup?.postMessage==='function'}
function healthAvailabilityCard(){
  if(!nativeBackupShell())return '';
  const supported=typeof globalThis.BangerHealthStatus?.postMessage==='function';
  return '<section class="card"><h2>Propojená zařízení</h2><p class="muted">Health Connect · dobrovolný jednorázový náhled vlastních údajů. Nic se neukládá.</p><button id="health-status-check" class="wide" type="button" '+(supported?'':'disabled')+'>Ověřit dostupnost</button><button id="health-preview-open" class="wide" type="button" '+(supported?'':'disabled')+'>Otevřít nastavení a náhled</button><p id="health-status-result" role="status">'+(supported?'Dosud neověřeno.':'Kontrola dostupnosti není v této verzi podporována.')+'</p></section>';
}
document.addEventListener('click',event=>{
  if(!event.target.closest('#health-preview-open')||!nativeBackupShell())return;
  try{globalThis.BangerHealthStatus?.postMessage('open')}catch{}
});
let healthStatusPending=false;
document.addEventListener('click',event=>{
  if(!event.target.closest('#health-status-check')||healthStatusPending||!nativeBackupShell())return;
  const bridge=globalThis.BangerHealthStatus, result=document.querySelector('#health-status-result');
  if(typeof bridge?.postMessage!=='function'||!result)return;
  healthStatusPending=true;
  const labels={available:'Health Connect je dostupný. Údaje se načtou pouze na tvůj pokyn.',provider_update:'Health Connect chybí nebo potřebuje aktualizaci.',unavailable:'Health Connect není v tomto zařízení dostupný.',unknown:'Dostupnost se nepodařilo ověřit.'};
  result.textContent='Ověřuji…';
  let timer;
  const finish=status=>{
    clearTimeout(timer);
    bridge.onmessage=null;
    healthStatusPending=false;
    const target=document.querySelector('#health-status-result');
    if(target)target.textContent=Object.hasOwn(labels,status)?labels[status]:labels.unknown;
  };
  bridge.onmessage=event=>finish(String(event.data));
  timer=setTimeout(()=>finish('unknown'),5000);
  try{bridge.postMessage('status')}catch{finish('unknown')}
});

function nativeBackupRequest(mode,envelope){
  return new Promise((resolve,reject)=>{
    if(!nativeBackupAvailable()){reject(Error('native backup unavailable'));return}
    const bridge=globalThis.BangerBackup;
    const clear=()=>{bridge.onmessage=null};
    bridge.onmessage=event=>{clear();try{const result=JSON.parse(event.data);if(!['ok','cancelled','error'].includes(result.status)||result.status==='error')throw Error('native backup');resolve(result)}catch(error){reject(error)}};
    try{bridge.postMessage(JSON.stringify(mode==='export'?{mode,envelope}:{mode}))}catch(error){clear();reject(error)}
  });
}
function encryptedPanel(){return `<section class="card secure-card"><p class="eyebrow">SOUKROMÍ</p><h2>Šifrovaná záloha</h2><p>Ulož si přenosnou kopii chráněnou vlastním heslem, například pro nový telefon. Heslo se neukládá ani neodesílá. Pokud ho zapomeneš, tuto zálohu nelze obnovit.</p>${encryptionAvailable()&&(!nativeBackupShell()||nativeBackupAvailable())?`<form id="encryptedform"><label class="field">Samostatné heslo pro zálohu (nejméně 14 znaků)<input name="passphrase" type="password" minlength="14" maxlength="256" autocomplete="off" required></label><p class="muted">Nepoužívej heslo k jinému účtu. Před vytvořením si heslo bezpečně ulož.</p>${nativeBackupShell()?'<p class="muted">Při uložení nebo obnově vybereš soubor v systémovém dialogu Androidu.</p>':'<label class="field">Soubor pro obnovu (jen při importu)<input type="file" name="encryptedfile" accept=".json,.banger,application/json"></label>'}<button class="wide" type="submit" name="mode" value="encrypt">Vytvořit šifrovanou zálohu</button><button class="wide" type="submit" name="mode" value="decrypt">Obnovit šifrovanou zálohu</button></form>`:'<p class="notice">Šifrovaná záloha vyžaduje bezpečné připojení, podporu Web Crypto a v Android aplikaci kompatibilní systémový WebView.</p>'}<p id="encrypted-status" role="status"></p><p class="muted">Cloudová synchronizace není aktivní. Soubor můžeš uložit mimo prohlížeč. Místní data v prohlížeči tato funkce nešifruje.</p></section>`}
function downloadEncrypted(envelope){const url=URL.createObjectURL(new Blob([JSON.stringify(envelope)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='banger-fit-vera-zaloha.banger';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function handleEncrypted(form,mode){if(form.dataset.busy==='yes')return;const passField=form.elements.passphrase,pass=passField.value;const file=form.elements.encryptedfile?.files?.[0];passField.value='';const status=()=>document.querySelector('#encrypted-status');const original=JSON.stringify(state);const observed=observedRaw;form.dataset.busy='yes';form.querySelectorAll('button').forEach(b=>b.disabled=true);try{if(!validPassphrase(pass)||!encryptionAvailable())throw Error('unavailable');if(status())status().textContent='Zpracovávám soubor…';if(mode==='encrypt'){const result=await encryptBackup(JSON.parse(original),pass);if(!form.isConnected||JSON.stringify(state)!==original)throw Error('changed');if(nativeBackupShell()){const saved=await nativeBackupRequest('export',result);if(form.isConnected&&status())status().textContent=saved.status==='cancelled'?'Uložení zrušeno.':'Šifrovaná záloha uložena.'}else{downloadEncrypted(result);if(status())status().textContent='Šifrovaná záloha připravena ke stažení.'}}else if(mode==='decrypt'){let envelope;if(nativeBackupShell()){const picked=await nativeBackupRequest('import');if(picked.status==='cancelled'){if(form.isConnected&&status())status().textContent='Obnova zrušena.';return}envelope=picked.envelope}else{if(!file||file.size>3000000)throw Error('file');envelope=JSON.parse(await file.text())}const restored=await decryptBackup(envelope,pass);if(!form.isConnected||observedRaw!==observed||JSON.stringify(state)!==original)throw Error('changed');if(!confirm('Nahradit místní údaje obsahem šifrované zálohy?')){if(status())status().textContent='Obnova zrušena.';return}const prior=state;state=restored;if(!save({replace:true})){state=prior;throw Error('save')}render();if(status())status().textContent='Šifrovaná záloha obnovena.'}else throw Error('mode')}catch{if(form.isConnected&&status())status().textContent='Operace se nezdařila. Ověř heslo, soubor a dostupnost úložiště. Původní údaje nebyly nahrazeny.'}finally{form.dataset.busy='';form.querySelectorAll('button').forEach(b=>b.disabled=false)}}
function setProfile(name,duration,voice){if(typeof name!=='string'||name.length>60||![5,10,12,15,20].includes(duration)||typeof voice!=='boolean')return false;return saveCoachProfile({...state.profile,name:name.trim(),duration,voice},state.profile.duration===duration?{}:{duration:true})}
function profile(){const name=state.profile.name;const initial=Array.from(name.trim())[0]?.toLocaleUpperCase('cs-CZ')??'V';return head('Můj profil','Nastavení a soukromí na jednom místě.')+`<section class="card profile-identity"><div class="profile-avatar" aria-hidden="true">${esc(initial)}</div><div class="profile-identity-copy"><p class="eyebrow">VĚRA EDITION</p><h2>${esc(name||'Můj osobní prostor')}</h2><p class="muted">Lokální profil · bez účtu</p></div></section><section class="card profile-settings"><h2>Osobní nastavení</h2><form id="profileform"><label class="field">Jméno nebo oslovení<input name="name" maxlength="60" value="${esc(name)}"></label><label class="field">Preferovaná délka aktivity<select name="duration">${[5,10,12,15,20].map(n=>`<option value="${n}" ${state.profile.duration===n?'selected':''}>${n} minut</option>`).join('')}</select></label><div class="profile-plan-link">${homeIcon('calendar')}<div><strong>Můj týdenní plán</strong><small>Aktivity a odpočinek podle tvých možností.</small></div><button type="button" data-act="page:plan">Otevřít</button></div><label class="check profile-voice"><input type="checkbox" name="voice" ${state.profile.voice?'checked':''}> <span>Hlasové pokyny<small>Vyžadují místní český hlas.</small></span></label><button class="primary wide" type="submit">Uložit profil</button><p id="profile-status" role="status"></p></form></section>${preferenceCard()}<section class="card"><h2>Můj trenér</h2><p class="muted">Dobrovolný vstupní dotazník a osobní preference.</p>${button('Otevřít trenéra','page:coach','wide')}</section>${healthAvailabilityCard()}<details class="card profile-backups" id="profile-backups" ${storageKind==='recovered'?'open':''}><summary><span>${homeIcon('settings')}<strong>Soukromí a zálohy</strong></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></summary><section class="profile-backup-section"><h2>Místní záloha</h2><p>Data nejsou odesílána na server. Aplikace vytváří místní kopii posledního úspěšného zápisu. Smazání dat prohlížeče odstraní i tuto kopii. Běžný export obsahuje nešifrované osobní údaje.</p>${storageKind==='recovered'?button('Potvrdit obnovu z místní kopie','recover','wide'):''}${nativeBackupShell()?'<p class="muted">Android používá pouze šifrované přenosné zálohy níže.</p>':`<div class="profile-backup-buttons">${button('Exportovat','export')}${button('Importovat','import')}<input type="file" id="importfile" accept="application/json,.json" hidden></div>`}</section>${encryptedPanel()}<section class="profile-delete"><h2>Smazání dat</h2><p>Odstraní místní záznamy, nastavení i místní kopii. Dříve exportované soubory tím nezmizí.</p>${button('Smazat data','reset','danger wide')}</section><p id="status" role="status"></p></details><section class="card profile-about"><div class="row spread"><h2>O aplikaci</h2><span class="pill">Verze 3.5.0</span></div><p>Osobní wellness pomůcka, ne zdravotnická služba. Při bolesti, závrati či nezvyklé dušnosti přestaň cvičit.</p><p class="muted">Instalace: v nabídce prohlížeče zvol přidání na plochu, pokud je aplikace dostupná přes HTTPS.</p></section>`}
function voiceAvailable(){return typeof window.speechSynthesis?.speak==='function'&&typeof window.SpeechSynthesisUtterance==='function'}
function say(msg){if(!state.profile.voice||!voiceAvailable())return false;try{window.speechSynthesis.cancel();const u=new window.SpeechSynthesisUtterance(msg);u.lang='cs-CZ';const voices=window.speechSynthesis.getVoices?.()??[];const local=voices.find(v=>v.localService&&/^cs(?:-|$)/i.test(v.lang));if(!local)return false;u.voice=local;u.rate=.9;window.speechSynthesis.speak(u);return true}catch{return false}}
function currentInstruction(){if(!session||session.done)return '';const key=session.phases[session.index].key;return key==='rest'?'Přestávka. Odpočiň si podle potřeby.':exercise[key][0]+'. '+exercise[key][1]}
function repeatInstruction(){const msg=currentInstruction();return msg? say(msg):false}
function start(type,short=false){if(state.check.pain||!Object.hasOwn(activities,type)||session)return;preview=null;const duration=plannedDuration(short===true,type);coachPrepared=null;const list=activities[type].ex;const total=duration*60;const rest=list.length>1?15:0;const work=Math.floor((total-rest*(list.length-1))/list.length);const phases=[];list.forEach((key,i)=>{phases.push({key,seconds:work+(i===list.length-1?total-(work*list.length+rest*(list.length-1)):0)});if(i<list.length-1)phases.push({key:'rest',seconds:rest})});session={type,phases,index:0,left:phases[0].seconds,elapsed:0,running:false,deadline:0,done:false,finished:false,feel:'',autoContinue:true};render();say(exercise[phases[0].key][0])}
function nextPhaseLabel(phases,index){const next=phases[index+1];return !next?'Závěrečné vyhodnocení':next.key==='rest'?'Přestávka':exercise[next.key][0]}
function phaseRemaining(left,total){return Math.max(0,Math.min(100,total>0?100*left/total:0))}
function renderSession(){if(session.done){app.innerHTML=head('Aktivita ukončena','Odpočinek a přestávky jsou v pořádku.')+`<section class="card"><h2>Jak se po aktivitě cítíš?</h2><div class="row">${['Příjemně','Stejně','Unaveně','Nepohodlí'].map(x=>`<button data-act="feel:${x}" aria-pressed="${session.feel===x}">${x}</button>`).join('')}</div><p class="notice" role="status">${esc(feedback(session.feel))}</p>${button('Uložit a zavřít','record','primary wide')} ${button('Zavřít bez uložení','discard')}</section>`;return}const p=session.phases[session.index],x=p.key==='rest'?['Přestávka','Odpočiň si a dýchej přirozeně.','Pauzu můžeš prodloužit pozastavením.']:exercise[p.key];app.innerHTML=head(activities[session.type].name,`Část ${session.index+1} z ${session.phases.length}`)+`<div class="bar"><span style="width:${100*session.index/session.phases.length}%"></span></div><section class="card"><div class="session-art">${exerciseArt(p.key==='rest'?'breath':p.key,'eager')}</div><h2>${x[0]}</h2><p>${x[1]}</p><p class="muted">${x[2]}</p>${p.key!=='rest'?`<p class="session-equipment"><strong>Pomůcky:</strong> ${esc(equipment[p.key])}</p><small class="session-caption">Orientační ilustrace pohybu</small>`:''}${state.profile.voice?`<button class="wide" data-act="repeatvoice">Zopakovat hlasový pokyn</button><p class="muted" id="voice-status" role="status">${voiceAvailable()?'':'Hlasové pokyny nejsou na tomto zařízení dostupné.'}</p>`:''}<div class="timer-shell"><p class="eyebrow">${p.key==='rest'?'ODPOČINEK':'ZBÝVAJÍCÍ ČAS'}</p><div class="timer" id="timer" role="timer">${format(session.left)}</div><progress id="phase-meter" max="100" value="${phaseRemaining(session.left,p.seconds)}" aria-label="Zbývající čas části"></progress><p class="muted timer-state">${session.running?'Časovač běží':'Časovač je pozastavený'}</p></div><button class="primary wide" data-act="toggle">${session.running?'Pozastavit':'Spustit časovač'}</button><div class="row" style="margin-top:12px">${button('Přeskočit','skip')}${button('Ukončit','end')}</div><button class="wide manual-phase" data-act="manualphase" aria-pressed="${session.autoContinue===false}">${session.autoContinue===false?'Pauza po každé části: zapnuto':'Pauza po každé části: vypnuto'}</button><p class="muted">Při zapnutí se časovač po každé části zastaví a další spustíš sama.</p><p class="notice">Pohybuj se bez bolesti. Pokud se necítíš dobře, zastav.</p></section><section class="card next-phase"><p class="eyebrow">NÁSLEDUJE</p><h3>${esc(nextPhaseLabel(session.phases,session.index))}</h3><p class="muted">Na další část nemusíš spěchat. Časovač můžeš pozastavit.</p></section>`}
function format(s){return `${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`}
function pause(){if(!session?.running)return;session.running=false;clearInterval(tick);tick=null}
function advance(){pause();if(session.index===session.phases.length-1){session.done=true;session.finished=!session.skipped;stopVoice();render();return}session.index++;session.left=session.phases[session.index].seconds;const p=session.phases[session.index];say(p.key==='rest'?'Přestávka':exercise[p.key][0]);render()}
function updateClock(autoContinue=true){if(!session?.running)return;const next=Math.max(0,Math.ceil((session.deadline-Date.now())/1000));if(session.phases[session.index].key!=='rest')session.elapsed+=Math.max(0,session.left-next);session.left=next;const el=document.querySelector('#timer');if(el)el.textContent=format(next);const meter=document.querySelector('#phase-meter');if(meter)meter.value=phaseRemaining(next,session.phases[session.index].seconds);if(!next){const was=session.running;advance();if(was&&autoContinue&&session.autoContinue!==false&&!session.done)resume()}}
function resume(){if(!session||session.done||session.running)return;session.running=true;session.deadline=Date.now()+session.left*1000;tick=setInterval(updateClock,200);render()}
function stopVoice(){try{window.speechSynthesis?.cancel?.()}catch{}}
function go(p,section='routines',fromCoach=false){if(session&&!confirm('Ukončit aktuální aktivitu a přejít jinam?'))return;if(session){pause();stopVoice();session=null}if(!fromCoach)coachPrepared=null;if(p==='train')trainSection=section==='library'?'library':'routines';if(p!==page&&(p==='coach'||page==='coach')){coachEditing=false;coachDraft={};coachStep=0;coachStatus='';coachSection='overview';coachPlanDraft=null;coachHistoryLimit=12;coachReviewOffset=0}page=p;render();window.scrollTo(0,0)}
function importStillCurrent(input,original,observed){return !!input.isConnected&&page==='profile'&&observedRaw===observed&&JSON.stringify(state)===original}
async function importPlain(input){const f=input.files[0];if(!f||input.dataset.busy==='yes')return;const original=JSON.stringify(state),observed=observedRaw;input.dataset.busy='yes';const status=()=>document.querySelector('#status');try{if(f.size>2e6)throw Error('size');const v=JSON.parse(await f.text());if(!valid(v))throw Error('invalid');if(!importStillCurrent(input,original,observed)){if(input.isConnected&&status())status().textContent='Mezitím se změnila data. Import spusť znovu.';return}if(!confirm('Nahradit stávající údaje obsahem zálohy?')){if(status())status().textContent='Import zrušen.';return}const previous=state;state=normalized(v);const ok=save({replace:true});if(!ok)state=previous;render();if(status())status().textContent=ok?'Záloha načtena.':'Zápis zálohy selhal; původní údaje zůstaly v paměti.'}catch{if(input.isConnected&&status())status().textContent='Neplatná záloha. Údaje zůstaly beze změny.'}finally{input.dataset.busy='';input.value=''}}
function submitCoachEdit(event,form){
  event.preventDefault();
  if(page!=='coach'||session)return;
  const [field,key]=form.dataset.coachEdit.split(':');
  const removed=event.submitter?.name==='remove';
  const value=String(new FormData(form).get('value')??'');
  let ok=false;
  if(field==='answer'&&coachQuestions.some(q=>q.key===key)){
    const answers=Object.fromEntries(coachQuestions.map(q=>[q.key,state.profile.coach?.[q.key]??'skip']));
    answers[key]=removed?'skip':value;
    ok=setCoach(Object.values(answers).every(v=>v==='skip')?null:answers);
  }
  if(field==='discovery'&&Object.hasOwn(discoveryItems,key)){
    const entries=Object.fromEntries(Object.keys(discoveryItems).map(k=>[k,state.profile.discovery?.[k]??'']));
    entries[key]=removed?'':value;
    ok=setDiscovery(entries);
  }
  if(field==='environment')ok=setPreferences(removed?'any':value,state.profile.welcomeSeen);
  if(field==='duration'&&[5,10,12,15,20].includes(Number(value))){
    const duration=removed?12:Number(value);
    ok=saveCoachProfile({...state.profile,duration},duration===state.profile.duration?{}:{duration:duration!==12});
  }
  if(field==='rest')ok=setCoachRest(removed?'':value);
  if(field==='feel'&&/^\d+$/.test(key)){
    const index=Number(key);
    ok=setActivityFeel(index,removed?'':value==='legacy'?state.history[index]?.feel:value);
  }
  coachStatus=ok?(removed?'Údaj byl odstraněn.':'Údaj byl uložen.'):'Údaj se nepodařilo uložit.';
  render();
  const next=app.querySelector(`form[data-coach-edit="${form.dataset.coachEdit}"]`);
  if(next?.parentElement.matches('details')){
    next.parentElement.open=true;
    next.parentElement.querySelector('summary')?.focus({preventScroll:true});
  }else if(!next){
    const status=app.querySelector('#coach-status');
    if(status){status.tabIndex=-1;status.focus({preventScroll:true})}
  }
}
app.addEventListener('change',e=>{if(e.target.matches?.('#libraryform select[name="library-gear"]')&&Object.hasOwn(exerciseGear,e.target.value)){libraryGear=e.target.value;refreshLibraryResults();return}if(e.target.matches?.('#libraryform select[name="library-level"]')&&Object.hasOwn(exerciseLevels,e.target.value)){libraryLevel=e.target.value;refreshLibraryResults();return}if(e.target.closest?.('#coachplanform')&&e.target.matches('select')){const proposal=coachPlanProposal(state.profile,state.check,state);if(proposal){const form=e.target.closest('#coachplanform'),f=new FormData(form);const values=Array.from({length:7},(_,i)=>String(f.get('day'+i)??'')||null);coachPlanDraft={key:coachPlanDraftKey(proposal),values};const img=e.target.closest('.coach-plan-day')?.querySelector('img');if(img)img.src='./assets/exercises/'+(activityCovers[e.target.value]??'breath')+'.webp';if(!app.querySelector('[data-act="coachplanreset"]'))form.insertAdjacentHTML('afterend',button('Obnovit původní návrh','coachplanreset','wide'));}}if(e.target.id==='pain'){state.check.pain=e.target.checked;save();render()}if(e.target.id==='importfile')importPlain(e.target)});
app.addEventListener('input',e=>{if(e.target.matches?.('#libraryform input[name="query"]')){libraryQuery=String(e.target.value).slice(0,80);refreshLibraryResults()}});
app.addEventListener('submit',e=>{if(e.target.matches('form[data-coach-edit]')){submitCoachEdit(e,e.target);return}if(e.target.id==='coachplanform'){e.preventDefault();if(page!=='coach'||session)return;const f=new FormData(e.target);const values=Array.from({length:7},(_,i)=>String(f.get('day'+i)??'')||null);if(!confirm('Uložit tento návrh jako svůj týdenní plán a preferovanou délku?')){const status=app.querySelector('#coach-plan-status');if(status)status.textContent='Původní plán zůstává beze změny.';return}const ok=applyCoachPlan(values);if(ok){coachPlanDraft=null;render();}const status=app.querySelector('#coach-plan-status');if(status)status.textContent=ok?'Osobní plán uložen.':'Návrh se nepodařilo uložit. Původní plán zůstává zachován.';return}if(e.target.id==='discoveryform'){e.preventDefault();if(page!=='coach'||session)return;const f=new FormData(e.target);const values=Object.fromEntries(Object.keys(discoveryItems).map(k=>[k,String(f.get(k)??'')]));const ok=setDiscovery(values);if(ok)render();const status=app.querySelector('#discovery-status');if(status)status.textContent=ok?'Zkušenosti uloženy. Plán zůstává beze změny.':'Zkušenosti se nepodařilo uložit.';return}if(e.target.id==='encryptedform'){e.preventDefault();handleEncrypted(e.target,e.submitter?.value);return}if(e.target.id==='preferencesform'){e.preventDefault();const f=new FormData(e.target);const ok=setPreferences(String(f.get('environment')??''));render();const status=document.querySelector('#preferences-status');if(status)status.textContent=ok?'Preference uloženy.':'Preference se nepodařilo uložit.';return}if(e.target.id==='libraryform'){e.preventDefault();const f=new FormData(e.target);libraryQuery=String(f.get('query')??'').slice(0,80);refreshLibraryResults();return}if(e.target.id==='scheduleform'){e.preventDefault();const f=new FormData(e.target);const values=Array.from({length:7},(_,i)=>String(f.get('day'+i)??'')||null);const ok=setSchedule(values);render();const editor=document.querySelector('#plan-editor');if(editor)editor.open=true;const status=document.querySelector('#schedule-status');if(status)status.textContent=ok?'Plán uložen.':'Plán se nepodařilo uložit. Původní nastavení zůstalo zachováno.';return}if(e.target.id==='journalform'){e.preventDefault();const f=new FormData(e.target);const ok=setJournal({day:localDay(),mood:String(f.get('mood')??''),sleep:String(f.get('sleep')??''),note:String(f.get('note')??'')});if(ok)render();const status=document.querySelector('#journal-status');if(status)status.textContent=ok?(storageOK?'Záznam uložen.':'Záznam je pouze v paměti. Exportuj zálohu.'):'Záznam se nepodařilo uložit. Zkontroluj údaje nebo kapacitu deníku.';return}if(e.target.id!=='profileform')return;e.preventDefault();const f=new FormData(e.target);const ok=setProfile(String(f.get('name')??''),Number(f.get('duration')),f.has('voice'));if(ok){go('today')}else{render();const status=document.querySelector('#profile-status');if(status)status.textContent='Profil se nepodařilo uložit. Původní nastavení zůstalo zachováno.'}});
function handleCoachClick(act,arg){
  if(page!=='coach'||session)return;
  if(['coachsection','coachmenu'].includes(act)&&!coachEditing&&Object.hasOwn(coachSections,arg)){
    coachSection=arg;
    coachStatus='';
    render();
    app.querySelector('[data-act="coachsection:'+arg+'"]')?.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  if(act==='coachweek'&&coachSection==='review'&&['-1','0'].includes(arg)){
    coachReviewOffset=Number(arg);
    render();
    app.querySelector('[data-act="coachweek:'+arg+'"]')?.focus({preventScroll:true});
  }
  if(act==='coacholder'&&coachSection==='knowledge'){
    const oldLimit=coachHistoryLimit;
    coachHistoryLimit+=12;
    render();
    const rows=app.querySelectorAll('.coach-edit-row:has([data-coach-edit^="feel:"]) summary');
    rows[oldLimit]?.focus();
  }
  if(act==='coachunstar'&&coachSection==='knowledge'&&state.profile.favorites.includes(arg)){
    coachStatus=toggleFavorite(arg)?'Pohyb byl odebrán z oblíbených.':'Změnu se nepodařilo uložit.';
    render();
  }
  if(act==='coachplanreset'){
    coachPlanDraft=null;
    render();
    app.querySelector('#coachplanform select')?.focus();
  }
  if(act==='discoverydelete'&&state.profile.discovery&&confirm('Odstranit uložené zkušenosti?')){
    const ok=setDiscovery(null);
    render();
    const status=app.querySelector('#discovery-status');
    if(status)status.textContent=ok?'Zkušenosti odstraněny.':'Zkušenosti se nepodařilo odstranit.';
  }
  if(act==='coachbegin'){
    beginCoach();
    app.querySelector('#coach-question-title')?.focus();
  }
  if(act==='coachanswer'&&coachAnswer(arg)){
    render();
    app.querySelector(`[data-act="coachanswer:${arg}"]`)?.focus({preventScroll:true});
  }
  if(act==='coachback'&&coachEditing&&coachStep>0){
    coachStep--;
    render();
    app.querySelector('#coach-question-title')?.focus();
  }
  if(act==='coachnext'&&coachEditing&&Object.hasOwn(coachDraft,coachQuestions[coachStep].key)){
    if(coachStep<coachQuestions.length-1){
      coachStep++;
      render();
      app.querySelector('#coach-question-title')?.focus();
      return;
    }
    const ok=setCoach(coachDraft);
    coachStatus=ok?'Odpovědi uloženy. Plán zůstává beze změny.':'Odpovědi se nepodařilo uložit.';
    if(ok){coachEditing=false;coachDraft={}}
    render();
  }
  if(act==='coachcancel'){
    coachEditing=false;
    coachDraft={};
    coachStatus='';
    render();
    app.querySelector('[data-act="coachbegin"]')?.focus();
  }
  if(act==='coachdelete'&&state.profile.coach&&confirm('Odstranit uložené odpovědi trenéra?')){
    coachStatus=setCoach(null)?'Odpovědi odstraněny.':'Odpovědi se nepodařilo odstranit.';
    render();
  }
}
function prepareCoachActivity(){
  if(session||!['today','coach'].includes(page))return;
  const {activity}=coachDailyAdvice(state,new Date(),coachPauseDay);
  if(!activity){render();return}
  selected=preview=coachPrepared=activity;
  go('train','routines',true);
  app.querySelector('#activity-preview')?.scrollIntoView({block:'nearest'});
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.page){go(b.dataset.page);return}const [act,arg]=String(b.dataset.act||'').split(':');if(act==='page'&&['today','train','plan','progress','profile','habits','coach'].includes(arg))go(arg);handleCoachClick(act,arg);if(act==='homeday'&&page==='today'&&!session&&/^[0-6]$/.test(arg)){homeDay=homeDay===Number(arg)?null:Number(arg);render();app.querySelector('[data-act="homeday:'+arg+'"]')?.focus({preventScroll:true})}if(act==='closeday'&&page==='today'){const oldDay=homeDay;homeDay=null;render();app.querySelector('[data-act="homeday:'+oldDay+'"]')?.focus({preventScroll:true})}if(act==='homemood'&&page==='today'&&!session&&Object.hasOwn(moodOptions,arg)){const ok=setHomeMood(arg);render();const status=document.querySelector('#home-mood-status');if(status)status.textContent=ok?(arg?'Nálada uložena do deníku.':'Záznam nálady odstraněn.'):'Změnu se nepodařilo uložit.';app.querySelector('[data-act="homemood:'+arg+'"]')?.focus({preventScroll:true})}if(act==='period'&&Object.hasOwn(periodLabels,arg)){progressPeriod=arg;historyLimit=20;render();app.querySelector(`[data-act="period:${arg}"]`)?.focus()}if(act==='morehistory'&&page==='progress'){historyLimit+=20;render()}if(act==='journaldelete'&&validDay(arg)&&state.journal.some(x=>x.day===arg)&&confirm('Smazat tento záznam?')){state.journal=state.journal.filter(x=>x.day!==arg);save();render();}if((act==='coachpause'||act==='coachunpause')&&!session&&['today','coach'].includes(page)){coachPauseDay=act==='coachpause'?localDay():null;coachPrepared=null;render();app.querySelector('[data-act="'+(coachPauseDay?'coachunpause':'coachpause')+'"]')?.focus({preventScroll:true})}if(act==='preparecoach')prepareCoachActivity();if(act==='prepare'&&Object.hasOwn(activities,arg)){selected=arg;preview=arg;go('train');app.querySelector('#activity-preview')?.scrollIntoView({block:'nearest'})}if(act==='preview'&&Object.hasOwn(activities,arg)){coachPrepared=null;preview=arg;render();app.querySelector('#activity-preview')?.scrollIntoView({block:'nearest'})}if(act==='closepreview'){preview=null;coachPrepared=null;render()}if(act==='favorite'&&Object.hasOwn(exercise,arg)&&!session){const open=app.querySelector(`[data-exercise="${arg}"]`)?.open;const ok=toggleFavorite(arg);refreshLibraryResults();const item=app.querySelector(`[data-exercise="${arg}"]`);if(item){item.open=!!open;app.querySelector(`[data-act="favorite:${arg}"]`)?.focus({preventScroll:true})}else app.querySelector('[data-act="filter:favorites"]')?.focus();const status=document.querySelector('#favorite-status');if(status)status.textContent=ok?'Oblíbené položky uloženy.':'Změnu se nepodařilo uložit.'}if(act==='openlibrary'&&Object.hasOwn(libraryGroups,arg)&&!session){libraryFilter=arg;libraryQuery='';libraryGear=libraryLevel='all';go('train','library');app.querySelector('#movement-library')?.scrollIntoView({block:'start'});app.querySelector('[data-act="filter:'+arg+'"]')?.focus({preventScroll:true})}if(act==='trainsection'&&page==='train'&&!session&&['routines','library'].includes(arg)){trainSection=arg;render();app.querySelector('[data-act="trainsection:'+arg+'"]')?.focus({preventScroll:true})}if(act==='clearsearch'){libraryQuery='';libraryFilter='all';libraryGear=libraryLevel='all';render();app.querySelector('#libraryform input')?.focus()}if(act==='filter'&&Object.hasOwn(libraryGroups,arg)){libraryFilter=arg;render();app.querySelector(`[data-act="filter:${arg}"]`)?.focus()}if(act==='energy'){if(['low','normal','good'].includes(arg)){state.check.energy=arg;save();render()}}if(act==='start')start(arg);if(act==='startshort')start(arg,true);if(act==='manualphase'&&session&&!session.done){session.autoContinue=session.autoContinue===false;render();app.querySelector('[data-act="manualphase"]')?.focus()}if(act==='repeatvoice'&&session&&!session.done){const ok=repeatInstruction();const status=document.querySelector('#voice-status');if(status)status.textContent=ok?'Přehrávám pokyn.':'Místní český hlas není dostupný. Použij textový popis.'}if(act==='toggle'&&session){if(session.running){updateClock(false);pause();stopVoice();render()}else resume()}if(act==='skip'&&session&&!session.done){const index=session.index;session.skipped=true;if(session.running)updateClock(false);if(!session.done&&session.index===index)advance();}if(act==='end'&&session){if(session.running)updateClock(false);pause();stopVoice();session.done=true;session.finished=false;render()}if(act==='feel'&&session?.done&&['Příjemně','Stejně','Unaveně','Nepohodlí'].includes(arg)){session.feel=arg;render()}if(act==='record'&&session?.done){state.history.push({date:new Date().toISOString(),type:session.type,seconds:session.elapsed,finished:session.finished,feel:session.feel});save();session=null;page='progress';render()}if(act==='discard'){pause();stopVoice();session=null;page='today';render()}if(act==='export'){const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='banger-fit-vera-zaloha.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}if(act==='import')document.querySelector('#importfile').click();if(act==='recover'&&storageKind==='recovered'&&confirm('Potvrdit obnovení z místní kopie?')){const ok=restoreFromMirror();render();const status=document.querySelector('#status');if(status)status.textContent=ok?'Obnova uložena.':'Obnova se nepodařila.'}if(act==='reset'&&confirm('Opravdu smazat všechny místní záznamy, nastavení i místní kopii?')){const ok=resetLocal();render();const status=document.querySelector('#status');if(status)status.textContent=ok?'Místní data smazána.':'Smazání se nepodařilo dokončit.'}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&session?.running){updateClock(false);pause();stopVoice();render()}});
render();if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
