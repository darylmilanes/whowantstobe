// Original eight-bar score. Render once as mono PCM for native looping playback.
function themeSamples(){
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
function welcomeLabel(){return shouldPlay()&&music&&!music.paused?'Mute music':'Play music'}
function welcomeMusic(){
 if(shouldPlay()&&music&&!music.paused){
  data.music=false;music.pause()
 }else{
  data.music=true;data.sound=true;blocked=false;unlockAudio()
 }
 save();updateLabels()
}
function updateLabels(){
 document.querySelectorAll('[data-welcome]').forEach(b=>b.textContent=welcomeLabel())
 document.querySelectorAll('[data-sound]').forEach(b=>b.textContent=sound())
 document.querySelectorAll('[data-music]').forEach(b=>b.textContent=musicLabel())
}
function musicLabel(){return data.music===false?'Music off':data.sound?'Music on':'Music muted'}
function sound(){return !data.sound?'Sound off':blocked?'Tap for audio':'Sound on'}
function shouldPlay(){return (inside||welcome)&&!inScene&&data.sound&&data.music!==false&&!document.hidden}
function syncMusic(){
 if(!shouldPlay()){music?.pause();return}
 if(!window.Audio)return
 if(!music){
  music=new Audio(waveURL(themeSamples()))
  music.loop=true
  try{music.volume=.7}catch{}
  music.onplaying=()=>{blocked=false;updateLabels()}
  music.onpause=updateLabels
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
 }else{unlockAudio();tone(660,.24);tone(990,.32,.11)}
 save();el.textContent=sound();updateLabels()
}
function toggleMusic(){
 data.music=data.music===false
 if(data.music)data.sound=true
 blocked=false;unlockAudio();syncMusic();save();updateLabels()
}
function studio(active){
 if(active)welcome=false
 const entering=active&&!inside
 inside=active;inScene=false;stage.hidden=!active
 if(entering){unlockAudio();[392,494,587,784].forEach((n,i)=>tone(n,.38,i*.105))}
 else syncMusic()
}
function sceneMode(on){
 inScene=on;stage.hidden=on||!inside;syncMusic()
}
function userGesture(event){
 if(event.target?.closest?.('[data-welcome]'))return
 if(data.sound&&(!audio||audio.state!=='running'||(shouldPlay()&&music?.paused)))unlockAudio()
}
for(const event of ['touchend','click','keydown'])document.addEventListener(event,userGesture,true)
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){music?.pause();audio?.suspend()?.catch(()=>{})}
 else if(inside)unlockAudio();else if(welcome)syncMusic()
})
window.addEventListener?.('pagehide',()=>music?.pause())
window.addEventListener?.('pageshow',()=>{if(inside)unlockAudio();else if(welcome)syncMusic()})
