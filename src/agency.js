import {mountMap} from './atlas.js'
import {stops} from './roles.js'
import {playground} from './posters.js'
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const num=x=>String(x).padStart(2,'0')
const blueprint=$('#map')
const close=()=>{document.querySelector('dialog[open]')?.close()}
const point=(k,idx)=>{k.classList.toggle('current',Number(k.dataset.stop)===idx)}
export function openMap(current=0){
 all('#map [data-stop]').forEach(n=>point(n,current))
 blueprint.showModal();blueprint.scrollTop=0
}
function floor(go){
 for(const mount of all('.planMount'))mountMap(mount)
 $('.mapStops').innerHTML=stops.map(([,name],i)=>'<button data-stop="'+i+'"><small>'+num(i+1)+'</small>'+name+'</button>').join('')
 for(const btn of all('[data-stop]')){
  const index=Number(btn.dataset.stop)
  btn.onclick=()=>{close();go(stops[index][0])}
  btn.onpointerenter=btn.onfocus=()=>all('[data-stop="'+index+'"]').forEach(b=>b.classList.add('lit'))
  btn.onpointerleave=btn.onblur=()=>all('.lit').forEach(b=>b.classList.remove('lit'))
 }
 $('.openPlan').onclick=()=>openMap(0)
}
function casework(){
 const subjects={
  1:['#edb451','The feed moves between technical illustrations and construction photography to show where plywood earns its strength.'],
  3:['#cc8c67','Weddings, dining and a night at the hotel. This series pairs the rooms at The Manor with the reasons people gather there.'],
  4:['#d4b7a5','Soft light and close portraits let the viewer see how each piece sits against the skin. Cream and gold tie the collection together.'],
  5:['#9aaab6','The scale shifts from a single aluminium panel to a finished building, connecting the material to the architect’s vision.'],
  6:['#cac6a8','A school year told through the students’ eyes. Classroom moments, matches and celebrations sit side by side.']
 }
 let selected=0
 const list=all('[data-project]'),board=$('.artBoard'),light=$('#lightbox')
 const select=(index)=>{
  selected=(index+list.length)%list.length
  const id=list[selected].dataset.project, name=list[selected].querySelector('span').textContent
  const [color,story]=subjects[id]
  for(const [i,item] of list.entries())item.setAttribute('aria-pressed',String(i===selected))
  for(const item of [board,light]){
   item.style.setProperty('--case',color)
   let img=item.querySelector('img')
   img.alt='Social media creative for '+name
   img.src='media/work'+id+'.webp'
   if(!reduced.matches)img.animate([{opacity:.12,scale:.96,rotate:'-2deg'},{opacity:1,scale:1,rotate:'0deg'}],{duration:380,easing:'ease-out'})
  }
  $('.workCount').textContent=num(selected+1)+' / '+num(list.length)
  $('.caseBottom p').textContent=light.querySelector('p').textContent=story
  $('#projectTitle').textContent=name
 }
 list.forEach((b,i)=>{b.onclick=()=>select(i)})
 $('#nextCase').onclick=$('#nextLarge').onclick=()=>select(selected+1)
 board.onclick=()=>light.showModal()
 let start
 for(const art of [board,light]){
  art.ontouchstart=e=>{start=e.touches[0].clientX}
  art.ontouchend=e=>{let d=e.changedTouches[0].clientX-start;if(Math.abs(d)>52)select(selected+(d<0?1:-1))}
 }
 light.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))select(selected+(e.key==='ArrowLeft'?-1:1))}
 select(0)
}
function atmosphere(){
 const clock=$('#ist'),fmt=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Kolkata'})
 const time=()=>{clock.textContent=fmt.format(Date.now())+' IST'}
 time();setInterval(time,10000)
 if(reduced.matches)return
 const stage=$('.stage'),cv=$('#embers'),ct=cv.getContext('2d')
 const motes=Array.from({length:84},()=>[Math.random(),Math.random(),.3+Math.random()*.86,Math.random()*6.28])
 let px=0,py=0,visible=true,prev=-100
 const resize=()=>{
  cv.width=innerWidth;cv.height=innerHeight
 }
 resize();addEventListener('resize',resize)
 stage.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return
  px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5
  stage.style.setProperty('--x',(-px*13)+'px');stage.style.setProperty('--y',(-py*9)+'px')
 })
 const active=()=>scrollY<innerHeight*.53&&!document.hidden
 function draw(ms){
  if(!active()){visible=false;ct.clearRect(0,0,cv.width,cv.height);return}
  requestAnimationFrame(draw)
  if(ms-prev<32)return
  prev=ms
  let t=ms/1000,W=cv.width,H=cv.height
  ct.clearRect(0,0,W,H)
  for(const [u,v,s,a] of motes){
   const x=(.24+u*.82)*W+Math.sin(t*.35+a)*20-px*s*22,y=H*((1+v-t*.018*s%1)%1)-py*s*23
   let k=.5+Math.cos(t*.9+a)*.43
   ct.fillStyle='rgba(255,173,86,'+k*.83+')'
   ct.beginPath();ct.arc(x,y,s,0,Math.PI*2);ct.fill()
  }
 }
 const resume=()=>{if(!visible&&active()){visible=true;requestAnimationFrame(draw)}}
 addEventListener('scroll',resume,{passive:true});document.addEventListener('visibilitychange',resume);requestAnimationFrame(draw)
}
let audio,bus,enabled=false,pattern=0,timer
const scale=[146.83,220,277.18,329.63,369.99,440,554.36,659.26]
function note(freq,duration,level,at=0){
 if(!audio||!enabled)return
 const start=audio.currentTime+at,src=audio.createOscillator(),gain=audio.createGain()
 src.frequency.value=freq
 gain.gain.setValueAtTime(.0001,start)
 gain.gain.exponentialRampToValueAtTime(level,start+Math.min(.27,duration*.05))
 gain.gain.exponentialRampToValueAtTime(.0001,start+duration)
 src.connect(gain);gain.connect(bus);src.start(start);src.stop(start+duration+.1)
}
export function soundCue(index){
 note(scale[index%8]*2,1.7,.036);note(scale[(index+2)%8],2.8,.025,.13)
}
function soundscape(){
 const btn=$('.audio')
 function step(){
  if(!enabled||document.hidden)return
  const seq=[0,3,4,2,1,3,5,4,0,2,1,6,3,4,2,5]
  if(pattern%4===0){note(scale[pattern%8===0?0:1]*.5,9,.11);note(scale[1],7,.026,.2)}
  note(scale[seq[pattern]],4.3,.038)
  pattern=(pattern+1)%16
 }
 btn.onclick=async()=>{
  if(!audio){
   const Ctx=window.AudioContext||window.webkitAudioContext
   if(!Ctx)return
   audio=new Ctx()
   bus=audio.createGain();bus.gain.value=.65;bus.connect(audio.destination)
   let echo=audio.createDelay(),feedback=audio.createGain()
   echo.delayTime.value=.46;feedback.gain.value=.28;bus.connect(echo);echo.connect(feedback);feedback.connect(echo);feedback.connect(audio.destination)
  }
  if(enabled){clearInterval(timer);await audio.suspend();enabled=false}
  else{await audio.resume();enabled=true;step();timer=setInterval(step,1400)}
  btn.classList.toggle('on',enabled);btn.setAttribute('aria-pressed',enabled);btn.setAttribute('aria-label',enabled?'Turn sound off':'Turn sound on')
  $('.sound-label').textContent=enabled?'Sound on':'Sound off'
 }
 document.addEventListener('visibilitychange',()=>{if(enabled){if(document.hidden)audio.suspend();else audio.resume()}})
}
export function initSite({go,stop}){
 for(const modal of all('dialog')){
  modal.querySelector('.close').onclick=()=>modal.close()
  modal.onclick=e=>{if(e.target===modal)modal.close()}
  modal.addEventListener('close',()=>document.body.classList.remove('modal'))
 }
 floor(go);casework();atmosphere();playground();soundscape()
 const copy=$('#copyEmail'),mail='Twentyone@21maneuvers.in'
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(mail);copy.textContent='Email copied'}
  catch{const r=document.createRange();r.selectNodeContents($('.contactGrid a'));let sel=getSelection();sel.removeAllRanges();sel.addRange(r);copy.textContent='Email selected'}
  setTimeout(()=>copy.textContent='Copy email',2300)
 }
 const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('shown');io.unobserve(e.target)}},{threshold:.06})
 for(const el of all('.wrap')){el.classList.add('reveal');io.observe(el)}
}
