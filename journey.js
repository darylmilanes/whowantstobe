const ranks=['The Curious','The Explorer','The Thinker','The Analyst','The Scholar','The Strategist','The Intellectual','The Visionary','The Polymath','The Sage']
const chapters=['Awakening','Curiosity','Exploration','Discovery','Understanding','Insight','Perspective','Discernment','Enlightenment','Wisdom']
function rank(){return ranks[Math.floor(player.best.length/10)-1]||'Newcomer'}
function journey(){
 const n=player.best.length
 main.innerHTML=header('home()','Home')+`<div class="eyebrow">${rank()} · ${n} / 100</div><h1>The Journey</h1>
 <p>Chapter 01 · Awakening</p><div class="route">${titles.map((t,i)=>`<button class="${i===n?'selected':''}" onclick="prepare(${i})" ${i>n?'disabled':''}><b>${i<n?'✓':i+1}</b> ${t}<small>${i<n?fmt(player.best[i])+' pts':i===n?'Play now':'Locked'}</small></button>`).join('')}</div>
 <h2>Chapter ranks</h2>${ranks.map((t,i)=>`<div class="line"><div>${i+1} · ${chapters[i]}<small>${i*10+1}–${i*10+10} · ${i?'Coming soon':n>=10?'Earned':'In progress'}</small></div><strong>${t}</strong></div>`).join('')}`
 window.scrollTo(0,0)
}
function badges(){
 const p=player
 return [
 ['First Light','Clear a level',p.best.length>0],
 ['Flawless','Answer all ten correctly in one round',p.perfect],
 ['Independent','Pass without using lifelines',p.solo],
 ['Quick Thinker','Clear Lightning Round',p.best.length>=5],
 ['Curious Mind','Answer 100 questions',p.answered>=100],
 ['Collector','Collect 30 puzzle pieces',p.pieces.length>=30],
 ['Chapter Champion','Earn The Curious',p.best.length>=10],
 ['Master Collector','Collect 300 puzzle pieces',p.pieces.length===300]]
}
function progress(r,pass,earned=[]){
 const p=player
 p.badges??=[]
 if(r){
  p.answered=(p.answered||0)+r.log.filter(a=>a.pick).length
  if(r.hits===10)p.perfect=true
  if(pass&&!r.used.length)p.solo=true
 }
 const fresh=badges().filter(([name,,ok])=>ok&&!p.badges.includes(name)).map(b=>b[0])
 p.badges.push(...fresh)
 save()
 if(earned.length)for(const [threshold,name] of gifts)if(p.pieces.length===threshold)fresh.push(name)
 return fresh.map(name=>`<div class="notice">✦ Unlocked · ${name}</div>`).join('')
}
function trophies(){
 main.innerHTML=header('home()','Home')+`<div class="eyebrow">${player.badges.length} / ${badges().length} earned</div><h1>Achievements</h1>${badges().map(([name,desc])=>`<div class="line"><div>${name}<small>${desc}</small></div><strong>${player.badges.includes(name)?'✦ Earned':'Locked'}</strong></div>`).join('')}`
 window.scrollTo(0,0)
}
const gifts=[[6,'Amethyst theme','violet'],[15,'Lagoon theme','lagoon'],[24,'Golden timer','sun'],[30,'Champion frame','champion']]
function applyStyle(){main.className=(player.styles||[]).join(' ')}
function equip(i){
 const [cost,,key]=gifts[i]
 if(player.pieces.length<cost)return
 const list=player.styles??=[]
 if(list.includes(key))list.splice(list.indexOf(key),1)
 else{
  if(i<2)player.styles=list.filter(k=>k!=='violet'&&k!=='lagoon')
  player.styles.push(key)
 }
 save();applyStyle();styles()
}
function styles(){
 main.innerHTML=header('home()','Home')+logo+`<h1>Unlockables</h1><p>${player.pieces.length} pieces collected. Equipping a reward keeps all your pieces.</p>${gifts.map(([cost,name,key],i)=>`<div class="line"><div>${name}<small>${cost} pieces</small></div><button onclick="equip(${i})" ${player.pieces.length<cost?'disabled':''}>${player.pieces.length<cost?'Locked':player.styles?.includes(key)?'Remove':'Equip'}</button></div>`).join('')}`
 window.scrollTo(0,0)
}
