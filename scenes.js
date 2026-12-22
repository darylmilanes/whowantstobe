const scenes=['The Golden Sunrise','The Peaceful Lake','The Mountain of Faith','The Forest Path','The Lighthouse','The Field of Lilies','The Desert Oasis','The Northern Lights','After the Storm','The Celestial Horizon']
const palettes=['754892 ffad64 fffeac 9c4462 321737','204785 96eada fff6ca 367492 102945','3d66a9 ffbc92 fff7de 5972a1 15284d','154553 c0e785 fff3aa 387163 072d36','212d62 ff916b ffd599 375681 111b3b','5599df ffd7ad fffac6 80a650 234b46','944a8e ffd189 fff4ad ce6948 632842','050e39 3599ad b5ffeb 275186 071537','54428c ffaca1 fffaca 62749a 282452','100f3e bc70d4 ffeabe 5c4398 19113e']
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
function landscape(s){
 const [sky,haze,light,mid,dark]=palettes[s].split(' ').map(c=>'#'+c)
 const rand=i=>Math.abs(Math.sin(i*718.21+s*19.1))
 const grad=(key,a,b)=>`<linearGradient id="${key+s}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`
 const path=(d,fill,opacity=1)=>`<path d="${d}" fill="${fill}" opacity="${opacity}"/>`
 const dot=(x,y,r,color,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" opacity="${o}"/>`
 const group=(x,y,k,body)=>`<g transform="translate(${x} ${y}) scale(${k})">${body}</g>`
 const sun=[230,118,383,298,110,374,310,390,375,250][s]
 const sy=[188,180,100,105,220,128,184,74,206,243][s]
 const night=s===7||s===9
 const pine=(x,y,k,col)=>group(x,y,k,path('M-4 0V-24H-44L-18-68H-34L-12-105H-24L0-162L24-105H12L34-68H18L44-24H4V0Z',col))
 let art=grad('sky',sky,haze)+grad('lake',mid,dark)+grad('beam',light,haze)+path('M0 0H500V600H0Z','url(#sky'+s+')')
 if(night)art+='<g class="spark">'+many(160,i=>dot(rand(i)*500,rand(i+700)*340,1+(i%4)*.45,light,.4+i%5*.14))+'</g>'
 if(s===7)art+='<g class="aurora">'+many(32,i=>path('M-60 '+(60+i*3)+' Q155 '+(320-i*3)+' 280 100T560 55L560 75Q370 10 280 140T-60 '+(68+i*3)+'Z',i<16?'#42ffd8':'#bc95ff',.05))+'</g>'
 art+=many(16,i=>dot(sun,sy,54+i*7,light,.033))+dot(sun,sy,night?28:54,light)
 if(s===9)art+=`<ellipse cx="250" cy="243" rx="145" ry="17" fill="none" stroke="${light}" stroke-width="5" transform="rotate(-17 250 243)"/>`
 if(s===8)art+=many(6,i=>`<circle cx="228" cy="330" r="${215-9*i}" stroke="${['#ff826a','#ffa862','#ffee7a','#9cf7c1','#7ed8ff','#c490ff'][i]}" stroke-width="9" opacity=".72" fill="none"/>`)
 art+='<g class="drift">'+many(9,i=>group(rand(i+1)*540-45,rand(i+8)*215+36,.35+rand(i+6),path('M-80 0Q-54-12 -34-9Q-8-42 24-13Q47-17 63-5L110 0Z',night?mid:light,.23)))+'</g>'
 if(s!==6)art+=many(3,j=>path('M0 400 '+many(14,i=>'L'+i*40+' '+(192+j*56+rand(i+j*9)*84))+'V410Z',j===2?dark:mid,.45+j*.18))
 if(s===2||s===7)art+=many(3,i=>group([115,395,255][i],388,[.8,.93,s===2?1.14:.68][i],path('M-205 0L-90-154L0-284L65-198L202 0Z',mid)+path('M0-284L202 0H-34L18-123L-20-162Z',dark,.7)+path('M-90-154L0-284L65-198L82-172L30-199L19-169L-12-216L-58-164L-46-198Z',light)))
 art+=path('M0 375H500V600H0Z','url(#lake'+s+')')
 art+='<g class="water">'+many(98,i=>path('M'+(i%3?rand(i)*540-30:sun-60+rand(i)*65)+' '+(377+i*2.3)+'h'+(8+rand(i+4)*78)+'l-6 3h-46Z',light,i%3?.18:.6))+'</g>'
 if(s===0||s===5||s===3){
  art+=path('M0 315Q155 425 500 312V600H0Z',mid)+path('M0 450Q300 325 500 405V600H0Z','url(#lake'+s+')')
  if(s!==5)art+=path('M280 363C87 427 456 434 110 600H344C550 422 124 420 280 363',haze,.84)
  if(s===3)art+=many(30,i=>pine(i%2?rand(i)*115:500-rand(i)*105,335+i*9,1.1+i*.06,i<15?mid:i%2?dark:"#10483e"))
  if(s===5)art+=many(75,i=>group(rand(i)*500,380+i*3,.26+i*.012,path('M0 0q-22-2-25-25Q0-14 0-36Q3-14 24-24Q18-2 0 0',i%3?'#fff6eb':'#ffc6d7')+dot(0,-10,4,'#ffa333')))
 }else if(s===6){
  art+=path('M0 233Q210 400 500 237V397H0Z','#dc7842')+path('M0 405Q270 313 500 370V420Q260 372 0 460ZM0 440Q320 610 500 416V600H0Z','#f4af59')
  art+=group(95,458,1,path('M0 0Q66-143 25-244Q89-165 19 0Z',dark)+many(8,i=>`<path fill="${dark}" transform="translate(25 -235) rotate(${i*45})" d="M0 0Q70-65 117 4Q68-20 0 0"/>`))
 }else if(s===4){
  art+=path('M168 465L287 383L326 331L500 320V600H358Z',dark)+path('M304 351L323 149H365L387 351Z','#fff1d5')+path('M320 186H369L375 239H315ZM292 148H396V131H292L344 79L396 131H292Z','#be4840')+path('M320 107H369V132H320Z',light)
  art+='<g class="ray">'+path('M343 119L-60 35V201Z',light,.45)+'</g>'
 }else{
  art+=path('M0 470L128 518L207 600H0ZM500 409L390 518L320 600H500Z',dark)
  art+=many(10,i=>pine(i%2?i*14:500-i*15,470+i*12,.6+rand(i),dark))
  if(s===1)art+=path('M210 430H308L287 447H229ZM255 425V329L212 425ZM262 425V351L298 425Z',light)
 }
 art+='<g class="float">'+many(24,i=>dot(rand(i)*500,410+rand(i+1)*185,1+i%3,light,.77))+'</g>'
 return art
}
function mountArt(){
 if(document.getElementById('artwork'))return
 document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" id="artwork" style="position:absolute"><defs>'+many(10,i=>'<g id="scene'+i+'">'+landscape(i)+'</g>')+'</defs></svg>')
}
function ready(){return player.best.length===100&&player.pieces.length===300}
function solved(s){return player.boards?.[s]?.length===30}
function assembly(){
 if(!ready())return home()
 player.boards=player.boards??{}
 page('The Grand Assembly',`<p>All 300 pieces are yours. Take your time. Your pieces are sorted into ten mystery puzzles.</p>
 <div class="stack">${many(10,s=>`<button onclick="${solved(s)?'revealScene':'puzzle'}(${s})">${solved(s)?'✦ '+scenes[s]:'Mystery '+(s+1)+' · '+(player.boards[s]?.length||0)+'/30'}</button>`)}</div>`)
}
let selectedTile,boardScene,activeBoard
function puzzle(s,replaying=false){
 if(!ready())return
 boardScene=s
 const boards=replaying?(player.replays=player.replays||{}):player.boards
 const placed=activeBoard=boards[s]=boards[s]||[]
 const hand=player.pieces.filter(id=>Math.floor(id/30)===s&&!placed.includes(id))
 selectedTile=hand[0]
 main.innerHTML=header('assembly()','Puzzles')+`<div class="eyebrow">Mystery ${s+1} · ${placed.length}/30</div>
 <div class="board">${many(30,i=>`<button aria-label="Row ${Math.floor(i/5)+1}, column ${i%5+1}" data-slot="${i}" onclick="placeTile(${i})" ${placed.includes(s*30+i)?'disabled':''}>${placed.includes(s*30+i)?piece(s*30+i):''}</button>`)}</div>
 <small id="guide" aria-live="polite">Drag a piece or select it and tap its space.</small>
 <div class="tray">${hand.map((id,i)=>`<button class="${i?'':'selected'}" aria-label="Piece ${i+1}" data-piece="${id}" onclick="pickTile(this)" onpointerdown="dragTile(event,this)">${piece(id)}</button>`).join('')}</div>
 <button class="link" onclick="hintTile()">Show a hint</button>`
}
function pickTile(el){
 selectedTile=+el.dataset.piece
 main.querySelectorAll('.tray button').forEach(b=>b.classList.toggle('selected',b===el))
 main.querySelectorAll('.target').forEach(b=>b.classList.remove('target'))
}
function hintTile(){main.querySelector('[data-slot="'+selectedTile%30+'"]').classList.add('target')}
function dragTile(e,b){
 if(!e.isPrimary)return
 pickTile(b)
 const {clientX:x,clientY:y}=e
 b.setPointerCapture(e.pointerId)
 b.onpointermove=m=>{
  b.style.transform='translate('+(m.clientX-x)+'px,'+(m.clientY-y)+'px)'
  b.style.pointerEvents='none';b.style.zIndex=8
 }
 b.onpointerup=b.onpointercancel=m=>{
  b.onpointermove=null
  const cell=document.elementFromPoint(m.clientX,m.clientY)?.closest('[data-slot]')
  b.removeAttribute('style')
  if(cell&&m.type==='pointerup')placeTile(+cell.dataset.slot)
 }
}
function placeTile(i){
 const s=boardScene,id=selectedTile
 if(!ready()||activeBoard.includes(id))return
 if(id!==s*30+i){main.querySelector('#guide').textContent='Try a different space or tap Show a hint.';tone(180);return}
 const replaying=activeBoard!==player.boards[s]
 activeBoard.push(id)
 if(replaying&&activeBoard.length===30)delete player.replays[s]
 save();tone(610);tone(815,.15,.09)
 if(activeBoard.length===30){if(completed()===10){player.completedOn=player.completedOn??dayKey();save()}revealScene(s)}
 else puzzle(s,replaying)
}
const verses=[
 ['Lamentations 3:23','They are new every morning','LAM.3.23'],
 ['Psalm 46:10','Be still, and know that I am God','PSA.46.10'],
 ['Matthew 17:20','Nothing will be impossible for you.','MAT.17.20'],
 ['Proverbs 3:5','Trust in the Lord with all your heart','PRO.3.5'],
 ['Psalm 119:105','Your word is a lamp for my feet, a light on my path.','PSA.119.105'],
 ['Matthew 6:28','See how the flowers of the field grow.','MAT.6.28'],
 ['Isaiah 43:19','See, I am doing a new thing!','ISA.43.19'],
 ['Psalm 19:1','The heavens declare the glory of God','PSA.19.1'],
 ['John 14:27','my peace I give you.','JHN.14.27'],
 ['Revelation 21:4','He will wipe every tear from their eyes.','REV.21.4']
]
let ambience=[]
function quiet(){
 sceneMode(false);stopBreeze()
}
function stopBreeze(){
 ambience.forEach(n=>{n.stop();n.disconnect()})
 ambience=[]
}
function breeze(s){
 sceneMode(true);stopBreeze()
 if(!audio||!data.sound)return
 const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
 const buf=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate)
 const samples=buf.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 src.buffer=buf;src.loop=true
 filter.frequency.value=[650,430,325,980,520,860,320,280,1300,370][s]
 gain.gain.value=.075
 src.connect(filter).connect(gain).connect(audio.destination)
 const lfo=audio.createOscillator(),depth=audio.createGain()
 depth.gain.value=.045;lfo.frequency.value=.09+s*.013
 lfo.connect(depth).connect(gain.gain)
 ambience=[src,lfo]
 if([1,7,9].includes(s)){
  for(const hz of [196,293.66,392]){
   const note=audio.createOscillator(),g=audio.createGain()
   note.frequency.value=hz;g.gain.value=.009
   note.connect(g).connect(audio.destination);ambience.push(note)
  }
 }
 ambience.forEach(n=>n.start())
}
function sceneSound(s,b){
 toggle(b)
 breeze(s)
}
function revealScene(s){
 if(!solved(s))return
 const [ref,line,url]=verses[s]
 main.innerHTML=`<header><button onclick="quiet();assembly()">‹ Puzzles</button><button data-sound onclick="sceneSound(${s},this)">${sound()}</button></header>
 <article class="vista"><svg viewBox="0 0 500 600" role="img" aria-label="${scenes[s]}">${landscape(s).replace(/(sky|lake|beam)([0-9])/g,"live$1$2")}</svg>
 <div class="scripture"><div class="eyebrow">${scenes[s]}</div><blockquote>“${line}”</blockquote><a target="_blank" rel="noopener" href="https://www.bible.com/bible/111/${url}.NIV">${ref} · NIV</a></div></article>
 <div class="stack"><button class="gold" onclick="${completed()===10?'ending()':'quiet();assembly()'}">${completed()===10?'Watch the ending':'Continue assembly'}</button>
 <div class="row"><button onclick="favorite(${s},this)">${player.favorite===s?'★':'☆'} Favorite</button><button onclick="toggleVerse(this)">Hide verse</button></div>
 <div class="row"><button onclick="quiet();puzzle(${s},true)">Replay puzzle</button><button onclick="wallpaper(${s})">Save art</button></div>
 <button onclick="sanctuary()">Sanctuary</button></div>
 <small>Scripture excerpts from the Holy Bible, New International Version® (NIV®). © 1973, 1978, 1984, 2011 Biblica, Inc.</small>`
 window.scrollTo(0,0);breeze(s)
}

function toggleVerse(b){
 const v=main.querySelector('.scripture')
 v.hidden=!v.hidden;b.textContent=v.hidden?'Show verse':'Hide verse'
}

function wallpaper(s){
 const image=new Image()
 const source='<svg xmlns="http://www.w3.org/2000/svg" width="1500" height="1800" viewBox="0 0 500 600">'+landscape(s)+'</svg>'
 image.onload=()=>{
  const canvas=document.createElement('canvas')
  canvas.width=1500;canvas.height=1800
  canvas.getContext('2d').drawImage(image,0,0)
  downloadCanvas(canvas,scenes[s]+'.png')
 }
 image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source)
}
