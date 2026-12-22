const main=document.querySelector('main')
const key='whowantstobe:profiles'
let data=JSON.parse(localStorage.getItem(key)||'{"players":[],"active":-1,"sound":true}')
let player=data.players[data.active], audio, run, ticker
const version='2.1.2'
const titles=['Opening Round','Mind Games','Around the World','Numbers Game','Lightning Round','Beyond the Obvious','Picture This','The Real World','Against the Clock','The Final Trial']
const logo='<img class="logo" src="icon-512.png" alt="Who Wants to Be?">'
const fmt=n=>n.toLocaleString('en')
const safe=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
for(const p of data.players){
 if(p.campaignSchema)continue
 if(p.history)for(let i=100;i<110;i++)if(p.history[i]){p.history[1000+i-100]=p.history[i];delete p.history[i]}
 p.campaignSchema=1
}
function save(){localStorage.setItem(key,JSON.stringify(data))}
function header(action='profiles()',label='Players'){
 return `<header><button onclick="${action}">‹ ${label}</button><b>WHO WANTS TO BE?</b><button data-sound onclick="toggle(this)">${sound()}</button></header>`
}
function profiles(){
 studio(false)
 main.className=""
 main.innerHTML=`<section class="intro">${logo}<h1>${data.players.length?'Choose a player':'Ready to play?'}</h1>
 <div class="stack">${data.players.map((p,i)=>`<button onclick="activate(${i})">${safe(p.name)}</button>`).join('')}</div>
 <form novalidate class="stack panel"><label for="name">New player</label><input id="name" maxlength="24" placeholder="Your display name" aria-describedby="nameError" autocomplete="off"><small role="alert" id="nameError"></small><button class="gold">Create player</button><small>Progress is saved in this browser on this device.</small></form></section>`
 main.querySelector('form').onsubmit=e=>{
  e.preventDefault()
  const name=document.querySelector('#name').value.trim()
  const invalid=msg=>{
   document.querySelector('#nameError').textContent=msg
   document.querySelector('#name').focus()
   tone(196,.2)
  }
  if(!name)return invalid('Enter a display name.')
  if(data.players.some(p=>p.name.toLowerCase()===name.toLowerCase()))return invalid('That player already exists. Select their name above.')
  activate(data.players.push({name,best:[],campaignSchema:1})-1)
 }
}
function activate(i){data.active=i;player=data.players[i];save();home()}
function home(){
 studio(true)
 clearInterval(ticker);run=null
 syncVault()
 progress();applyStyle()
 const n=player.best.length,l=Math.min(n,99),base=Math.floor(l/10)*10
 main.innerHTML=header()+logo+`<h2>Welcome, ${safe(player.name)}</h2><div class="eyebrow">${rank()}</div>
 <div class="stats"><div><b>${fmt(player.best.reduce((a,b)=>a+b,0))}</b><small>Best points</small></div><div><b>${n}/100</b><small>Levels cleared</small></div></div>
 <section class="panel"><div class="eyebrow">Chapter ${base/10+1} · ${chapters[base/10]}</div>
 <h2>${n===100?'Campaign complete':titles[l%10]}</h2>
 <div class="track">${titles.map((_,j)=>`<i class="${base+j<n?'done':base+j===n?'now':''}"></i>`).join('')}</div>
 <button class="gold" onclick="${n===100?(completed()===10?'sanctuary()':'assembly()'):'prepare('+l+')'}">${n===100?(completed()===10?'Open Sanctuary':'Assemble puzzles'):'Play level '+(l+1)} →</button></section>
 <div class="row"><b>Level select</b><small>Best scores</small></div>
 <div class="grid">${titles.map((t,j)=>`<button aria-label="Level ${base+j+1} · ${t}" ${base+j>n?'disabled':''} class="${base+j===n?'selected':''}" onclick="prepare(${base+j})">${base+j+1}<small>${base+j<n?fmt(player.best[base+j]):base+j===n?'Play':'Locked'}</small></button>`).join('')}</div><div class="hub"><button data-music onclick="toggleMusic()">${musicLabel()}</button><button onclick="startDrill()">Open Practice</button><button onclick="sanctuary()">Sanctuary · ${completed()}/10</button><button class="daily" onclick="daily()">Daily Challenge · ${dailyStatus()}</button><button onclick="mind()">Mind Profile</button><button onclick="journal()">Knowledge Journal</button><button onclick="journey()">Journey Map</button><button onclick="trophies()">Achievements</button><button onclick="styles()">Unlockables</button><button onclick="vault()">${ready()?"Assembly":"Puzzle Vault"} · ${player.pieces.length}/300</button></div><small>v${version} · Saved on this device</small>`
 window.scrollTo(0,0)
}
function prepare(level){
 run={level,i:0,hits:0,score:0,phase:'ready',aids:level%10===9?[0]:[0,1,4],cap:level%10===9?1:3,used:[],streak:0,shared:[4,8].includes(level%10),pool:90000,log:[]}
 main.innerHTML=header('home()','Home')+`<div class="panel">${level%10===9?'<div class="crown">♛</div><div class="eyebrow">Chapter championship</div>':'<span class="eyebrow">Level '+(level+1)+'</span>'}<h1>${titles[level%10]}</h1><p>Get 7 of 10 right. Three hearts absorb three misses. A fourth ends the attempt.</p><p class="notice">${level%10===4?'90 seconds for all ten. Tap once to submit instantly.':level%10===8?'90 seconds for all ten. Lock in each answer. Gain 5 seconds for a hit or lose 5 for a miss.':level%10===9?'One lifeline. Ten questions. Earn '+ranks[Math.floor(level/10)]+'.':''}</p>
 <p>${run.shared?'Finish all ten before the clock runs out. Review answers afterward.':'Pick an answer and lock it in. Your selection locks automatically at zero.'}</p><p>100 points per correct answer plus up to 50 for speed. A perfect round adds 500. Build a streak for up to 2× points.</p><h2>Choose up to ${run.cap} lifeline${run.cap===1?'':'s'}</h2><small>Tap to toggle. A new pick replaces the oldest when full.</small><div id="options"></div><button class="gold" onclick="ask()">${level%10===9?"Enter championship":"Start round"}</button></div>`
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
 else {if(a.length===run.cap)a.shift();a.push(k)}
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
 r.used.push(k);tone([698,466,587,659,880,988][k],.16);tone(k===1?330:1046,.12,.09)
 document.querySelector('#aid'+k).disabled=true
 if(k===0)r.end+=15000
 if(k===1){
  const removed=shuffle([2,3,4].filter(n=>!r.removed.includes(n))).slice(0,2);r.removed.push(...removed)
  removed.forEach(n=>document.querySelector('[data-k="'+n+'"]').disabled=true)
  if(removed.includes(r.pick)){document.querySelector('[data-k="'+r.pick+'"]').classList.remove('selected');r.pick=0;document.querySelector('#lock').disabled=true}
 }
 if(k===2){r.shield=true;document.querySelector('#aid2').textContent='Protected'}
 if(k===3){r.removed=[];r.q=reserves[r.level];r.order=shuffle([1,2,3,4]);begin(remaining());return}
 if(k===4)document.querySelector('#hint').textContent=r.q[5]
 if(k===5){r.freeze=Date.now()+10000;r.end+=10000}
 tick()
}
function remaining(){return run.end-Math.max(Date.now(),run.freeze||0)}
function multiplier(n){return n>=10?2:n>=7?1.75:n>=5?1.5:n>=3?1.25:1}

function ask(){
 const r=run
 r.shield=false;r.freeze=0;r.removed=[]
 r.q=bank[r.level*10+r.i];r.order=shuffle([1,2,3,4])
 if(r.level%10===9&&!r.i)[330,440,660].forEach((n,i)=>tone(n,.3,.14*i))
 r.limit=[15,30,15,40,15,30,25,30,15,40][r.level%10]
 if(r.shared)r.limit=90
 if(r.level%10===9)r.limit=[20,20,20,30,30,30,35,45,60,45][r.i]
 begin(r.shared?r.pool:r.limit*1000)
}
function begin(ms=run.limit*1000){
 soundtrack('round')
 const r=run
 r.pick=0;r.phase='play';r.last=null
 const hearts=3-(r.i-r.hits)
 main.innerHTML=header('leave()','Exit')+`<div class="row"><small>Q ${r.i+1} / 10</small><span class="hearts">${hearts?'♥ '.repeat(hearts):'Sudden death'}</span><b id="points">${fmt(r.score)} pts</b></div>
 <div class="clock"></div><small>${r.shared?'Round clock · ':''}${r.streak?'Streak '+r.streak+' · ×'+multiplier(r.streak):''}${r.shield?' · Shield active':''}</small><div class="eyebrow">${titles[r.level%10]}</div><h2>${r.q[0]}</h2>
 <div class="row tools">${r.aids.map(k=>`<button id="aid${k}" ${r.used.includes(k)?'disabled':''} onclick="useAid(${k})">${aids[k]}</button>`).join('')}</div>
 <small id="hint"></small><div class="stack">${r.order.map((k,i)=>`<button class="answer" ${r.removed.includes(k)?"disabled":""} data-k="${k}" onclick="choose(${k})"><b>${'ABCD'[i]}</b>${r.q[k]}</button>`).join('')}
 <div id="feedback" aria-live="polite"></div><button ${r.level%10===4?"hidden":""} id="lock" class="gold" disabled onclick="lock()">Lock in</button></div>`
 window.scrollTo(0,0)
 r.end=Math.max(Date.now(),r.freeze||0)+ms
 clearInterval(ticker);ticker=setInterval(tick,70);tick()
}
function leave(){
 const r=run
 if(!r||r.phase==='locked'||(r.shared&&r.phase==='review')||r.prompt)return
 const paused=Date.now()
 const back=document.activeElement
 const overlay=document.createElement('div')
 overlay.className='overlay'
 overlay.innerHTML=`<section class="panel" role="dialog" aria-modal="true" aria-labelledby="leaveTitle">
 <h2 id="leaveTitle">Leave this round?</h2><p>This attempt will end. Your completed levels and puzzle pieces are safe.</p>
 <div class="stack"><button class="gold">Keep playing</button><button class="cancel">Leave round</button></div></section>`
 r.prompt=true;clearInterval(ticker)
 document.body.appendChild(overlay)
 main.setAttribute('inert','')
 const [stay,exit]=overlay.querySelectorAll('button')
 function close(leaving){
  overlay.remove();main.removeAttribute('inert');r.prompt=false
  if(leaving)return home()
  if(r.phase==='play'){
   const elapsed=Date.now()-paused
   r.end+=elapsed
   if(r.freeze>paused)r.freeze+=elapsed
   ticker=setInterval(tick,70);tick()
  }
  back?.focus()
 }
 stay.onclick=()=>close(false);exit.onclick=()=>close(true)
 overlay.onkeydown=e=>{
  if(e.key==='Escape')close(false)
  if(e.key==='Tab'){e.preventDefault();(document.activeElement===stay?exit:stay).focus()}
 }
 stay.focus()
}
function tick(){
 const r=run
 if(r?.phase!=='play'||r.prompt)return
 const left=remaining(),sec=Math.ceil(left/1000),c=document.querySelector('.clock')
 c.textContent=(r.freeze>Date.now()?'❄ ':'')+Math.max(0,sec);c.style.setProperty('--fill',Math.max(0,Math.min(100,left/(10*r.limit)))+'%')
 c.style.setProperty('--ink',sec<=5?'#ff7188':left<=500*r.limit?'#ffce71':'#63c6ff')
 c.classList.toggle('urgent',sec<=5)
 if(r.freeze<=Date.now()&&sec!==r.last&&sec<=5&&sec>0)tone(440+50*(5-sec),.09)
 r.last=sec
 if(left<=0)lock()
}
function choose(k){
 if(run.phase!=='play')return
 if(remaining()<=0)return lock()
 run.pick=k;tone(520,.06)
 document.querySelectorAll('.answer').forEach(b=>b.classList.toggle('selected',+b.dataset.k===k))
 document.querySelector('#lock').disabled=false
 if(run.level%10===4)lock()
}
function lock(){
 const r=run
 if(r.phase!=='play'||r.prompt)return
 clearInterval(ticker);r.phase='locked'
 const left=Math.max(0,remaining())
 main.querySelectorAll('.answer,#lock').forEach(b=>b.disabled=true)
 document.querySelector('.clock').classList.remove('urgent')
 main.querySelector('header button').disabled=true
 tone(270,.15)
 setTimeout(()=>{if(run===r)reveal(left)},r.shared?80:r.level%10===9?850:350)
}
function reveal(left){
 const r=run,ok=r.pick===1
 recordAnswer(r,ok)
 if(!ok&&r.shield){
  tone(392,.17);tone(784,.22,.1)
  r.shield=false;r.freeze=0
  const missed=r.pick
  begin(Math.max(5000,left))
  if(missed)r.removed.push(missed)
  if(missed)document.querySelector('[data-k="'+missed+'"]').disabled=true
  document.querySelector('#hint').textContent='Shield saved you. Try again!'
  return
 }
 r.streak=ok?r.streak+1:0
 const factor=multiplier(r.streak)
 const points=ok?Math.round(factor*(100+Math.min(50,Math.floor(left/(20*r.limit))))):0
 r.score+=points;r.hits+=Number(ok);r.i++;r.phase='review'
 tone(ok?660:180,.28);if(ok)tone(880,.28,.12)
 const misses=r.i-r.hits
 const lives=document.querySelector('.hearts')
 lives.textContent=misses>=3?(misses===3?'Sudden death':'Out of lives'):'♥ '.repeat(3-misses)
 if(!ok&&misses<=3){
  lives.insertAdjacentHTML?.('beforeend','<span class="lost" aria-hidden="true">♥</span>')
  tone(135,.25,.12)
 }
 document.querySelector('#points').textContent=fmt(r.score)+' pts'
 r.log.push({q:r.q,pick:r.pick,ok})
 if(r.shared){
  r.pool=Math.max(0,left+(r.level%10===8?(ok?5000:-5000):0))
  r.expired=r.pool===0&&(r.i<10||!r.pick)
  document.querySelector('#feedback').innerHTML=`<div class="notice">${ok?'Correct +'+points:'Miss'}${r.level%10===8?(ok?' · +5s':' · −5s'):''}</div>`
  setTimeout(()=>{if(run===r)advance()},ok?400:680)
  return
 }
 main.querySelectorAll('.answer').forEach(b=>{const k=+b.dataset.k;b.className='answer '+(k===1?'good':k===r.pick?'bad':'')})
 document.querySelector('#feedback').innerHTML=`<div class="notice">${ok?'Correct · +'+points+(factor>1?' · '+r.streak+' streak ×'+factor:''):r.pick?'Incorrect':'Time’s up'} · ${r.hits}/${r.i}</div><small>${r.q[6]}</small>`
 main.querySelector('header button').disabled=false
 const btn=document.querySelector('#lock')
 btn.disabled=false;btn.textContent=finished()?'View results':'Next question →';btn.onclick=advance
 btn.scrollIntoView({block:'nearest'})
}
function finished(){return run.expired||run.i===10||run.i-run.hits>3}
function advance(){if(finished())results();else ask()}
function results(){
 soundtrack('arena')
 const r=run,pass=!r.expired&&r.i===10&&r.hits>=7,l=r.level
 if(r.phase==='done')return
 r.phase='done'
 if(r.hits===10)r.score+=500
 if(pass&&!r.used.length)r.score+=200
 if(pass&&l%10===9){
  r.score+=1000
  ;[1046,1318,1568].forEach((n,i)=>tone(n,.55,.6+i*.15))
 }
 let earned=[]
 if(!pass)[330,247,196].forEach((n,i)=>tone(n,.36,i*.13))
 if(pass){player.best[l]=Math.max(player.best[l]||0,r.score);earned=syncVault();save();[523,659,784,1046].forEach((f,i)=>tone(f,.35,i*.12))}
 main.innerHTML=header('home()','Home')+(l%10===9&&pass?'<div class="crown win">♛</div>':logo)+`<section class="panel"><div class="eyebrow">Level ${l+1} · ${titles[l%10]}</div>${pass&&l%10===9?'<div class="notice">Chapter champion · +1,000</div>':''}<h1>${pass?l%10===9?'Rank earned · '+ranks[Math.floor(l/10)]:'Level cleared!':'Try again'}</h1><div class="stats"><div><b>${r.hits}/${r.i}</b>Correct</div><div><b>${fmt(r.score)}</b>Points</div></div><p>${r.hits===10?'Perfect round · +500':pass?'Best score saved':r.expired?'Round clock expired. Finish all ten to pass.':'Four misses ended this attempt.'}${pass&&!r.used.length?' · No lifelines +200':''}</p>${progress(r,pass,earned)}${rewards(earned)}<button class="gold" onclick="${pass&&l%10===9?'home()':'prepare('+(pass?l+1:l)+')'}">${pass?l%10===9?'Back to dashboard':'Next level →':'Retry level'}</button></section>
 ${r.shared?'<h2>Round review</h2>'+r.log.map(({q,pick,ok},i)=>`<section class="panel review"><b>${i+1}. ${q[0]}</b><p>${ok?'Correct':'Your answer · '+(q[pick]&&pick?q[pick]:'Time expired')}</p><strong>${q[1]}</strong><p>${q[6]}</p></section>`).join(''):''}`
 window.scrollTo(0,0)
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js')

function opening(){
 welcome=true
 const words=['smarter','fearless','brilliant','extraordinary','wiser']
 main.innerHTML=`<section class="opening">

 <div class="dial" aria-hidden="true"><span>✦</span></div>
 <h1 aria-label="Who wants to be?"><span id="stem">Who wants to be</span><span id="word"></span></h1>
 <p>Think fast. Think deeper. Discover more.</p>
 <div class="entry"><button class="link" id="skip">Skip intro ›</button>
 <button class="gold" id="enter" hidden>Begin Your Journey</button></div>
 </section>`
 const word=main.querySelector('#word'),skip=main.querySelector('#skip'),enter=main.querySelector('#enter')
 let timer,index=0
 function finish(){
  clearTimeout(timer)
  main.querySelector('.opening').classList.add?.('ready')
  if(audio){tone(523,.35);tone(784,.55,.16)}
  main.querySelector('#stem').textContent='WHO WANTS TO BE?'
  word.textContent=''
  skip.hidden=true
  enter.hidden=false
  if(document.activeElement===skip)enter.focus()
 }
 function next(){
  if(index===words.length)return finish()
  word.innerHTML='<span>'+words[index++]+'?</span>'
  timer=setTimeout(next,1300)
 }
 skip.onclick=finish
 enter.onclick=()=>{if(player)home();else profiles()}
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)finish()
 else next()
 syncMusic()
}
opening()
