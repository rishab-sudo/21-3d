import {scenes,scrollShot,routeMarks} from './roles.js'

const $=selector=>document.querySelector(selector)
const arch=$('#architecture'),entry=$('#entry'),stage=$('.stage'),deck=$('#exposures')
const hero=$('#hero')
const clamp=t=>Math.min(1,Math.max(0,t))
const smooth=t=>{let x=clamp(t);return x*x*(3-2*x)}
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
const portrait=matchMedia('(max-aspect-ratio:1/1)')
const frames=new Map()
const focal={garden:[44,52],hall:[48,45],team:[50,48],meeting:[64,52],porch:[50,55],door:[50,52],desks:[41,60],cabins:[66,48],hr:[55,55],bulb:[54,58],fork:[56,57],path:[54,52],meetingdoor:[50,55],lobby:[49,58],approach:[48,55],founder:[54,55],overhead:[50,50]}

function picture(name){
 const img=new Image();img.decoding='async'
 img.src='office/'+name+'.webp'
 img.alt=''
 return img
}
// Two rigid gate leaves revolve about the hinge axes. The fixed plate behind them is the unobstructed driveway.
const doorShape='M844 506H895Q930 505 934 466L982 466 C1024 411 1092 397 1151 397 V784H844Z'
const secondShape='M1151 397C1220 397 1289 417 1321 466H1372Q1378 504 1411 506H1473V784H1151Z'
const ironwork='M1026 428C1007 426 1017 394 1037 405S1076 407 1099 378C1121 347 1150 360 1150 383C1150 406 1117 403 1122 383C1126 372 1137 378 1134 384M1042 410C1029 391 1046 376 1057 387C1063 398 1053 400 1050 394M1103 385C1074 399 1063 373 1078 373Q1086 374 1083 380M1102 383C1087 396 1109 407 1113 397Q1116 388 1107 390'
function leaf(right){
 const el=document.createElement('div'),n=right?'east':'west'
 el.className='leaf '+n
 el.innerHTML='<svg viewBox="'+(right?1151:837)+' 350 '+(right?332:314)+' 440" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="'+n+'"><path d="'+(right?secondShape:doorShape)+'"/></clipPath></defs><image href="office/gate.webp" x="0" y="0" width="1672" height="941" clip-path="url(#'+n+')"/><path d="'+ironwork+'" transform="'+(right?'translate(2301 0) scale(-1 1)':'')+'" stroke="#f1e1c6" stroke-width="3.6" fill="none"/></svg>'
 entry.append(el)
 return el
}
const drive=picture('open')
entry.append(drive)
const left=leaf(false),right=leaf(true)
function preload(key){
 if(frames.has(key)||key==='gate'||key==='open')return frames.get(key)
 const el=document.createElement('div')
 el.className='shot wide '+key
 const photo=picture(key==='bulb'?'lampoff':key)
 el.append(photo)
 if(key==='bulb'){
  const on=picture('bulb')
  on.className='litPhoto';el.append(on)
 }
 if(key==='overhead'){const spot=document.createElement('div');spot.className='chairSpot';el.append(spot)}
 if(key==='team'){
  const logo=document.createElement('img')
  logo.src='media/icon.svg';logo.alt='';logo.className='tv';el.append(logo)
 }
 deck.append(el)
 const frame={el,photo,key,ready:false};frames.set(key,frame)
 const decoded=()=>{frame.ready=true;invalidate()}
 if(photo.decode)photo.decode().then(decoded,()=>{
  if(photo.naturalWidth)decoded()
  else photo.addEventListener('load',decoded,{once:true})
 })
 else if(photo.complete&&photo.naturalWidth)decoded()
 else photo.addEventListener("load",decoded,{once:true})
 position(frame);return frame
}
let w=0,h=0,gw=0,gh=0,gx=0,gy=0
function position(frame){
 const {el,key}=frame
 const mobile=portrait.matches
 const aspect=1672/941
 const bh=mobile?h*(key==='overhead'?.43:.683):key==='overhead'?Math.min(h*.88,w*.6):h
 const bw=w
 const height=key==='overhead'?bh:Math.max(bh,bw/aspect),width=height*aspect
 const [fx,fy]=focal[key]
 const focusX=mobile&&key==='garden'?27:fx
 const x=key==='overhead'?w*(mobile?.5:.686)-width*.5:(bw-width)*focusX*.01
 const y=key==='overhead'?(mobile?h*.084:(h-height)*.45):(bh-height)*fy*.01
 Object.assign(el.style,{width:width+'px',height:height+'px',left:x+'px',top:y+'px',transformOrigin:fx+'% '+fy+'%'})
}
export function resizeFilm(){
 w=stage.clientWidth;h=stage.clientHeight
 let boxH=h*(portrait.matches?.588:1)
 gw=Math.max(w,boxH*1672/941);gh=gw*941/1672
 gx=(w-gw)*(portrait.matches?.775:.663)
 gy=(boxH-gh)*.58
 arch.style.cssText='width:'+gw+'px;height:'+gh+'px;left:'+gx+'px;top:'+gy+'px;perspective:'+gw*.69+'px'
 entry.style.perspective=gw*.67+'px'
 stage.style.setProperty('--hookX',(gx+gw*.688)+'px')
 stage.style.setProperty('--hookY',(gy+gh*.61)+'px')
 frames.forEach(position)
}
function swing(t){
 let heading=reduced.matches?(t>=3?1:0):smooth((t-.65)/4.93)
 const forward=reduced.matches?0:smooth((t-2)/8)
 const scale=1+.68*forward
 const offset=(w*.5-(gx+gw*.688))*smooth(t/8.8)
 arch.style.transform='translate3d('+offset+'px,'+(-h*.042*forward)+'px,0) scale('+scale+')'
 const ready=drive.naturalWidth>0&&heading>0
 hero.style.opacity=ready?'0':'1'
 entry.style.visibility=ready?'visible':'hidden'
 if(!ready)return
 left.style.transform='rotateY('+(heading*82)+'deg)'
 right.style.transform='rotateY('+(-heading*82)+'deg)'
 let light='brightness('+(1-heading*.28)+')'
 left.style.filter=light;right.style.filter=light
}
let toggle=null,oldIndex=-1,lastLampState=null
export function switchLight(){
 toggle=!lastLampState
 return toggle
}
// Keep the previous photo on screen until its replacement has decoded.
// A dissolve runs to completion even if the user stops halfway through a
// wheel gesture. No scroll snapping or idle-time replacement of the image.
let active=null,fade=null,gateFade=null,layer=0
function clearBehind(front){
 for(const {el} of frames.values())if(el!==front&&el.style.display==='block')el.style.display='none'
}
function present(item,quick){
 if(active===item)return
 const duration=reduced.matches?0:quick?225:315
 const prev=active
 active=item
 if(fade){fade.cancel();fade=null;clearBehind(prev?.el)}
 if(gateFade){gateFade.cancel();gateFade=null;clearBehind(null)}
 if(!item){
  arch.style.visibility='visible'
  if(prev&&duration){
   gateFade=deck.animate([{opacity:1},{opacity:0}],{duration,easing:'ease-out'})
   gateFade.onfinish=()=>{if(!active){clearBehind(null);gateFade=null}}
  }else clearBehind(null)
  return
 }
 const el=item.el
 el.style.display='block';el.style.zIndex=++layer
 const finish=()=>{
  if(active!==item)return
  clearBehind(el)
  arch.style.visibility='hidden';entry.style.visibility='hidden'
  fade=null
 }
 if(duration){
  fade=el.animate([{opacity:0},{opacity:1}],{duration,easing:'cubic-bezier(.25,.15,.19,1)'})
  fade.onfinish=finish
 }else finish()
}
const quickFrames=[...new Set(routeMarks.map(([,time])=>scenes[scrollShot(time)][1]))]
export function show(t,current,quick){
 const [at,key]=scenes[current]
 const gate=key==='gate'||key==='open'
 if(gate){
  swing(Math.min(t,8.85));present(null,quick)
 }else{
  const item=preload(key)
  if(item.ready){
   present(item,quick)
   const offset=Math.max(-1,Math.min(1,(t-at)/(quick?6:3)))
   const dolly=key==='garden'?.012:key==='door'||key==='approach'?.044:.023
   const scale=key==='team'&&quick?1.04+clamp((t-68)/32)*.044:1.045+dolly*offset
   item.el.style.transform=key==='overhead'||reduced.matches?'none':'scale('+scale+')'
  }else if(!active)swing(6)
 }
 if(oldIndex!==current){
  toggle=null;oldIndex=current
  stage.dataset.shot=key;stage.dataset.last=String(at>98)
  if(key==='overhead')seatMarker(scenes[current][6])
  const next=quick?quickFrames[quickFrames.indexOf(key)+1]:scenes[current+1]?.[1]
  if(next)preload(next)
  if(!quick&&scenes[current+2])preload(scenes[current+2][1])
 }
 let light=null
 if(key==='bulb'){
  const lamp=preload('bulb')
  light=toggle??(t>=28.55&&t<64.45)
  lamp.el.classList.toggle('illuminated',light)
  lastLampState=light
 }
 const opacity=1-smooth((t-.38)/2.65),intro=$('#intro')
 intro.style.opacity=opacity
 intro.style.visibility=opacity?'visible':'hidden'
 if(!reduced.matches)intro.style.translate=(-smooth(t/3)*32)+'px 0'
 return light
}
let invalidate=()=>{}
export function warmFilm(refresh){
 invalidate=refresh
 for(const img of [drive,hero])img.addEventListener('load',refresh)
 const warm=()=>{
  if(navigator.connection?.saveData)return
  const queue=quickFrames.slice(2)
  const tick=()=>{
   if(!queue.length)return
   preload(queue.shift())
   setTimeout(tick,130)
  }
  tick()
 }
 if(document.readyState==='complete')warm()
 else window.addEventListener('load',warm,{once:true})
}
function seatMarker(seat){
 const spot=preload('overhead').el.querySelector('.chairSpot')
 spot.style.left=(seat<6?35.6:64.4)+'%'
 spot.style.top=[16.7,30.3,44.25,58.55,72.8,86.9][seat<6?5-seat:seat-6]+'%'
 spot.textContent=String(seat+1).padStart(2,'0')
}
