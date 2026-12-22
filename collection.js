// Each stable ID identifies a tile in a 5 by 6 scene. Award only on first clear.
function syncVault(){
 const owned=player.pieces??=[]
 const count=Math.min(300,player.best.length*3)-owned.length
 if(count<=0)return []
 const pool=Array.from({length:300},(_,i)=>i).filter(i=>!owned.includes(i))
 const earned=shuffle(pool).slice(0,count)
 owned.push(...earned)
 save()
 return earned
}

function piece(id){
 const scene=Math.floor(id/30),x=id%5*100,y=Math.floor(id%30/5)*100
 const [sky,horizon,water,land]=[
  ['524595','ffc075','e68162','422849'],['365492','9cf0db','327999','123651'],
  ['265e95','ffdfbc','426298','1b3159'],['173e50','cce394','318576','103337'],
  ['202951','ff9572','365487','121b39'],['5486d2','ffeaba','9abb63','395635'],
  ['784384','ffcd83','d18251','743536'],['111645','43e7bf','20527d','092243'],
  ['504b8b','ffadc5','656ab7','302654'],['241647','d78dff','644896','201139']
 ][scene]
 const mark='tile'+id
 const repeat=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
 const sx=95+scene*137%320
 const outline='M0 0 '+(y?'h37 c10 0 -8 -21 13 -21 s3 21 13 21 h37':'h100')+
 (x<400?'v37 c0 10 21 -8 21 13 s-21 3 -21 13 v37':'v100')+
 (y<500?'h-37 c-10 0 8 -21 -13 -21 s-3 21 -13 21 h-37':'h-100')+
 (x?'v-37 c0 -10 21 8 21 -13 s-21 -3 -21 -13 v-37':'v-100')+'Z'
 return `<svg viewBox="-5 -26 132 132" aria-hidden="true">
 <defs><clipPath id="${mark}"><path d="${outline}"/></clipPath>
 <linearGradient id="s${id}" x2="0" y2="1"><stop stop-color="#${sky}"/><stop offset="1" stop-color="#${horizon}"/></linearGradient>
 <linearGradient id="w${id}" x2="0" y2="1"><stop stop-color="#${water}"/><stop offset="1" stop-color="#${land}"/></linearGradient></defs>
 <g clip-path="url(#${mark})"><g transform="translate(${-x} ${-y})">
 <rect width="500" height="350" fill="url(#s${id})"/>
 <circle cx="${sx}" cy="208" r="90" fill="#fff7bc" opacity=".23"/><circle cx="${sx}" cy="208" r="55" fill="#fff7ce"/>
 ${repeat(52,j=>`<circle cx="${(j*139+scene*71)%500}" cy="${j*j*7%205}" r="${j%3+1}" fill="white" opacity=".7"/>`)}
 ${repeat(3,j=>`<path fill="#${land}" opacity="${.4+j*.27}" d="M0 355 ${repeat(11,k=>'L'+k*50+' '+(162+j*58+Math.floor(Math.sin(scene+k*2+j)*55)))} V355Z"/>`)}
 <rect y="340" width="500" height="260" fill="url(#w${id})"/>
 ${repeat(90,j=>`<path stroke="#${horizon}" opacity="${.15+j%4*.1}" stroke-width="${2+j%4}" d="M${j*137%520-20} ${343+j*53%260}h${14+j%6*10}"/>`)}
 ${repeat(13,j=>`<path fill="#${land}" transform="translate(${j*42} 600) scale(1 ${.25+Math.abs(j-6)*.13+Math.sin(scene+j)*.18})" d="M-40 0L0 -160L40 0Z"/>`)}
 </g></g><path d="${outline}" fill="none" stroke="#ffdf92" stroke-width="2"/></svg>`
}
function rewards(ids){
 if(!ids.length)return ''
 return `<div class="eyebrow">Three pieces saved · Tap to reveal</div><div class="cards">${ids.map((id,i)=>`<button aria-label="Reveal piece ${i+1}" onclick="flip(this,${id})">✦</button>`).join('')}</div>`
}
function flip(b,id){
 b.innerHTML=piece(id);b.disabled=true;b.className='flipped'
 b.setAttribute('aria-label','Collected puzzle piece')
 tone(740);tone(990,.25,.11)
}
function vault(){
 main.innerHTML=header('home()','Home')+`<h1>Puzzle Vault</h1><h2>${player.pieces.length} / 300</h2>
 <p>Earn three mystery pieces per first clear. Assembly unlocks after all 100 levels. Chapter 1 offers 30 pieces.</p>
 <div class="tiles">${player.pieces.slice().reverse().map((id,i)=>`<button aria-label="Inspect collected piece ${i+1}" onclick="inspectPiece(this)">${piece(id)}</button>`).join('')}</div>`
 window.scrollTo(0,0)
}
function inspectPiece(b){
 const big=b.classList.contains('large')
 main.querySelectorAll('.large').forEach(el=>el.classList.remove('large'))
 if(!big)b.classList.add('large')
 b.scrollIntoView({block:'nearest'})
}
