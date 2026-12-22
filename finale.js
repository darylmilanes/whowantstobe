function completed(){return scenes.filter((_,s)=>solved(s)).length}
function sanctuary(){
 quiet()
 const count=completed()
 const order=scenes.map((_,s)=>s).sort((a,b)=>Number(b===player.favorite)-Number(a===player.favorite))
 page('Sanctuary',`<p>${count?count+' of 10 landscapes restored.':'Complete all 100 levels, then assemble your first puzzle to unlock a landscape.'}</p>
 ${count===10?'<div class="stack"><button class="gold" onclick="ending()">Watch the ending</button><button onclick="certificate()">Completion certificate</button></div>':''}
 <div class="gallery">${order.map(s=>solved(s)?`<button onclick="revealScene(${s})"><svg viewBox="0 0 500 600"><use href="#scene${s}"/></svg>${player.favorite===s?'★ ':''}${scenes[s]}</button>`:`<button disabled><span class="mystery">?</span>Mystery ${s+1}</button>`).join('')}</div>
 <button onclick="vault()">${ready()?'Open assembly':'Visit puzzle vault'}</button>`)
 if(count)mountArt()
}
function favorite(s,b){
 player.favorite=player.favorite===s?null:s
 b.textContent=player.favorite===s?'★ Favorite':'☆ Favorite'
 save()
}
function ending(){
 if(completed()!==10)return
 quiet();sceneMode(true)
 main.innerHTML=`<section class="opening cinema"><div class="eyebrow">Who wants to be?</div><div id="line"></div><button class="link" onclick="reflection()">Skip to reflection ›</button></section>`
 const box=main.querySelector('#line')
 const frames=['Who wants to be smarter?','Who wants to be stronger?','Who wants to be successful?','Who wants to be extraordinary?','A thousand questions. Three hundred pieces.','Every piece had a purpose.','Who do you want to become?']
 let i=0
 function step(){
  if(!box.isConnected)return
  if(i===frames.length||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return reflection()
  box.innerHTML='<h1>'+frames[i]+'</h1>'
  tone([262,330,392,494,523,659,784][i++],1.6)
  setTimeout(step,2400)
 }
 step()
}
function reflection(){
 if(completed()!==10)return
 main.innerHTML=header('sanctuary()','Sanctuary')+`<section class="panel stack"><div class="eyebrow">The Sage</div><h1>Who do you want to become?</h1>
 <p>You found a place for every piece. What will you carry with you from this journey?</p>
 <label for="reflection">Personal reflection · optional</label><textarea id="reflection" maxlength="800" rows="5" placeholder="I want to become…"></textarea>
 <small>Saved only in this browser. Anyone using this player profile can read it. It stays off your certificate.</small>
 <button class="gold" onclick="certificate()">View my certificate</button></section>`
 const field=main.querySelector('textarea')
 field.value=player.reflection||''
 field.oninput=()=>{player.reflection=field.value;save()}
}
function certificate(){
 sceneMode(false)
 if(completed()!==10)return
 page('Certificate',`<canvas width="1500" height="1920" aria-label="Completion certificate for ${safe(player.name)}"></canvas>
 <div class="stack"><button class="gold" onclick="downloadCanvas()">Download certificate · PNG</button><button onclick="sanctuary()">Sanctuary</button></div>`)
 const ctx=main.querySelector('canvas').getContext('2d')
 const bg=ctx.createLinearGradient(0,0,0,1920)
 bg.addColorStop(0,'#163565');bg.addColorStop(1,'#030b20')
 ctx.fillStyle=bg;ctx.fillRect(0,0,1500,1920)
 ctx.strokeStyle='#f2c675';ctx.lineWidth=4
 for(const d of [54,75])ctx.strokeRect(d,d,1500-2*d,1920-2*d)
 ctx.textAlign='center'
 function line(text,y,size,color='#ffda90',font='Georgia'){
  ctx.fillStyle=color;ctx.font=size+'px '+font;ctx.fillText(text,750,y,1250)
 }
 line('WHO WANTS TO BE?',235,52)
 line('✦',438,140)
 line('Certificate of Completion',620,105)
 line('Awarded to',790,50,'#e3efff')
 line(player.name,970,124,'white')
 line('THE SAGE',1090,56)
 line('100 levels   ·   1,000 questions   ·   300 pieces',1270,49,'#e3efff')
 line('All ten landscapes restored',1360,53,'#e3efff')
 line(fmt(player.best.reduce((a,b)=>a+b,0))+' points   ·   '+player.badges.length+' achievements',1490,46)
 line('Completed '+player.completedOn,1620,47,'white')
 line('Every piece had a purpose.',1770,45)
}
function downloadCanvas(canvas=main.querySelector('canvas'),name='WhoWantsToBe-Certificate.png'){
 const link=document.createElement('a')
 link.href=canvas.toDataURL('image/png')
 link.download=name
 link.click()
}
