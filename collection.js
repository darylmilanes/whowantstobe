// Each stable ID identifies a tile in a 5 by 6 scene. Award only on first clear.
function syncVault(){
 const owned=player.pieces=player.pieces??[]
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
 mountArt()
 const mark='tile'+id
 const outline='M0 0 '+(y?'h37 c10 0 -8 -21 13 -21 s3 21 13 21 h37':'h100')+
 (x<400?'v37 c0 10 21 -8 21 13 s-21 3 -21 13 v37':'v100')+
 (y<500?'h-37 c-10 0 8 -21 -13 -21 s-3 21 -13 21 h-37':'h-100')+
 (x?'v-37 c0 -10 21 8 21 -13 s-21 -3 -21 -13 v-37':'v-100')+'Z'
 return `<svg viewBox="-5 -26 132 132" aria-hidden="true">
 <defs><clipPath id="${mark}"><path d="${outline}"/></clipPath>
 </defs><g clip-path="url(#${mark})"><use href="#scene${scene}" x="${-x}" y="${-y}"/></g><path d="${outline}" fill="none" stroke="#ffdf92" stroke-width="2"/></svg>`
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
function vault(offset=0){
 if(ready())return assembly()
 main.innerHTML=header('home()','Home')+`<h1>Puzzle Vault</h1><h2>${player.pieces.length} / 300</h2>
 <p>Earn three mystery pieces per first clear. Assembly unlocks after all 100 levels.</p>
 <div class="tiles">${player.pieces.slice().reverse().slice(offset,offset+24).map((id,i)=>`<button aria-label="Inspect collected piece ${i+1}" onclick="inspectPiece(this)">${piece(id)}</button>`).join('')}</div>`
 if(player.pieces.length>24)main.innerHTML+=`<div class="row"><button onclick="vault(${offset-24})" ${offset?'':'disabled'}>Newer</button><small>${offset/24+1}/${Math.ceil(player.pieces.length/24)}</small><button onclick="vault(${offset+24})" ${offset+24>=player.pieces.length?'disabled':''}>Older</button></div>`
 window.scrollTo(0,0)
}
function inspectPiece(b){
 const big=b.classList.contains('large')
 main.querySelectorAll('.large').forEach(el=>el.classList.remove('large'))
 if(!big)b.classList.add('large')
 b.scrollIntoView({block:'nearest'})
}
