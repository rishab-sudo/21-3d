// The tour uses disciplines, not an unverified staff roster. Optional name keys can be supplied by the agency.
export const roles=[
 ["Brand strategist","Strategy","Finds the customer question that gives a campaign its direction."],
 ["Art director","Design","Chooses the visual language, from the colours on set to the type on a billboard."],
 ["Graphic designer","Design","Turns a visual direction into brand marks, packaging and artwork for social feeds."],
 ["Copywriter","Content","Finds the line that makes someone stop scrolling, then writes the story behind it."],
 ["Photographer","Production","Builds a frame around the product with light, texture and a clear point of view."],
 ["Video editor","Production","Cuts footage, music and motion into the rhythm of a reel or a brand film."],
 ["Social media manager","Social","Plans what goes live, listens to replies and brings customer questions to the next brief."],
 ["Performance marketer","Media","Tests audiences and creative, then checks which campaigns bring in qualified enquiries."],
 ["SEO specialist","Search","Connects the words people search for with pages that answer their questions."],
 ["UX designer","Digital","Maps the journey from a visitor’s first impression to their first enquiry."],
 ["Web developer","Digital","Turns layouts and interactions into a fast website across screen sizes."],
 ["Account manager","Partnerships","Brings the client’s feedback, the timeline and the studio’s next steps together."]
]
// Every position is on one 0..100 timeline shared by the camera, scroll, map & player.
export const stops=[
 [0,'Main gate','gate'],[14,'The lawn','garden'],[21,'Veranda','porch'],[29,'The lamp','bulb'],
 [34,'Hallway','hall'],[46,'Director’s office','founder'],[53.5,'Meeting room','meeting'],
 [62,'HR cabin','hr'],[71.5,'Team table','team']
]
export const seatTimes=roles.map((_,i)=>+(75.45+i*1.74).toFixed(2))
export const scenes=[
 [0,'gate',0,'','',''],
 [6,'open',0,'21 Maneuvers','Come|in.','Our studio is just past the gatehouse.'],
 [10,'path',0,'The approach','Made in|Bareilly.','We design identities, shoot films and run digital campaigns from this garden studio.'],
 [14,'garden',1,'The lawn','',''],
 [17.5,'lobby',1,'The garden path','Up the|steps.','The veranda is on your left.'],
 [21,'porch',2,'The veranda','Behind the|arch.','A shared table, two cane cabins and a quiet corner for the first conversation.'],
 [25,'door',2,'The entrance','Step|inside.','Follow the white arches down the hall.'],
 [29,'bulb',3,'The wall lamp','Lights|on.',''],
 [34,'hall',4,'The hallway','Pick a|side.',''],
 [38.5,'fork',4,'End of the hall','Two more|rooms.',''],
 [42,'approach',5,'Through the arch','A simple|question.','What would you like your customer to do differently?'],
 [46,'founder',5,'Leadership','Studio|director.','The director works with the client to define the audience, set a goal and give the team a clear brief.'],
 [50,'meetingdoor',6,'The next arch','Across|the hall.','Pull up a seat for a first look at the ideas.'],
 [53.5,'meeting',6,'The meeting room','On the|sofa.','This is where we share the first cut, listen to feedback and decide what changes before launch.'],
 [58,'cabins',7,'On your right','A quieter|corner.','Woven cane screens separate the cabins from the conversations at the table.'],
 [62,'hr',7,'People & culture','Human|resources.','From a first interview to a first day, HR helps new teammates settle in and find their place at the table.'],
 [65,'bulb',7,'Back in the hallway','Lights|off.',''],
 [68,'desks',8,'Through the brick arches','One long|table.','A writer can turn a screen around and ask a designer, “What if we tried this?”'],
 [71.5,'team',8,'The shared workspace','Meet the|team.','Follow a brief through twelve roles, from the first question to the final review.'],
 ...seatTimes.map((t,i)=>[t,'overhead',8,'Seat '+String(i+1).padStart(2,'0'),roles[i][0],roles[i][2],i]),
 [98.6,'team',8,'21 Maneuvers','Your brief,|our table.','Tell us what you’re working on or explore our campaigns.']
]
export function shotAt(t){
 let i=0
 while(i+1<scenes.length&&t>=(scenes[i][0]+scenes[i+1][0])*.5)i++
 return i
}
export const findChapter=t=>scenes[shotAt(t)][2]

// Native scrolling follows the nine rooms. Guided playback and the timeline
// retain all the in-between views and individually selectable disciplines.
// Each pair is [percentage of page travel, position on the original film].
export const routeMarks=[
 [0,0],[13,6],[24,14],[34,21],[44,29],[54,34],[63,46],
 [72,53.5],[81,62],[91,71.5],[98,98.6],[100,100]
]
const indices=routeMarks.map(([,time])=>shotAt(time))
function mapRoute(value,input){
 let i=1
 while(i<routeMarks.length-1&&value>routeMarks[i][input])i++
 const a=routeMarks[i-1],b=routeMarks[i],out=1-input
 const u=Math.max(0,Math.min(1,(value-a[input])/(b[input]-a[input])))
 return a[out]+u*(b[out]-a[out])
}
export const timeAt=progress=>mapRoute(progress,0)
export const progressAt=time=>mapRoute(time,1)
export function scrollShot(t){
 let i=0
 while(i<routeMarks.length-1&&t>=(routeMarks[i][1]+routeMarks[i+1][1])/2)i++
 return indices[i]
}
export function travelFor(height,compact,reduced){
 const screens=reduced?1:compact?3:3.5
 return Math.round(Math.min(compact?2500:3300,height*screens))
}
