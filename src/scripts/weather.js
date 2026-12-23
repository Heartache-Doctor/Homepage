// Page-local choice only. Lighting and precipitation are independent.
const climates = {
  rain:  {night:['101931','364761','a16763'],day:['3f5269','839ca9','d1bb99'],weight:.87,label:'Rainy'},
  snow:  {night:['1a2946','61799a','a792a8'],day:['738caa','dae7e9','ffddbb'],weight:.84,label:'Snowy'},
  cloud: {night:['202840','5d506b','b57777'],day:['6e7486','bab3ad','ffb986'],weight:.76,label:'Overcast'},
  clear: {weight:0,label:'Clear'}
}
const keysWeather=Object.keys(climates)
let weather=keysWeather[Math.floor(Math.random()*keysWeather.length)]
const weatherButtons=[...document.querySelectorAll('[data-climate]')]
function setWeather(id){
 if(!climates[id])return
 weather=id
 $('art').dataset.weather=id
 $('art').setAttribute('aria-label',climates[id].label+' skies outside a warm train carriage. A long-haired man wearing glasses looks over the city.')
 weatherButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(id===btn.dataset.climate)))
}
function skyMix(base,n,night){
 const w=climates[weather]
 if(!w.weight)return base
 return base.map((v,c)=>{
  const part=palette=>parseInt(palette[n].slice(c*2,c*2+2),16)
  const target=part(w.day)*(1-night)+part(w.night)*night
  return Math.round(v+(target-v)*w.weight)
 })
}
setWeather(weather)
weatherButtons.forEach(btn=>btn.onclick=()=>{
 setWeather(btn.dataset.climate)
 sky()
 drawWeather(t)
})
// Overlapping distant cloud banks in the same moving world as the skyline.
$('banks').innerHTML=rep(3,layer=>{
 const y0=[101,82,56][layer],vals=Array.from({length:50},(_,i)=>y0+Math.sin(i*.78+layer)*10+rnd()*15)
 // Start well above the frame. The river view hangs these banks 36 units lower,
 // which would otherwise expose their flat top edge as a line across the sky.
 let path='M0 -60V'+vals[0]
 for(let j=0;j<50;j++){
  const x=j*48,h=vals[j],next=vals[(j+1)%50]
  path+='C'+[x+9,h+4,x+28,next+4,x+48,next].join(' ')
 }
 return '<path d="'+path+'V-60Z" fill="'+['#475570','#363d59','#222c43'][layer]+'" opacity="'+[.31,.38,.5][layer]+'"/>'
})+rep(48,i=>'<path d="M'+i*50+' '+(66+rnd()*51)+' q16 -3 36 -2l42 3z" fill="#ffcd9e" opacity=".17"/>')
const fx=$('weatherFx'), ctx=fx.getContext('2d')
const clips=new Path2D()
for(const x of [16,518,1020])clips.roundRect(x,52,404,266,25)
const drops=Array.from({length:490},(_,i)=>({
 x:rnd()*1440,y:50+rnd()*270,r:.42+2.15*rnd()**2,phase:rnd(),period:4+rnd()*8,moving:i%9===0
}))
const flakes=Array.from({length:400},()=>({x:rnd()*1440,y:rnd()*390,r:rnd(),a:rnd()*Math.PI*2}))
const mod=(x,n)=>((x%n)+n)%n
const faceVeil=(x,y)=>1-.82*clamp(2.1-((x-700)/79)**2-((y-153)/69)**2)
function rain(s){
 ctx.save()
 ctx.clip(clips)
 // Beads are attached to the glass. A handful coalesce and slip down it.
 for(const d of drops){
  const phase=mod(s/d.period+d.phase,1),u=smooth((phase-.14)/.73)
  const y=d.moving?45+u*283:d.y
  const x=d.moving?d.x-43*u+Math.sin(phase*12)*2:d.x
  const size=d.r*(d.moving?1.56:1)
  ctx.globalAlpha=faceVeil(x,y)*(d.moving?.9:.72)
  if(d.moving){
   ctx.strokeStyle='rgba(214,225,239,.25)';ctx.lineWidth=size*.8
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+5,y-22,x+6,y-44);ctx.stroke()
  }
  ctx.beginPath();ctx.ellipse(x,y,size,size*1.36,.17,0,Math.PI*2)
  ctx.fillStyle='rgba(12,25,43,.56)';ctx.fill()
  ctx.beginPath();ctx.arc(x,y,size,0,2.65)
  ctx.strokeStyle='#e1edf4';ctx.lineWidth=.5+size*.24;ctx.stroke()
  if(size>1.15){
   ctx.fillStyle='#fff0c6';ctx.beginPath();ctx.arc(x-.26*size,y-.65*size,.33*size,0,6.29);ctx.fill()
  }
 }
 ctx.restore()
 // Wind carries the fast rain along the train, rather than down the document.
 for(let k=0;k<3;k++){
  ctx.strokeStyle=['#d7e6ff','#bde2fd','#e9f3fc'][k]
  ctx.lineWidth=.66+k*.22
  ctx.globalAlpha=.18+k*.069
  ctx.beginPath()
  for(let i=k;i<350;i+=3){
   const f=flakes[i],x=mod(f.x-s*(172+96*k),1490)-15,y=mod(f.y+s*(325+k*108),420)-25
   const l=(9+f.r*12)*(1+k*.34)
   if(faceVeil(x,y)<.7)continue
   ctx.moveTo(x,y);ctx.lineTo(x-.55*l,y+l)
  }
  ctx.stroke()
 }
}
function snow(s){
 ctx.save()
 ctx.clip(clips)
 ctx.fillStyle='rgba(208,224,239,.55)'
 for(const base of [16,518,1020]){
  ctx.beginPath();ctx.moveTo(base,320)
  for(let j=0;j<=404;j+=3)ctx.lineTo(base+j,314-2*Math.sin(j*.064)-2*Math.cos(.23*j)-5*Math.cos(j*.018))
  ctx.lineTo(base+404,320);ctx.fill()
 }
 ctx.restore()
 for(const f of flakes){
  const z=f.r*f.r
  const x=mod(f.x-s*(21+95*z)+Math.sin(s*1.7+f.a)*9,1460)-10
  const y=mod(f.y+s*(27+58*z)+Math.cos(s*.65+f.a)*5,390)-10
  const size=.63+2.7*z
  ctx.globalAlpha=faceVeil(x,y)*(.42+.46*z)
  ctx.fillStyle='#f4f7ff'
  if(z>.86){
   ctx.beginPath();ctx.arc(x,y,size*1.85,0,6.29)
   ctx.globalAlpha*=.19;ctx.fill();ctx.globalAlpha*=3
  }
  ctx.beginPath();ctx.ellipse(x,y,size,size*.86,-.54,0,6.29);ctx.fill()
 }
}
let fxScale=1,fxX=0,fxY=0,lastClimate
function resizeWeather(){
 const w=fx.clientWidth,h=fx.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1)
 fx.width=Math.round(w*dpr);fx.height=Math.round(h*dpr)
 fxScale=Math.max(fx.width/1440,fx.height/370)
 fxX=(fx.width-1440*fxScale)/2;fxY=(fx.height-370*fxScale)/2
 lastClimate=null
 drawWeather(t)
}
function drawWeather(s){
 if(lastClimate===weather&&(weather==='clear'||weather==='cloud'))return
 lastClimate=weather
 ctx.setTransform(1,0,0,1,0,0)
 ctx.clearRect(0,0,fx.width,fx.height)
 ctx.setTransform(fxScale,0,0,fxScale,fxX,fxY)
 ctx.globalAlpha=1
 if(weather==='rain')rain(s)
 if(weather==='snow')snow(s)
}

