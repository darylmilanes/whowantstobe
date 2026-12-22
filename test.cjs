// Run with node test.cjs. Deterministic clock and minimal UI doubles for game logic.
const fs=require('node:fs')
const read=name=>fs.readFileSync(name,'utf8')
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>read(m[1]))
const body=fn=>fn.toString().slice(fn.toString().indexOf('{')+1,-1)
const setup=body(before),tests=body(after)
require('node:vm').runInNewContext([setup,...scripts,tests].join('\n'),{require,console,clearTimeout,clearInterval,navigator:{}})
function before(){
const assert=require('node:assert/strict')
let time=1000
Date.now=()=>time
const widgets={}
const window={scrollTo(){}},document={addEventListener(){},querySelector(s){return widgets[s]??={style:{setProperty(){}},classList:{toggle(){},remove(){}},scrollIntoView(){},value:'Test'}},querySelectorAll(){return []}}
const localStorage={getItem(){},setItem(){}},setInterval=()=>0,setTimeout=f=>f()
widgets.main=document
window.matchMedia=()=>({matches:false})
document.getElementById=()=>true
}
function after(){
widgets['#enter'].onclick()
assert.equal(bank.length,1000)
assert.equal(new Set(bank.map(q=>q[0])).size,1000)
for(const q of bank){assert.equal(q.length,7);assert.equal(new Set(q.slice(1,5)).size,4)}
widgets.form.onsubmit({preventDefault(){}})
for(let l=0;l<10;l++){
 prepare(l);ask()
 for(let i=0;i<10;i++){
 assert.equal(run.q,bank[l*10+i])
 time+=1000;if(l!==4)choose(2);if(run.phase==='play')choose(1)
 if(l!==4&&run.phase==='play')lock()
 if(run.phase==='review')advance()
 }
 assert.equal(player.best.length,l+1)
}
prepare(0);ask()
for(let i=0;i<4;i++){time+=16000;tick();advance()}
assert.equal(run.phase,'done');assert.equal(run.hits,0)
console.log(version,'passed')
prepare(0);ask();useAid(0);useAid(0);assert.equal(remaining(),30000);useAid(1);useAid(4);assert.equal(widgets['#hint'].textContent,bank[0][5])
prepare(0);run.aids=[2,3,5];ask();useAid(3);assert.equal(run.q,reserves[0]);useAid(5);time+=9000;assert.equal(remaining(),15000);useAid(2);choose(2);lock();assert.equal(run.i,0);choose(1);lock();assert.equal(run.hits,1)
assert.deepEqual([2,3,5,7,10].map(multiplier),[1,1.25,1.5,1.75,2])
prepare(9);selectAid(5);assert.deepEqual(run.aids,[5])
prepare(8);ask();time+=3000;choose(1);lock();assert.equal(run.pool,92000);choose(2);lock();assert.equal(run.pool,87000)
prepare(4);ask();time+=91000;tick();assert.equal(run.phase,'done');assert(run.expired)
prepare(4);ask();for(let n=0;n<9;n++)choose(1)
time+=90001;tick();assert(run.expired);assert.equal(run.phase,'done')
prepare(1);ask();choose(1);time+=31000;tick();assert.equal(run.hits,1)
console.log('Timer and championship checks passed')
assert.equal(player.pieces.length,30)
const original=player
player={best:[300,400]}
assert.equal(syncVault().length,6)
assert.equal(syncVault().length,0)
player.best=Array(100).fill(100)
syncVault()
assert.equal(new Set(player.pieces).size,300)
for(const id of player.pieces)assert(!piece(id).includes('undefined'))
player=original
assert.equal(rank(),'The Curious')
assert(player.badges.includes('Flawless'))
journey();trophies();equip(0);equip(1);assert.deepEqual(player.styles,['lagoon'])
equip(3);assert(main.className.includes('champion'))
assert.equal(Object.keys(player.history).length,101)
mind();journal();practice(0)
assert(main.innerHTML.includes('gradePractice'))
gradePractice(0,1);assert(player.history[0].mastered)
for(let i=0;i<730;i++){
 const day=dayKey(new Date(2026,0,1+i))
 const set=dailySet(day)
 assert.equal(set.length,5)
 for(const q of set){assert.equal(new Set(q.slice(1,5)).size,4);assert(q[6])}
}
daily()
for(let i=0;i<5;i++){
 const handler=main.innerHTML.match(/onclick="(dailyPick[^"]+)"/)[1]
 eval(handler)
}
assert.equal(dailyStatus(),'Complete')
const scores=JSON.stringify(player.days)
dailyPick(dayKey(),0,1);assert.equal(JSON.stringify(player.days),scores)
assert.equal(player.pieces.length,30)
console.log('Journal, practice, daily checks passed')
for(let l=10;l<100;l++){
 prepare(l);ask()
 for(let i=0;i<10;i++){
 assert.equal(run.q,bank[10*l+i]);assert(Number.isFinite(run.end))
 time+=1000;choose(1)
 if(l%10!==4)lock()
 if(run.phase==='review')advance()
 }
 assert.equal(player.best.length,l+1)
}
home();assert.equal(rank(),'The Sage');assert.equal(new Set(player.pieces).size,300)
console.log('100 levels passed')
assembly()
for(let s=0;s<10;s++){
 assert(!/NaN|undefined/.test(landscape(s)))
 puzzle(s)
 placeTile((selectedTile+1)%30);assert.equal(player.boards[s].length,0)
 for(let j=0;j<30;j++)placeTile(selectedTile%30)
 assert(solved(s))
}
console.log('10 puzzles passed')
assert.equal(completed(),10)
sanctuary()
reflection()
assert(player.completedOn)
const drawn=[]
widgets.canvas={getContext:()=>({createLinearGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},fillText(t){drawn.push(t)}})}
certificate()
assert(drawn.includes(player.name))
console.log('Sanctuary and certificate passed')
const added=Array.from({length:2800},(_,i)=>extraQuestion(i))
assert.equal(new Set([...bank,...added].map(q=>q[0])).size,3800)
for(const q of added){assert.equal(new Set(q.slice(1,5)).size,4);assert(q[6])}
startDrill()
for(let j=0;j<10;j++){drillAnswer(1);drillCard()}
assert.equal(player.practiceBest,10)
console.log('Expanded bank passed')
puzzle(0,true)
for(let j=0;j<30;j++)placeTile(selectedTile%30)
assert.equal(completed(),10)
assert.equal(player.replays[0],undefined)
console.log('Replay preserves completion')

const score=themeSamples()
assert.equal(score.length,16*22050)
const peak=score.reduce((m,v)=>Math.max(m,Math.abs(v)),0)
assert(peak>.15&&peak<1)
player.best=[400,500]
journey()
assert.equal((main.innerHTML.match(/class="cleared"/g)||[]).length,2)
assert.equal((main.innerHTML.match(/class="current"/g)||[]).length,1)
assert.equal((main.innerHTML.match(/disabled/g)||[]).length,97)
studio(true);assert.equal(stage.hidden,false)
home()
assert(!main.innerHTML.includes('data-music'))
assert(main.innerHTML.includes('Open Practice</button><button onclick="sanctuary()">'))
assert(soundButton().includes('<svg'))
assert.equal(soundAction(),'Mute sound')
toggle({});assert.equal(soundAction(),'Enable sound')
toggle({});assert(shouldPlay())
toggle({});assert(!shouldPlay());toggle({});assert(shouldPlay())
sceneMode(true);assert(!shouldPlay())
studio(false);assert.equal(stage.hidden,true)
console.log('Music, stage and Journey checks passed')

const introTrack=themeSamples('welcome'),playTrack=themeSamples('round')
const power=arr=>arr.reduce((s,x)=>s+x*x,0)/arr.length
assert(power(introTrack.slice(0,22050))<power(introTrack.slice(110250,132300)))
assert(power(playTrack)>0&&power(playTrack)!==power(score))
assert(!readGameDialogs())
function readGameDialogs(){return /\b(?:confirm|alert|prompt)\s*\(/.test([profiles,leave].join(' '))}
player.boards={}
sanctuary()
assert.equal((main.innerHTML.match(/class="mystery"/g)||[]).length,10)
let lost=0
document.querySelector('.hearts').insertAdjacentHTML=()=>lost++
prepare(0);run.aids=[2];ask();useAid(2);choose(2);lock()
assert.equal(lost,0)
choose(3);lock();assert.equal(lost,1)
console.log('Score variations, validation, Sanctuary and heart checks passed')
}
