# Craft parts. blender -b -t 2 -P craft.py -- <stages e.g. 12> [filter]
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['12']; ST=[int(c) for c in A[0] if c.isdigit()] if A else []; FL=A[1] if len(A)>1 else ''
PAL={ # wing cloth/skin, second colour, frame, trim, accent
 1:dict(skin=('f3e6c8','d9c49c'),two=('c8473a','9c2f2a'),frame=('a9713f','7c4d28'),trim=('5f8fb0','43708f'),gold=('d9a23c','a87424')),
 2:dict(skin=('d2402f','a22a22'),two=('f4e3bd','d8bf8c'),frame=('c08a4e','8f5f30'),trim=('f4e3bd','d8bf8c'),gold=('e0ab45','ad7a28')),
 3:dict(skin=('2f8f86','1f6a66'),two=('f0dcae','cfb67e'),frame=('c9713a','96481f'),trim=('d98a4a','a55a28'),gold=('f0c05a','bd8630')),
 4:dict(skin=('cfd8e2','9aa8ba'),two=('b5202c','861420'),frame=('8794a8','5f6b80'),trim=('b5202c','861420'),gold=('f0c767','bd9238')),
 5:dict(skin=('9fc4ff','6f86e8'),two=('ffe08a','e0ae48'),frame=('e8b850','b07f2a'),trim=('ffe08a','e0ae48'),gold=('f2c65a','bb882c'))}
def M(n,k):
    c=PAL[n][k]
    if k=='frame': return wood(*c) if n<3 else metal(*c)
    if k=='gold': return metal(*c)
    if n<3: return cloth(*c)
    if n==5 and k=='skin': return mat(c[0],c[1],.25,.1,glow=.35,alpha=.86)
    return metal(*c,.45) if n==4 or k!='skin' else mat(*c,.5,.15)
SH={'even':dict(sp=3.3,cr=1.75,ct=1.5,sw=.1,rd=.25),'broad':dict(sp=4.35,cr=2.35,ct=2.0,sw=-.1,rd=1.0),'swept':dict(sp=3.5,cr=2.2,ct=.75,sw=2.1,rd=.15)}
ATT={1:(.55,.42,.5),2:(.6,.45,.34),3:(.45,.6,.2),4:(.35,.52,.0),5:(.45,.6,.1)} # x, half width, z of the wing root
def surface(n,side,x0,y0,z0,sp,cr,ct,sw,rd,dih,mm,ribs,scallop=0,th=.13,K=36,C=14):
    """aerofoil wing; leading edge at x0+cr*.45. returns point(u,v): u 0-1 span, v 0-1 chord from the front, top side"""
    def chord(u):
        c=cr+(ct-cr)*u; r=max(0,(u-(1-rd*.5)))/(rd*.5) if rd else 0; return c*math.sqrt(max(.03,1-r*r*.92)) 
    def P(u,v,top=1,off=0):
        c0=cr+(ct-cr)*u; c=chord(u); le=x0+cr*.42-sw*u-(c0-c)*.45
        if scallop: c-=scallop*abs(math.sin(pi*u*ribs))
        t=th*(1-.45*u)*math.sqrt(max(v,0))*(1-v)*3.0; billow=(.045*abs(math.sin(pi*u*ribs)) if scallop else 0)*math.sin(pi*v)
        z=z0+math.tan(math.radians(dih))*u*sp+(t+billow+off if top>0 else -t*.35-off)+.10*math.sin(pi*v)*(1 if scallop else .5)
        return Vector((le-v*c,side*(y0+u*sp),z))
    v=[];f=[];mi=[]
    for i in range(K+1):
        for j in range(C+1): v.append(P(i/K,j/C))
        for j in range(C+1): v.append(P(i/K,j/C,-1))
    W=2*(C+1)
    for i in range(K):
        for j in range(C):
            a=i*W+j; f.append((a,a+1,a+W+1,a+W)); b=a+C+1; f.append((b,b+1,b+W+1,b+W)); u=(i+.5)/K; q=mm[1](u,(j+.5)/C); mi+=[q,q]
        for j in(0,C): a=i*W+j; f.append((a,a+C+1,a+C+1+W,a+W)); mi.append(0)
    f.append(tuple(range(K*W,K*W+C+1))+tuple(reversed(range(K*W+C+1,K*W+W)))); mi.append(mi[-3]); f.append(tuple(range(0,C+1))+tuple(reversed(range(C+1,W)))); mi.append(0)
    o=obj(v,f,mm[0],angle=60); o.data.polygons.foreach_set('material_index',mi); return P
def wing(n,shape,lv,near):
    side=-1 if near else 1; s=SH[shape]; x0,y0,z0=ATT[n]; k=[.74,.94,1.12][lv-1]; sp,cr,ct,sw=[s[a]*(k if a!='cr' else (.84,.96,1.06)[lv-1]) for a in('sp','cr','ct','sw')]
    dih={1:5,2:4,3:3,4:2,5:7}[n]; sk,two,fr,tr,go=[M(n,q) for q in('skin','two','frame','trim','gold')]; blue=cloth('7fa6bd','5c86a0') if n==1 else tr
    ribs={1:4,2:5,3:5,4:4,5:7}[n]+(lv-1 if n in(1,2,5) else 0); scal={1:.16,2:.09}.get(n,0)
    def pick(u,v):
        if n==1: return 0 if lv==1 else (1 if (lv==3 and u>.82) else 2 if int(u*ribs)==1 else 0) 
        if n==2: return 1 if (lv>1 and .62<u<.74) or (lv>2 and u>.86) else 0
        if n==3: return 1 if (lv>1 and .55<u<.68) or (lv>2 and v>.72) else 0
        if n==4: return 1 if u>(1.1,.8,.68)[lv-1] or (lv>2 and v<.14) else 0
        return 1 if lv>2 and u>.8 else 0
    P=surface(n,side,x0,y0,z0,sp,cr,ct,sw,s['rd'],dih,([sk,two,blue],pick),ribs,scal)
    # frame: spars and ribs
    if n in(1,2,5):
        rr={1:.045,2:.03,5:.032}[n]
        for i in range(ribs+1): u=min(i/ribs,.985); tube([P(u,v,1,.02) for v in np.linspace(.01,.97,9)],rr*(1.3 if i==0 else 1),fr)
        tube([P(u,.02,1,.0) for u in np.linspace(0,.985,20)],rr*1.6,fr)
        if n!=5: tube([P(u,.55,1,.01) for u in np.linspace(0,.96,16)],rr*.9,fr)
        else: tube([P(u,.97,1,0) for u in np.linspace(0,.985,30)],rr*1.1,fr)
    if n==1:
        if lv>1: # patches
            for u,v,c in((.62,.55,two),(.25,.35,two))[:lv]:
                p=P(u,v,1,.03); box(p,(.34,.34,.03),c,(math.radians(4)*side,.12,.2),.01)
        for u in(0.02,.98): p=P(u,.03); ring(p,.07,.03,mat('e8dcc0'),'y',10)
    if n==3:
        for u in(.02,.33,.66,.97): tube([P(u,v,1,.012) for v in np.linspace(.02,.96,8)],.02,fr)
        tube([P(u,.02) for u in np.linspace(0,.98,20)],.05,fr)
        rivets([P(u,v,1,.02) for u in np.linspace(.08,.92,8 if lv<3 else 12) for v in(.22,.8)],.022,go)
        if lv>1: q=P(.97,.35); lathe([(0,.75*k),(.1,.6),(.17,.25),(.17,-.35),(.09,-.75)],fr,q,'x',16); ring(q+Vector((.2,0,0)),.18,.03,go,'x')
        if lv>2: q=P(.5,.3,-1); lathe([(0,.8),(.14,.55),(.2,.2),(.2,-.4),(.1,-.7)],M(n,'trim'),q-Vector((0,0,.16)),'x',16)
    if n==4:
        for u in(.3,.62): tube([P(u,v,1,.008) for v in np.linspace(.03,.96,8)],.012,fr)
        tube([P(u,.7,1,.008) for u in np.linspace(.05,.92,12)],.014,fr)
        if lv>1: # winglet
            a,b=P(.985,.12),P(.985,.96); h=.42 if lv==2 else .72; obj([a,b,b+Vector((-.25,side*.12,h)),a+Vector((-.55,side*.12,h))],[(0,1,2,3)],two,solid=.06,bevel=.02)
        if lv>2: q=P(.45,.35,-1); lathe([(0,.95),(.12,.7),(.19,.3),(.19,-.4),(.07,-.95)],two,q-Vector((0,0,.17)),'x',16); ring(q+Vector((.35,0,-.17)),.195,.025,go,'x')
    if n==5:
        g=glow('fff2c0',2.5); import random; R=random.Random(3)
        for i in range(5*lv+3): p=P(R.uniform(.12,.92),R.uniform(.18,.85),1,.04); star(p,R.uniform(.05,.1),g,.02,4,.35,'xy')
        if lv>1: q=P(.98,.4); ball(q,.13,glow('fff0b0',3)); ring(q,.17,.03,go,'y')
        if lv>2: # trailing feathers of light
            for u in(.35,.55,.75,.93): a=P(u,.95); obj([a+Vector((.1,-.14,0)),a+Vector((.1,.14,0)),a+Vector((-.75,side*.1,.04))],[(0,1,2)],glow('bfe0ff',.9),solid=.03)
    # third level on the wooden craft: a second wing above, with struts and wires
    if (n in(1,2) and lv==3):
        up=1.15; Q=surface(n,side,x0+1.05,0,z0+up,(sp+y0)*(.66 if shape=='broad' else .74),cr*.66,ct*.66,sw*.45,s['rd'],dih,([two if n==1 else sk,two,sk],lambda u,v:1 if n==2 and u>.8 else 0),ribs,scal*.8)
        for i in range(ribs): tube([Q(i/ribs,v,1,.02) for v in np.linspace(.02,.96,8)],.03,fr)
        tube([Q(u,.02) for u in np.linspace(0,.98,16)],.045,fr)
        for u in(.42,.82):
            for v in(.15,.75): tube([P(u,v,1,0),Q(u,v,-1,0)],.035,fr)
        tube([P(.42,.15),Q(.82,.15,-1)],.012,mat('4a3a34')); tube([P(.82,.15),Q(.42,.15,-1)],.012,mat('4a3a34'))
    if n in(1,2) and lv<3 and near: # simple brace to the body
        for v in(.2,.7): tube([P(.5,v,-1),Vector((x0+.3-v*.8,side*y0,z0-.55))],.025,fr)
TX={1:-3.05,2:-3.2,3:-3.1,4:-3.45,5:-3.3}; TZ={1:.3,2:.22,3:.25,4:.2,5:.25}
def fin(prof,y,m,th=.08): # polygon in xz
    return obj([(x,y,z) for x,z in prof],[tuple(range(len(prof)))],m,solid=th,bevel=.025)
def tail(n,lv):
    x,z=TX[n],TZ[n]; k=[.72,.95,1.2][lv-1]; sk,two,fr,tr,go=[M(n,q) for q in('skin','two','frame','trim','gold')]; mainm=two if n in(1,4) else sk
    def F(pts,y,m,o=(0,0)): return [(x+o[0]+a*k,z+o[1]+b*k) for a,b in pts]
    if n==1:
        beam((-1.6,0,.25),(x-.1,0,z),.13,fr); p=F([(.55,.05),(.1,1.05),(-.45,1.15),(-.5,.0)],0,0); fin(p,0,mainm); tube([(a,0,b) for a,b in p],.04,fr,True)
        if lv>1: beam((x+.45*k,-.03,z+.35*k),(x-.5*k,-.03,z+.6*k),.05,fr)
    elif n==2:
        p=F([(.8,.0),(.35,.75),(-.05,1.15),(-.45,1.05),(-.55,.4),(-.45,.0)],0,0); fin(p,0,sk); tube([(a,0,b) for a,b in p],.035,fr,True); 
        lathe([(.02,-.05),(.24*k,-.05),(.24*k,.05),(.02,.05)],two,(x-.05*k,-.01,z+.62*k),'y',20)
        if lv>1: fin(F([(-.45,0),(-.55,.4),(-.45,1.05),(-.8,.9),(-.85,.15)],0,0),0,two)
    elif n==3:
        p=F([(.9,0),(.35,.55),(-.15,1.25),(-.75,1.3),(-.55,.5),(-.6,0)],0,0); fin(p,0,sk,.1); tube([(a,0,b) for a,b in p],.04,fr,True); rivets([(x+(.25-.12*i)*k,-.07,z+(.3+.2*i)*k) for i in range(4)],.03,go)
        if lv>1: fin(F([(-.6,0),(-.55,.5),(-.75,1.3),(-1.0,1.2),(-.95,.1)],0,0),0,two)
    elif n==4:
        p=F([(1.1,0),(.1,1.2),(-.55,1.45),(-.6,0)],0,0); fin(p,0,sk,.09); fin(F([(.27,1.0),(.1,1.2),(-.55,1.45),(-.57,1.0)],0,0),0,two,.11)
        if lv>1: fin(F([(.35,.45),(.2,.66),(-.58,.66),(-.59,.45)],0,0),0,two,.11); star((x-.2*k,-.07,z+.82*k),.13*k,go,.02)
    else:
        # crescent moon fin
        N=22; c=(x-.15,z+.72*k); R=.78*k; o=[]; 
        for i in range(N+1): a=math.radians(60+250*i/N); o.append((c[0]+R*math.cos(a),c[1]+R*math.sin(a)))
        for i in range(N+1): a=math.radians(310-250*i/N); q=.60*R; o.append((c[0]+.42*R*math.cos(math.radians(5))+q*1.02*math.cos(a)*1.0,c[1]+.02*R+q*1.18*math.sin(a)))
        v=[(a,yy,b) for yy in(-.06,.06) for a,b in o]; L=len(o); f=[]
        for i in range(N): j=2*N+1-i; f+=[(i,i+1,j-1,j),(L+i,L+i+1,L+j-1,L+j)]
        f+=[(i,(i+1)%L,L+(i+1)%L,L+i) for i in range(L)]; obj(v,f,mat('ffd070','e0963c',.35,.25,glow=.12))
        beam((x+.9,0,z-.05),(x-.25,0,z+.02),.12,fr)
        if lv>1: tube([(x+.2*k,0,z+1.42*k),(x+.2*k,0,z+.95*k)],.02,go); star((x+.2*k,-.02,z+.8*k),.24*k,glow('fff2c0',2.2),.05)
        if lv>2:
            for a in(.0,.35,.7): ball((x-.95,0,z+.3+a*1.2),.06,glow('ffe9a0',3))
    # stabilisers either side
    for sd in(-1,1):
        w,c=.95*k,.75*k; X=x+.25; v=[(X,sd*.03,z+.02),(X-c,sd*.03,z+.02),(X-c-.1,sd*w,z+.05),(X-.3*k-(.3 if n>3 else 0),sd*w,z+.05)]
        m=(go if n==5 else sk); obj(v,[(0,1,2,3)],m,solid=.07,bevel=.02); 
        if n<4: tube(v,.03,fr,True)
        if lv>2 and n in(1,2,3,4): fin([(X-.35*k,z-.12),(X-.45*k,z+.5),(X-c-.2,z+.5),(X-c-.1,z-.12)],sd*w,two)
    if lv>2 and n in(1,2): # streamers of flags
        tube([(x-.38*k,0,z+1.02*k),(x-.5*k-.9,0,z+1.0*k-.46)],.018,mat('d8bf8c'))
        for i in range(4): q=Vector((x-.5*k-.02-.22*i,0,z+1.0*k-.12*i)); obj([q,q+Vector((-.16,0,-.02)),q+Vector((-.08,0,-.22))],[(0,1,2)],[two,sk][i%2] if n==1 else [two,go][i%2],solid=.02)
NOZ={}
def engine(n,kind,lv):
    sk,two,fr,tr,go=[M(n,q) for q in('skin','two','frame','trim','gold')]; dark=metal('4a4048','2c2430'); X={1:-1.75,2:-2.0,3:-2.35,4:-2.75,5:-2.6}[n]; Z={1:-.28,2:-.28,3:-.12,4:-.08,5:-.12}[n]
    red=mat('d8402f','a32a20',.8); cream=mat('f3e2b8','d8bf8a',.8); blue=mat('3f7fa6','2b5d80',.8); hot=glow('ffb050',1.6)
    def bell(x,y,z,r,l,m,rim=go):
        lathe([(r*.55,0),(r*.5,-l*.25),(r*.75,-l*.6),(r,-l),(r*.86,-l),(r*.6,-l*.6),(.01,-l*.35)],m,(x,y,z),'x',24,False); ring((x-l,y,z),r*.96,r*.09,rim,'x'); ball((x-l*.55,y,z),r*.42,hot,(.5,1,1))
    e=[]
    if kind=='steady':
        if n==1: # fat paper rockets lashed on
            pos=[[(0,0,1.0)],[(-.0,.26,.85),(-.26,-.05,.85)],[(0,.3,.9),(-.32,0,.9),(.05,-.33,.9)]][lv-1]
            for y,z,k in pos:
                r=.27*k+.03*lv; L=1.35; cyl((X+.2,y,Z+z),(X-L,y,Z+z),r,red); 
                for q in(-.15,-.65,-1.15): cyl((X+q,y,Z+z),(X+q-.14,y,Z+z),r*1.04,cream if q!=-.65 else go)
                bell(X-L+.05,y,Z+z,r*.9,.3,dark,go); e.append((X-L-.25,y,Z+z))
        else:
            r=[.30,.40,.52][lv-1]*{2:.95,3:1.08,4:1.0,5:1.0}[n]; L={2:1.15,3:.75,4:.8,5:.7}[n]; bm={2:dark,3:M(3,'frame'),4:M(4,'frame'),5:mat('26305f','1a2148',.4,.3)}[n]
            lathe([(.05,.55),(r*.7,.42),(r,.1),(r,-L*.7),(r*.7,-L)],bm,(X,0,Z),'x',28)
            for q in np.linspace(0,-L*.65,1+lv): ring((X+q,0,Z),r*1.02,.035,go,'x')
            bell(X-L+.05,0,Z,r*1.12,.5+.08*lv,dark if n<5 else M(5,'gold')); e.append((X-L-.45-.08*lv,0,Z))
            if n==3:
                for sd in(-1,1): tube(smoothp([(X+.4,sd*r*1.0,Z+.25),(X-.1,sd*(r+.16),Z+.3),(X-.6,sd*(r+.1),Z+.1),(X-.75,sd*r*.7,Z)],5),.06,go)
            if n==4 and lv>1: 
                for a in range(6): t=pi*a/3; box((X-.35,-math.cos(t)*r*1.02,Z+math.sin(t)*r*1.02),(.45,.09,.09),two,(t,0,0),.02)
            if n==5: 
                ball((X-.2,-.0,Z),r*1.12,glow('bfe4ff',1.3)); 
                for a in range(6): t=pi*a/3+.3; tube(smoothp([(X+.25,-math.cos(t)*r*.8,Z+math.sin(t)*r*.8),(X-.2,-math.cos(t)*r*1.25,Z+math.sin(t)*r*1.25),(X-.6,-math.cos(t)*r*.8,Z+math.sin(t)*r*.8)],5),.04,go)
            if lv==3: # side boosters
                for sd in(-1,1): lathe([(0,.55),(.15,.35),(.17,-.35),(.12,-.5)],tr if n!=2 else red,(X-.2,sd*(r+.16),Z-.18),'x',16); bell(X-.65,sd*(r+.16),Z-.18,.16,.25,dark)
    else:
        c=[3,5,7][lv-1]; pat={3:[(0,.2),(-.2,-.12),(.2,-.12)],5:[(0,.32),(-.3,.08),(.3,.08),(-.19,-.26),(.19,-.26)],7:[(0,0)]+[(.36*math.cos(pi*i/3),.36*math.sin(pi*i/3)) for i in range(6)]}[c]
        g={1:.92,2:.92,3:1.05,4:1,5:1.0}[n]; r={3:.165,5:.165,7:.17}[c]*g
        if n==1: lathe([(.3,.35),(.46+.05*lv,-.3),(.49+.05*lv,-.36)],metal('9fb0b8','6f828c'),(X,0,Z),'x',24); ring((X-.36,0,Z),.49+.05*lv,.03,metal('c8d4d8'),'x')
        else: lathe([(.1,.5),(.42*g+.03*lv,.3),(.42*g+.05*lv,-.35)],{2:dark,3:M(3,'frame'),4:M(4,'frame'),5:mat('26305f','1a2148',.4,.3)}[n],(X,0,Z),'x',28); ring((X-.35,0,Z),.42*g+.055*lv,.045,go,'x')
        for i,(y,z) in enumerate(pat):
            y*=g;z*=g; L=.95+.12*((i*2)%3); m={1:[red,blue,cream][i%3],2:[red,cream][i%2],3:[M(3,'trim'),M(3,'skin')][i%2],4:[M(4,'skin'),two][i%2],5:mat(['a8d8ff','c4a8ff','ffe28a'][i%3],['6f9ee8','8f70d8','e8a848'][i%3],.25,glow=.38)}[n]
            if n==5: lathe([(r*.8,-.2),(r,-.6),(.01,-L-.25)],m,(X,y,Z+z),'x',6)
            else:
                cyl((X,y,Z+z),(X-L,y,Z+z),r,m); cyl((X-L+.22,y,Z+z),(X-L+.1,y,Z+z),r*1.07,go)
                bell(X-L+.03,y,Z+z,r*.95,.16,dark)
        e.append((X-1.2,0,Z))
    q=[px(p) for p in e]; NOZ[f's{n}_engine_{kind}_{lv}']=[[round(a),round(b)] for a,b in q]
def juniper(x,z,k=1.0):
    skin=mat('e8ad84','cf8c66',.8); cap=mat('7a4a2c','5a3320',.7); coat=cloth('e8b23c','c58a28') ; org=cloth('f0742a','cc5218'); hair=mat('5a2c1c','3c1c12'); br=metal('f0c860','b98a34',.3)
    y=-.05
    ball((x-.05,y,z+.05),.34*k,coat,(1,.95,1.15)); 
    for sd in(-1,1): tube(smoothp([(x,y+sd*.3*k,z+.25*k),(x+.28*k,y+sd*.38*k,z+.05*k),(x+.55*k,y+sd*.2*k,z+.12*k)],5),.09*k,coat); ball((x+.58*k,y+sd*.18*k,z+.13*k),.1*k,cap)
    ring((x,y,z+.42*k),.2*k,.1*k,org,'z',18); tube(smoothp([(x-.15*k,y,z+.45*k),(x-.38*k,y-.03,z+.5*k),(x-.55*k,y,z+.42*k)],4),.075*k,org,rad=[1+.05*i for i in range(9)])
    h=Vector((x+.05*k,y,z+.78*k)); yaw=Matrix.Rotation(math.radians(-30),3,'Z'); H=lambda a,b_,c_: h+yaw@Vector((a,b_,c_)); ball(h,.32*k,skin,(1,.95,1)); ball(H(-.09*k,0,.08*k),.345*k,cap,(1,.98,.98)); ball(H(.31*k,0,-.05*k),.055*k,skin)
    ball(H(-.33*k,0,-.18*k),.13*k,hair,(1.2,.8,.9)); ball(H(-.05*k,-.33*k,-.05*k),.1*k,cap,(1,.5,1.2))
    ring(H(-.03*k,0,.1*k),.35*k,.035*k,mat('2f2420'),'z',24)
    for sd in(-1,1): c=H(.25*k,sd*.15*k,.1*k); lathe([(.12*k,-.05*k),(.125*k,.05*k),(.09*k,.07*k)],br,c,'x',16,r=(0,0,math.radians(-30))); ball(c+yaw@Vector((.05*k,0,0)),.1*k,glow('bfe8f0',.35),(.5,1,1),(0,0,math.radians(-30)))
    tube(smoothp([H(.27*k,-.14*k,-.15*k),H(.3*k,-.07*k,-.175*k),H(.3*k,.02,-.165*k)],4),.014*k,mat('8a3b2c'))
    SC[0]=px((x-.5*k,y,z+.44*k))
SC=[None]; NOSE={}
def wheel(x,y,z,r,m,hub):
    ring((x,y,z),r,.05,m,'y'); [tube([(x+r*math.cos(a),y,z+r*math.sin(a)),(x-r*math.cos(a),y,z-r*math.sin(a))],.015,hub) for a in(0,pi/3,2*pi/3)]; ball((x,y-.02,z),.07,hub)
def crate(c,s,m,m2,slats=4,open_=True):
    x,y,z=c; L,W,H=s; h=H/slats
    for i in range(slats):
        zz=z-H/2+h*(i+.5)
        for sd in(-1,1): box((x,y+sd*W/2,zz),(L,.06,h*.8),m if i%2 else m2,b=.02)
        for sd in(-1,1): box((x+sd*L/2,y,zz),(.06,W,h*.8),m2,b=.02)
    for a in(-1,1):
        for b in(-1,1): box((x+a*(L/2-.09),y+b*(W/2+.045),z),(.13,.05,H*1.02),m2,b=.015)
    box((x,y,z-H/2+.04),(L,W,.06),m2); box((x,y,z),(L*.94,W*.85,H*.8),mat('3a2418'))
def body(n,lv):
    sk,two,fr,tr,go=[M(n,q) for q in('skin','two','frame','trim','gold')]; dk=mat('3a2a2c','241a1e'); rope=mat('d8bf8c','b0925c')
    if n==1:
        a,b=(wood('c08a54','976236'),wood('a87242','7e5129')) if lv==1 else (wood('d99b58','b87638'),wood('c4823f','985c28'))
        tin=metal('b4bfc2','838f94') if lv==1 else metal('d2453a','a02c28')
        beam((-2.6,0,.27),(2.2,0,.27),.14,fr)
        crate((-1.15,0,.0),(1.25,.9,.85),a,b); crate((.3,0,-.02),(1.45,1.0,.95),b,a,4); crate((1.7,0,-.02),(1.15,.82,.78),a,b,3)
        lathe([(.40,0),(.33,.55),(.30,.6),(.05,.64)],tin,(2.3,0,-.02),'x',28); ring((2.33,0,-.02),.41,.035,tin,'x'); ball((2.98,0,-.02),.11,mat('c8473a') if lv==1 else go)
        for x in(-.52,1.08): 
            for d in(-.05,.05): tube([(x+d,-.56,-.5),(x+d,-.56,.5),(x+d,.5,.52),(x+d,.5,-.5)],.035,rope,True)
        ap=mat('c93a2e','9c2620'); ball((.3,-.58,.0),.24 if lv==1 else .3,ap,(1,.12,.95)); ball((.42,-.6,.3),.12,mat('6f9a3c','4f7828'),(1.3,.12,.6),(0,-.5,0))
        for x in(-.75,1.45):
            for y in(-.55,.55): wheel(x,y,-.85,.32,dk,go if lv==2 else rope); beam((x,y*.9,-.85),(x,y*.8,-.35),.07,fr)
        beam((1.45,-.6,-.85),(1.45,.6,-.85),.06,fr)
        if lv==2:
            for i,x in enumerate(np.linspace(-1.6,2.0,9)): 
                z=.34-.1*math.sin(pi*i/8*2%pi); q=Vector((x,-.6,.36)); obj([q,q+Vector((.26,0,0)),q+Vector((.13,-.02,-.3))],[(0,1,2)],cloth(['d2402f','f4e3bd','4d8fb0'][i%3]),solid=.02)
            tube([(-1.65,-.6,.37),(2.25,-.6,.37)],.018,rope)
            for i in range(4): t=i*pi/2+.4; q=Vector((3.12,0,-.02)); obj([q,q+Vector((.02,.42*math.cos(t),.42*math.sin(t))),q+Vector((.05,.42*math.cos(t+.8),.42*math.sin(t+.8)))],[(0,1,2)],[go,mat('4d8fb0')][i%2],solid=.03)
            q=Vector((2.05,-.35,.62)); lathe([(.12,-.16),(.12,.14)],glow('ffd27a',2.2),q,'z',12); lathe([(.15,.14),(.05,.24)],dk,q,'z',12); lathe([(.15,-.2),(.15,-.16)],dk,q,'z',12)
        juniper(.35,.42); NOSE[n]=px((3.05,0,0))
    elif n==2:
        at=loft([(-3.05,.2,.07,.1),(-2.2,.12,.26,.32),(-1,.02,.48,.52),(.4,-.02,.54,.6),(1.6,-.05,.5,.52),(2.5,-.08,.36,.38),(2.75,-.08,.3,.3)],sk if lv==1 else mat('dc4632','b02c22',.45),pow_=2.7)
        for x in(-2.3,-1.5,-.7,.1,.9,1.7): band(at,x,fr,.028)
        lathe([(.33,0),(.36,.15),(.24,.5),(.06,.66)],wood('d9a868','b07d40') if lv==1 else go,(2.7,0,-.08),'x',28)
        for t in range(2): a=t*pi+.5; obj([(3.3,.06*math.sin(a),-.08-.06*math.cos(a)),(3.33,.9*math.cos(a)-.12*math.sin(a),-.08+.9*math.sin(a)+.12*math.cos(a)),(3.28,.9*math.cos(a)+.12*math.sin(a),-.08+.9*math.sin(a)-.12*math.cos(a))],[(0,1,2)],fr,solid=.07,bevel=.02)
        ball((3.36,0,-.08),.13,go)
        ring((.32,0,.52),.55,.07,mat('6e4028','4c2a1a'),'z',28,(1.25,.75)); ball((.32,0,.48),.5,dk,(1.2,.72,.16)) # cockpit rim
        obj([(1.05,-.4,.5),(1.05,.4,.5),(.85,.33,.95),(.85,-.33,.95)],[(0,1,2,3)],mat('cfe8ee','a8ccd8',.2,glow=.2,alpha=.55),solid=.03); tube([(1.05,-.4,.5),(.85,-.33,.95),(.85,.33,.95),(1.05,.4,.5)],.03,go if lv==2 else fr)
        for x in(1.0,):
            for y in(-.62,.62): wheel(x,y,-1.0,.33,dk,go); beam((x,y*.95,-1),(x-.35,y*.6,-.45),.07,fr); beam((x,y*.95,-1),(x+.35,y*.6,-.45),.07,fr)
        beam((1.0,-.6,-1),(1.0,.6,-1),.06,fr); beam((-2.5,0,-.05),(-2.75,0,-.35),.07,fr)
        p=onhull(at,-1.45,2)+Vector((0,-.05,0)); lathe([(.02,-.03),(.33,-.02),(.33,.03),(.02,.03)],two,p,'y',24,r=(0,0,-.17)); star(p+Vector((0,-.06,0)),.2,go if lv==2 else cloth('2f6f96','215273'),.03)
        if lv==2:
            for an in(-26,-18): tube([onhull(at,x,an,1.02) for x in np.linspace(-2.6,2.6,24)],.028,two)
            for sd in(-1,): 
                for i in range(3): p=onhull(at,1.7+.3*i,8,1.05); tube(smoothp([p,p+Vector((-.1,-.14,0)),p+Vector((-.32,-.18,.0))],4),.055,go)
        juniper(.3,.5); NOSE[n]=px((3.4,0,-.08))
    elif n==3:
        cu=metal('d07a42','9a4c24',.32) if lv==1 else metal('ea9552','b8622c',.24); dcu=metal('8f4a28','66301a')
        at=loft([(-3.0,.12,.16,.18),(-2.4,.05,.42,.45),(-1.5,0,.68,.7),(0,-.02,.76,.78),(1.4,-.04,.72,.74),(2.4,-.06,.5,.52),(3.0,-.06,.2,.22)],cu,pow_=2.1)
        for x in(-2.2,-1.35,-.35,.75,1.75): band(at,x,dcu if lv==1 else go,.05); rivets([onhull(at,x+.09,a,1.01) for a in range(-50,75,16)],.028,go)
        lathe([(.36,0),(.3,.3),(.12,.62),(.02,.72)],go if lv==2 else dcu,(2.72,0,-.06),'x',24)
        for x in(-1.8,-.85,1.3): p=onhull(at,x,8,1.0); lathe([(.24,-.05),(.24,.04)],go,p,'y',24); ball(p+Vector((0,-.05,0)),.18,glow('ffd98a',1.5),(1,.3,1))
        ring((.3,0,.68),.56,.08,dcu,'z',28,(1.25,.8)); ball((.3,0,.66),.5,dk,(1.2,.75,.12))
        v=[];N=10
        for i in range(N+1): a=-pi/2+pi*i/N; v+= [(.85+.3*math.cos(a),.42*math.sin(a),.68),(.7+.2*math.cos(a),.34*math.sin(a),1.12)]
        obj(v,[(2*i,2*i+2,2*i+3,2*i+1) for i in range(N)],mat('d6ecef','a8ccd8',.15,glow=.2,alpha=.5),solid=.03); tube([v[2*i+1] for i in range(N+1)],.035,go)
        lathe([(.15,0),(.13,.45),(.2,.5),(.2,.62),(.13,.62)],dcu,(-1.0,0,.6),'z',20); ring((-1,0,1.18),.2,.03,go,'z')
        for y in(-.45,.45): tube(smoothp([(1.9,y,-1.05),(1.6,y,-1.15),(.3,y,-1.15),(-1.2,y,-1.12)],5),.06,go if lv==2 else dcu); [beam((x,y,-1.12),(x,y*.8,-.6),.07,dcu) for x in(1.2,-.7)]
        if lv==2:
            tube([onhull(at,x,-24,1.02) for x in np.linspace(-2.7,2.7,24)],.07,mat('f0dcae','cfb67e')); 
            for y in(-.3,): tube(smoothp([onhull(at,-1.6,45,1.05),onhull(at,-.6,38,1.12),onhull(at,1.9,42,1.08)],6),.05,go)
            q=Vector((2.35,-.0,.52)); lathe([(.0,-.12),(.2,.1),(.2,.16)],go,q,'x',16); ball(q+Vector((.14,0,0)),.16,glow('fff0b8',2.5),(.5,1,1))
        juniper(.28,.66); NOSE[n]=px((3.44,0,-.06))
    elif n==4:
        si=metal('d4dce6','9aa6b8',.26) if lv==1 else metal('eef3f8','b4c0d0',.18)
        at=loft([(-3.5,.12,.12,.14),(-2.8,.08,.36,.38),(-1.6,.02,.55,.56),(0,0,.62,.62),(1.5,-.03,.54,.54),(2.7,-.08,.32,.32),(3.7,-.12,.05,.05)],si,pow_=2.0)
        for x in(-2.4,-1.5,-.6,.35,1.35,2.2): rivets([onhull(at,x,a,1.0) for a in range(-55,65,13)],.02,M(4,'frame'))
        lathe([(.24,0),(.17,.3),(.05,.72),(.01,.95)],two if lv==1 else go,(2.88,0,-.09),'x',24)
        tube([onhull(at,x,-10,1.005) for x in np.linspace(-3.2,2.75,30)],.075 if lv==1 else .1,two)
        if lv==2: tube([onhull(at,x,5,1.01) for x in np.linspace(-3.2,2.7,30)],.03,go); tube([onhull(at,x,-25,1.01) for x in np.linspace(-3.2,2.7,30)],.03,go)
        # bubble canopy, open at the back
        v=[];f=[];N=14;K=7
        for i in range(K+1):
            for j in range(N+1): t=i/K*1.15; a=pi*j/N; v.append((.35+1.0*math.cos(t*pi/2.3)*.98,-.44*math.cos(a)*math.sin(min(pi/2,t*pi/2+.12)),.46+.62*math.sin(a)*math.sin(min(pi/2,t*pi/2+.12))))
        f=[(i*(N+1)+j,i*(N+1)+j+1,(i+1)*(N+1)+j+1,(i+1)*(N+1)+j) for i in range(K) for j in range(N)]; obj(v,f,mat('cfeaf5','9cc6dc',.1,glow=.12,alpha=.38),angle=180)
        tube([v[K*(N+1)+j] for j in range(N+1)],.04,M(4,'frame')); ring((.45,0,.48),.5,.06,M(4,'frame'),'z',28,(1.7,.85)); ball((.35,0,.46),.5,dk,(1.5,.8,.12))
        p=onhull(at,-1.9,22,1.0); star(p+Vector((0,-.03,0)),.27,go,.04)
        for x in(-1.0,): p=onhull(at,x,0); box(p+Vector((.0,-.06,-.2)),(.95,.14,.26),M(4,'frame'),(0,.04,0),.08); box(p+Vector((.47,-.1,-.2)),(.08,.14,.22),dk,b=.02)
        juniper(.25,.42,.92); NOSE[n]=px((3.83,0,-.1))
    else:
        hull=mat('2c3a78','1b2350',.35,.35) if lv==1 else mat('34479a','1e2860',.25,.4)
        at=loft([(-3.5,.45,.06,.08),(-2.8,.2,.34,.36),(-1.6,.0,.66,.64),(0,-.08,.78,.74),(1.4,-.02,.66,.62),(2.5,.14,.38,.38),(3.4,.42,.09,.11)],hull,pow_=2.0)
        for x in(-2.5,-1.8,-1.0,-.1,.8,1.6,2.3): band(at,x,go,.045)
        tube([onhull(at,x,28,1.02) for x in np.linspace(-3.2,3.2,30)],.05,go)
        if lv==2: tube([onhull(at,x,-30,1.02) for x in np.linspace(-3.0,3.0,30)],.05,go)
        tube(smoothp([(3.25,0,.35),(3.65,0,.62),(3.6,0,.98),(3.3,0,1.0),(3.28,0,.8)],6),.07,go) # curled prow
        ball((3.42,0,.72),.13,glow('fff2c0',3.2))
        g=glow('fff0b8',2.4); import random; R=random.Random(5)
        for i in range(9 if lv==1 else 20): p=onhull(at,R.uniform(-2.6,2.4),R.uniform(-45,22),1.01); star(p,R.uniform(.05,.11),g,.02,4,.35)
        for x in(-1.4,-.55,1.2): p=onhull(at,x,2,1.0); lathe([(.21,-.05),(.21,.05)],go,p,'y',24); ball(p+Vector((0,-.05,0)),.16,glow('ffdf96',1.8),(1,.3,1))
        ring((.25,0,.58),.56,.075,go,'z',28,(1.4,.85)); ball((.25,0,.55),.5,dk,(1.35,.8,.12))
        v=[];f=[];N=14;K=7
        for i in range(K+1):
            for j in range(N+1): t=i/K*1.1; a=pi*j/N; s=math.sin(min(pi/2,t*pi/2+.12)); v.append((.3+1.0*math.cos(t*pi/2.3),-.46*math.cos(a)*s,.56+.68*math.sin(a)*s))
        f=[(i*(N+1)+j,i*(N+1)+j+1,(i+1)*(N+1)+j+1,(i+1)*(N+1)+j) for i in range(K) for j in range(N)]; obj(v,f,mat('d8d4ff','b0b4ee',.1,glow=.18,alpha=.34),angle=180); tube([v[K*(N+1)+j] for j in range(N+1)],.045,go)
        if lv==2:
            for x in(-2.0,-1.2): q=Vector((x,-.0,.75)); tube([q-Vector((0,0,.25)),q+Vector((0,0,.3))],.03,go); ball(q+Vector((0,0,.38)),.12,glow('ffe9a0',3))
        juniper(.22,.5,.95); NOSE[n]=px((3.3,0,.4))
    SCARF[f's{n}_body_{lv}']=[round(a) for a in SC[0]]
SCARF={}
def allparts(n):
    P=[]
    for s in SH:
        for l in(1,2,3): P+=[(f's{n}_farwing_{s}_{l}',lambda s=s,l=l:wing(n,s,l,False)),(f's{n}_nearwing_{s}_{l}',lambda s=s,l=l:wing(n,s,l,True))]
    for l in(1,2,3):
        P.append((f's{n}_tail_{l}',lambda l=l:tail(n,l)))
        for k in('steady','burst'): P.append((f's{n}_engine_{k}_{l}',lambda k=k,l=l:engine(n,k,l)))
    for l in(1,2): P.append((f's{n}_body_{l}',lambda l=l:body(n,l)))
    return P
def save():
    jf=os.path.join(ROOT,'art','craft.json'); J=json.load(open(jf)) if os.path.exists(jf) else {'note':'Pixels from image centre, x right, y down, at 100 px per metre. nozzle: list of flame points per engine. scarf: neck point per body.','ppm':100,'size':[1024,640],'nozzle':{},'scarf':{},'nose':{}}
    J['nozzle'].update(NOZ); J['scarf'].update(SCARF); J['nose'].update({f's{k}':[round(a) for a in v] for k,v in NOSE.items()}); json.dump(J,open(jf,'w'),indent=1)
if __name__=='__main__':
    setup(level=True); import time; T0=time.time()
    for n in ST:
        for name,fn in allparts(n):
            if FL and not any(f in name for f in FL.split(",")): continue
            t=time.time(); clear(); fn(); t2=time.time(); render(name); print('T',name,round(t2-t,2),round(time.time()-t2,2))
            if os.environ.get('SKIP'): pass
    save()
