// Original eight-bar score. Render once as mono PCM for native looping playback.
function themeSamples(mode="arena"){
 const rate=22050,beat=rate/2,len=beat*32,pcm=new Float32Array(len)
 const tau=2*Math.PI
 function note(start,midi,duration,volume,kind){
  const freq=440*Math.pow(2,(midi-69)/12)
  const offset=Math.round(start*beat),count=Math.floor(duration*beat)
  const decay=kind==='pad'?1:kind==='bass'?3:5
  for(let i=0;i<count;i++){
   const t=i/rate,x=i/count,p=tau*freq*t
   const env=Math.min(1,t/(kind==='pad'?.22:.008),(1-x)*10)*Math.exp(-decay*x)
   let wave=Math.sin(p)+.32*Math.sin(p*2)+.14*Math.sin(p*3)
   if(kind==='bell')wave+=.2*Math.sin(p*4.01)
   if(kind==='pad')wave=.5*(wave+Math.sin(p*1.004))
   pcm[(offset+i)%len]+=wave*env*volume
  }
 }
 // Bake the swell into the waveform so mobile volume restrictions cannot flatten it.
 if(mode==='welcome'){
  const rising=[48,52,55,60,64,67,72,76,79,81,84,88]
  rising.forEach((m,i)=>{
   note(i*1.25,m,3.2,.075,'bell')
   note(i*1.25+.5,m-12,2.6,.03,'pad')
  })
  ;[[48,55,64],[45,52,60],[41,48,57],[43,50,59]].forEach((chord,i)=>{
   chord.forEach(m=>note(i*4,m,4.4,.052,'pad'))
  })
  for(let i=0;i<len;i++)pcm[i]*=(.14+.86*Math.min(1,i/(beat*14)))*Math.min(1,(len-i)/beat)
  return pcm
 }
 if(mode==='round'){
  ;[38,38,34,36,38,41,31,33].forEach((root,bar)=>{
   const t=bar*4
   for(let j=0;j<8;j++){
    note(t+j/2,root+12+(j%4===3?7:0),.47,j%2?.037:.088,'bass')
    if(j%2)note(t+j/2,root+24+(j===5?7:0),.6,.027,'bell')
   }
   note(t,root+19,4,.044,'pad')
   note(t+2.75,root+31,1,.03,'bell')
  })
  return pcm
 }
 const harmony=[[38,57,62,65,69],[34,53,58,62,69],[41,57,60,65,69],[36,55,60,64,67],
 [38,57,62,65,72],[34,53,58,62,65],[31,55,58,62,69],[33,52,57,61,64]]
 harmony.forEach(([root,...chord],bar)=>{
  const start=4*bar
  chord.forEach(n=>note(start,n,4.6,.034,'pad'))
  for(const n of [0,1.5,2,3.5])note(start+n,root+12,.85,.085,'bass')
  ;[0,2,1,3,2,1,3,1].forEach((j,k)=>{
   const pitch=chord[j]+(bar>3&&k===6?12:0)
   note(start+k/2,pitch,1.25,k%2?.033:.05,'bell')
   note(start+k/2+.75,pitch,1,.013,'bell')
  })
  if(bar%2===0)[0,1.5,2.5].forEach((k,i)=>note(start+k,chord[[3,2,1][i]]+12,2,.042,'bell'))
  for(let j=0;j<4;j++){
   const offset=(start+j)*beat
   for(let i=0;i<beat*.5;i++){
    const t=i/rate
    pcm[offset+i]+=.095*Math.sin(tau*(68*t+3*(1-Math.exp(-32*t))))*Math.exp(-21*t)
   }
  }
 })
 return pcm
}
function waveURL(samples){
 const buf=new ArrayBuffer(44+2*samples.length),v=new DataView(buf)
 function tag(at,s){for(let i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i))}
 tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data')
 for(const [k,n] of [[4,buf.byteLength-8],[16,16],[24,22050],[28,44100],[40,buf.byteLength-44]])v.setUint32(k,n,true)
 for(const [k,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(k,n,true)
 for(let i=0;i<samples.length;i++)v.setInt16(44+2*i,Math.round(32767*Math.max(-1,Math.min(1,samples[i]))),true)
 return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}))
}

let welcome=false,music,master,inside=false,inScene=false,blocked=false
const stage=document.querySelector('#stage')
let track='welcome',loadedTrack
const soundtracks={}
function soundtrack(next){
 track=next
 syncMusic()
}
function soundAction(){
 return !data.sound?'Enable sound':blocked?'Retry audio':'Mute sound'
}
function speaker(){
 const mark=!data.sound?'M16 9l6 6m0-6-6 6':blocked?'M18 6v7m0 4v.1':'M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14'
 return `<svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="${mark}"/></svg>`
}
function soundButton(action='toggle(this)'){
 return `<button data-sound aria-label="${soundAction()}" onclick="${action}">${speaker()}</button>`
}
function updateLabels(){
 document.querySelectorAll('[data-sound]').forEach(b=>{
  b.setAttribute('aria-label',soundAction())
  b.innerHTML=speaker()
 })
}
function shouldPlay(){return (inside||welcome)&&!inScene&&data.sound&&data.music!==false&&!document.hidden}
function syncMusic(){
 if(!shouldPlay()){music?.pause();return}
 if(!window.Audio)return
 if(!music){
  music=new Audio()
  music.loop=true
  try{music.volume=.7}catch{}
  music.onplaying=()=>{blocked=false;updateLabels()}
  music.onpause=updateLabels
 }
 if(loadedTrack!==track){
  if(!soundtracks[track])soundtracks[track]=waveURL(themeSamples(track))
  loadedTrack=track
  music.src=soundtracks[track]
 }
 if(music.paused)music.play()?.catch(err=>{
  if(shouldPlay()&&err.name!=='AbortError'){blocked=true;updateLabels()}
 })
}
function unlockAudio(){
 if(!data.sound||document.hidden)return
 try{
  if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'
 }catch{}
 const AudioEngine=window.AudioContext||window.webkitAudioContext
 if(AudioEngine)try{
  if(!audio||audio.state==='closed'){
   audio=new AudioEngine()
   master=audio.createGain();master.connect(audio.destination)
   const wake=audio.createBufferSource()
   wake.buffer=audio.createBuffer(1,1,audio.sampleRate);wake.connect(master);wake.start()
  }
  master.gain.value=1
  if(audio.state!=='running')audio.resume()?.then(()=>{
   if(audio.state==='running'){blocked=false;updateLabels()}
  }).catch(()=>{blocked=true;updateLabels()})
 }catch{audio=null;master=null}
 syncMusic()
}
function tone(hz,d=.12,delay=0){
 if(!data.sound||document.hidden)return
 if(!audio||!master||audio.state==='interrupted'){
  if(!window.Audio)return
  const samples=new Float32Array(Math.ceil((delay+d)*22050))
  for(let i=0;i<samples.length;i++){
   const t=i/22050-delay
   if(t>=0)samples[i]=.26*Math.sin(2*Math.PI*hz*t)*Math.exp(-4*t/d)
  }
  const url=waveURL(samples),effect=new Audio(url)
  effect.onended=()=>URL.revokeObjectURL(url)
  effect.play()?.catch(()=>{effect.onended();blocked=true;updateLabels()})
  return
 }
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay
 o.type='triangle';o.frequency.value=hz
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.31,t+.008)
 g.gain.exponentialRampToValueAtTime(.001,t+d)
 o.connect(g).connect(master);o.start(t);o.stop(t+d)
}
function toggle(el){
 if(!blocked||music?.error)data.sound=!data.sound
 blocked=false
 if(!data.sound){
  if(master)master.gain.value=0
  music?.pause()
 }else{data.music=true;unlockAudio();tone(660,.24);tone(990,.32,.11)}
 save();updateLabels()
}
function studio(active){
 if(active)welcome=false
 track=active?'arena':'welcome'
 const entering=active&&!inside
 inside=active;inScene=false;stage.hidden=!active
 if(entering){unlockAudio();[392,494,587,784].forEach((n,i)=>tone(n,.38,i*.105))}
 else syncMusic()
}
function sceneMode(on){
 inScene=on;stage.hidden=on||!inside;syncMusic()
}
function userGesture(event){
 if(data.sound&&(!audio||audio.state!=='running'||(shouldPlay()&&music?.paused)))unlockAudio()
}
for(const event of ['touchend','click','keydown'])document.addEventListener(event,userGesture,true)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){music?.pause();audio?.suspend()?.catch(()=>{})}
 else if(inside)unlockAudio();else if(welcome)syncMusic()
})
window.addEventListener?.('pagehide',()=>music?.pause())
window.addEventListener?.('pageshow',()=>{if(inside)unlockAudio();else if(welcome)syncMusic()})

// Existing answer, lifeline and puzzle sounds take priority over navigation clicks.
document.addEventListener('click',event=>{
 const b=event.target.closest?.('button,summary')
 if(!b||b.disabled||b.matches('.answer,.tools button,.cards button,[data-slot],[data-sound]'))return
 if(b.id==='lock'&&run?.phase==='play')return
 if(b.matches('header button:first-child,.link,.cancel')){tone(494,.09);tone(330,.11,.055)}
 else if(b.matches('.gold,.current')){tone(587,.13);tone(880,.16,.065)}
 else if(b.matches('summary,#options button,[data-piece]'))tone(784,.065)
 else tone(440,.085)
},true)
