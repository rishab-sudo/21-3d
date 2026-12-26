import {writeFileSync} from 'node:fs'
import {scenes,stops} from '../src/roles.js'
const titles=[
 ['The white gates','A closed gate and an invitation to step inside. In model view, start wide enough to see the whole plot.'],
 ['Through the gate','Swing each white leaf about its hinge. Follow the light down the clear driveway.'],
 ['The approach','Look up the garden path to the stone facade. Establish Bareilly as the home of the agency.'],
 ['On the lawn','Turn left and hold on the gold and white sign. The lettering sits in the grass behind the hedge.'],
 ['Up the steps','Follow the pavers to the veranda. Use the brick boundary wall to guide the eye.'],
 ['The veranda','Centre the white arch between the two windows. Look up at the gable.'],
 ['The entrance','Cut through matching arches to the open double doors. Follow the charcoal tiles into the hall.'],
 ['Switch on','Light the filament and let a pool of amber reveal the brick. Visitors can try the switch.'],
 ['The hallway','Show the open workspace on the left and woven cane to the right. Offer direct access to both.'],
 ['The far end','Move closer to the arches and let visitors choose the next room.'],
 ['Through the arch','Turn into the director’s cabin. Use a question about customer behaviour to introduce the brief.'],
 ['The director','Hold on the desk and explain how the director sets the brief with the client.'],
 ['Across the hall','Turn back to the white frame and catch a glimpse of the cushions ahead.'],
 ['The meeting room','Pause at the sofa to hear how the team uses feedback to revise a first cut.'],
 ['Woven cane','Return to the two timber-framed cabins. Filter the light through the panels.'],
 ['Human resources','Move to the chair inside the first screen. Introduce hiring and onboarding.'],
 ['Switch off','Return to the wall lamp. As the filament fades, turn towards the shared workspace.'],
 ['Under the arches','Look through the brick arcade towards the team and its long desk.'],
 ['One long table','Centre the table and the wall screen. Offer a direct jump to the first seat.'],
 ['Twelve seats','Switch to an overhead composition. Highlight seats 01 to 06 along the left side and 07 to 12 down the right. Each seat introduces one discipline.'],
 ['Your brief, our table','Return to the wide view. Offer the portfolio and a conversation, then scroll on to the agency, services and contact sections.']
]
const num=x=>String(x).padStart(2,'0')
const cards=scenes.filter(s=>!s[6]).map(([t,key,place],index)=>{
 const [title,line]=titles[index]
 const shot=t===65?'lampoff':key
 return '<article><div class="pic"><img src="dist/office/'+shot+'.webp" alt="'+title+'"></div><div class="note"><div class="number">'+num(index+1)+' &nbsp; / &nbsp; '+stops[place][1]+'</div><h2>'+title+'</h2><p>'+line+'</p></div></article>'
})
const acts=[['At the gate',0,5],['Into the studio',5,10],['Behind the arches',10,14],['Across the hall',14,17],['The shared table',17,21]]
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Behind the white gates · 21 Maneuvers storyboard</title>
<style>
@font-face{font-family:M;src:url(dist/media/ui.woff2);font-weight:200 800}
@font-face{font-family:I;src:url(dist/media/italic.woff2);font-style:italic}
*{box-sizing:border-box}body{margin:auto;width:88%;max-width:1500px;background:#171513;color:#faf4e8;font-family:M,Arial,sans-serif}
header,footer{display:flex;gap:1em;align-items:center;justify-content:space-between;padding:2.6em 0;font-weight:700}header>span{display:flex;gap:12px;align-items:center}header img{width:34px}a{color:inherit;text-underline-offset:.45em}
h1{font-size:clamp(52px,7.8vw,135px);letter-spacing:-.075em;font-weight:550;margin:.45em 0 .3em;line-height:1}em{font:italic 1.16em/1 I,serif;letter-spacing:-.04em;color:#ffb456}
section{margin-top:4em;border-top:1px solid #766552;break-inside:avoid}h3{font-size:clamp(19px,2vw,32px);font-weight:550;letter-spacing:-.04em}h3 b{font:normal 14px monospace;margin-right:1.7em;color:#ffb456}
.reel{display:grid;grid-template-columns:repeat(3,1fr);gap:2.7em 2.6vw}.pic{position:relative;aspect-ratio:16/9;background:#241f1b;overflow:hidden}.pic>img{display:block;object-fit:contain;width:100%;height:100%}.sign{position:absolute;left:17%;bottom:34%;width:30%;text-align:center;white-space:nowrap;font-size:clamp(9px,1vw,16px);letter-spacing:-.05em;font-weight:800;text-shadow:1px 2px 4px black}.sign img{display:block;width:32%;margin:0 auto 3%}
.number{color:#ffb456;text-transform:uppercase;font:12px/1.5 monospace;letter-spacing:.085em;margin:1.6em 0 .4em}
h2{font-weight:600;font-size:clamp(23px,2.1vw,36px);letter-spacing:-.045em;margin:.25em 0}p{font-size:1rem;color:#dbcfc3;line-height:1.6;margin:.5em 0;max-width:55ch}footer{margin-top:3em;border-top:1px solid #766552;font-size:.85rem;color:#dbcfc3;font-weight:450}
@media(max-width:940px){.reel{grid-template-columns:repeat(2,1fr)}}
@media(max-width:610px){.reel{grid-template-columns:1fr}header{font-size:.81rem}.sign{font-size:2.8vw}}
@media print{body{width:100%;color:#251c17;background:white}.reel{grid-template-columns:repeat(3,1fr);gap:8mm 4mm}section{margin-top:4mm}p,.number,em,footer,h3 b{color:#563617}p{font-size:10pt}header,footer{padding:1em 0}h2{font-size:15pt}h3{font-size:18pt}h1{font-size:36pt}.number{font-size:8pt}a{display:none}.sign{color:white}}
</style><header><span><img src="dist/media/icon.svg" alt="">21 Maneuvers</span><a href="dist/index.html">Play the tour ↗</a></header>
<main><div class="number">Bareilly &nbsp; / &nbsp; Studio storyboard &nbsp; / &nbsp; 21 shots</div>
<h1>Behind the <em>white gates.</em></h1>
<p>The camera follows a visitor from the street to the shared table. A wall light marks the two turns in the story.</p>
${acts.map(([name,start,end],i)=>'<section><h3><b>ACT '+num(i+1)+'</b>'+name+'</h3><div class="reel">'+cards.slice(start,end).join('')+'</div></section>').join('')}
</main><footer><span>21 Maneuvers · Office photographs retouched for the walkthrough</span><a href="dist/index.html">Back to the gate ↗</a></footer></html>`
writeFileSync('Storyboard.html',html)
