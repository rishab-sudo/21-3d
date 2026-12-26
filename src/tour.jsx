import {renderModel,switchView} from './atlas.js'
import {initSite, openMap, soundCue} from './agency.js'
import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {show,resizeFilm,switchLight,warmFilm} from './film.js'
import {roles,stops,scenes,seatTimes,shotAt,scrollShot,timeAt,progressAt,routeMarks,travelFor} from './roles.js'

const clamp=(n,m=1)=>Math.max(0,Math.min(m,n))
const $=s=>document.querySelector(s)
const root=document.documentElement, rail=$('#controller')
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const compact=matchMedia('(max-width: 760px), (pointer: coarse) and (orientation: portrait)')
const num=n=>String(n).padStart(2,'0')
let length, p=0, last=-1, ticking=false, playing=false, redraw=()=>{}, frameTime=performance.now()
let marker=0,dragging=false,lamp,lightBefore=null,seat=0
let quick=true,index=0,position=0,lastY=0,glide=null
let pending=-1,pendingAt=0,shownAt=-Infinity,easing=false
const areaAt=t=>scenes[shotAt(t)][2]
const goY=y=>{scrollTo(0,y);lastY=scrollY}
const nativePosition=()=>clamp(scrollY/length)*100
function schedule(){
 if(!ticking){ticking=true;requestAnimationFrame(loop)}
}
function refresh(){last=-1;schedule()}

function update(now){
 // Briefly coalesce transitory frames on a fast fling. Never queue a long
 // sequence of captions behind the finger or force a snap on release.
 const wanted=quick?scrollShot(p):shotAt(p)
 if(wanted!==pending){pending=wanted;pendingAt=now}
 if(wanted!==index){
  if(quick&&!reduce.matches&&p>0&&p<100&&(now-shownAt<150||(Math.abs(nativePosition()-position)>4&&now-pendingAt<48)))schedule()
  else{index=wanted;shownAt=now}
 }
 const scene=scenes[index],place=scene[2]
 const slider=$('.track input')
 if(slider){
  slider.parentElement.style.setProperty('--p',p*.01)
  if(!dragging)slider.value=p
  const description=scene[3]||stops[place][1]
  if(slider.getAttribute('aria-valuetext')!==description)slider.setAttribute('aria-valuetext',description)
 }
 if(place!==marker){if(p>0&&scrollY<=length)soundCue(place);marker=place}
 seat=scene[6]??0
 lamp=show(p,index,quick)
 if(lamp!=null&&lightBefore!=null&&lamp!==lightBefore)soundCue(lamp?5:1)
 lightBefore=lamp
 renderModel(p,lamp,quick,index)
 redraw()
 last=p
}
function loop(now){
 ticking=false
 const dt=clamp(now-frameTime,250);frameTime=now
 if(Math.abs(scrollY-lastY)>.01){
  // Browser scrolling always takes priority over a guided move.
  playing=false;glide=null;quick=true;lastY=scrollY
 }
 if(playing&&!document.hidden&&!document.querySelector('dialog[open]')){
  const rate=p<6?2.1:p<73?1.94:p<96?.94:1.4
  p=clamp(p+rate*dt/1000,100)
  position=progressAt(p)
  goY(length*position/100)
  if(p===100)playing=false
  else schedule()
 }else if(glide){
  const {from,to,start,duration}=glide
  const k=clamp((now-start)/duration)
  p=from+(to-from)*k*k*(3-2*k)
  position=progressAt(p)
  goY(length*position/100)
  if(k===1){p=to;glide=null}else schedule()
 }else if(quick){
  const desired=nativePosition(),diff=desired-position
  // Bound the remaining distance after a fling. Even on slow devices
  // the camera catches up in real time instead of replaying stale input.
  if(reduce.matches||Math.abs(diff)<.038||scrollY>=length||scrollY<=0){
   position=desired;easing=false
  }else{
   const remaining=Math.sign(diff)*Math.min(Math.abs(diff),14)
   position=desired-remaining*Math.exp(-(easing?dt:Math.min(dt,22))/54)
   easing=true;schedule()
  }
  p=timeAt(position)
 }
 const past=scrollY>length
 if(document.body.classList.contains('past')!==past)document.body.classList.toggle('past',past)
 if(!quick)easing=false
 if(p!==last||pending!==index)update(now)
}
let lastWidth,initialHeight
function size(){
 const w=root.clientWidth,h=root.clientHeight
 // Mobile URL bar movement changes the visible height, not the itinerary.
 if(w!==lastWidth||!compact.matches||Math.abs(h-initialHeight)>180)initialHeight=h
 lastWidth=w
 const prev=length
 length=travelFor(initialHeight,compact.matches,reduce.matches)
 if(prev!==length){
  const before=scrollY
  root.style.setProperty('--travel',length+'px')
  if(prev&&before>0)goY(before<=prev?before/prev*length:before+length-prev)
 }
 resizeFilm();refresh()
}
function stop(){
 glide=null
 if(playing){playing=false;refresh()}
}
function seek(t){
 p=t;position=progressAt(t)
 goY(length*position/100);refresh()
}
function go(dest){
 stop()
 if(typeof dest==='string'){
  const el=$(dest)
  el.tabIndex=-1;el.focus({preventScroll:true})
  const y=scrollY+el.getBoundingClientRect().top
  // A shortcut to the agency should not replay the entire tour on its way.
  if(scrollY>=length&&!reduce.matches&&Math.abs(y-scrollY)<innerHeight*1.6)
   scrollTo({top:y,behavior:'smooth'})
  else scrollTo(0,y)
  schedule();return
 }
 const from=p,delta=Math.abs(dest-from)
 quick=false
 if(reduce.matches||scrollY>length||delta<.05||Math.abs(shotAt(from)-shotAt(dest))>1){
  seek(dest);return
 }
 glide={from,to:dest,start:performance.now(),duration:from<1&&dest===6?820:clamp(270+delta*27,540)}
 refresh()
}
function play(){
 if(playing){stop();return}
 stop()
 if(p>99.3||quick&&index===scenes.length-1)seek(0)
 else if(quick&&index>1&&shotAt(p)!==index)seek(scenes[index][0])
 quick=false;playing=true;frameTime=performance.now();refresh()
}
const navLinks={tour:0,playground:'#playground',team:71.5,conference:71.5,garden:14,gate:0,office:25,meeting:53.5,hr:62,founder:46,lamp:29,hall:34,studio:'#studio',services:'#services',work:'#work',contact:'#contact'}
function collapse(){
 $('header').classList.remove('expanded');$('.menuBtn').setAttribute('aria-expanded','false')
}
$('.menuBtn').onclick=()=>{
 const expanded=$('header').classList.toggle('expanded')
 $('.menuBtn').setAttribute('aria-expanded',expanded);stop()
}
function route(id){
 if(navLinks[id]!=null){go(navLinks[id]);collapse()}
}
document.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();route(a.hash.slice(1))})
initSite({go,stop})
$('.cameraMode').onclick=()=>{
 stop();switchView()
}
$('.followModel').onclick=()=>{
 $('#map').close()
 switchView(true)
 if(scrollY>length)go(0)
 if(p<.1||p>=99.9)play()
}
function jump(delta,roomsOnly=false){
 const at=scenes[index][0]
 const targets=roomsOnly?routeMarks.slice(0,-1).map(s=>s[1]):scenes.map(s=>s[0])
 go((delta>0?targets.find(k=>k>at+.28):targets.reverse().find(k=>k<at-.28))??(delta>0?'#studio':0))
}
const icon=(path,size=18)=><svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true"><path d={path}/></svg>
const playIcon=()=>playing?icon("M5 4h5v16H5zM14 4h5v16h-5z"):icon("M5 3.7Q5 2 6.7 3L21 11Q22 12 21 13L6.7 21Q5 22 5 20.3Z")

const stateKey=()=>[index,playing,p<.02,p<1.6,lamp,seat].join('|')
const start=$('#begin')
const startHTML=start.innerHTML
start.onclick=()=>play()
$('#nextIntro').onclick=()=>go(6)
function scrubbing(t){
 stop();quick=false;seek(t)
}
function Track(){
 const [pos,hint]=useState(null)
 const chapter=pos==null?null:areaAt(pos)
 function end(){if(dragging){dragging=false;last=-1;schedule()}hint(null)}
 return <div className="track" onPointerMove={e=>{
  const r=e.currentTarget.getBoundingClientRect()
  hint(clamp(100*(e.clientX-r.left)/r.width,100))
 }} onPointerLeave={end}>
 <div className="scale"><div className="meter"/><div className="ticks"/>{stops.slice(1).map(s=>s[0]).map(v=><i key={v} style={{left:v+'%'}}/>)}<span className="needle"/></div>
 <input type="range" min="0" max="100" step=".01" defaultValue={p} aria-label="Scrub the studio tour" onPointerDown={()=>{stop();dragging=true}} onInput={e=>scrubbing(Number(e.currentTarget.value))} onPointerCancel={end} onPointerUp={end} onKeyDown={e=>{e.stopPropagation();if(e.key.startsWith('Arrow')){e.preventDefault();jump(/Right|Up/.test(e.key)?1:-1)}}}/>
 {pos!=null&&<div className="peek" style={{left:'clamp(76px, '+pos+'%, calc(100% - 76px))'}}><img src={'office/'+scenes[shotAt(pos)][1]+'.webp'} alt=""/><span>{scenes[shotAt(pos)][6]!=null?scenes[shotAt(pos)][3]:stops[chapter][1]}</span></div>}
 </div>
}
function Controller(){
 const [,set]=useState(0)
 const intro=index===0,chapter=scenes[index][2]
 const [at,name,_,kicker,title,caption]=scenes[index]
 const team=name==='overhead',bulb=name==='bulb'
 const words=(bulb?(lamp?'Lights|on.':'Lights|off.'):title).split('|')
 useEffect(()=>{
   start.innerHTML=playing?'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M5 4h5v16H5zM14 4h5v16h-5z"/></svg>Pause tour':startHTML
 },[playing])
 const key=stateKey()
 redraw=()=>{if(stateKey()!==key)set(v=>v+1)}
 useEffect(()=>{
  function keyboard(e){
   if(e.key==='Escape'){collapse();stop();return}
   if(document.querySelector('dialog[open]')||scrollY>length+8||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,textarea,select'))return
   if(e.code==='Space'&&!e.target.closest('a,button,summary')){e.preventDefault();play()}
   if(['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();collapse();jump(/Right|Down/.test(e.key)?1:-1,/Down|Up/.test(e.key))
   }
  }
  window.addEventListener('keydown',keyboard)
  window.addEventListener('wheel',collapse,{passive:true})
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('button,a'))stop();if(!e.target.closest('header'))collapse()})
 },[])
 return <>
 {intro&&p<1.6&&<button className="gateKnob" onClick={()=>go(6)} aria-label="Open the gates">
 <span className="knobCore"><svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" fill="none"><path d="M12 5v14M5 12h14"/></svg></span><span className="knobLabel">Open gates</span></button>}
 {name==='garden'&&<div className="onLawn"><button className="outline" onClick={()=>go(17.5)}>Continue to the steps</button></div>}
 {!intro&&name!=='garden'&&<div className={'copy '+(team?'role':'')} key={team?'seats':at}>
 <div className="kicker">{team?'Seat '+num(seat+1)+' / 12  ·  '+roles[seat][1]:kicker}</div>
 {team?<h3 key={seat}>{roles[seat][0]}<span>.</span></h3>:<h3>{words[0]} <em>{words[1]}</em></h3>}
 {(team||caption)&&<p>{team?roles[seat][2]:caption}</p>}
 {team&&<div className="seats" aria-label="Explore the 12 disciplines">{roles.map(([role],i)=><button title={role} key={role} aria-label={role} aria-pressed={i===seat} onClick={()=>scrubbing(seatTimes[i])} className={i===seat?'selected':''}>{num(i+1)}</button>)}</div>}
 {bulb&&<div className="tourActions"><button className="outline lampControl" onClick={()=>{stop();switchLight();scrubbing(at)}} aria-pressed={lamp}><i/>Switch {lamp?'off':'on'}</button><button className="under" onClick={()=>jump(1)}>Continue</button></div>}
 {name==='hall'&&<div className="tourActions"><button className="outline" onClick={()=>go(71.5)}>Team table</button><button className="outline" onClick={()=>go(62)}>HR cabin</button></div>}
 {name==='fork'&&<div className="tourActions"><button className="outline" onClick={()=>go(46)}>Director’s office</button><button className="outline" onClick={()=>go(53.5)}>Meeting room</button></div>}
 {name==='team'&&at<80&&<div className="tourActions"><button className="outline" onClick={()=>go(seatTimes[0])}>Explore the seats</button></div>}
 {at>98&&<div className="tourActions"><button className="action" onClick={()=>go('#contact')}>Let’s talk</button><button className="under" onClick={()=>go('#work')}>See our work</button></div>}
 </div>}
 <div className="console">
 <div className="c-left">
 <button className="mapIcon" aria-label="Studio map" onClick={()=>{stop();openMap(chapter)}}>
 <svg height="21" width="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round"><path d="m2 5 6-2.5 8 3L22 3v16l-6 2.5-8-3L2 21Z"/><path d="M8 2.5v16m8-13v16"/></svg><span>3D map</span></button>
 <span className="divider"/>
 <button className="cur" aria-label="Choose a chapter" onClick={()=>{stop();openMap(chapter)}}><span className="mono">{num(chapter+1)} <b>/ {num(stops.length)}</b></span><span>{team?'Seat '+num(seat+1):stops[chapter][1]}</span></button>
 </div>
 <Track/>
 <div className="navKeys">
 <button aria-label="Previous stop" disabled={p<.02&&intro} onClick={()=>jump(-1)}>{icon("M4 5H6V19H4zM19 5L8 12l11 7z",19)}</button>
 <button aria-label={playing?'Pause playback':'Start playback'} onClick={play}>{playIcon()}</button>
 <button aria-label="Next stop" onClick={()=>jump(1)}>{icon("M18 5H20V19H18zM5 5l11 7-11 7z",19)}</button>
 </div>
 <button className="skip" onClick={()=>go('#studio')}>{index===scenes.length-1?'Studio':'Skip tour'} {icon('M2 5l10 7-10 7zM12 5l10 7-10 7z',16)}</button>
 </div>
 </>
}
createRoot(rail).render(<Controller/>)
size()
addEventListener('scroll',schedule,{passive:true})
addEventListener('wheel',stop,{passive:true})
addEventListener('touchstart',e=>{if(!e.target.closest('button,a'))stop()},{passive:true})
let resizeFrame=0
addEventListener('resize',()=>{
 if(!resizeFrame)resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;size()})
})
reduce.addEventListener('change',size)
addEventListener('hashchange',()=>route(location.hash.slice(1)))
document.addEventListener('visibilitychange',()=>{if(!document.hidden){frameTime=performance.now();schedule()}})
if(location.hash)route(location.hash.slice(1))
warmFilm(refresh)
