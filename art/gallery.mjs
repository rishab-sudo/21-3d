import {writeFileSync} from 'node:fs'
const gallery=[
 ['garden','On the lawn'],['gate','The white gates'],['open','Come in'],
 ['path','The approach'],['lawn','Garden in the afternoon'],['lobby','Along the brick wall'],
 ['porch','The veranda'],['door','Through the arch'],['bulb','First light'],
 ['hall','The hallway'],['fork','Three arches'],['approach','Through the first door'],
 ['founder','The director’s office'],['meetingdoor','Across the hall'],['meeting','The meeting room'],
 ['cabins','Woven cane'],['hr','The HR cabin'],['desks','Under the brick arches'],
 ['overhead','Twelve seats'],['team','One long table'],['lampoff','Closing time']
]
const num=i=>String(i+1).padStart(2,'0')
const cards=gallery.map(([name,title],i)=>`<figure><a href="office/${name}.webp" aria-label="View ${title}"><img src="office/${name}.webp" alt="${title}" width="1672" height="941" ${i>2?'loading="lazy"':''}></a><figcaption><small>${num(i)}</small>${title} <span>↗</span></figcaption></figure>`).join('\n')
const html=`<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>21 frames — Inside the 21 Maneuvers studio</title>
<meta name="description" content="Explore 21 views of the 21 Maneuvers studio in Bareilly, from the lawn and white gates to the cane cabins and shared workspace.">
<link rel="icon" href="media/icon.svg"><link rel="stylesheet" href="site.css">
<style>
body{background:#14120f;color:#fff9ed;--a:#ffb354}
main,.rail{width:90%;max-width:1750px;margin:auto}
.rail,.lead,figcaption,.row,.actions{display:flex;align-items:center;justify-content:space-between}
.rail{padding:28px 0;border-bottom:1px solid #ffffff38;gap:18px}
.lead{padding:62px 0 48px;gap:28px;align-items:flex-end}
h1{font-size:clamp(86px,10.8vw,194px);line-height:.97;font-weight:530;letter-spacing:-.068em;margin:18px 0 0 -.035em}
h1 em{color:var(--a);font-size:1.1em;letter-spacing:-.04em}
.lead .under{margin-bottom:8px}
#photos{display:grid;grid-template-columns:repeat(2,1fr);gap:clamp(28px,3vw,60px) 2.5vw;padding-bottom:46px}
figure:nth-child(7n+1){grid-column:1/-1}
figure a{display:block;overflow:hidden;cursor:zoom-in;background:#231c15}
figure img{height:auto;width:100%;transition:transform .7s ease-out}
figure:hover img{transform:scale(1.03)}
figcaption{gap:13px;font-size:clamp(16px,1.38vw,24px);font-weight:600;letter-spacing:-.03em;padding-top:16px}
small{font:13px monospace;color:var(--a);letter-spacing:.06em}
figcaption span{margin-left:auto}
.end{font-size:14px;color:#cec4b9;border-top:1px solid #ffffff38;border-bottom:0}
dialog{background:#0f0d0b;border:none;width:100vw;max-width:none;max-height:none;height:100dvh;border-radius:0;padding:16px 2vw}
dialog[open]{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:16px}
dialog img{width:100%;object-fit:contain;min-height:0;flex:1}
.close{z-index:2}
.row{width:100%;gap:16px;padding:4px 1.5vw}
.actions{gap:18px}
.actions button{border:1px solid #ffffff78;width:46px;height:46px;border-radius:50%;font-size:23px}
.actions button:hover{background:#fff7ea;color:#181411}
.row span{display:flex;align-items:baseline;gap:15px}
@media(max-width:700px){.rail{padding:20px 0}.rail .under{font-size:14px}.brand{font-size:17px}.lead{align-items:flex-start;flex-direction:column;padding:46px 0 24px;gap:20px}#photos{grid-template-columns:1fr}.end,.row{flex-direction:column;align-items:flex-start}.actions{width:100%}.row{padding:12px}.kicker{font-size:12px}.actions a{margin-right:auto}.lead h1{font-size:18vw}}
</style></head><body>
<div class="rail"><a class="brand" href="index.html"><img alt="" src="media/icon.svg">21 Maneuvers</a><a class="under" href="index.html">Back to tour ↗</a></div>
<main><div class="lead"><div><div class="kicker">Inside the studio · Bareilly</div><h1>21 <em>frames.</em></h1></div><a class="under downloadAll" download href="21-Studio-Photos.zip">Download all photos ↓</a></div>
<div id="photos">${cards}</div></main>
<div class="rail end">AI-retouched views based on photographs of the 21 Maneuvers office.<a href="index.html#contact" class="under">Get in touch ↗</a></div>
<dialog aria-label="Studio photograph"><button class="close" aria-label="Close photograph">×</button><img alt=""><div class="row"><span><small></small><strong></strong></span><div class="actions"><a class="under" download>Save photo ↓</a><button aria-label="Previous photograph">←</button><button aria-label="Next photograph">→</button></div></div></dialog>
<script>
const dialog=document.querySelector('dialog'),im=dialog.querySelector('img'),links=Array.from(document.querySelectorAll('figure a')),controls=dialog.querySelectorAll('button')
let current=0,start=0
function focusPhoto(i){
 current=(i+links.length)%links.length
 const el=links[current]
 im.src=dialog.querySelector('a').href=el.href
 im.alt=dialog.querySelector('strong').textContent=el.firstElementChild.alt
 dialog.querySelector('small').textContent=String(current+1).padStart(2,'0')+' / 21'
}
links.forEach((a,i)=>a.onclick=e=>{e.preventDefault();focusPhoto(i);dialog.showModal()})
controls[0].onclick=()=>dialog.close()
controls[1].onclick=()=>focusPhoto(current-1)
controls[2].onclick=()=>focusPhoto(current+1)
dialog.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')focusPhoto(current+(e.key==='ArrowRight'?1:-1))}
im.ontouchstart=e=>start=e.touches[0].clientX
im.ontouchend=e=>{const dx=e.changedTouches[0].clientX-start;if(Math.abs(dx)>48)focusPhoto(current+(dx<0?1:-1))}
</script></body></html>`
writeFileSync('dist/gallery.html',html)
