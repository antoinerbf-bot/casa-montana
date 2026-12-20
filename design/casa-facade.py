"""Casa Montana exterior: photogrammetric-style 2.5D relief, not a measured building model.
Uses the original client-supplied storefront photograph, with hand-authored depth zones.
Run: blender -b --python casa-facade.py -- SOURCE_IMAGE OUTPUT_DIR
"""
import bpy, math, sys, os
from mathutils import Vector
from math import exp
args=sys.argv[sys.argv.index('--')+1:]
source, out=args[:2]
os.makedirs(out,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
# Scene is photographed approximately front-on. Relief preserves projection perspective.
camera_distance=6.0
def soft_rect(u,v,a,b,c,d,edge=.025):
    def smooth(x):
        x=max(0.,min(1.,x));return x*x*(3-2*x)
    return smooth((u-a)/edge)*smooth((b-u)/edge)*smooth((v-c)/edge)*smooth((d-v)/edge)
def depth(u,v):
    # v originates at the bottom. The entrance is recessed; the awnings,
    # terrace furniture and foreground foliage project toward the viewer.
    z=0.05
    z-=0.20*soft_rect(u,v,.08,.96,.30,.57)
    z+=0.35*soft_rect(u,v,.02,.99,.55,.75,.05)
    z+=0.27*soft_rect(u,v,.70,1.02,.15,.40,.05)
    z+=.20*soft_rect(u,v,.0,.21,.22,.37,.05)
    z+=.25*soft_rect(u,v,.75,1.03,.75,1.04,.05)
    return z
nx,ny=100,150
verts=[];uv=[];faces=[]
for j in range(ny+1):
    for i in range(nx+1):
        u=i/nx;v=j/ny;z=depth(u,v)
        f=(camera_distance-z)/camera_distance
        verts.append(((u-.5)*4*f,(v-.5)*6*f,z));uv.append((u,v))
for j in range(ny):
    for i in range(nx):
        a=j*(nx+1)+i;faces.append((a,a+1,a+nx+2,a+nx+1))
mesh=bpy.data.meshes.new('Photographic facade relief');mesh.from_pydata(verts,[],faces);mesh.update()
layer=mesh.uv_layers.new(name='Original perspective')
for p in mesh.polygons:
    for l in p.loop_indices:layer.data[l].uv=uv[mesh.loops[l].vertex_index]
obj=bpy.data.objects.new('Original Casa Montana photograph — relief',mesh);bpy.context.collection.objects.link(obj)
mat=bpy.data.materials.new('Original storefront photograph');mat.use_nodes=True
n=mat.node_tree.nodes;n.clear()
tex=n.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(os.path.abspath(source));tex.image.pack();tex.extension='EXTEND'
em=n.new('ShaderNodeEmission');em.inputs['Strength'].default_value=1
output=n.new('ShaderNodeOutputMaterial');mat.node_tree.links.new(tex.outputs['Color'],em.inputs['Color']);mat.node_tree.links.new(em.outputs['Emission'],output.inputs['Surface'])
obj.data.materials.append(mat)
# Camera is transformed away from the photographic projection to expose gentle real relief.
bpy.ops.object.camera_add(location=(0.10,0.025,camera_distance))
cam=bpy.context.object;cam.name='Casa — approach camera'
cam.rotation_euler=(-math.atan2(cam.location.y,cam.location.z), math.atan2(cam.location.x,cam.location.z), 0)
cam.data.type='PERSP';cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=24;cam.data.lens=25.8
scene=bpy.context.scene;scene.camera=cam
scene.render.engine='CYCLES';scene.cycles.samples=4;scene.cycles.use_denoising=False
scene.render.resolution_x=1000;scene.render.resolution_y=1500;scene.render.resolution_percentage=100
scene.world.color=(0.025,0.025,0.025)
scene.view_settings.view_transform='Standard';scene.view_settings.look='None'
scene.render.image_settings.file_format='PNG';scene.render.filepath=os.path.join(out,'facade-relief.png')
scene.render.film_transparent=False
# Retain an editable 3-second camera approach in the .blend for further use.
scene.frame_start=1;scene.frame_end=72;scene.render.fps=24
for frame,x,z in [(1,.10,6.0),(36,0.02,5.84),(72,-.05,5.65)]:
    scene.frame_set(frame);cam.location=(x,.025,z)
    cam.rotation_euler=(-math.atan2(cam.location.y,cam.location.z), math.atan2(cam.location.x,cam.location.z), 0)
    cam.keyframe_insert(data_path='location');cam.keyframe_insert(data_path='rotation_euler')
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(out,'casa-facade-relief.blend'))
bpy.ops.render.render(write_still=True)
