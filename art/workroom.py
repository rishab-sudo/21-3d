import bpy,math
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
import json
s=bpy.context.scene
camera=s.camera
target=Vector((-3.55,4.794,1.036))
a=math.radians(14)
camera.location=target+Vector((10*math.sin(a),-10*math.cos(a),31))
camera.rotation_euler=(target-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.ortho_scale=11.72
s.render.resolution_x=1280;s.render.resolution_y=1280;s.render.resolution_percentage=100
s.cycles.samples=34
bpy.context.view_layer.update()
seats=[]
for i in range(12):
 v=world_to_camera_view(s,camera,Vector((-3.55+(-1 if i<6 else 1)*1.254,2.402+(i if i<6 else 11-i)*.956,1.03)))
 seats.append([round(v.x,5),round(1-v.y,5)])
open('src/seats.js','w').write('export const positions='+json.dumps(seats)+'\n')
s.render.filepath='/tmp/table.png'
bpy.ops.render.render(write_still=True)
