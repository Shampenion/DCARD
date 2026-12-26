"""Запуск у Blender через --background --factory-startup --python tools/olympus.py."""
import bpy
from math import sin, cos, tau, radians
from mathutils import Vector
from pathlib import Path

if not bpy.app.background:
    raise RuntimeError("Запускайте лише у фоновому режимі")
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.max_bounces = 3
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 94
scene.world = bpy.data.worlds.new('Sky')
scene.world.color = (.26,.33,.47)
out = Path(__file__).resolve().parents[1]/'assets'/'olympus'
out.mkdir(exist_ok=True,parents=True)

def metal(name,rgb,metallic=.84,rough=.34):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=(*rgb,1)
    shader.inputs['Metallic'].default_value=metallic
    shader.inputs['Roughness'].default_value=rough
    return m

gold=metal('Gold',(.94,.52,.15))
brass=metal('Bronze',(.43,.19,.065))
teal=metal('Patina',(.022,.13,.115),.42)
stone=metal('Basalt',(.028,.042,.059),.3,.42)

def finish(material,bevel=0):
    obj=bpy.context.object
    obj.data.materials.append(material)
    if bevel:
        mod=obj.modifiers.new('Bevel','BEVEL')
        mod.width=bevel
        mod.segments=3
    return obj

def rim(radius,width,z,material):
    bpy.ops.mesh.primitive_torus_add(major_radius=radius,minor_radius=width,major_segments=128,minor_segments=12,location=(0,0,z))
    finish(material)
    bpy.ops.object.shade_smooth()

def relief(radius,z,length,width,height,count,material,angle=0):
    for i in range(count):
        a=tau*i/count
        bpy.ops.mesh.primitive_cube_add(size=1,location=(radius*cos(a),radius*sin(a),z),rotation=(0,0,a+angle))
        bpy.context.object.dimensions=(length,width,height)
        bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
        finish(material,min(width,height)*.23)

def aim(obj):
    obj.rotation_euler=(-obj.location).to_track_quat('-Z','Y').to_euler()

for pos,power,size,color in [((-2,3,3),450,2.2,(1,.81,.55)),((2,-3,2),230,1.1,(1,.6,.29)),((3,2,1),290,1.5,(.36,.64,1))]:
    bpy.ops.object.light_add(type='AREA',location=pos)
    light=bpy.context.object
    light.data.energy=power
    light.data.size=size
    light.data.color=color
    aim(light)
bpy.ops.object.camera_add(location=(0,0,5))
cam=scene.camera=bpy.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=2
def render(name,w,h):
    scene.render.resolution_x=w
    scene.render.resolution_y=h
    scene.render.filepath=str(out/(name+'.webp'))
    bpy.ops.render.render(write_still=True)

rim(.856,.106,0,brass)
rim(.956,.029,.05,gold)
rim(.760,.034,.052,gold)
rim(.85,.061,.075,teal)
relief(.855,.126,.117,.042,.046,64,brass,.35)
relief(.859,.149,.142,.142,.074,8,gold,.785)
relief(.859,.189,.087,.087,.049,8,teal,.785)
render('diadem',320,320)

for obj in list(scene.objects):
    if obj.type=='MESH':
        bpy.data.objects.remove(obj,do_unlink=True)
for z,r,h,mat in [(-.065,.99,.034,stone),(-.043,.975,.009,gold),(-.01,.963,.061,stone),(.026,.981,.014,brass),(.043,.988,.021,stone),(.056,.967,.009,brass),(.064,.94,.012,stone)]:
    bpy.ops.mesh.primitive_cylinder_add(vertices=160,radius=r,depth=h,location=(0,0,z))
    finish(mat,.004)
for r in [.93,.89,.82,.81,.68]:
    rim(r,.004,.072,gold)
relief(.963,-.008,.009,.026,.026,96,brass)
relief(.862,.073,.027,.027,.009,128,gold,.785)
cam.location=(0,-6,.93)
aim(cam)
render('dais',1400,336)
