import fs from 'node:fs'
import assert from 'node:assert/strict'
import {roles,stops,scenes,routeMarks,travelFor,scrollShot,shotAt,timeAt,progressAt} from './src/roles.js'
import {angles,pinPositions} from './src/pins.js'
const read=name=>fs.readFileSync(name,'utf8')
function webp(name){
 const bytes=fs.readFileSync(name)
 assert.equal(bytes.subarray(8,12).toString(),'WEBP',name)
 assert.equal(bytes.readUInt32LE(4)+8,bytes.byteLength,name)
}
assert.equal(new Set(roles.map(r=>r[0])).size,12)
assert.equal(scenes.length,32)
for(const [height,compact] of [[936,false],[720,false],[1200,false],[844,true],[660,true],[375,true]]){
 const length=travelFor(height,compact,false)
 assert.ok(length<=height*(compact?3:3.5))
 assert.ok(travelFor(height,compact,true)<=height)
 // Continuous forward and reverse inputs must hit every room, bypass all
 // individual seats and preserve the full time when seeking from a control.
 const walk=Array.from({length:length+1},(_,y)=>timeAt(100*y/length))
 const chapters=new Set()
 for(const [y,t] of walk.entries()){
  const scene=scenes[scrollShot(t)]
  assert.notEqual(scene[1],'overhead')
  assert.ok(!y||t>walk[y-1])
  assert.ok(Math.abs(progressAt(t)*length/100-y)<1e-6)
  chapters.add(scene[2])
 }
 assert.deepEqual([...chapters],stops.map((_,i)=>i))
 for(const [i,[t]] of scenes.entries()){
  const y=Math.round(progressAt(t)*length/100)
  assert.equal(shotAt(walk[y]),i)
 }
}
for(const [progress,t] of routeMarks){
 assert.equal(timeAt(progress),t)
 assert.equal(progressAt(t),progress)
}
assert.equal(stops.length,9)
assert.equal(pinPositions.length,9)
assert.equal(scenes[0][0],0)
for(const [i,[t,name,area]] of scenes.entries()){
 assert.ok(t>=0&&t<=100&&(!i||scenes[i-1][0]<t))
 assert.ok(area in stops)
 webp('dist/office/'+name+'.webp')
}
const files=[...new Set([...scenes.map(s=>s[1]),'lampoff','lawn'])].map(name=>name+'.webp').sort()
assert.equal(files.length,21)
assert.deepEqual(fs.readdirSync('dist/office').sort(),files)
webp('dist/office/lampoff.webp')
assert.deepEqual(scenes.filter(s=>s[1]==='bulb').map(s=>s[0]),[29,65])
for(const [i,[at,title,id]] of stops.entries()){
 const [n,x,y]=pinPositions[i]
 assert.equal(n,i)
 assert.ok(x>0&&x<100&&y>0&&y<100,title)
 assert.ok(scenes.some(s=>s[0]===at&&s[1]===id&&s[2]===i),title)
}
assert.equal(angles.length,36)
for(let i=0;i<angles.length;i++){
 webp('dist/model/studio'+String(i).padStart(2,'0')+'.webp')
 for(const [n,x,y] of angles[i])assert.ok(n in stops&&x>0&&x<100&&y>0&&y<100)
}
webp('dist/model/table.webp')
const glb=fs.readFileSync('dist/model/Studio.glb')
assert.equal(glb.subarray(0,4).toString(),'glTF')
assert.equal(glb.readUInt32LE(8),glb.byteLength)
const nodes=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString()).nodes.map(n=>n.name)
for(let i=0;i<12;i++)assert.ok(nodes.includes('Chair_'+String(i+1).padStart(2,'0')))
for(const part of ['White_Gate_L','White_Gate_R','Director_Chair','HR_Chair','Main_Entrance_Door_L','Conference_Table','Cane_Cabin_02'])assert.ok(nodes.includes(part),part)
assert.deepEqual(scenes.filter(sc=>sc[6]!=null).map(sc=>sc[6]),Array.from({length:12},(_,i)=>i))
const gallery=read('dist/gallery.html')
assert.equal((gallery.match(/<figure>/g)||[]).length,21)
for(const file of files){
 assert.ok(gallery.includes('office/'+file))
 const b=fs.readFileSync('dist/office/'+file)
 let v=b.indexOf(Buffer.from('VP8 '))
 assert.ok(v>=0)
 assert.equal(b.readUInt16LE(v+14)&16383,1672,file)
 assert.equal(b.readUInt16LE(v+16)&16383,941,file)
}
assert.ok(!read('src/tour.jsx').split('function Controller()')[0].includes('{team?'))

for(let file of ['dist/index.html','dist/site.css','dist/walkthrough.css','src/agency.js','src/film.js']){
 const text=read(file)
 for(let [,name] of text.matchAll(/(?:href="|src="|url\()((?:media|office)\/[^")]+)/g))assert(fs.existsSync('dist/'+name),name)
}
const page=read('dist/index.html')
const ids=Array.from(page.matchAll(/\sid="([^"]+)"/g),m=>m[1])
assert.equal(new Set(ids).size,ids.length,'Every ID must be unique')
for(const id of ['tour','hero','controller','architecture','exposures','entry','map','studio','work','services','playground','contact'])assert.ok(ids.includes(id),id)
const projects=[...page.matchAll(/data-project="(\d+)"/g)].map(m=>m[1]).sort()
assert.deepEqual(projects,['1','3','4','5','6'])
for(const id of projects)webp('dist/media/work'+id+'.webp')
for(const font of ['ui','italic']) assert.equal(fs.readFileSync('dist/media/'+font+'.woff2').subarray(0,4).toString(),'wOF2')
assert.match(page,/<canvas[^>]*id="poster"[^>]*width="1080"[^>]*height="1350"/)
assert.equal((read('Storyboard.html').match(/<article>/g)||[]).length,21)
for(const [,file] of read('Storyboard.html').matchAll(/src="(dist\/[^"]*)"/g))assert.ok(fs.existsSync(file),file)
const publishedStoryboard=read('dist/storyboard.html')
assert.equal((publishedStoryboard.match(/<article>/g)||[]).length,21)
for(const [,file] of publishedStoryboard.matchAll(/src="((?:media|office)\/[^"]*)"/g))assert.ok(fs.existsSync('dist/'+file),file)
assert.ok(fs.statSync('dist/tour.js').size>50000)
assert.ok(!fs.existsSync('dist/check-mobile.html'))
if(fs.existsSync('.openai/hosting.json'))assert.equal(JSON.parse(read('.openai/hosting.json')).static.directory,'dist')
console.log('Verified 21 widescreen images, short scroll and 32 guided positions, 9 stops in 36 model views, the GLB, 12 chairs, roles, 5 projects, fonts, poster, gallery and storyboard.')
