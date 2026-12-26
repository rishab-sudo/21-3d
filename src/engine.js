// The model is loaded only on demand. No WebGL requirement for photos, orbit map or standard agency content.
import * as THREE from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
export async function start(el){
 const gltf=await new GLTFLoader().loadAsync('model/Studio.glb')
 const canvas=document.createElement('canvas')
 const render=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 render.setPixelRatio(Math.min(1.6,devicePixelRatio))
 render.shadowMap.enabled=true
 render.shadowMap.type=THREE.PCFSoftShadowMap
 render.shadowMap.autoUpdate=false
 render.shadowMap.needsUpdate=true
 const scene=gltf.scene
 const seats=[]
 const lights=new Set()
 scene.traverse(node=>{
  if(!node.isMesh)return
  node.castShadow=node.receiveShadow=true
  for(const m of [node.material].flat())if(m.name==='lamp')lights.add(m)
 })
 for(let i=1;i<=12;i++){
  const chair=scene.getObjectByName('Chair_'+String(i).padStart(2,'0'))
  const materials=[]
  chair?.traverse(obj=>{
   if(!obj.isMesh)return
   obj.material=obj.material.clone()
   materials.push(obj.material)
  })
  seats.push(materials)
 }
 const camera=new THREE.OrthographicCamera(-1,1,1,-1,.25,95)
 const sky=new THREE.HemisphereLight(0xfff5e7,0xd9b389,1.98)
 const key=new THREE.DirectionalLight(0xffe5cd,2.35)
 key.position.set(-9,19,10);key.castShadow=true
 Object.assign(key.shadow.camera,{left:-17,right:17,bottom:-17,top:17,near:.1,far:55})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.mapSize.set(2048,2048);key.shadow.normalBias=.027;key.shadow.bias=-.00024
 const rim=new THREE.DirectionalLight(0xfcd6ad,1.37);rim.position.set(3,6,-10)
 scene.add(sky,key,rim)
 const lamp=new THREE.PointLight(0xffba67,3.4,3.75);lamp.position.set(-.51,2.3,-3.65);scene.add(lamp)
 const hilite=new THREE.PointLight(0xffa02d,0,1.62)
 scene.add(hilite)
 const gates=['White_Gate_L','White_Gate_R'].map((name,j)=>{
  const pivot=new THREE.Group();pivot.position.set(j?5.34:1.25,0,7.81);scene.add(pivot)
  const leaf=scene.getObjectByName(name)
  if(leaf)pivot.attach(leaf)
  return pivot
 })
 el.append(canvas)
 let prevSeat=-1,prevAngle=-1
 function draw([x,y,z,span,angle,up],seat,on,t){
  const w=el.clientWidth,h=el.clientHeight
  if(!w||!h)return
  if(canvas.clientWidth!==w||canvas.clientHeight!==h||!canvas.dataset.ready){
   render.setSize(w,h);canvas.dataset.ready='1'
  }
  const s=Math.max(span,w/h*span*.8)
  camera.left=-s/2;camera.right=s/2;camera.top=s*.5*h/w;camera.bottom=-camera.top
  camera.updateProjectionMatrix()
  const rot=THREE.MathUtils.degToRad(angle),elev=THREE.MathUtils.degToRad(up)
  camera.position.set(x+38*Math.cos(elev)*Math.sin(rot),z+38*Math.sin(elev),-y+38*Math.cos(elev)*Math.cos(rot))
  camera.lookAt(x,z,-y)
  if(prevSeat!==seat){
   for(let i=0;i<12;i++)for(const m of seats[i])m.emissive.setHex(i===seat?0xff8307:0)
   prevSeat=seat
  }
  hilite.intensity=seat==null?0:1.85
  if(seat!=null)hilite.position.set(-3.55+(seat<6?-1:1)*1.254,1.59,-2.402-(seat<6?seat:11-seat)*.956)
  const a=THREE.MathUtils.smoothstep(t,.65,5.58)*1.37
  if(a!==prevAngle){
   gates[0].rotation.y=a;gates[1].rotation.y=-a
   render.shadowMap.needsUpdate=true
   prevAngle=a
  }
  lamp.intensity=on?3.4:0
  for(const m of lights)m.emissiveIntensity=on?4.5:0
  render.render(scene,camera)
 }
 return {draw,canvas}
}
