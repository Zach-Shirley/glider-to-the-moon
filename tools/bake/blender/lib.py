# Shared helpers: scene, camera, materials, simple rounded shapes. Metres; craft flies to +x; camera on the -y side.
import bpy, math, os, sys
import numpy as np
from mathutils import Vector, Matrix
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..'))
OUT=os.path.join(ROOT,'.tmp','raw'); os.makedirs(OUT,exist_ok=True)
pi=math.pi; _m={}
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
def setup(elev=18,azim=14,w=1024,h=640,ppm=100,center=(0,0,0),samples=12,level=False,transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear()
    s=bpy.context.scene; r=s.render; r.engine='BLENDER_EEVEE' if 'BLENDER_EEVEE' in [i.identifier for i in r.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
    s.eevee.taa_render_samples=samples; r.film_transparent=transparent; r.threads_mode='FIXED'; r.threads=2
    r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA' if transparent else 'RGB'; r.image_settings.compression=30
    s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    r.resolution_x=w; r.resolution_y=h; r.resolution_percentage=100
    cam=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); s.collection.objects.link(cam); s.camera=cam
    view(elev,azim,w,h,ppm,center,level)
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True; nt=wd.node_tree; bg=nt.nodes['Background']
    tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); cr=nt.nodes.new('ShaderNodeValToRGB'); mr=nt.nodes.new('ShaderNodeMapRange')
    mr.inputs[1].default_value=-1; nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],mr.inputs[0]); nt.links.new(mr.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],bg.inputs[0])
    e=cr.color_ramp.elements; e[0].color=(*lin('5a4038'),1); e[1].color=(*lin('8fb2dc'),1); q=e.new(.5); q.color=(*lin('ffd9a8'),1); q=e.new(.44); q.color=(*lin('7a5a48'),1)
    bg.inputs[1].default_value=.75
    sun((-.55,-.75,1.0),3.0,'fff0d4',6); sun((.9,-.5,.25),.5,'a9c4ff',20); sun((.1,1,.7),1.0,'ffc890',10)
    return s
def sun(d,p,c,ang=5):
    l=bpy.data.lights.new('sun','SUN'); l.energy=p; l.color=lin(c); l.angle=math.radians(ang); o=bpy.data.objects.new('sun',l); bpy.context.scene.collection.objects.link(o)
    o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler(); return o
V={}
def view(elev,azim,w,h,ppm,center=(0,0,0),level=False):
    e,a=math.radians(elev),math.radians(azim); d=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e)))
    R=Vector((math.cos(a),math.sin(a),0)); U=d.cross(R)
    if level: X=Vector((1,0,0)); R=(X-d*X.dot(d)).normalized(); U=d.cross(R)
    cam=bpy.context.scene.camera
    cam.matrix_world=Matrix.Translation(Vector(center)+d*60)@Matrix((R,U,d)).transposed().to_4x4()
    cam.data.type='ORTHO'; cam.data.ortho_scale=max(w,h)/ppm; cam.data.clip_end=300
    s=bpy.context.scene.render; s.resolution_x=w; s.resolution_y=h; V.update(R=R,U=U,c=Vector(center),ppm=ppm)
def px(p):
    q=Vector(p)-V['c']; return [round(q.dot(V['R'])*V['ppm'],1),round(-q.dot(V['U'])*V['ppm'],1)]
def clear():
    for o in list(bpy.data.objects):
        if o.type not in('CAMERA',) and not o.name.startswith('sun'): bpy.data.objects.remove(o)
    for m in list(bpy.data.meshes):
        if not m.users: bpy.data.meshes.remove(m)
    for m in list(bpy.data.curves):
        if not m.users: bpy.data.curves.remove(m)
def render(name):
    bpy.context.scene.render.filepath=os.path.join(OUT,name+'.png'); bpy.ops.render.render(write_still=True)
# ---- materials: flat colour with broad soft variation and contact darkening
NSC=[1.0] # texture size: smaller for big objects
def mat(col,col2=None,rough=.7,metal=0,glow=0,alpha=1,scale=1.6,stretch=(1,1,1),kind=''):
    k=(col,col2,rough,metal,glow,alpha,scale,stretch,kind,NSC[0])
    if k in _m: return _m[k]
    m=bpy.data.materials.new('m'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']
    c1=lin(col); c2=lin(col2) if col2 else [x*.62 for x in c1]
    tc=N.new('ShaderNodeTexCoord'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch
    nz=N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=scale*NSC[0]; nz.inputs['Detail'].default_value=2
    rp=N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.36; rp.color_ramp.elements[1].position=.62
    rp.color_ramp.elements[0].color=(*c2,1); rp.color_ramp.elements[1].color=(*c1,1)
    L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],nz.inputs['Vector']); L.new(nz.outputs[0],rp.inputs[0]); out=rp.outputs[0]
    ao=N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.5; ao.samples=8
    mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.75
    cr=N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(.12,.07,.12,1); cr.color_ramp.elements[1].position=.85
    L.new(ao.outputs['AO'],cr.inputs[0]); L.new(out,mx.inputs[6]); L.new(cr.outputs[0],mx.inputs[7]); out=mx.outputs[2]
    L.new(out,b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if glow: b.inputs['Emission Color'].default_value=(*c1,1); b.inputs['Emission Strength'].default_value=glow
    if alpha<1: b.inputs['Alpha'].default_value=alpha; m.surface_render_method='BLENDED'
    _m[k]=m; return m
def wood(c='b98352',c2=None,ax=0): s=[5,5,5]; s[ax]=.7; return mat(c,c2 or None,.75,scale=1.4,stretch=tuple(s))
def cloth(c,c2=None): return mat(c,c2,.95,scale=1.1)
def metal(c,c2=None,r=.38): return mat(c,c2,r,.55,scale=1.2)
def glow(c,s=2.2):
    # keep the colour: past about 1.3 the picture clips to white
    k=('glow',c,s,NSC[0])
    if k in _m: return _m[k]
    m=mat(c,c,.6,glow=1,scale=1.61+s*.0001); b=m.node_tree.nodes['Principled BSDF']; m.node_tree.links.remove(b.inputs['Base Color'].links[0]); b.inputs['Base Color'].default_value=(*[x*.12 for x in lin(c)],1); b.inputs['Emission Strength'].default_value=min(s,1.0) if s<1 else 1+.05*min(s,6); _m[k]=m; return m
# ---- geometry
def obj(verts,faces,m,smooth=True,bevel=0,seg=2,solid=0,sub=0,angle=40):
    me=bpy.data.meshes.new('g'); me.from_pydata([tuple(map(float,v)) for v in verts],[],[tuple(f) for f in faces]); me.update()
    o=bpy.data.objects.new('g',me); bpy.context.scene.collection.objects.link(o)
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
    for x in (m if isinstance(m,(list,tuple)) else [m]): me.materials.append(x)
    if solid: q=o.modifiers.new('s','SOLIDIFY'); q.thickness=solid; q.offset=0
    if bevel: q=o.modifiers.new('b','BEVEL'); q.width=bevel; q.segments=seg; q.limit_method='ANGLE'; q.angle_limit=math.radians(35)
    if sub: q=o.modifiers.new('u','SUBSURF'); q.levels=q.render_levels=sub
    if smooth:
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        me.set_sharp_from_angle(angle=math.radians(angle)) if hasattr(me,'set_sharp_from_angle') else None
    return o
def rot(p,r):
    return Matrix.Rotation(r[2],3,'Z')@Matrix.Rotation(r[1],3,'Y')@Matrix.Rotation(r[0],3,'X')@Vector(p)
def box(c,s,m,r=(0,0,0),b=.03,taper=1):
    x,y,z=[v/2 for v in s]; v=[]
    for k in(-1,1):
        t=taper if k>0 else 1
        for i,j in((-1,-1),(1,-1),(1,1),(-1,1)): v.append(Vector(c)+rot((i*x*t,j*y*t,k*z),r))
    return obj(v,[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,bevel=min(b,min(s)*.45),smooth=True)
def beam(a,b,w,m,h=None,bev=.015):
    a,b=Vector(a),Vector(b); d=b-a; q=d.to_track_quat('X','Z'); L=d.length; h=h or w; v=[]
    for i in(0,L):
        for j,k in((-1,-1),(1,-1),(1,1),(-1,1)): v.append(a+q@Vector((i,j*w/2,k*h/2)))
    return obj(v,[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,bevel=min(bev,w*.4,h*.4))
def tube(pts,r,m,cyc=False,rad=None):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3; c.use_fill_caps=True
    s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1); s.points[i].radius=rad[i] if rad else 1
    s.use_cyclic_u=cyc; s.use_smooth=True; o=bpy.data.objects.new('c',c); c.materials.append(m); bpy.context.scene.collection.objects.link(o); return o
def smoothp(pts,n=8):
    P=[Vector(p) for p in pts]; P=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; o=[]
    for i in range(1,len(P)-2):
        a,b,c,d=P[i-1:i+3]
        for k in range(n): t=k/n; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return o+[P[-2]]
def lathe(prof,m,o=(0,0,0),axis='z',n=28,caps=True,r=(0,0,0),arc=None):
    """prof: (radius, along-axis) pairs."""
    v=[];f=[];A={'z':lambda a,ra,h:(ra*math.cos(a),ra*math.sin(a),h),'x':lambda a,ra,h:(h,ra*math.cos(a),ra*math.sin(a)),'y':lambda a,ra,h:(ra*math.cos(a),h,ra*math.sin(a))}[axis]
    for ra,h in prof:
        for k in range(n): v.append(Vector(o)+rot(A(2*pi*k/n,max(ra,1e-4),h),r))
    for i in range(len(prof)-1):
        for k in range(n): a=i*n+k;b=i*n+(k+1)%n; f.append((a,b,b+n,a+n))
    if caps: f+= [tuple(range(n)),tuple(range((len(prof)-1)*n,len(prof)*n))]
    return obj(v,f,m)
def cyl(a,b,r,m,r2=None,n=20,bev=.02):
    a,b=Vector(a),Vector(b); d=b-a; q=d.to_track_quat('Z','Y'); r2=r if r2 is None else r2; v=[]
    for h,ra in((0,r),(d.length,r2)):
        for k in range(n): v.append(a+q@Vector((ra*math.cos(2*pi*k/n),ra*math.sin(2*pi*k/n),h)))
    return obj(v,[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)]+[tuple(range(n)),tuple(range(n,2*n))],m,bevel=min(bev,r*.4))
def ball(c,r,m,s=(1,1,1),ro=(0,0,0),n=20):
    v=[];f=[];h=n//2
    for i in range(h+1):
        t=pi*i/h
        for k in range(n): a=2*pi*k/n; v.append(Vector(c)+rot((r*s[0]*math.sin(t)*math.cos(a),r*s[1]*math.sin(t)*math.sin(a),r*s[2]*math.cos(t)),ro))
    for i in range(h):
        for k in range(n): a=i*n+k;b=i*n+(k+1)%n; f.append((a,b,b+n,a+n))
    o=obj(v,f,m,angle=180); return o
def ring(c,R,r,m,axis='y',n=28,s=(1,1)):
    P=[]
    for k in range(n):
        a=2*pi*k/n; u,w=R*s[0]*math.cos(a),R*s[1]*math.sin(a)
        P.append(Vector(c)+Vector({'y':(u,0,w),'x':(0,u,w),'z':(u,w,0)}[axis]))
    return tube(P,r,m,True)
def loft(secs,m,n=32,pow_=2.4,sub=6):
    """secs: (x, zc, half width y, half height z). Smoothly interpolated hull along x. Returns f(x)->section."""
    S=[Vector((a[0],a[1],a[2])) for a in secs]; H=[a[3] for a in secs]
    xs=np.array([a[0] for a in secs]); T=smoothp([Vector((a[1],a[2],a[3])) for a in secs],sub); X=[v.x for v in smoothp([Vector((a[0],0,0)) for a in secs],sub)]
    v=[];f=[]
    for x,q in zip(X,T):
        for k in range(n):
            a=2*pi*k/n; c,s=math.cos(a),math.sin(a); e=2/pow_
            v.append((x,max(q.y,.004)*math.copysign(abs(c)**e,c),q.x+max(q.z,.004)*math.copysign(abs(s)**e,s)))
    M=len(X)
    for i in range(M-1):
        for k in range(n): a=i*n+k;b=i*n+(k+1)%n; f.append((a,b,b+n,a+n))
    f+=[tuple(range(n)),tuple(range((M-1)*n,M*n))]; obj(v,f,m,angle=50)
    def at(x): 
        o=np.argsort(X); g=lambda j:float(np.interp(x,np.array(X)[o],np.array([t[j] for t in T])[o])); return g(0),g(1),g(2)
    at.pow=pow_; return at
def band(at,x,m,r=.035,grow=1.02,n=32):
    zc,ry,rz=at(x); e=2/at.pow; P=[]
    for k in range(n): a=2*pi*k/n; c,s=math.cos(a),math.sin(a); P.append((x,grow*ry*math.copysign(abs(c)**e,c),zc+grow*rz*math.copysign(abs(s)**e,s)))
    return tube(P,r,m,True)
def onhull(at,x,ang,grow=1.0):
    """point on the camera side; ang 0 = straight at the camera, +up (degrees)"""
    zc,ry,rz=at(x); a=math.radians(ang); c,s=math.cos(a),math.sin(a); e=2/at.pow
    return Vector((x,-grow*ry*abs(c)**e,zc+grow*rz*math.copysign(abs(s)**e,s)))
def rivets(pts,r,m):
    for p in pts: ball(p,r,m,n=8)
def star(c,R,m,th=.03,k=5,inner=.45,plane='xz',ro=0):
    v=[]
    for s in(-1,1):
        for i in range(2*k):
            a=pi/2+ro+pi*i/k; q=R*(1 if i%2==0 else inner); u,w=q*math.cos(a),q*math.sin(a)
            v.append(Vector(c)+(Vector((u,s*th/2,w)) if plane=='xz' else Vector((u,w,s*th/2))))
    n=2*k; return obj(v,[tuple(range(n)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],m,smooth=False)
