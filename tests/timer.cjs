const fs=require('node:fs');const vm=require('node:vm');const assert=require('node:assert/strict');
let now=100000,active=new Set(),id=0;const stub={innerHTML:'',addEventListener(){}};
const sandbox={document:{querySelector(){return stub},addEventListener(){}},window:{},navigator:{},location:{protocol:'file:'},localStorage:{getItem(){return null},setItem(){}},Date:class extends Date{static now(){return now}},setInterval(){active.add(++id);return id},clearInterval(i){active.delete(i)},confirm:()=>true};vm.createContext(sandbox);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'..','app.js'),'utf8'),sandbox);
const run=s=>vm.runInContext(s,sandbox);let count=0;function check(name,fn){fn();count++;console.log('PASS',name)}
check('empty local profile',()=>assert.equal(run('state.profile.name'),''));
check('start and prevent duplicate interval',()=>{run("start('strength');resume();resume()");assert.equal(active.size,1)});
check('pause at exact boundary does not continue',()=>{now+=run('session.left')*1000;run('updateClock(false);pause()');assert.equal(run('session.index'),1);assert.equal(run('session.running'),false);assert.equal(active.size,0)});
check('normal expiry continues exactly once',()=>{run('resume()');now+=run('session.left')*1000;run('updateClock()');assert.equal(run('session.index'),2);assert.equal(active.size,1)});
check('skip accounts for elapsed time',()=>{const before=run('session.elapsed');now+=3000;run('session.skipped=true;updateClock(false);advance()');assert.equal(run('session.elapsed'),before+3);assert.equal(active.size,0)});
check('final phase stops and cannot resume',()=>{run("start('walk');resume()");now+=run('session.left')*1000;run('updateClock();resume()');assert.equal(run('session.done'),true);assert.equal(run('session.finished'),true);assert.equal(active.size,0)});
check('pain blocks start',()=>{run("session=null;state.check.pain=true;start('walk')");assert.equal(run('session'),null)});
console.log(count+'/'+count+' checks passed');
