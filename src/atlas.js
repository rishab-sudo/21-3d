import {positions} from './seats.js'
import {angles} from './pins.js'
import {stops,scenes,routeMarks} from './roles.js'

const frames=new Map()
const num=n=>String(n).padStart(2,'0')
const path=n=>'model/studio'+num(n)+'.webp'
const one=(q,el=document)=>el.querySelector(q)
function cache(i){
 if(!frames.has(i)){
  const im=new Image();im.src=path(i);frames.set(i,im)
 }
 return frames.get(i)
}
export function mountMap(box){
 let intended=0,drag=null,active=0
 box.innerHTML='<div class="orbit"><img src="'+path(0)+'" draggable="false" loading="lazy" width="1440" height="1152" alt="3D cutaway of the 21 Maneuvers office and garden"></div><div class="rotateControls"><button aria-label="Turn the model left">←</button><button aria-label="Reset model view">Reset view</button><button aria-label="Turn the model right">→</button></div>'
 const orbit=box.firstChild,img=orbit.firstChild
 const markers=angles[0].map(([i,x,y])=>{
  const btn=document.createElement('button')
  btn.style.left=x+'%';btn.style.top=y+'%';btn.dataset.stop=i;btn.className='pin'
  btn.setAttribute('aria-label','Visit '+stops[i][1])
  btn.innerHTML='<b>'+num(i+1)+'</b><span>'+stops[i][1]+'</span>'
  orbit.append(btn);return btn
 })
 const fix=index=>(index%angles.length+angles.length)%angles.length
 function turn(index){
  intended=fix(index)
  let dest=intended
  const chosen=cache(dest)
  const draw=()=>{
   if(dest!==intended)return
   active=intended
   img.src=chosen.src
   angles[active].forEach(([i,x,y])=>{
    markers[i].style.left=x+'%';markers[i].style.top=y+'%'
   })
   if(!navigator.connection?.saveData){cache(fix(active-1));cache(fix(active+1))}
  }
  if(chosen.complete&&chosen.naturalWidth)draw()
  else chosen.addEventListener('load',draw,{once:true})
 }
 const [left,center,right]=box.querySelectorAll('.rotateControls button')
 left.onclick=()=>turn(intended-1)
 center.onclick=()=>turn(0)
 right.onclick=()=>turn(intended+1)
 orbit.addEventListener('pointerdown',ev=>{
  if(ev.target.closest('button')||ev.button!==0)return
  drag={start:ev.clientX,index:active}
  orbit.setPointerCapture(ev.pointerId)
  orbit.classList.add('turning')
 })
 orbit.addEventListener('pointermove',ev=>{
  if(!drag)return
  const n=drag.index+Math.round((ev.clientX-drag.start)/Math.max(13,orbit.clientWidth/22))
  if(fix(n)!==intended)turn(n)
 })
 orbit.addEventListener('lostpointercapture',()=>{drag=null;orbit.classList.remove('turning')})
 box.addEventListener('keydown',ev=>{
  if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){ev.preventDefault();ev.stopPropagation();turn(intended+(ev.key==='ArrowRight'?1:-1))}
 })
}

// Same camera marks for the GLB and the Cycles still used by devices without WebGL.
const path3D=[
 [0,0,2.5,1.06,26.85,50,50],[6,2.57,-6.88,.8,11,28,42],[10,2.61,-3.25,1.12,13,21,46],
 [14,-2.16,-3.63,1,12,22,40],[17.5,1.54,-1.8,1.24,14,35,41],[21,0,.64,1.6,15,17,30],
 [25,0,1.91,1.54,11,3,57],[29,-1,3.651,1.97,7,37,49],[34,.56,5.13,1.36,12,13,54],
 [38.5,0,8.315,1.6,9,3,42],[42,-1.74,9.001,1.56,7,14,52],
 [46,-3.184,10.932,1.25,7,34,57],[50,1.23,9.11,1.25,9,10,48],
 [53.5,3.08,10.846,1.28,7.9,-27,58],[58,3.988,4.869,1.45,11,-40,54],
 [62,3.683,3.061,1.346,6.94,-51,56],[65,-.713,3.64,1.97,7,26,48],
 [68,-2.991,4.237,1.362,10.72,54,53],[71.5,-3.53,4.794,1.39,11.32,18,61],
 ...scenes.filter(sc=>sc[1]==='overhead').map(sc=>{
  const i=sc[6],side=i<6?-1:1
  return [sc[0],-3.55+side*.355,2.402+(i<6?i:11-i)*.956,1.041,6.8,side*9,70]
 }),
 [98.6,-3.53,4.794,1.35,13.45,34,56],[100,0,2.5,1.06,26.85,50,50]
]
// Travel directly between rooms when the visitor scrolls. In particular,
// never spin through twelve different camera poses on the last swipe.
const shortPath=routeMarks.map(([,t])=>path3D.find(p=>p[0]===t))
shortPath[shortPath.length-1]=[100,...shortPath.at(-2).slice(1)]
function pathPoint(t,path3D){
 let a=0
 while(a<path3D.length-2&&t>path3D[a+1][0])a++
 const lo=path3D[a],hi=path3D[a+1]
 const f=(t-lo[0])/(hi[0]-lo[0])
 return lo.slice(1).map((v,k)=>{
  const n=k+1,u=hi[n],prev=path3D[Math.max(0,a-1)][n],next=path3D[Math.min(path3D.length-1,a+2)][n]
  const m0=(u-prev)*.19,m1=(next-v)*.19
  return v+f*(m0+f*(3*(u-v)-2*m0-m1+f*(2*(v-u)+m0+m1)))
 })
}
const stage=one('.stage'),container=one('#cutaway')
let model=null,requested=false,enabled=false,latest=0,lit=false,brief=true,current=0
export const inModel=()=>enabled
export function switchView(force=!enabled){
 enabled=force
 stage.classList.toggle('modelView',enabled)
 one('.cameraMode').setAttribute('aria-pressed',String(enabled))
 one('.cameraMode').lastChild.textContent=enabled?'Photo tour':'Tour in 3D'
 if(!enabled)return
 if(!requested){
  requested=true
  container.innerHTML='<img alt="" src="'+path(0)+'"><img class="tableFocus" alt="" src="model/table.webp"><i class="mapTarget"></i>'
  if(location.protocol!=='file:'&&document.createElement('canvas').getContext('webgl2')){
   import('./engine.js').then(async module=>{
    model=await module.start(container)
    model.canvas.addEventListener('webglcontextlost',()=>{model=null;container.classList.remove('hardware');renderModel(latest,lit)})
    renderModel(latest,lit)
   }).catch(()=>container.classList.remove('hardware'))
  }
 }
 renderModel(latest,lit)
}
export function renderModel(t,light,quick=brief,index=current){
 latest=t;lit=light;brief=quick;current=index
 if(!enabled)return
 const sc=scenes[index],which=sc[6],pose=pathPoint(matchMedia('(prefers-reduced-motion:reduce)').matches?sc[0]:t,quick?shortPath:path3D)
 if(model){
  model.draw(pose,which,sc[1]==='bulb'?light:true,t)
  container.classList.add('hardware')
  return
 }
 // Orthographic projection used by the Blender camera. Keep focus on a real location when rendered offline.
 const [x,y,z,span]=pose
 function project(X,Y,Z){
  const theta=50*Math.PI/180,phi=Math.atan2(31,26)
  return [Math.cos(theta)*X+Math.sin(theta)*(Y-2.5),Math.sin(phi)*(Math.sin(theta)*X-Math.cos(theta)*(Y-2.5))-Math.cos(phi)*(Z-1.06)]
 }
 const [u,v]=project(x,y,z),w=container.clientWidth,h=container.clientHeight
 const scale=Math.min(w,h*1.25)/Math.max(10,span),img=container.firstChild
 const W=26.85*scale
 Object.assign(img.style,{width:W+'px',height:(.8*W)+'px',transform:'translate('+(w/2-u*scale-W*.5)+'px,'+(h/2-v*scale-W*.4)+'px)'})
 const target=one('.mapTarget',container), close=one('.tableFocus',container)
 let xx=w/2,yy=h/2
 const mix=Math.max(0,Math.min(1,quick?(t-65)/6:(t-69.7)/1.8,quick?1:(99.7-t)/2.6))
 close.style.opacity=mix
 img.style.opacity=1-mix
 const detailSize=Math.min(w*1.38,h*1.48)
 const dx=.5-(y-4.794)*.008,dy=.5-(y-4.794)*.028
 Object.assign(close.style,{width:detailSize+'px',height:detailSize+'px',transform:'translate('+(w/2-detailSize*dx)+'px,'+(h/2-detailSize*dy)+'px)'})
 if(which!=null){
  xx+=(positions[which][0]-dx)*detailSize
  yy+=(positions[which][1]-dy)*detailSize
 }
 target.style.left=xx+'px';target.style.top=yy+'px'
 target.hidden=t<2||t>98.9||(which==null&&t>68.2)
 target.textContent=which!=null?num(which+1):num(sc[2]+1)
 target.style.background=light===false?'#483629':''
}
