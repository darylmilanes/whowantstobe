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
 page('Open Practice',`<p>Question ${i+1}/10 · ${score} correct</p><h2>${q[0]}</h2>${options(q,'drillAnswer')}<p>Untimed · 2,800 variations · Separate from campaign scores</p>`)
}
function drillAnswer(k){
 if(!drill.open)return
 drill.open=false
 const q=drill.rows[drill.i++]
 if(k===1)drill.score++
 tone(k===1?660:220)
 page(k===1?'Correct!':'Review',`<p>${q[0]}</p><h2>${q[1]}</h2><p>${q[6]}</p><button class="gold" onclick="drillCard()">${drill.i===10?'Results':'Next question'}</button>`)
}
