// Short solo piano arrangements of the two Bill Evans selections.
// Piano samples: Alexander Holm, Salamander Grand Piano, CC BY 3.0.
// https://github.com/Tonejs/audio/tree/master/salamander
// https://creativecommons.org/licenses/by/3.0/
// Samples transposed, filtered, sequenced and mixed with room response.
const repertoire={
 day:{name:'It Must Be Love',content:'__DAY__'},
 night:{name:'Soirée',content:'__NIGHT__'}
}
const beatTimes=__TIMING__
let context,meter,master,score=null,playing=false,wearing=true
let wanted=true,ready=false,booted=false,freezeTimer,failed=false
function beatAt(times,elapsed){
 let lo=0,hi=times.length-1
 const t=Math.max(0,elapsed)%times[hi]
 while(hi-lo>1){
  const mid=(lo+hi)>>1
  if(t<times[mid])hi=mid
  else lo=mid
 }
 return lo+(t-times[lo])/(times[hi]-times[lo])
}
function musicPosition(){
 const track=repertoire[score]
 if(!track?.source)return 0
 const times=beatTimes[score]
 return beatAt(times,(context.currentTime-track.origin)*times[times.length-1]/track.buffer.duration)
}
function showPlayer(){
 playing=!!(ready&&wanted&&context?.state==='running')
 $('music').setAttribute('aria-pressed',String(playing))
 $('musicText').textContent=failed?'Retry audio':playing?'Pause music':wanted?'Click for sound':'Play music'
 $('music').title=$('musicText').textContent+' · '+repertoire[score].name
 $('music').setAttribute('aria-label',$('music').title)
}
function fade(node,value,seconds){
 const now=context.currentTime
 if(node.gain.cancelAndHoldAtTime)node.gain.cancelAndHoldAtTime(now)
 else{const v=node.gain.value;node.gain.cancelScheduledValues(now);node.gain.setValueAtTime(v,now)}
 node.gain.linearRampToValueAtTime(value,now+seconds)
}
function cueDay(when){
 const track=repertoire.day
 if(track.source){
  const old=track.source,previous=track.level
  fade(previous,0,.025)
  if(track.started){
   old.onended=()=>{old.disconnect();previous.disconnect()}
   old.stop(context.currentTime+.03)
  }
  else{old.disconnect();previous.disconnect()}
 }
 track.source=context.createBufferSource()
 track.source.buffer=track.buffer
 track.source.loop=true
 track.level=context.createGain()
 track.source.connect(track.level).connect(master)
 track.started=score==='day'
 track.level.gain.value=track.started?1:0
 track.origin=when
 if(track.started)track.source.start(when)
}
function selectScore(h){
 const choice=h>=6&&h<18?'day':'night'
 if(score===choice)return
 score=choice
 $('song').textContent=repertoire[choice].name
 if(ready){
  if(choice==='day'){
   fade(repertoire.night.level,0,playing ? .55 : .02)
   cueDay(context.currentTime+(playing ? .37 : .028))
  }else{
   fade(repertoire.day.level,0,playing?1.35:.02)
   fade(repertoire.night.level,1,playing?1.35:.02)
  }
 }
 showPlayer()
}
function requestSound(){
 if(!context||!wanted||context.state==='closed')return
 clearTimeout(freezeTimer)
 // Request in this event's call stack, including while the piano is decoding.
 context.resume().then(showPlayer,showPlayer)
 const enteringDay=score==='day'&&(!ready||context.currentTime<=repertoire.day.origin)
 if(master)fade(master,.62,enteringDay ? .012 : .17)
}
async function bootMusic(){
 if(booted)return
 booted=true
 try{
  context=new AudioContext({latencyHint:'playback'})
  context.onstatechange=showPlayer
  master=context.createGain()
  master.gain.value=0
  meter=context.createAnalyser()
  master.connect(meter).connect(context.destination)
  requestSound()
  await Promise.all(Object.values(repertoire).map(async track=>{
   const raw=atob(track.content)
   const bytes=new Uint8Array(raw.length)
   for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i)
   track.buffer=await context.decodeAudioData(bytes.buffer)
  }))
  const when=context.currentTime+.028
  cueDay(when)
  for(const [id,track] of Object.entries(repertoire)){
   if(id==='day')continue
   track.source=context.createBufferSource()
   track.source.buffer=track.buffer
   track.source.loop=true
   track.level=context.createGain()
   track.level.gain.value=id===score?1:0
   track.source.connect(track.level).connect(master)
   track.origin=when
   track.source.start(when)
  }
  ready=true
  showPlayer()
 }catch(error){
  console.error(error)
  failed=true
  showPlayer()
 }
}
function firstGesture(event){
 if(!wanted||playing||event.target.closest?.('#music'))return
 if(event.type==='keydown'&&(event.repeat||event.ctrlKey||event.altKey||event.metaKey||event.key==='Escape'))return
 requestSound()
}
for(const type of ['pointerdown','pointerup','click','keydown'])document.addEventListener(type,firstGesture,true)
$('music').onclick=()=>{
 if(failed){location.reload();return}
 if(playing){
  wanted=false
  wearing=false
  fade(master,0,.17)
  freezeTimer=setTimeout(()=>{if(!wanted)context.suspend()},210)
 }else{
  wanted=true
  wearing=true
  requestSound()
 }
 showPlayer()
}

