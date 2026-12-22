// Generate just the requested card. The first 1,800 use ordered concept pairs.
// The remaining 1,000 are applications of twenty rules at fifty input sizes.
function extraQuestion(index){
 if(index>=1800){
  const templates=[0,1,2,3,5,6,7,8,9,10,11,12,13,16,17,18,19,24,25,26]
  return exercises(10+Math.floor((index-1800)/20))[templates[index%20]]
 }
 const {topic,hint,pairs}=concepts[Math.floor(index/72)]
 const a=Math.floor(index%72/8),b=(a+1+index%8)%9
 const others=pairs.filter((_,i)=>i!==a&&i!==b)
 const x=others[index%7],y=others[(index+3)%7]
 const match=(p,q)=>p[0]+' → '+q[0]
 return [topic.toUpperCase()+' · Which two terms match in order?\n1. '+pairs[a][1]+'\n2. '+pairs[b][1],
  match(pairs[a],pairs[b]),match(pairs[b],pairs[a]),match(x,pairs[b]),match(pairs[a],y),hint,
  pairs[a][0]+' — '+pairs[a][1]+'. '+pairs[b][0]+' — '+pairs[b][1]+'.']
}
let drill
function startDrill(){
 const ids=shuffle(Array.from({length:25},(_,i)=>i)).slice(0,6).map(group=>group*72+Math.floor(Math.random()*72))
 const apps=shuffle(Array.from({length:20},(_,i)=>i)).slice(0,4).map(t=>1800+Math.floor(Math.random()*50)*20+t)
 drill={rows:shuffle(ids.concat(apps)).map(extraQuestion),i:0,score:0}
 drillCard()
}
function drillCard(){
 const {i,rows,score}=drill
 if(i===rows.length){
  player.practiceBest=Math.max(score,player.practiceBest||0);save()
  return page('Practice complete',`<h2>${score}/10 · Best ${player.practiceBest}/10</h2><button class="gold" onclick="startDrill()">New set</button>`)
 }
 drill.open=true
 const q=rows[i]
 page('Open Practice',`<section class="drill">
 <div class="row"><small>Question ${i+1} of 10</small><strong>${score} correct</strong></div>
 <div class="track">${rows.map((_,j)=>`<i class="${j<i?'done':j===i?'now':''}"></i>`).join('')}</div>
 ${drillPrompt(q)}
 <div class="stack">${shuffle([1,2,3,4]).map((k,j)=>`<button class="answer" onclick="drillAnswer(${k})"><b>${'ABCD'[j]}</b><span>${pairText(q[k])}</span></button>`).join('')}</div>
 <p>Untimed · Does not affect campaign scores</p></section>`)
}
function pairText(text){
 const terms=text.split(' → ')
 return terms.length===2?`<span class="pair"><span>${terms[0]}</span><i>→</i><span>${terms[1]}</span></span>`:text
}
function drillPrompt(q){
 const [top,...lines]=q[0].split('\n')
 const [topic,task]=top.split(' · ')
 return `<div class="panel">${task?`<div class="eyebrow">${topic}</div>`:''}<h2>${task||top}</h2>
 ${lines.map(line=>`<div class="clue"><strong>${line[0]}</strong><span>${line.slice(3)}</span></div>`).join('')}</div>`
}
function drillAnswer(k){
 if(!drill.open)return
 drill.open=false
 const q=drill.rows[drill.i++]
 if(k===1)drill.score++
 tone(k===1?660:220,.22);if(k===1)tone(880,.22,.1)
 page(k===1?'Correct!':'Review',`<section class="drill">${drillPrompt(q)}
 ${k!==1?`<div class="result miss"><small>Your answer</small>${pairText(q[k])}</div>`:''}
 <div class="result"><small>Correct answer</small>${pairText(q[1])}</div>
 <p>${q[6]}</p><button class="gold" onclick="drillCard()">${drill.i===10?'Results':'Next question →'}</button></section>`)
}
