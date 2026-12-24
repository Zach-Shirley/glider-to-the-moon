# The workshop, five stages of the same room. blender -b -t 2 -P hangar.py -- 1 2 ... [w]
import sys,os,random; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib; from lib import *
import props; from props import win,ROPE,GO,IR,W1,W2,tree,WIN
A=sys.argv[sys.argv.index('--')+1:]; WID=int(A[1]) if len(A)>1 else 1920
def lamp(p,e,c,r=.5):
    l=bpy.data.lights.new('sunp','POINT'); l.energy=e; l.color=lin(c); l.shadow_soft_size=r; o=bpy.data.objects.new('lp',l); o.location=p; bpy.context.scene.collection.objects.link(o)
def spot(p,t,e,c,a=70):
    l=bpy.data.lights.new('sp','SPOT'); l.energy=e; l.color=lin(c); l.spot_size=math.radians(a); l.spot_blend=.8; l.shadow_soft_size=.6; o=bpy.data.objects.new('lp',l); o.location=p; o.rotation_euler=(Vector(p)-Vector(t)).to_track_quat('Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def hang(x,y,z,go):
    tube([(x,y,z+.3),(x,y,7.6)],.025,IR()); lathe([(.12,.32),(.2,.2),(.55,-.08),(.5,-.08),(.1,.16)],mat('2f6a68','1f4a4c',.5),(x,y,z),'z',24); ball((x,y,z-.04),.17,glow('ffe0a0',6))
def crate(x,y,z,s,m,fill=None):
    for i in range(3): box((x,y-s*.42,z+s*(.17+.3*i)),(s,.05,s*.25),m,b=.02); box((x+s*.48,y,z+s*(.17+.3*i)),(.05,s*.84,s*.25),m,b=.02)
    box((x,y,z+s*.4),(s*.92,s*.78,s*.75),mat('4a2f20')); q=random.Random(int(x*50))
    if fill: [ball((x+q.uniform(-.38,.38)*s,y+q.uniform(-.3,.3)*s,z+s*.86),s*.13,fill,n=10) for _ in range(16)]
def tool(x,z,k):
    y=4.72; h=W1(); m=metal('b4bfca','7e8b9b')
    if k==0: beam((x,y,z),(x,y,z-.7),.08,h); box((x,y,z),(.36,.1,.15),m,b=.03)
    if k==1: ring((x,y,z),.13,.05,m); beam((x,y,z-.12),(x,y,z-.8),.09,m); 
    if k==2: obj([(x-.1,y,z),(x+.12,y,z),(x+.22,y,z-.8),(x-.02,y,z-.8)],[(0,1,2,3)],m,solid=.03); box((x+.02,y,z+.1),(.3,.08,.22),h)
    if k==3: beam((x,y,z),(x,y,z-.75),.05,m); beam((x,y,z+.02),(x,y,z-.25),.11,mat('c8473a'))
    if k==4: ring((x,y,z-.3),.3,.05,ROPE()); ring((x+.02,y-.05,z-.33),.27,.05,ROPE())
def hangar(n):
    go,ir,w1,w2=GO(),IR(),W1(),W2(); R=random.Random(4)
    wall=wood('8a5238','633526',2) if n<4 else wood('8a4a3c','5f2e2a',2); fl=wood('9c6a42','6f4429',0)
    for i in range(30): box((-10+i*.5+.25,5,3.9),(.47,.14,8),wall,b=.02)          # back wall
    for i in range(30): box((-9.4,-7+i*.5,3.9),(.14,.47,8),wall,b=.02)             # left wall
    for i in range(24): box((0,-7+i*.52,-.08),(24,.5,.16),fl,b=.02)
    for i in range(26): box((0,-7.5+i*.52,8.05),(24,.49,.12),w2,b=.02)                # ceiling
    for z in(.35,3.9,7.3): box((-2.5,4.86,z),(15,.2,.26),w2,b=.04)
    for x in(-8.9,-4.2,.6,4.9): box((x,4.8,3.9),(.36,.3,8),w2,b=.05)
    for x in(-8.9,-4.2,.6,4.9): beam((x,5,7.5),(x,-7,7.5),.32,w2); beam((x,4.8,6.0),(x,3.3,7.4),.2,w2)
    # doors at the right: sky, hills and one leaf standing open
    sky=bpy.data.materials.new('sky'); sky.use_nodes=True; nt=sky.node_tree; N=nt.nodes; N.remove(N['Principled BSDF']); e=N.new('ShaderNodeEmission'); g=N.new('ShaderNodeValToRGB'); tc=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); nz=N.new('ShaderNodeTexNoise'); mt=N.new('ShaderNodeMath'); mt.operation='MULTIPLY_ADD'
    mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.5,1.5,6); L=nt.links; L.new(tc.outputs['Generated'],mp.inputs[0]); L.new(mp.outputs[0],nz.inputs['Vector']); nz.inputs['Scale'].default_value=2; L.new(tc.outputs['Generated'],s.inputs[0]); L.new(nz.outputs[0],mt.inputs[0]); mt.inputs[1].default_value=.22; L.new(s.outputs[2],mt.inputs[2]); L.new(mt.outputs[0],g.inputs[0]); L.new(g.outputs[0],e.inputs[0]); L.new(e.outputs[0],N['Material Output'].inputs[0])
    C={1:('ffe9b8','f7c58a','9cc4c4'),2:('ffe0a0','f4a860','7fb4b4'),3:('ffc27a','ee7a50','8a4a68'),4:('f0b89a','a06a90','3c4a78'),5:('ffd9c0','8f7ac0','232a5e')}[n]; el=g.color_ramp.elements
    el[0].position=.22; el[0].color=(*lin(C[0]),1); el[1].position=.95; el[1].color=(*lin(C[2]),1); q=el.new(.5); q.color=(*lin(C[1]),1)
    obj([(5.2,12,-1),(24,12,-1),(24,12,12),(5.2,12,12)],[(0,1,2,3)],sky,smooth=False)
    hc=['a9b56a','8a9c74','a85a4a','5a5a86','6a6aa8'][n-1]; ball((13,11,-2.2),5,mat(hc,None,.95),(1.7,.2,.75)); ball((8,10.5,-2.6),4,mat(hc,None,.95),(1.6,.2,.8)); box((14,2,-.3),(18,18,.2),mat(['8fa052','8a9c60','b86a48','4a5278','5a62a0'][n-1],None,.95))
    if n==5: ball((9.7,11,6.4),.9,glow('fff4d0',1.6)); [star((R.uniform(6,14),11,R.uniform(4.5,8)),.07,glow('fff4d0',3),.02,4,.3) for _ in range(14)]
    box((5.15,4.6,3.9),(.4,.5,8),w2,b=.06); box((9,4.6,7.6),(8,.5,.6),w2,b=.06)
    for i in range(4): box((5.35+.09*i,4.2-.46*i,3.6),(.1,.46,7.0),wood('b5503a','85342a',2),(0,0,.2),.02)
    # bench along the back wall
    for x in(-8,-5.2,-2.6): 
        for y in(3.6,4.6): beam((x,y,0),(x,y,1.5),.18,w2)
    box((-5.3,4.05,1.58),(6.4,1.4,.18),w1,b=.04); box((-5.3,4.1,.5),(6.1,1.2,.1),w2)
    for i in range(9): tool(-7.9+i*.62,3.9-.12*(i%2),i%5)
    box((-3.0,4.7,3.3),(.1,.1,.1),w2)
    lathe([(.22,0),(.26,.35)],mat('b4bfc2','838f94'),(-7.6,3.9,1.68),'z',16); [beam((-7.6+.05*i,3.9,1.9),(-7.75+.14*i,3.9,2.5),.03,[w1,mat('c8473a'),mat('4d8fb0')][i]) for i in range(3)]
    crate(-7.9,2.2,0,1.0,w1,mat('d8402f','a32a20')); crate(-8.2,.6,0,1.1,w1,mat('d8402f','a32a20') if n<3 else None); crate(-7.8,2.3,.95,.7,w1)
    win(-6.6,5.3,1.4,1.5,4.75,w2); lathe([(.5,0),(.62,.5),(.62,.55)],w1,(3.9,3.9,0),'z',18); [beam((3.9+.1*i,3.9,.3),(3.7+.22*i,3.9,2.0),.06,[w1,ROPE(),w2][i%3]) for i in range(4)]
    # turntable for the craft
    lathe([(3.5,0),(3.5,.97),(3.9,1.01),(3.9,1.19),(3.8,1.23)],w2,(-.2,.6,0),'z',56); [beam((-.2+3.55*math.cos(a),.6+3.55*math.sin(a),0),(-.2+3.55*math.cos(a),.6+3.55*math.sin(a),1.01),.2,w1) for a in np.linspace(0,2*pi,19)[:-1]]; lathe([(3.5,1.23),(3.5,1.27)],w1,(-.2,.6,0),'z',56); ring((-.2,.6,1.25),3.6,.05,go if n>1 else ROPE(),'z',56)
    for x in(-6.3,-2.2,2.3): hang(x,1.6,5.7,go)
    bunt=[cloth(c) for c in('d8402f','f4e3bd','4d8fb0','e8b23c')]
    P=smoothp([(-8.8,4.4,6.6),(-6.5,4.3,6.1),(-4.2,4.5,6.8)],8)+smoothp([(-4.2,4.5,6.8),(-1.8,4.3,6.1),(.6,4.5,6.8)],8)+smoothp([(.6,4.5,6.8),(2.8,4.3,6.1),(4.9,4.5,6.8)],8); tube(P,.02,ROPE())
    for i,p in enumerate(P): 
        if i%2==0: obj([p+Vector((-.14,0,0)),p+Vector((.14,0,0)),p+Vector((0,-.03,-.36))],[(0,1,2)],bunt[i//2%4],solid=.02)
    if n>=2: # rolls of canvas and paint
        for i,c in enumerate(('d2402f','f4e3bd','2f8f86','d2402f')): cyl((1.4+.42*(i%3),4.5,.0),(1.3+.42*(i%3)+.1*i,4.7,2.6-.2*i),.19,cloth(c))
        for i,c in enumerate(('d2402f','e0ab45','4d8fb0','f4e3bd')): lathe([(.17,0),(.17,.32)],metal('b4bfc2','838f94'),(-5.6+i*.5,3.8,1.68),'z',16); lathe([(.15,.32),(.15,.33)],mat(c),(-5.6+i*.5,3.8,1.68),'z',16)
        box((-1.2,4.72,3.6),(2.2,.06,1.6),mat('f0e2bc','d8c493'),(0,0,0),.02); [tube([(-1.2+x,4.66,3.6+z) for x,z in q],.022,mat('4a6a8a')) for q in([(-.8,.05),(-.3,.16),(.5,.12),(.85,0),(.5,-.1),(-.3,-.1),(-.8,.05)],[(.1,.14),(-.15,.62),(-.4,.62),(-.2,.15)],[(.15,-.1),(-.2,-.55),(-.45,-.55),(-.15,-.1)],[(-.75,.07),(-.9,.36),(-.72,.36),(-.55,.1)],[(-.9,-.66),(.9,-.66)])]
    if n>=3: # boiler and pipes
        q=(-8.3,3.7,0) ; cu=metal('c9713a','96481f'); lathe([(.75,0),(.8,.2),(.8,2.6),(.6,3.0),(.2,3.2)],cu,(3.1,4.0,0),'z',28); [ring((3.1,4,z),.81,.04,go,'z') for z in(.5,1.5,2.5)]; ball((3.1,3.22,.8),.28,glow('ff8a3a',3),(1,.2,.8)); tube([(3.1,4,3.1),(3.1,4,4.8),(1.9,4.5,5.2),(-8,4.5,5.2)],.12,cu); lathe([(.25,-.04),(.25,.04)],go,(3.1,3.2,1.95),'y',20); ball((3.1,3.17,1.95),.19,mat('fff4d8',glow=.4),(1,.2,1))
        box((-3.4,3.9,2.0),(.8,.4,.35),ir,b=.05); beam((-3.4,3.9,1.68),(-3.4,3.9,1.95),.3,ir)
    if n>=4: # crane, metal lockers, clock
        beam((-9,.6,6.9),(5,.6,6.9),.3,metal('b5202c','861420'),.4); box((-3.6,.6,6.6),(.8,.7,.4),ir); tube([(-3.6,.6,6.4),(-3.6,.6,5.6)],.03,ir); ring((-3.6,.6,5.45),.16,.05,go)
        for i in range(3): box((-1.6+i*.95,4.4,1.15),(.9,.7,2.3),metal('8fa0b4','64738a'),b=.05); box((-1.35+i*.95,4.02,1.3),(.06,.06,.3),go); [box((-1.6+i*.95,4.03,1.95+.1*j),(.5,.03,.04),ir) for j in range(3)]
        lathe([(.62,-.06),(.62,.06)],go,(2.6,4.7,5.9),'y',32); lathe([(.54,-.09),(.54,-.05)],mat('fbf0d8',glow=.3),(2.6,4.7,5.9),'y',32); beam((2.6,4.58,5.9),(2.6,4.58,6.3),.05,ir); beam((2.6,4.58,5.9),(2.85,4.58,5.75),.05,ir)
    if n==5: # star glass and an orrery
        for i,(x,z,r,c) in enumerate(((-7.0,1.98,.28,'bfe4ff'),(-6.3,1.9,.2,'d9c8ff'),(-2.7,1.95,.26,'fff0b8'))): ball((x,3.7,z),r,glow(c,2.2)); ring((x,3.7,z-r*.9),r*.6,.04,go,'z')
        o=Vector((-4.6,.9+1.6,5.5)); tube([o,o+Vector((0,0,2))],.04,go); ball(o,.3,glow('fff0b8',4)); [ring(o,r,.03,go,'z',40) for r in(.7,1.1,1.5)]; [ball(o+Vector((r*math.cos(a),r*math.sin(a),0)),q,m) for r,a,q,m in((.7,-2,.1,mat('4d8fb0')),(1.1,-.8,.15,mat('d8754a')),(1.5,-1.9,.13,mat('d9dce8')))]
        [star((R.uniform(-8.5,4.5),4.72,R.uniform(5.6,7.2)),.1,glow('ffe9a8',2.5),.03,4,.35) for _ in range(14)]
    for x in(-6.3,-2.2,2.3): lamp((x,1.4,5.3),260,'ffc880',.4)
    spot((-1.5,-5.5,8.5),(-.2,.6,1.5),3600,'ffe6bc',62); spot((11,7,6),(-.5,.6,1),3200,C[1],60)
lib.NSC[0]=.5
setup(w=WID,h=WID*9//16,samples=24,transparent=False); 
for o in list(bpy.data.objects):
    if o.name.startswith('sun'): bpy.data.objects.remove(o)
wd=bpy.context.scene.world.node_tree.nodes['Background']; wd.inputs[1].default_value=.6
cam=bpy.context.scene.camera; cam.data.type='PERSP'; cam.data.lens=30; cam.location=(-.2,-11.5,3.1); cam.rotation_euler=(math.radians(89),0,0)
for c in A[0]: clear(); hangar(int(c)); render(f'hangar_{c}'); print('T hangar',c)
