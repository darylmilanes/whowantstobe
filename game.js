const main=document.querySelector('main')
const key='whowantstobe:profiles'
let data=JSON.parse(localStorage.getItem(key)||'{"players":[],"active":-1,"sound":true}')
let player=data.players[data.active], audio, run, ticker
const version='1.1'
const titles=['Opening Round','Mind Games','Around the World','Numbers Game','Quick Facts','Beyond the Obvious','Picture This','The Real World','Rapid Recall','Chapter Review']
const logo='<img class="logo" src="icon-512.png" alt="Who Wants to Be?">'
const fmt=n=>n.toLocaleString('en')
const safe=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function save(){localStorage.setItem(key,JSON.stringify(data))}
function tone(hz,d=.12,delay=0){
 if(!data.sound||!audio)return
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
 o.frequency.value=hz;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+d)
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+d)
}
document.addEventListener('click',()=>{
 if(window.AudioContext){audio??=new AudioContext();if(audio.state==='suspended')audio.resume()}
},true)
function sound(){return data.sound?'Sound on':'Sound off'}
function toggle(el){data.sound=!data.sound;save();el.textContent=sound();tone(710)}
function header(action='profiles()',label='Players'){
 return `<header><button onclick="${action}">‹ ${label}</button><b>WHO WANTS TO BE?</b><button onclick="toggle(this)">${sound()}</button></header>`
}
function profiles(){
 main.innerHTML=`<section class="intro">${logo}<h1>${data.players.length?'Choose a player':'Ready to play?'}</h1>
 <div class="stack">${data.players.map((p,i)=>`<button onclick="activate(${i})">${safe(p.name)}</button>`).join('')}</div>
 <form class="stack panel"><label for="name">New player</label><input id="name" maxlength="24" placeholder="Your display name" required autocomplete="off"><button class="gold">Create player</button><small>Progress is saved in this browser on this device.</small></form></section>`
 main.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const name=document.querySelector('#name').value.trim()
  if(!name)return
  if(data.players.some(p=>p.name.toLowerCase()===name.toLowerCase()))return alert('That player already exists. Select their name above.')
  activate(data.players.push({name,best:[]})-1)
 }
}
function activate(i){data.active=i;player=data.players[i];save();home()}
function home(){
 clearInterval(ticker);run=null
 const n=player.best.length,l=Math.min(n,9)
 main.innerHTML=header()+logo+`<h2>Welcome, ${safe(player.name)}</h2>
 <div class="stats"><div><b>${fmt(player.best.reduce((a,b)=>a+b,0))}</b><small>Best points</small></div><div><b>${n}/10</b><small>Levels cleared</small></div></div>
 <section class="panel"><div class="eyebrow">Chapter 01 · Awakening</div>
 <h2>${n===10?'The Curious · Chapter complete':titles[l]}</h2>
 <div class="track">${titles.map((_,i)=>`<i class="${i<n?'done':i===n?'now':''}"></i>`).join('')}</div>
 <button class="gold" onclick="prepare(${l})">${n===10?'Replay level 10':'Play level '+(l+1)} →</button></section>
 <div class="row"><b>Level select</b><small>Best scores</small></div>
 <div class="grid">${titles.map((t,i)=>`<button aria-label="Level ${i+1} · ${t}" ${i>n?'disabled':''} class="${i===n?'selected':''}" onclick="prepare(${i})">${i+1}<small>${i<n?fmt(player.best[i]):i===n?'Play':'Locked'}</small></button>`).join('')}</div><small>v${version} · Saved on this device</small>`
 window.scrollTo(0,0)
}
function prepare(level){
 run={level,i:0,hits:0,score:0,phase:'ready',aids:[0,1,4],cap:3,used:[],streak:0}
 main.innerHTML=header('home()','Home')+`<div class="panel"><span class="eyebrow">Level ${level+1}</span><h1>${titles[level]}</h1><p>Get 7 of 10 right. Three hearts absorb three misses. A fourth ends the attempt.</p><p>Pick an answer and lock it in. Your selection locks automatically at zero.</p><p>100 points per correct answer plus up to 50 for speed. A perfect round adds 500. Build a streak for up to 2× points.</p><h2>Choose up to ${run.cap} lifelines</h2><div id="options"></div><button class="gold" onclick="ask()">Start round</button></div>`
 showAids();window.scrollTo(0,0)
}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const aids=['Extra time','Eliminate','Shield','Switch','Insight','Freeze']
const tips=['Add 15 seconds','Remove two wrong choices','Retry a missed answer','Replace the question','Reveal a clue','Pause for 10 seconds']
function selectAid(k){
 const a=run.aids
 if(a.includes(k))a.splice(a.indexOf(k),1)
 else if(a.length<run.cap)a.push(k)
 showAids()
}
function showAids(){
 const r=run
 document.querySelector('#options').innerHTML=aids.map((name,k)=>`<button aria-pressed="${r.aids.includes(k)}" class="${r.aids.includes(k)?'selected':''}" onclick="selectAid(${k})">${name}<small>${tips[k]}</small></button>`).join('')
}
function useAid(k){
 const r=run
 if(r.phase!=='play'||!r.aids.includes(k)||r.used.includes(k))return
 if(remaining()<=0)return lock()
 r.used.push(k);tone(810)
 document.querySelector('#aid'+k).disabled=true
 if(k===0)r.end+=15000
 if(k===1){
  const removed=shuffle([2,3,4]).slice(0,2)
  removed.forEach(n=>document.querySelector('[data-k="'+n+'"]').disabled=true)
  if(removed.includes(r.pick)){r.pick=0;document.querySelector('#lock').disabled=true}
 }
 if(k===2){r.shield=true;document.querySelector('#aid2').textContent='Protected'}
 if(k===3){r.q=reserves[r.level];r.order=shuffle([1,2,3,4]);begin(remaining());return}
 if(k===4)document.querySelector('#hint').textContent=r.q[5]
 if(k===5){r.freeze=Date.now()+10000;r.end+=10000}
 tick()
}
function remaining(){return run.end-Math.max(Date.now(),run.freeze||0)}
function multiplier(n){return n>=10?2:n>=7?1.75:n>=5?1.5:n>=3?1.25:1}

function ask(){
 const r=run
 r.shield=false;r.freeze=0
 r.q=bank[r.level*10+r.i];r.order=shuffle([1,2,3,4])
 r.limit=[15,30,15,40,15,30,25,30,15,40][r.level]
 begin()
}
function begin(ms=run.limit*1000){
 const r=run
 r.pick=0;r.phase='play';r.last=null
 const hearts=3-(r.i-r.hits)
 main.innerHTML=header('leave()','Exit')+`<div class="row"><small>Q ${r.i+1} / 10</small><span class="hearts">${hearts?'♥ '.repeat(hearts):'Sudden death'}</span><b>${fmt(r.score)} pts</b></div>
 <div class="clock"></div><div class="eyebrow">${titles[r.level]}</div><h2>${r.q[0]}</h2>
 <div class="row tools">${r.aids.map(k=>`<button id="aid${k}" ${r.used.includes(k)?'disabled':''} onclick="useAid(${k})">${aids[k]}</button>`).join('')}</div>
 <small id="hint"></small><div class="stack">${r.order.map((k,i)=>`<button class="answer" data-k="${k}" onclick="choose(${k})"><b>${'ABCD'[i]}</b>${r.q[k]}</button>`).join('')}
 <div id="feedback" aria-live="polite"></div><button id="lock" class="gold" disabled onclick="lock()">Lock in</button></div>`
 window.scrollTo(0,0)
 r.end=Math.max(Date.now(),r.freeze||0)+ms
 clearInterval(ticker);ticker=setInterval(tick,70);tick()
}
function leave(){if(confirm('Leave this attempt? Completed levels are safe.'))home()}
function tick(){
 const r=run
 if(r?.phase!=='play')return
 const left=remaining(),sec=Math.ceil(left/1000),c=document.querySelector('.clock')
 c.textContent=(r.freeze>Date.now()?'❄ ':'')+Math.max(0,sec);c.style.setProperty('--fill',Math.max(0,Math.min(100,left/(10*r.limit)))+'%')
 c.style.setProperty('--ink',sec<=5?'#ff7188':left<=500*r.limit?'#ffce71':'#63c6ff')
 c.classList.toggle('urgent',sec<=5)
 if(sec!==r.last&&sec<=5&&sec>0)tone(440+50*(5-sec),.09)
 r.last=sec
 if(left<=0)lock()
}
function choose(k){
 if(run.phase!=='play')return
 if(remaining()<=0)return lock()
 run.pick=k;tone(520,.06)
 document.querySelectorAll('.answer').forEach(b=>b.classList.toggle('selected',+b.dataset.k===k))
 document.querySelector('#lock').disabled=false
}
function lock(){
 const r=run
 if(r.phase!=='play')return
 clearInterval(ticker);r.phase='locked'
 const left=Math.max(0,remaining())
 main.querySelectorAll('.answer,#lock').forEach(b=>b.disabled=true)
 document.querySelector('.clock').classList.remove('urgent')
 tone(270,.15)
 setTimeout(()=>{if(run===r)reveal(left)},350)
}
function reveal(left){
 const r=run,ok=r.pick===1
 if(!ok&&r.shield){
  r.shield=false;r.freeze=0
  begin(Math.max(5000,left))
  document.querySelector('#hint').textContent='Shield saved you. Try again!'
  return
 }
 r.streak=ok?r.streak+1:0
 const factor=multiplier(r.streak)
 const points=ok?Math.round(factor*(100+Math.min(50,Math.floor(left/(20*r.limit))))):0
 r.score+=points;r.hits+=Number(ok);r.i++;r.phase='review'
 tone(ok?660:180,.28);if(ok)tone(880,.28,.12)
 main.querySelectorAll('.answer').forEach(b=>{const k=+b.dataset.k;b.className='answer '+(k===1?'good':k===r.pick?'bad':'')})
 document.querySelector('#feedback').innerHTML=`<div class="notice">${ok?'Correct · +'+points+(factor>1?' · '+r.streak+' streak ×'+factor:''):r.pick?'Incorrect':'Time’s up'} · ${r.hits}/${r.i}</div><small>${r.q[6]}</small>`
 const btn=document.querySelector('#lock')
 btn.disabled=false;btn.textContent=finished()?'View results':'Next question →';btn.onclick=advance
 btn.scrollIntoView({block:'nearest'})
}
function finished(){return run.i===10||run.i-run.hits>3}
function advance(){if(finished())results();else ask()}
function results(){
 const r=run,pass=r.hits>=7,l=r.level
 if(r.phase==='done')return
 r.phase='done'
 if(r.hits===10)r.score+=500
 if(pass&&!r.used.length)r.score+=200
 if(pass){player.best[l]=Math.max(player.best[l]||0,r.score);save();[523,659,784,1046].forEach((f,i)=>tone(f,.35,i*.12))}
 main.innerHTML=header('home()','Home')+logo+`<section class="panel"><div class="eyebrow">Level ${l+1} · ${titles[l]}</div><h1>${pass?l===9?'Rank earned · The Curious':'Level cleared!':'Try again'}</h1><div class="stats"><div><b>${r.hits}/${r.i}</b>Correct</div><div><b>${fmt(r.score)}</b>Points</div></div><p>${r.hits===10?'Perfect round · +500':pass?'Best score saved':'Four misses ended this attempt.'}${pass&&!r.used.length?' · No lifelines +200':''}</p><button class="gold" onclick="${pass&&l===9?'home()':'prepare('+(pass?l+1:l)+')'}">${pass?l===9?'Back to dashboard':'Next level →':'Retry level'}</button></section>`
 window.scrollTo(0,0)
}
if(player)home();else profiles()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')
