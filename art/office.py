"""Blender 4.3 · 21 Maneuvers, Bareilly. Build from the project root.
Estimated dimensions in metres. X east, Y into the office, Z up.
blender -b -t 8 --factory-startup --python art/office.py
"""
import bpy, os, math, random, json, sys
from mathutils import Vector, Matrix
from math import sin,cos,pi,radians
from bpy_extras.object_utils import world_to_camera_view
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
rnd=random.Random(21)
def pick(listing):return rnd.choice(listing)
def rand(a,b):return rnd.uniform(a,b)
p=os.getcwd()
batches={}
matlib={}
swatches={'chalk':'fff0d5','ivory':'eee1c6','linen':'d1b895','gold':'eaa648','lamp':'ffca70','seat':'443a35','glass':'383d40','cane':'c98846','wood':'8d4726','teak':'573020','bronze':'9e5827','base':'292729','trim':'1c1918','grout':'4c3930','metal':'454345','mortar':'836047','charcoal':'323135','coal':'151718','mint':'778245','turf':'557332','copper':'a15333','leaf':'24462b','cedar':'2b5134','bark':'543322','sprout':'83a348','lemon':'edac35','cream':'d3c29f','tv':'17202c'}
palettes={'red':['95452c','ad5e3e','a05637','a14a2c','934326','b46442','87442a'],'paving':['c9b298','bdac96','d7c8ae','c2b49d'],'stone':['ead9b9','dec49a','e1cba8','cdb18c'],'tile':['4b4545','424144','393838','454344'],'green':['27462a','486624','537a2e','627b2a','3b5d30','35632f']}
for lis in palettes.values():
 for h in lis:swatches[h]=h
def sel(k):return pick(palettes[k])
for k,clr in swatches.items():
 a=bpy.data.materials.new(k)
 c=tuple((n/255)**2.2 for n in bytes.fromhex(clr))+(1,)
 a.diffuse_color=c;a.use_nodes=True
 shader=a.node_tree.nodes['Principled BSDF'];shader.inputs['Base Color'].default_value=c
 shader.inputs['Roughness'].default_value=.32 if k in ['gold','glass','tv'] else .72
 if k in ['gold','metal','bronze']:shader.inputs['Metallic'].default_value=.55
 if k=='lamp':shader.inputs['Emission Color'].default_value=c;shader.inputs['Emission Strength'].default_value=4.5
 matlib[k]=a
group='Plinth'
def geometry(v,f,color):
 V,F,C=batches.setdefault(group,([],[],[]))
 n=len(V);V+=v;F.extend(tuple(i+n for i in face) for face in f);C.extend([color]*len(f))
boxfaces=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
def box(x,y,z,w,d,h,c,r=0,t=0):
 vs=[]
 for a,b,j in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]:
  i=a*w*.5*cos(t)+j*h*.5*sin(t)
  vs.append((x+i*cos(r)-b*d*.5*sin(r),y+i*sin(r)+b*d*.5*cos(r),z+j*h*.5*cos(t)-a*w*.5*sin(t)))
 geometry(vs,boxfaces,c)
def rod(u,v,r,c,n=8,r2=None):
 a=Vector(u);b=Vector(v);k=(b-a).normalized()
 i=k.orthogonal().normalized();j=k.cross(i)
 pts=[p+rad*(cos(t*2*pi/n)*i+sin(t*2*pi/n)*j) for p,rad in [(a,r),(b,r if r2 is None else r2)] for t in range(n)]
 geometry(pts,[tuple(reversed(range(n))),tuple(range(n,2*n))]+[(t,(t+1)%n,n+(t+1)%n,t+n) for t in range(n)],c)
def blob(x,y,z,w,d,h,c,n=7):
 pts=[(x,y,z-h)]
 for k in range(1,5):
  for i in range(n):
   a=(i+k*.5)*pi*2/n;b=k*pi/5;v=rand(.82,1.17)*sin(b)
   pts.append((x+w*cos(a)*v,y+d*sin(a)*v,z-h*cos(b)*rand(.9,1.08)))
 pts.append((x,y,z+h))
 fs=[]
 for i in range(n):
  j=(i+1)%n
  fs.extend([(0,j+1,i+1),(4*n+1,i+3*n+1,j+3*n+1)])
  for k in range(3):
   a=1+i+k*n;b=1+j+k*n
   fs.extend([(a,b,a+n),(a+n,b,b+n)])
 geometry(pts,fs,c)
def tile(x1,x2,y1,y2,a,b,z,key,offset=True):
 k=0;y=y1
 while y<y2-.001:
  x=x1-(k%2)*a/2*offset
  while x<x2-.001:
   x0=max(x1,x);x3=min(x2,x+a);yy=min(y+b,y2)
   if x3-x0>.035:box((x0+x3)/2,(y+yy)/2,z,x3-x0-.012,yy-y-.012,.045,sel(key))
   x+=a
  y+=b;k+=1
def wall(x,y,w,h=2.9,side=False,key='red',z=0):
 W=.51 if key=='red' else .64;H=.175 if key=='red' else .35
 rows=round(h/H);H=h/rows
 def seg(a,b,d,t,color):box(x+(0 if side else a),y+(a if side else 0),z+b,.18 if side else d,d if side else .18,t,color)
 box(x,y,z+h/2,.148 if side else w,w if side else .148,h-.012,'grout' if key=='red' else 'mortar')
 for j in range(rows):
  m=-w/2-(j%2)*W*.5
  while m<w/2:
   a=max(m,-w/2);b=min(m+W,w/2)
   if b-a>.024:seg((a+b)/2,(j+.5)*H,b-a-.013,H-.014,sel(key))
   m+=W
 box(x,y,z+h+.028,.24 if side else w+.035,w+.035 if side else .24,.058,'teak' if key=='red' else 'cream')
def arch(x,y,w,spring=1.86,side=False,window=False,base=0,colour='ivory',thick=.11,glass=True):
 r=w/2
 def B(a,b,l,h,dep,c):box(x+(0 if side else a),y+(a if side else 0),base+b,dep if side else l,l if side else dep,h,c)
 for j in (-1,1):
  B(j*(r-thick*.5),spring/2,thick,spring,.241,colour)
 for i in range(22):
  a=(i+.5)*pi/22;f=r-thick*.5
  box(x+(0 if side else f*cos(a)),y+(f*cos(a) if side else 0),base+spring+f*sin(a),thick,.24,f*pi/22+.006,colour,pi/2*side,-a)
 if window:
  if glass:
   B(0,spring*.5,w-.12,spring,.04,'glass')
   for k in range(14):
    off=(k+.5-7)*2*(r-.06)/14;hh=math.sqrt((r-.06)**2-off**2)
    B(off,spring+hh/2,(r-.06)*2/14,hh,.04,'glass')
  B(0,.06,w,.12,.25,'chalk');B(0,spring,w-.1,.057,.095,'ivory')
  for a in [-.5,0,.5]:
   B(a*r,spring/2,.047 if a else .077,spring,.089,'ivory')
  for a in [.38,.78,1.17,1.54]:
   if a<spring:B(0,a,w-.1,.026,.07,'linen')
  for a in [pi/4,pi/2,3*pi/4]:
   rod((x,y,base+spring),(x+cos(a)*r*(not side),y+cos(a)*r*side,base+spring+sin(a)*r),.025,'ivory')
def plant(x,y,z,scale):
 rod((x,y,z),(x,y,z+scale*.4),.16*scale,'ivory',10,.235*scale)
 for i in range(8):
  a=i*pi*.25;t=z+scale*rand(.61,1.1)
  rod((x,y,z+scale*.32),(x+cos(a)*.245*scale,y+sin(a)*.245*scale,t),.062*scale,sel('green'),5,.012)
def label(text,x,y,z,size,col):
 font=bpy.data.curves.new('Lettering','FONT')
 font.font=bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
 font.body=text;font.align_x='CENTER';font.align_y='CENTER';font.size=size;font.extrude=.041;font.bevel_depth=.006
 o=bpy.data.objects.new(text,font);s.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler[0]=pi/2;o.data.materials.append(matlib[col])
 bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');o.select_set(False)

box(0,2.5,-.35,12.28,21.36,.64,'base')
box(0,2.5,-.255,12.32,21.4,.055,'gold')
box(0,2.5,-.09,12.23,21.3,.13,'mortar')
group='Garden'
tile(1.15,5.58,-8.06,.12,.54,.269,-.003,'paving')
box(-2.435,-4,.005,7.15,8,.09,'turf')
for x,y,w,d in [(-2.44,-6.71,6.9,.33),(-2.45,-.94,6.76,.4),(-5.72,-3.8,.4,5.8),(.92,-3.8,.35,5.82)]:
 box(x,y,.21,w,d,.42,'mint')
 for i in range(int(max(w,d)*5)):
  pct=i/(max(w,d)*5)-.5
  blob(x+(w if w>d else 0)*pct,y+(d if d>w else 0)*pct,.37,.23,.23,rand(.14,.25),sel('green'),5)
for y in [-6.9,-5.85,-4.8,-3.75,-2.7,-1.65,-.58]:
 x=5.42;blob(x,y,.75,.39,.4,.73,'cedar');blob(x,y,1.22,.29,.3,.83,'leaf')
for x,y in [(-4.82,-2),(-5.02,-5.75)]:
 rod((x,y,0),(x,y,2.58),.095,'bark',7,.065)
 for i in range(10):
  a=i*pi*.618;px=x+rand(.1,.88)*cos(a);py=y+rand(.12,.89)*sin(a);z=rand(2,3.5)
  rod((x,y,1.53),(px,py,z),.052,'bark',6,.024)
  blob(px,py,z,.65,.64,.65,sel('green'))
box(-1.48,-3.64,.14,3.22,.46,.18,'teak')
label('21',-1.48,-3.64,.953,1.63,'gold')
label('MANEUVERS',-1.48,-3.64,.418,.475,'chalk')
wall(6,-3.9,8.24,1.63,True)
wall(-6,-3.9,8.15,1.12,True)
group='Gatehouse'
wall(-3.87,-7.86,4.24,1.34)
wall(-1.58,-7.8,.37,2.61,False,'stone')
wall(.64,-7.8,.6,2.61,False,'stone')
wall(-.529,-7.8,1.76,.52,False,'stone')
arch(-.53,-7.82,1.77,1.21,False,True,.52)
wall(-1.74,-7.17,1.44,2.48,True,'stone')
wall(.92,-7.17,1.45,2.48,True,'stone')
for j in (-1,1):
 box(-.415+j*.793,-7.19,2.92,1.742,1.96,.14,'charcoal',0,j*.419)
 for l in range(10):box(-.415+j*.793,-8.074+l*.196,2.997,1.74,.036,.042,'metal',0,j*.419)
for x in [1.08,5.51]:
 box(x,-7.79,.95,.34,.38,1.9,'cream')
 box(x,-7.79,1.937,.395,.412,.091,'ivory')
 box(x,-7.79,2.14,.189,.191,.284,'lamp')
 box(x,-7.79,2.3,.253,.253,.068,'bronze')
for j in (-1,1):
 group='White_Gate_'+('L' if j<0 else 'R')
 for i in range(12):
  x=3.295+j*(i+.5)*.17;h=1.84+.52*cos(i*pi/11)
  box(x,-7.81,h/2,.167,.088,h,'ivory')
  box(x,-7.81,h,.173,.144,.087,'chalk',0,j*.365*sin(i*pi/11))
 box(3.295+j*1.03,-7.81,.11,2.05,.14,.13,'chalk')
group='Building_Exterior'
box(0,6.45,.093,11.94,13.08,.22,'grout')
tile(-5.97,5.97,-.07,12.98,.995,1.004,.21,'tile',False)
for j in range(2):box(3.33,-.18-j*.279,.066-j*.051,3.84,.288,.16-j*.093,'charcoal')
for x in [-5.81,-3.7,-1.59,1.11]:rod((x,.045,.22),(x,.045,3.17),.058,'chalk')
for i in range(48):box(-5.74+i*.146,.035,.626,.043,.054,.8,'ivory')
box(-2.31,.035,1.03,7.03,.128,.079,'wood')
box(-2.31,.035,.306,7.03,.111,.093,'chalk')
for x,w in [(-5.415,1.08),(-2.065,2.07),(1.975,1.86),(5.33,1.3)]:wall(x,1.045,w,2.8,False,'stone',.22)
for x in [-3.995,3.79]:
 arch(x,1.052,1.79,1.54,False,True,.577)
 wall(x,1.05,1.79,.36,False,'stone',.22)
arch(0,1.04,2.1,1.83,False,False,.23)
for j in (-1,1):
 group='Main_Entrance_Door_'+('L' if j==-1 else 'R')
 for k in range(4):
  x=j*(.946+.034*k);y=1.044-.298*k
  box(x,y,1.145,.064,.049,1.83,'chalk')
 for k in range(5):box(j*.996,.592,.29+.428*k,.069,.922,.062,'chalk',j*.107)
group='Building_Exterior'
for j in (-1,1):
 box(j*1.1,.588,3.46,2.37,1.633,.13,'teak',0,j*.34)
 box(j*1.1,.588,3.555,2.37,1.633,.087,'charcoal',0,j*.34)
 box(j*1.1,-.242,3.542,2.39,.09,.175,'ivory',0,j*.34)
 box(j*4.14,.588,3.133,3.9,1.64,.17,'charcoal')
 box(j*4.14,-.242,3.116,3.9,.092,.16,'ivory')
for j in [-1,1]:plant(j*1.5,.578,.23,.85)
group='Studio_Arcade'
for i in range(3):
 y=2.412+i*2.35
 arch(-5.865,y,1.72,1.536,True,True,.602)
 wall(-5.865,y,1.72,.373,True,z=.23)
 wall(-5.865,y-1.02,.325,2.745,True,z=.23)
 wall(-5.865,y+1.012,.304,2.745,True,z=.23)
 arch(-1.125,y,2.13,1.597,True,False,.23,'copper',.19)
 wall(-1.125,y-1.11,.356,2.72,True,z=.23)
wall(-1.125,8.23,.355,2.72,True,z=.23)
wall(-5.865,10.584,4.518,2.748,True,z=.23)
wall(5.875,6.97,11.875,2.18,True,z=.23)
wall(0,12.859,11.886,2.81,z=.23)
wall(0,10.64,4.44,2.45,True,z=.23)
for x,w in [(-4.08,3.57),(-.904,.424),(.954,.445),(4.228,3.23)]:wall(x,8.395,w,2.665,z=.23)
for x in [-1.705,.019,1.879]:
 arch(x,8.384,1.46,1.731,False,False,.233)
 if x==.019:box(x,8.389,1.2,1.29,.1,1.9,'linen')
group='Conference_Table'
box(-3.55,4.794,1.014,1.807,5.787,.109,'ivory')
for y in [2.347,4.78,7.186]:
 box(-3.55,y,.615,1.467,.183,.78,'wood')
 box(-3.55,y,.29,1.493,.206,.111,'bronze')
box(-3.55,4.794,1.075,.135,5.544,.019,'teak')
box(-3.55,8.26,2.17,1.63,.118,.891,'coal')
box(-3.55,8.192,2.17,1.537,.034,.809,'tv')
label('21',-3.55,8.162,2.17,.69,'gold')
def chair(x,y,rot,col):
 def piece(a,b,z,w,d,h,c,tilt=0):box(x+a*cos(rot)-b*sin(rot),y+a*sin(rot)+b*cos(rot),z,w,d,h,c,rot,tilt)
 for i in range(5):
  ang=i*pi*.4;px=x+cos(ang)*.312;py=y+sin(ang)*.312
  rod((x,y,.365),(px,py,.295),.021,'metal',6)
  rod((px,py,.233),(px,py,.296),.042,'coal',6)
 rod((x,y,.32),(x,y,.672),.056,'metal')
 piece(0,0,.686,.463,.519,.091,col)
 piece(.241,0,1.063,.091,.509,.701,col,.091)
 piece(.27,0,1.407,.135,.357,.143,col)
 for j in (-1,1):
  piece(.038,j*.261,.814,.058,.042,.205,'metal')
  piece(.017,j*.261,.941,.329,.071,.053,'coal')
def monitor(x,y,d,z=1.072):
 box(x,y,z+.015,.218,.275,.026,'charcoal')
 box(x,y,z+.182,.041,.072,.34,'metal')
 box(x,y,z+.362,.063,.615,.376,'coal')
 box(x+.034*d,y,z+.363,.014,.584,.343,'tv')
 box(x+.422*d,y,z+.025,.156,.416,.042,'charcoal')
 box(x+.421*d,y-.296*d,z+.022,.114,.066,.041,'metal')
for i in range(12):
 j=-1 if i<6 else 1;y=2.402+(i if i<6 else 11-i)*.956
 group='Chair_%02d'%(i+1)
 chair(-3.55+j*1.254,y,pi if j<0 else 0,'seat')
 group='Workstation_%02d'%(i+1)
 monitor(-3.55+j*.207,y,j)
group='Directors_Cabin'
arch(-3.47,12.696,2.245,1.36,False,True,.625)
box(-3.32,10.86,.94,2.77,1.026,.17,'teak')
box(-3.32,10.86,1.048,2.72,.99,.056,'ivory')
for j in [-1,1]:
 box(-3.32+j*1.137,10.86,.611,.385,.971,.744,'wood')
 box(-3.32+j*1.137,10.86,.262,.409,1.003,.072,'bronze')
box(-3.32,10.453,.656,2.13,.092,.522,'teak')
box(-3.43,10.65,1.454,.91,.087,.535,'charcoal')
box(-3.43,10.65,1.248,.108,.082,.328,'metal')
plant(-4.431,10.79,1.074,.454)
plant(-5.351,12.19,.23,1.38)
group='Director_Chair'
chair(-3.35,11.828,pi/2,'teak')
group='Meeting_Room'
arch(3.119,12.713,2.513,1.271,False,True,.599)
box(3.16,11.865,.593,4.226,1.05,.663,'linen')
box(5.22,10.719,.556,1,3.405,.654,'linen')
for j in range(4):
 box(1.682+j*1.002,12.271,1.079,.993,.286,.843,'cream')
 box(1.587+j*1.05,11.977,1.14,.491,.29,.52,'lemon',rand(-.19,.19))
for j in range(3):
 box(5.637,9.696+j*1.048,1.077,.26,1.028,.86,'cream')
 box(5.32,9.657+j*1.045,1.147,.339,.48,.485,'lemon',.071)
box(3.078,10.286,.755,2.12,1.018,.134,'ivory')
for j in [-1,1]:box(3.078+j*.862,10.286,.461,.132,.919,.421,'wood')
plant(.637,12.354,.23,1.155)
for i in range(2):
 group='Cane_Cabin_%02d'%(i+1)
 y=3.045+3.403*i;x=3.935
 def stave(a,b):return (x+1.676*cos((a+b)*pi/3),y+1.676*sin((a+b)*pi/3))
 for j in range(6):
  a=(j+.5)*pi/3;r=a+pi/2
  X=x+1.451*cos(a);Y=y+1.451*sin(a)
  xx,yy=stave(j,0)
  box(xx,yy,1.518,.117,.117,2.594,'cane',r)
  box(X,Y,2.742,1.711,.13,.149,'cane',r)
  box(X,Y,2.227,1.711,.118,.126,'cane',r)
  if j==3:
   for side in [-1,1]:rod((xx if side==-1 else stave(j,1)[0],yy if side==-1 else stave(j,1)[1],.23),(X,Y,2.205),.064,'cane')
   continue
  for h in range(10):box(X,Y,.27+h*.195,1.697,.036,.031,'wood',r)
  for k in range(16):
   f=(k-7.5)*.103
   box(X+f*cos(r),Y+f*sin(r),1.536,.042,.044,2.46,'cane',r)
  rod((xx,yy,.23),(*stave(j,1),2.227),.046,'cane',5)
 box(x-.071,y,1.035,1.035,1.492,.087,'ivory')
 for j in [-1,1]:box(x-.071,y+j*.641,.632,.901,.122,.775,'wood')
 monitor(x-.355,y,1)
 group='HR_Chair' if i==0 else 'Studio_Chair'
 chair(x+.804,y,0,'teak')
for x,y in [(-1.11,1.288),(-1.11,3.656),(-1.11,6.046),(-1.11,8.259),(5.549,1.826),(5.549,5.047),(5.549,7.869),(-5.205,10.059),(2.347,12.168)]:
 group='Practical_lights'
 rod((x,y,2.389),(x+.28,y,2.39),.032,'bronze')
 rod((x+.283,y,2.39),(x+.283,y,2.239),.055,'bronze')
 blob(x+.283,y,2.147,.076,.076,.099,'lamp',6)
def light(name,at,power,size,col,aim=None):
 src=bpy.data.lights.new(name,'AREA' if aim else 'POINT');src.energy=power;src.color=col
 if aim:src.shape='DISK';src.size=size
 else:src.shadow_soft_size=size
 obj=bpy.data.objects.new(name,src);s.collection.objects.link(obj);obj.location=at
 if aim:obj.rotation_euler=(Vector(aim)-obj.location).to_track_quat('-Z','Y').to_euler()
light('Morning',(-12,-13,21),8600,8,(1,.8,.59),(0,2,0))
light('Sky',(11,-5,14),3240,10,(.83,.89,1),(0,2,0))
light('Rim',(2,13,14),4500,7,(1,.78,.54),(0,3,0))
for x,y in [(3.993,3.047),(3.993,6.449),(-3.18,2.702),(-3.188,6.664),(-3.7,10.39),(3.379,10.314),(.137,5.88),(.137,-.28)]:light('Pendant',(x,y,2.87),48,.43,(1,.538,.211))
for k,(V,F,C) in batches.items():
 mesh=bpy.data.meshes.new(k);mesh.from_pydata(V,[],F)
 ix={}
 for c in C:
  if c not in ix:ix[c]=len(ix);mesh.materials.append(matlib[c])
 mesh.polygons.foreach_set('material_index',[ix[c] for c in C])
 mesh.update()
 ob=bpy.data.objects.new(k,mesh);s.collection.objects.link(ob)
 if k.startswith(('Chair','Director','HR_Chair','Meeting','Conference','Workstation','Plinth')):
  b=ob.modifiers.new('Soft edges','BEVEL');b.segments=2;b.width=.017;b.limit_method='ANGLE'
s.world=bpy.data.worlds.new('Studio skylight');s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.43,.41,.4,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.71
s.render.engine='CYCLES';s.cycles.use_denoising=False;s.cycles.max_bounces=3;s.cycles.diffuse_bounces=2;s.cycles.samples=64
s.render.film_transparent=True;s.render.resolution_percentage=100
s.render.resolution_x=1440;s.render.resolution_y=1152
s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
s.render.use_persistent_data=True
s.view_settings.look='AgX - Medium High Contrast'
cam=bpy.data.cameras.new('Axonometric');cam.type='ORTHO'
camera=bpy.data.objects.new('Orbit camera',cam);s.collection.objects.link(camera);s.camera=camera
target=Vector((0,2.5,1.06))
pins=[(3.38,-7.776,2.388),(-1.94,-4.06,1.249),(.135,.12,3.594),(-.51,3.237,2.117),(.179,6.34,1.412),(-3.218,10.782,1.738),(3.552,10.617,1.717),(4.007,4.074,2.364),(-3.522,4.558,1.695)]
def orbit(angle):
 a=radians(angle);cam.ortho_scale=26.85
 camera.location=target+Vector((26*sin(a),-26*cos(a),31))
 camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
 bpy.context.view_layer.update()
 arr=[]
 for i,pt in enumerate(pins):
  v=world_to_camera_view(s,camera,Vector(pt))
  arr.append([i,round(v.x*100,3),round((1-v.y)*100,3)])
 return arr
if __name__=='__main__':
 path=p+'/dist/model/'
 os.makedirs(path,exist_ok=True)
 coords=[orbit(50+i*10) for i in range(36)]
 orbit(50)
 open('src/pins.js','w').write('export const angles='+json.dumps(coords,separators=(',',':'))+'\nexport const pinPositions=angles[0]\n')
 if os.getenv('DRAFT'):
  s.cycles.samples=3;s.render.resolution_percentage=62
  s.render.filepath='/tmp/draft.png';bpy.ops.render.render(write_still=True)
 else:
  bpy.context.preferences.filepaths.save_version=0
  bpy.ops.wm.save_as_mainfile(filepath=path+'Studio.blend',compress=True)
  bpy.ops.export_scene.gltf(filepath=path+'Studio.glb',export_format='GLB',export_yup=True,export_apply=False,export_normals=True)
  s.render.filepath='/tmp/studio00.png';bpy.ops.render.render(write_still=True)
  s.cycles.samples=12;s.render.resolution_percentage=63
  for j in range(1,36):
   orbit(50+j*10)
   s.render.filepath='/tmp/studio%02d.png'%j;bpy.ops.render.render(write_still=True)
