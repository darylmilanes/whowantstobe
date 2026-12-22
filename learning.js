// Only observed campaign answers count. Practice and daily scores stay separate.
function recordAnswer(r,ok){
 const p=player
 p.history=p.history??{}
 const idx=bank.indexOf(r.q)
 const id=idx<0?bank.length+reserves.indexOf(r.q):idx
 const h=p.history[id]=p.history[id]??{level:r.level,attempts:0,hits:0,first:ok}
 h.attempts++
 h.hits+=Number(ok)
 if(!ok){
  h.missed=true;h.mastered=false;h.wrong=r.pick;h.when=Date.now()
 }
 save()
}
function page(title,html){
 soundtrack(['Open Practice','Practice','Correct!','Review','Daily Challenge'].includes(title)?'round':'arena')
 main.innerHTML=header('home()','Home')+`<h1>${title}</h1>${html}`
 window.scrollTo(0,0)
}
function percent(n,total){return total?Math.round(100*n/total)+'%':'—'}
function mind(){
 const rows=Object.values(player.history||{})
 const attempts=rows.reduce((n,h)=>n+h.attempts,0)
 const hits=rows.reduce((n,h)=>n+h.hits,0)
 const first=rows.filter(h=>h.first).length
 page('Mind Profile',`<div class="eyebrow">${rank()}</div>
 <div class="stats"><div><b>${rows.length}</b><small>Questions seen</small></div><div><b>${percent(first,rows.length)}</b><small>First try</small></div><div><b>${percent(hits,attempts)}</b><small>All attempts</small></div></div>
 <h2>First try by round</h2>
 ${titles.map((t,i)=>{
  const group=rows.filter(h=>h.level%10===i),right=group.filter(h=>h.first).length
  return `<div class="line"><div>${t}<small>${group.length?right+' of '+group.length+' correct':'No answers yet'}</small></div><span class="gauge" aria-hidden="true"><i style="width:${group.length?100*right/group.length:0}%"></i></span><strong>${percent(right,group.length)}</strong></div>`
 }).join('')}
 <p>Campaign answers recorded since v1.5. Timeouts and shielded misses count. Daily play and journal practice are separate. These scores describe quiz performance, not IQ.</p><button onclick="journal()">Review mistakes →</button>`)
}
function lookup(id){return id<bank.length?bank[id]:reserves[id-bank.length]}
function journal(){
 const list=Object.entries(player.history||{}).filter(([,h])=>h.missed).sort((a,b)=>Number(a[1].mastered)-Number(b[1].mastered)||b[1].when-a[1].when)
 page('Knowledge Journal',`<p>${list.length?list.filter(([,h])=>!h.mastered).length+' to practice · '+list.filter(([,h])=>h.mastered).length+' mastered':'Missed campaign questions will appear here.'}</p>
 ${list.map(([id,h])=>{
 const q=lookup(+id)
 return `<section class="panel review"><div class="eyebrow">${titles[h.level%10]} · ${h.mastered?'Mastered':'Practice'}</div><h2>${q[0]}</h2><details><summary>Review answer</summary><p>Your last miss · ${h.wrong?q[h.wrong]:'Time expired'}</p><strong>${q[1]}</strong><p>${q[6]}</p></details><button onclick="practice(${id})">Try again</button></section>`
 }).join('')}`)
}
function options(q,callback){
 return `<div class="stack">${shuffle([1,2,3,4]).map(k=>`<button onclick="${callback}(${k})">${q[k]}</button>`).join('')}</div>`
}
function practice(id){
 const q=lookup(id)
 page('Practice',`<h2>${q[0]}</h2>${options(q,'gradePractice.bind(null,'+id+')')}<button class="link" onclick="journal()">Back to journal</button>`)
}
function gradePractice(id,k){
 const q=lookup(id)
 player.history[id].mastered=k===1;save();tone(k===1?740:185,.22)
 page(k===1?'Mastered!':'Keep practicing',`<h2>${q[1]}</h2><p>${q[6]}</p><button class="gold" onclick="journal()">Back to journal</button>`)
}

// A local calendar day selects a reproducible set independent of the campaign.
function dayKey(d=new Date()){
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
}
function dailySet(day){
 const n=Math.floor(Date.parse(day+'T00:00:00Z')/86400000)
 const a=3+n%15,b=2+n%9,c=4+n%7,d=2+n%6
 const num=(text,value,delta,why)=>[text,...[value,value+delta,value-delta,value+2*delta].map(String),null,why]
 const hour=1+n%12,minute=35+n%25,add=30+n%21
 const clock=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
 const base=60*hour+minute
 const directions=['North','East','South','West'],face=n%4,turn=1+n%3
 const price=20*(2+n%14),pct=5*(1+n%8),discount=price*pct/100
 const units=['centimeters','millimeters','kilometers'],u=n%3,rate=[100,1000,.001][u]
 const distance=u===2?a*1000:a
 const pool=[
 num('A shelf holds '+a+' boxes of '+b+' books. How many books in total?',a*b,b,a+' × '+b+' = '+a*b+'.'),
 num('Add the same amount each time. What follows '+[a,a+c,a+2*c].join(', ')+'?',a+3*c,c,'Each step adds '+c+'.'),
 ['What time is '+add+' minutes after '+clock(base)+'?',...[0,-10,10,60].map(x=>clock(base+add+x)),null,'Count to the next hour, then add the remaining '+(minute+add-60)+' minutes.'],
 ['Face '+directions[face]+'. Turn clockwise by '+turn*90+'°. Which way do you face?',...[0,1,2,3].map(x=>directions[(face+turn+x)%4]),null,'Each 90° turn moves one step through North, East, South and West.'],
 num('A price of '+price+' falls by '+pct+'%. What is the new price?',price-discount,1,'Subtract the discount of '+discount+' from '+price+'.'),
 num('How many '+units[u]+' are in '+distance+' meters?',distance*rate,1,'Multiply the number of meters by '+rate+'.'),
 num('Travel at '+a*5+' km/h for '+d+' hours. How many kilometers?',a*5*d,5,'Distance equals speed multiplied by time.'),
 num('A rectangle is '+a+' cm by '+c+' cm. What is its perimeter in cm?',2*(a+c),2,'Double the sum of the two side lengths.')
 ]
 return Array.from({length:5},(_,i)=>pool[(n+3*i)%pool.length])
}
function dailyStatus(){
 const picks=player.days?.[dayKey()]||[]
 return picks.length===5?'Complete':picks.length?'Resume '+picks.length+'/5':'Play 5'
}
function daily(){
 const day=dayKey()
 player.days=player.days??{}
 const picks=player.days[day]=player.days[day]??[]
 const total=picks.filter(x=>x===1).length
 const set=dailySet(day)
 const recent=Array.from({length:7},(_,i)=>{
  const date=new Date();date.setDate(date.getDate()-6+i)
  const a=player.days[dayKey(date)]
  return `<span><small>${date.getDate()}</small>${a?.length===5?a.filter(x=>x===1).length+'/5':a?.length?'…':'–'}</span>`
 }).join('')
 let streak=0
 const date=new Date()
 if(picks.length<5)date.setDate(date.getDate()-1)
 while(player.days[dayKey(date)]?.length===5){streak++;date.setDate(date.getDate()-1)}
 const calendar=`<div class="week">${recent}</div><p>${streak} day streak · Resets at local midnight</p>`
 if(picks.length===5){
  page('Daily Challenge',`<h2>${total}/5 · ${total===5?'✦ Perfect day':'Complete'}</h2>${calendar}<p>Come back tomorrow for five more.</p>${set.map((q,i)=>`<section class="panel review"><b>${q[0]}</b><p>Your answer · ${q[picks[i]]}</p><strong>${picks[i]===1?'Correct':'Answer · '+q[1]}</strong><p>${q[6]}</p></section>`).join('')}`)
  return
 }
 const q=set[picks.length]
 page('Daily Challenge',`${calendar}<div class="eyebrow">Question ${picks.length+1} / 5 · ${total} correct</div><h2>${q[0]}</h2>
 ${options(q,"dailyPick.bind(null,'"+day+"',"+picks.length+")")}<p>Tap once to submit. One attempt per day, independent of chapter progress.</p>`)
}
function dailyPick(day,i,k){
 if(day!==dayKey()||player.days[day].length!==i)return daily()
 player.days[day].push(k);save();tone(k===1?780:220)
 daily()
}
