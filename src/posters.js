// Procedural artwork drawn at export resolution, including in the offline build.
export function playground(){
 const $=s=>document.querySelector(s)
 const art=$('#poster'),ctx=art.getContext('2d'),input=$('#headline')
 const palettes=[
  ['Solar','#ff8d37','#201716','#fff5e3'],['Night','#171725','#f9dfbd','#f65534'],['Cobalt','#2338be','#d8f167','#f7f1de'],['Rose','#ffb9ca','#a61f3d','#242137']
 ]
 const themes=['Orbit','Bloom','Pulse']
 const tau=2*Math.PI
 let theme=0,palette=0
 function graphic(c,kind,u,v,t){
  c.lineWidth=3
  c.lineJoin='round';c.save()
  if(kind===0){
   c.rotate(-.43)
   for(let i=0;i<49;i++){
    const f=i/49
    c.save();c.rotate(f*2.34+t)
    c.beginPath();c.ellipse(0,0,379-113*f,54+f*141,0,0,tau)
    c.strokeStyle=i%5===0?v:u;c.stroke();c.restore()
   }
   c.fillStyle=v;c.beginPath();c.arc(0,0,47,0,tau);c.fill()
  }else if(kind===1){
   for(let i=0;i<17;i++){
    c.save();c.rotate(i*tau/17+t)
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(256,-57,374,24,369,94);c.bezierCurveTo(332,211,104,62,0,0)
    c.fillStyle=i%3===1?v:u;c.fill();c.restore()
   }
  }else if(kind===2){
   c.rotate(-.16)
   for(let i=0;i<63;i++){
    const y=i*10-310
    c.beginPath()
    for(let j=-378;j<=378;j+=4){
     const wave=135*Math.sin(j*.011+y*.004+t)*Math.cos(y*.0045)*Math.cos(j*.004)
     c.lineTo(j+Math.cos(y*.013)*35,y+wave)
    }
    c.strokeStyle=i%9<3?v:u;c.lineWidth=4.4;c.stroke()
   }
  }else{
   c.rotate(.44)
   for(let i=0;i<24;i++){
    c.save();c.rotate(i*tau/24+t)
    c.fillStyle=i%4===0?v:u;c.fillRect(80+30*Math.cos(i*.63+t*3),-15,231,30);c.restore()
   }
  }
  c.restore()
 }
 function type(txt,font,x,y,max,fill){
  ctx.fillStyle=fill;ctx.font=font;ctx.fillText(txt,x,y,max)
 }
 function paint(){
  const [,base,ink,contrast]=palettes[palette]
  ctx.fillStyle=base;ctx.fillRect(0,0,1080,1350)
  ctx.textAlign='left'
  type('21 MANEUVERS','800 30px Manrope',60,88,460,ink)
  ctx.textAlign='right';type('BAREILLY, IN','26px monospace',1020,87,400,ink)
  ctx.fillStyle=ink;ctx.fillRect(60,120,960,3)
  ctx.save();ctx.translate(540,545);graphic(ctx,theme,ink,contrast,0);ctx.restore()
  const line=input.value.trim()||'Open doors'
  ctx.textAlign='center'
  type(line, 'italic '+Math.min(242,Math.max(99,Math.round(2420/line.length)))+'px Instrument,serif',540,1150,960,ink)
  ctx.fillRect(60,1212,960,3)
  ctx.textAlign='left';type('BEHIND THE WHITE GATES','600 27px Manrope',60,1282,570,ink)
  ctx.textAlign='right';type(themes[theme].toUpperCase()+'  /  '+palettes[palette][0].toUpperCase(),'26px monospace',1020,1282,410,ink)
  $('#counter').textContent=input.value.length+'/26'
  document.querySelectorAll('#themes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===theme))
  document.querySelectorAll('#palettes button').forEach((b,i)=>b.setAttribute('aria-pressed',i===palette))
 }
 themes.forEach((item,i)=>{
  const b=document.createElement('button');b.textContent=item;b.onclick=()=>{theme=i;paint()};$('#themes').append(b)
 })
 palettes.forEach(([name,bg,ink],i)=>{
  const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.style.background='linear-gradient(130deg,'+bg+' 54%,'+ink+' 54%)'
  b.onclick=()=>{palette=i;paint()};$('#palettes').append(b)
 })
 $('#shuffle').onclick=()=>{theme=(theme+1+Math.floor(Math.random()*2))%3;palette=(palette+1+Math.floor(Math.random()*3))%4;paint()}
 $('#savePoster').onclick=()=>{
  paint()
  art.toBlob(blob=>{
   if(!blob)return
   const href=URL.createObjectURL(blob),a=document.createElement('a')
   a.href=href;a.download='21-Maneuvers-'+themes[theme]+'.png';document.body.appendChild(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(href),10000)
  })
 }
 input.addEventListener('input',paint);paint();document.fonts.ready.then(paint)
 const service=$('#serviceArt'),c=service.getContext('2d'),rows=[...document.querySelectorAll('details')]
 service.width=service.height=860
 let page=0,show=false,last=0,anim
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function draw(t=1){
  const [,bg,ink,alt]=palettes[[0,3,2,1][page]]
  c.fillStyle=bg;c.fillRect(0,0,860,860);c.save();c.translate(430,430)
  graphic(c,[1,0,2,3][page],ink,alt,reduced.matches?0:t/2800);c.restore()
 }
 function tick(t){if(t-last>44){draw(t);last=t}if(show&&!reduced.matches)anim=requestAnimationFrame(tick)}
 new IntersectionObserver(([e])=>{show=e.isIntersecting;cancelAnimationFrame(anim);if(show)tick(performance.now())}).observe(service)
 rows.forEach((row,i)=>row.addEventListener('toggle',()=>{
  if(!row.open)return
  rows.forEach(r=>{if(r!==row)r.open=false});page=i;draw(performance.now())
 }))
 draw()
}
