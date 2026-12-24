# Launchers, beacons, ferry, gadgets, scenery, hangars. blender -b -t 2 -P props.py -- name name ... (prefixes allowed: beacon_1)
import sys,os,json,random; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
WANT=sys.argv[sys.argv.index('--')+1:]
INFO={}
R=random.Random(7)
W1=lambda:wood('b07a48','83532e'); W2=lambda:wood('8c5a38','613a24'); WV=lambda:wood('a9713f','7c4d28',2)
GO=lambda:metal('e2ae48','ad7a28'); IR=lambda:metal('55505c','353240',.5); ROPE=lambda:mat('d8bf8c','b0925c')
WIN=lambda:glow('ffd07a',1.7)
def blob(c,r,m,k=6,sq=.8):
    ball(c,r,m,(1,1,sq),n=16)
    for i in range(k): a=2*pi*i/k+R.random(); ball(Vector(c)+Vector((math.cos(a)*r*.75,math.sin(a)*r*.6,R.uniform(-.25,.45)*r)),r*R.uniform(.45,.65),m,n=14)
def tree(x,y,z,h,leaf,fruit=None,fork=False,k=1):
    t=wood('7d5238','573524',2); 
    if fork:
        tube(smoothp([(x,y,z),(x-.05,y,z+h*.35),(x-.12,y,z+h*.5)],5),.24*k,t,rad=[1.5-.05*i for i in range(11)])
        for s in(-1,1): tube(smoothp([(x-.12,y,z+h*.45),(x+s*.5,y,z+h*.62),(x+s*.75,y,z+h*.85)],5),.14*k,t,rad=[1.2-.05*i for i in range(11)]); blob((x+s*.8,y+.05,z+h*.88),.62*k,leaf)
        cs=[(x+s*.8,z+h*.88) for s in(-1,1)]
    else: tube([(x,y,z),(x,y,z+h*.6)],.16*k,t,rad=[1.4,.8]); blob((x,y,z+h*.75),h*.3,leaf); cs=[(x,z+h*.75)]
    if fruit:
        for cx,cz in cs:
            for i in range(7): a=R.uniform(0,2*pi); q=R.uniform(.2,.75)*k; ball((cx+q*math.cos(a),y-.62*k,cz+.7*q*math.sin(a)),.085,fruit,n=10)
def sheaf(x,y,z,m): blob((x,y,z),.35,m,4)
# ---------------- launchers: craft at origin, ground at GZ
GZ=-2.1; SL=math.tan(math.radians(8))
def grass(c='7fa04a'):
    for i in range(26): x=-4.9+9.8*i/25; ball((x,R.uniform(.6,1.6),GZ-.05),R.uniform(.16,.3),mat(c),(1.3,1,.5),n=10)
G=lambda y: GZ-.315*y # deeper things reach further down, so every foot meets the ground line
def launcher(n):
    rz=lambda x:-1.3+x*SL; w1,w2,go,ir=W1(),W2(),GO(),IR()
    if n==1:
        lf=mat('86a64c','5b7d38',.95); ap=mat('d8402f','a32a20')
        tree(1.8,1.5,G(1.5),4.6,lf,ap,True,1.05); tree(2.75,3.0,G(3.0),4.45,mat('9ab558','6d8c40',.95),ap,True,.9)
        rb=mat('5a3a34','3c2622'); f1,f2=Vector((1.7,1.3,-.2)),Vector((2.65,2.8,-.5))
        for f in(f1,f2): tube(smoothp([f,Vector((0,.8,-.35)),Vector((-2.75,.1,-.3))],8),.06,rb); ring(f,.2,.05,ROPE(),'x',14)
        box((-2.85,.1,-.32),(.18,.6,.3),mat('c8473a'),b=.06)
        for i,(x,z) in enumerate(((-1.6,G(.55)+.32),(-.4,G(.55)+.32),(.8,G(.55)+.32),(-1.0,G(.55)+.9),(.2,G(.55)+.9))): box((x,.55,z),(1.12,.9,.56),wood('e2bd5c','bd9238'),b=.12); [box((x+q,.55,z),(.05,.93,.59),ROPE(),b=.02) for q in(-.3,.3)]
        beam((-2.6,.5,rz(-2.6)-.05),(1.9,.5,rz(1.9)-.05),.7,w1,.1)
        beam((-3.5,.2,G(.2)),(-3.3,.2,-.2),.16,w2); tube([(-3.3,.2,-.3),(-2.9,.1,-.32)],.03,ROPE())
    if n==2:
        for y in(.25,1.2): beam((-4.6,y,rz(-4.6)-.12),(4.7,y,rz(4.7)-.12),.16,w2,.24)
        for i in range(22): x=-4.5+i*.43; box((x,.72,rz(x)),(.34,1.35,.08),w1 if i%2 else w2,(0,-math.atan(SL),0),.02)
        for x in(-2.4,.2,2.4,4.2):
            for y in(.2,1.25): beam((x-.25,y,G(y)),(x,y,rz(x)-.2),.17,w2); beam((x+.3,y,G(y)),(x,y,rz(x)-.2),.12,w2)
        for x in(2.4,): beam((x,.15,G(.15)+.1),(4.2,.15,rz(4.2)-.2),.09,w1); beam((4.2,.15,G(.15)+.1),(2.4,.15,rz(2.4)-.2),.09,w1)
        # tower with a hanging basket of stones
        for x in(-3.9,-2.7):
            for y in(1.7,2.5): beam((x,y,G(y)),(x+(.18 if x<-3.3 else -.18),y,2.2),.17,w1)
        for z in(-.8,.5,1.5): beam((-3.85,1.65,z),(-2.75,1.65,z),.12,w2)
        beam((-3.8,1.65,-.6),(-2.8,1.65,.9),.08,w2); box((-3.3,2.1,2.25),(1.5,1.1,.16),w2)
        lathe([(.42,-.07),(.34,0),(.42,.07)],go,(-3.3,1.55,1.85),'y'); ring((-3.3,1.45,1.85),.42,.05,go)
        tube([(-3.7,1.5,1.8),(-3.7,1.5,.8)],.035,ROPE()); lathe([(.4,0),(.55,.75)],wood('c79a5a','9a7038'),(-3.7,1.5,.05),'z',18)
        for i in range(7): a=i*.9; ball((-3.7+.3*math.cos(a),1.45+.25*math.sin(a),.85),.2,mat('a59a94','776e70'),n=10)
        tube(smoothp([(-2.95,1.45,2.1),(-2.4,.8,1.0),(-2.7,.2,-.1)],8),.035,ROPE())
    if n==3:
        for y in(.2,1.1): tube([(-4.6,y,rz(-4.6)),(4.6,y,rz(4.6))],.075,metal('b5bfca','7d889a'))
        for i in range(13): x=-4.4+i*.75; beam((x,.0,rz(x)-.12),(x,1.35,rz(x)-.12),.14,w2)
        for x in(-3.2,-.8,1.6,4.0): beam((x-.35,.3,G(.3)),(x,.3,rz(x)-.15),.15,metal('c9713a','96481f')); beam((x+.35,.3,G(.3)),(x,.3,rz(x)-.15),.15,metal('c9713a','96481f')); box((x,.3,G(.3)+.05),(1.0,.6,.16),ir)
        P=[]; N=170
        for i in range(N): t=i/N; a=t*2*pi*8; x=-4.45+1.75*t; P.append((x,.6+.55*math.cos(a),rz(x)+.62+.55*math.sin(a)))
        tube(P,.075,go); box((-4.62,.6,rz(-4.6)+.6),(.22,1.4,1.5),mat('c8473a','9c2f2a'),b=.06); box((-2.6,.5,rz(-2.6)+.6),(.18,1.2,1.2),mat('c8473a','9c2f2a'),b=.08)
        tube([(-3.4,1.4,G(1.4)),(-3.7,1.4,1.0)],.07,w1); ball((-3.72,1.4,1.1),.17,mat('d8402f'))
        q=(-2.3,1.9,G(1.9)+.8); ring(q,.6,.08,ir); [tube([(q[0]-.6*math.cos(a),q[1],q[2]-.6*math.sin(a)),(q[0]+.6*math.cos(a),q[1],q[2]+.6*math.sin(a))],.04,ir) for a in(0,pi/3,2*pi/3)]
    if n==4:
        beam((-4.8,.6,rz(-4.8)-.22),(4.6,.6,rz(4.6)-.22),.8,ir,.34)
        for y in(.3,.95): tube([(-4.8,y,rz(-4.8)),(4.6,y,rz(4.6))],.07,metal('d4dce6','9aa6b8'))
        for x in(-3.4,-1,1.4,3.8): beam((x-.5,.4,G(.4)),(x,.4,rz(x)-.3),.18,ir); beam((x+.5,.4,G(.4)),(x,.4,rz(x)-.3),.18,ir)
        lathe([(.3,-.05),(.42,0),(.42,1.7),(.3,1.75)],metal('b5202c','861420'),(-4.75,.6,rz(-4.75)+.55),'x',24,r=(0,-math.atan(SL),0)); 
        for d in(.15,.85,1.55): ring((-4.75+d,.6,rz(-4.75+d)+.55),.44,.04,go,'x')
        tube([(-3.1,.6,rz(-3.1)+.55),(-2.6,.6,rz(-2.6)+.55)],.11,metal('d4dce6','9aa6b8')); box((-2.55,.6,rz(-2.5)+.5),(.2,1.0,.9),ir,b=.06)
        q=(-3.6,2.4,0); lathe([(.75,G(2.4)),(.8,G(2.4)+.2),(.8,.55),(.62,.9),(.3,1.1)],metal('c9713a','96481f'),q,'z',28)
        for z in(G(2.4)+.5,-1.0,-.3,.45): ring((q[0],q[1],z),.81,.045,go,'z')
        lathe([(.16,0),(.16,.9),(.26,1.0),(.26,1.1)],ir,(q[0]+.0,q[1],1.0),'z',18); lathe([(.24,-.05),(.24,.03)],go,(q[0]+.15,q[1]-.82,.1),'y',20); ball((q[0]+.15,q[1]-.86,.1),.18,mat('fff4d8',glow=.3),(1,.2,1)); ball((q[0]+.1,q[1]-.8,-1.5),.28,glow('ff8a3a',2.4),(1,.2,.8))
        tube(smoothp([(q[0]+.7,q[1],.35),(-2.3,2.0,.25),(-2.4,1.4,-.4),(-3.2,.9,rz(-3.2)+.6)],8),.1,go)
    if n==5:
        nb=mat('2c3a78','1b2350',.35,.35); gl=glow('a8d4ff',1.5)
        for y in(.15,1.15): tube([(-4.8,y,rz(-4.8)),(4.6,y,rz(4.6))],.085,go)
        for i in range(17): x=-4.6+i*.58; beam((x,.15,rz(x)-.03),(x,1.15,rz(x)-.03),.1,glow('bfe4ff',1.3) if i%2 else go)
        for x in(-3.4,-.6,2.2,4.3): tube(smoothp([(x-.7,.6,G(.6)),(x-.2,.6,(GZ+rz(x))/2),(x,.6,rz(x)-.1)],6),.13,nb); lathe([(.4,0),(.3,.15)],go,(x-.7,.6,G(.6)),'z',18)
        for x,s in((-3.7,1.45),(1.7,1.7),(4.0,1.95)):
            c=(x,.65,rz(x)+1.25); ring(c,s,.13,nb,'x',36); ring((x-.06,.65,c[2]),s*.93,.05,gl,'x',36); ring((x+.1,.65,c[2]),s*1.02,.045,go,'x',36)
            for i in range(8): a=pi*i/4; ball((x+.05,.65+s*math.cos(a),c[2]+s*math.sin(a)),.12,glow('fff0b8',2.6),n=10)
        ball((-4.5,.65,rz(-4.5)+.75),.55,glow('bfe0ff',2.0)); ring((-4.5,.65,rz(-4.5)+.75),.62,.06,go,'x'); ring((-4.5,.65,rz(-4.5)+.75),.62,.06,go,'y')
# ---------------- lamps and beacons
def lampbox(z,r,on,fr,roof,k=8,h=None,roofh=1.5,x=0):
    h=h or r*1.5; gl=glow('ffe2a0',3.4) if on else mat('54627c','39445c',.25,.1)
    lathe([(r*1.45,-.25),(r*1.5,0),(r*1.3,.05)],fr,(x,0,z),'z',28); lathe([(r*.86,0),(r*.86,h)],gl,(x,0,z+.05),'z',24)
    if on: ball((x,0,z+h*.5),r*.5,glow('fffbe8',6))
    for i in range(k): a=2*pi*i/k+.2; tube([(x+r*.92*math.cos(a),r*.92*math.sin(a),z),(x+r*.92*math.cos(a),r*.92*math.sin(a),z+h)],.06,fr)
    ring((x,0,z+.6),r*1.42,.05,fr,'z',32); [tube([(x+r*1.42*math.cos(2*pi*i/12),r*1.42*math.sin(2*pi*i/12),z),(x+r*1.42*math.cos(2*pi*i/12),r*1.42*math.sin(2*pi*i/12),z+.6)],.035,fr) for i in range(12)]
    if roof: lathe([(r*1.2,0),(r*1.1,.12),(r*.55,roofh*.6),(.1,roofh)],roof,(x,0,z+h),'z',28); ball((x,0,z+h+roofh+.12),.2,GO())
    INFO['lamp']=(x,0,z+h*.5)
def door(x,z,w,h,m,y): box((x,y,z+h/2),(w,.15,h),m,b=.05); lathe([(w/2,-.08),(w/2,.07)],m,(x,y,z+h),'y',20)
def win(x,z,w,h,y,fr=None,lit=True,r=0): box((x,y-.02,z),(w,.12,h),WIN() if lit else mat('4a566c'),b=.03); fr=fr or mat('f4e6c4'); [box((x+a*w/2,y-.05,z),(.1,.16,h+.12),fr,b=.02) for a in(-1,1)]; [box((x,y-.05,z+a*h/2),(w+.12,.16,.1),fr,b=.02) for a in(-1,1)]; box((x,y-.07,z),(.06,.1,h),fr); box((x,y-.07,z),(w,.1,.06),fr)
def rock(c,r,m,sq=.7,k=9,sd=1):
    q=random.Random(sd); ball(c,r,m,(1,1,sq),n=12)
    for i in range(k): a=2*pi*i/k; box(Vector(c)+Vector((math.cos(a)*r*.7,math.sin(a)*r*.6,q.uniform(-.3,.35)*r*sq)),(r*q.uniform(.6,.9),r*q.uniform(.5,.9),r*sq*q.uniform(.7,1.2)),m,(q.uniform(-.4,.4),q.uniform(-.4,.4),q.uniform(0,3)),r*.12)
def beacon(n,on):
    go=GO(); w1,w2=W1(),W2()
    if n==1:
        st=mat('c9bda8','998b80',.9); wh=mat('f6ead0','d8c8a6',.95); rf=mat('c8473a','96302a',.8)
        lathe([(3.4,0),(3.3,1.6),(2.9,2.2)],st,(0,0,0),'z',28); q=random.Random(2)
        for i in range(46): a=q.uniform(pi,2*pi); z=q.uniform(.2,1.9); box((3.32*math.cos(a),3.32*math.sin(a),z),(.8,.3,.42),mat('b8a994','8f8276',.9),(0,0,a+pi/2),.1)
        lathe([(2.55,2.0),(2.1,9),(1.75,16.2),(2.2,17)],wh,(0,0,0),'z',32)
        for z,r in((5.6,2.36),(9.6,2.1),(13.4,1.92)): ring((0,0,z),r,.14,w2,'z',32)
        door(0,2.0,1.2,1.9,w2,-2.5); 
        for z,y in((7.4,-2.18),(11.4,-1.98),(15,-1.82)): win(0,z,.7,1.0,y,lit=on)
        for i in range(30): t=i/30; a=-pi*.72+.35*math.sin(t*9); r=2.6-.75*t; blob((r*math.cos(a),r*math.sin(a),2+t*9),.34*(1.15-t*.7),mat('7f9f48','55753a',.95),3)
        for i in range(14): t=q.random(); a=-pi*.72+.5*math.sin(t*9); r=2.95-.7*t; ball((r*math.cos(a),r*math.sin(a),2+t*8),.13,mat('ffdfe4','f4b4c4'),n=8)
        lampbox(17.2,1.65,on,w2,rf,roofh=2.6); tree(-4.6,.6,0,4.6,mat('f6c9d2','e59db0',.95),None,False,1.3); tree(4.7,1.2,0,3.7,mat('f9d9dc','eaaebc',.95),None,False,1.1)
    if n==2:
        tq=wood('3d9a98','28706f',2); cr=mat('f4e2b8','d2b984',.9); am=mat('e89a3c','b9702a',.8)
        for x in(-2.6,0,2.6):
            for y in(-2,2): beam((x*1.15,y,0),(x*.95,y,3.4),.38,w2)
        for s in(-1,1): beam((-3,-2,.4),(2.7,-2,3.0),.16,w2) if s>0 else beam((3,-2,.4),(-2.7,-2,3.0),.16,w2)
        box((0,0,3.6),(7.4,5.6,.35),w1); 
        for i in range(15): x=-3.6+i*.515; beam((x,-2.75,3.7),(x,-2.75,4.5),.09,w2)
        beam((-3.7,-2.75,4.5),(3.7,-2.75,4.5),.13,w1)
        N=8
        def oct(z0,r0,z1,r1,m): lathe([(r0,z0),(r1,z1)],m,(0,0,0),'z',N,r=(0,0,pi/8))
        oct(3.7,2.25,9,1.95,tq); lathe([(3.1,0),(2.0,1.2),(1.9,1.3)],am,(0,0,8.8),'z',N,r=(0,0,pi/8)); oct(9.9,1.75,14.4,1.5,cr); lathe([(2.5,0),(1.6,1.0),(1.5,1.1)],am,(0,0,14.2),'z',N,r=(0,0,pi/8)); oct(15.1,1.35,17.4,1.25,tq)
        door(0,3.8,1.2,1.9,w2,-2.1); win(0,7.6,.8,.9,-1.98,lit=on); win(0,12.2,.8,1.2,-1.56,lit=on)
        lampbox(17.6,1.45,on,go,am,roofh=2.4)
        for s in(-1,1):
            P=smoothp([(s*1.6,-.6,17.6),(s*3.6,-1.6,9.5),(s*5.2,-2.4,5.2)],12); tube(P,.05,ROPE()); beam((s*5.2,-2.4,0),(s*5.2,-2.4,5.3),.18,w2)
            for i in range(3,24,4): p=P[i]; lathe([(.1,-.75),(.28,-.6),(.28,-.25),(.1,-.1)],glow(['ffb45c','ff8f5a','ffd68a'][i%3],1.7 if on else .25),p,'z',12)
    if n==3:
        s1,s2,s3=mat('d8754a','a94c32',.95),mat('e79a62','bb6a42',.95),mat('b9523a','853428',.95); q=random.Random(4); z=0;i=0
        rock((-2.8,.5,.3),2.2,s3,.6,8,3); rock((3,.8,.2),1.9,s3,.6,8,5)
        while z<17:
            w=5.6-z*.165; h=q.uniform(.85,1.25); box((q.uniform(-.08,.08),0,z+h/2),(w,w*.85,h),[s1,s2,s1,s3][i%4],(0,0,q.uniform(-.02,.02)),.14); z+=h;i+=1
        for zz,hh in((1.0,2.6),(6.6,2.0),(11.6,1.7)):
            w=5.6-zz*.165; y=-w*.425-.02; door(0,zz,1.5-zz*.05,hh*.7,mat('5a2a24','3c1a18'),y-.02); 
            if zz>2 and on: box((0,y-.08,zz+hh*.35),(1.0-zz*.04,.08,hh*.55),WIN())
            for s in(-1,1): beam((s*(1.15-zz*.04),y-.05,zz),(s*(1.15-zz*.04),y-.05,zz+hh),.24,s2)
        for zz,c in((9.0,'d8402f'),(4.4,'e8b23c')):
            w=5.6-zz*.165; y=-w*.425; 
            for k in range(6): x=-w*.45+w*.9*k/5; obj([(x-w*.09,y,zz+.7),(x+w*.09,y,zz+.7),(x+w*.09,y-1.2,zz),(x,y-1.3,zz-.25),(x-w*.09,y-1.2,zz)],[(0,1,2,3,4)],cloth([c,'f4e3bd'][k%2]),solid=.06)
        box((0,0,z+.1),(3.9,3.4,.4),s2,b=.1); lampbox(z+.4,1.5,on,GO(),mat('3d8f86','286660'),roofh=1.7)
        for s in(-1,1): beam((s*1.7,-1.5,z+.2),(s*2.6,-1.6,z+3.4),.13,W2()); obj([(s*2.55,-1.6,z+3.3),(s*2.3,-1.6,z+2.2),(s*4.2,-1.5,z+2.5)],[(0,1,2)],cloth('d8402f'),solid=.05)
    if n==4:
        rk=mat('4b5a72','2c3650',.9); rd=mat('b5303a','7e1c2a',.6); wh=mat('e9e4dc','b9b6bc',.7); ir=IR()
        rock((0,0,.6),4.6,rk,.45,11,8); rock((-3.2,-.6,.1),2,rk,.6,7,2); rock((3.6,-.4,0),1.8,rk,.6,7,6)
        for i in range(5): z0=2.4+i*2.9; r0=2.5-i*.2; lathe([(r0,z0),(r0-.2,z0+2.9)],[rd,wh][i%2],(0,0,0),'z',32); ring((0,0,z0),r0+.04,.1,ir,'z',32)
        lathe([(2.9,0),(2.7,.7)],ir,(0,0,1.9),'z',32); lathe([(1.5,16.8),(2.3,17.3),(2.3,17.5)],ir,(0,0,0),'z',28)
        door(0,2.6,1.1,1.8,mat('2f4a66'),-2.45); 
        for z,y in((6.8,-2.18),(10.0,-2.0),(13.4,-1.75)): lathe([(.42,-.1),(.42,.06)],GO(),(0,y,z),'y',20); ball((0,y-.08,z),.32,WIN() if on else mat('4a566c'),(1,.3,1))
        lampbox(17.6,1.65,on,ir,rd,roofh=2.0); tube([(0,0,22),(0,0,24)],.06,ir)
        for s in(-1,1): tube(smoothp([(s*2.1,-.6,17.3),(s*3.6,-.8,9),(s*4.4,-1,2.2)],8),.045,ir)
    if n==5:
        tb,tb2=wood('6e4432','4a2c24',2),wood('8b5a3e','613a2a',2); sn=mat('eef4ff','b9cdf0',.9); sh=wood('4a5a80','313c5c'); q=random.Random(6)
        rock((0,0,.3),4.4,mat('6c7a98','465272',.9),.4,11,4); 
        for i in range(12): a=2*pi*i/12; ball((4*math.cos(a),3.4*math.sin(a),.75),1.3,sn,(1,1,.4),n=14)
        z=1.4; W=5.0
        for i in range(4):
            h=[3.6,3.1,2.8,2.4][i]; box((0,0,z+h/2),(W,W*.85,h),tb,b=.08)
            for k in range(int(W/.6)+1): x=-W/2+k*W/int(W/.6); box((x,-W*.43,z+h/2),(.16,.16,h),tb2)
            win(0,z+h*.5,.75,1.1,-W*.43-.08,lit=on) if i else door(0,z,1.2,1.7,tb2,-W*.43-.1)
            r=W*.95; zz=z+h; lathe([(r,-.35),(r*.98,-.2),(W*.5,1.15)],sh,(0,0,zz),'z',4,r=(0,0,pi/4)); lathe([(r*.97,-.12),(r*.9,.05),(W*.52,1.25)],sn,(0,0,zz+.06),'z',4,r=(0,0,pi/4))
            for k in range(9): x=-r*.66+k*r*1.32/8; lathe([(.08,0),(.01,-q.uniform(.4,.95))],glow('cfe6ff',.35),(x,-r*.70,zz-.3),'z',8)
            z=zz+.9; W*=.76
        lampbox(z+.1,1.35,on,tb2,sh,roofh=2.2); lathe([(1.5,0),(.7,1.0),(.1,1.65)],sn,(0,0,z+.1+2.03+.55),'z',24)
    if n==6:
        rk=mat('d9a7a4','a8788c',.9); mb=mat('fbeee6','e2bfc4',.6); go=GO(); rs=mat('e58f9a','b8637a',.6)
        lathe([(.3,-6.2),(1.5,-4.4),(2.9,-2.2),(4.4,-.6),(4.7,0),(3.6,.35)],rk,(0,0,6.2),'z',11); 
        for i in range(9): a=2*pi*i/9+.3; box((2.8*math.cos(a),2.5*math.sin(a),4.0),(1.5,1.4,2.2),rk,(.3*math.sin(a),-.3*math.cos(a),a),.25)
        for i in range(14): a=2*pi*i/14; blob((4*math.cos(a),3.6*math.sin(a),6.5),.6,mat('9fbf86','6f9468',.95),3)
        lathe([(2.1,6.4),(1.9,7),(1.35,11),(1.1,15.5),(1.0,18.3),(1.8,18.9)],mb,(0,0,0),'z',28)
        for z,r in((8.6,1.72),(12.2,1.3),(15.4,1.14)): ring((0,0,z),r,.12,go,'z',28)
        door(0,6.7,1.0,1.7,rs,-2.0); win(0,10.4,.6,1.2,-1.5,go,on); win(0,13.8,.55,1.1,-1.25,go,on)
        ring((0,0,14),3.2,.1,go,'z',40); [tube([(1.2*math.cos(a),1.2*math.sin(a),14),(3.2*math.cos(a),3.2*math.sin(a),14)],.05,go) for a in(.4,1.97,3.54,5.11)]
        lampbox(19,1.3,on,go,rs,roofh=2.3)
        for x,y,z,c in((-5,.5,14.5,'e58f9a'),(5.2,.8,12.3,'f3c46a'),(-3.9,1.5,18.6,'f6dcc0')): ball((x,y,z),1.25,cloth(c),(1,1,1.15)); [tube(smoothp([(x+1.2*math.cos(t)*math.sin(s),y+1.2*math.sin(t)*math.sin(s),z+1.45*math.cos(s)) for s in np.linspace(.05,pi-.05,8)],3),.035,go) for t in np.linspace(0,2*pi,7)]; tube(smoothp([(x,y,z-1.4),(x*.8,y,9),(x*.65,y,6.5)],8),.035,ROPE())
    if n==7:
        ms=mat('d9dce8','9aa0bd',.85); dk=mat('46507e','2c3560',.6); go=GO(); q=random.Random(9)
        lathe([(4.6,0),(4.3,.5),(3.4,.7)],ms,(0,0,0),'z',30); lathe([(3.4,.6),(3.1,1.4),(2.6,1.5)],dk,(0,0,0),'z',30)
        lathe([(1.5,12.3),(1.95,12.7),(1.95,13.0),(1.1,13.6)],go,(0,0,0),'z',28); prof=[(2.2,1.4),(1.55,5),(1.35,9),(1.6,12.4)]; lathe(prof,ms,(0,0,0),'z',28)
        for z,r in((2.4,2.0),(5.4,1.5),(8.6,1.37),(11.4,1.5)): lathe([(r*1.05,-.3),(r*1.05,.3)],dk,(0,0,z),'z',28); ring((0,0,z+.32),r*1.05,.07,go,'z'); ring((0,0,z-.32),r*1.05,.07,go,'z')
        door(0,1.5,1.0,1.7,dk,-2.1); 
        for z,y in((7.1,-1.42),(10.1,-1.42)): star((0,y-.05,z),.45,glow('ffe9a8',2.4) if on else go,.1)
        # crescent cradle holding the lamp, open to the upper right
        N=30; c=(0,0,17.4); Rr=4.2; f=[];v=[]; T0,T1=math.radians(75),math.radians(345)
        for i in range(N+1):
            t=i/N; a=T0+(T1-T0)*t; w=.10+1.25*math.sin(pi*t)**.8; 
            for k in range(12): b=2*pi*k/12; rr=Rr-w*.5+w*.55*math.cos(b); v.append((c[0]+rr*math.cos(a),w*.5*math.sin(b),c[2]+rr*math.sin(a)))
        for i in range(N):
            for k in range(12): a=i*12+k;b=i*12+(k+1)%12; f.append((a,b,b+12,a+12))
        f+=[tuple(range(12)),tuple(range(N*12,N*12+12))]; obj(v,f,go,angle=60)
        gl=glow('ffeeb8',3.6) if on else mat('6c7698','49527a',.2,.1); ball((.35,0,17.6),1.75,gl,n=28)
        for ax in('y','x','z'): ring((.35,0,17.6),1.85,.07,go,ax,36)
        tube([(.35,0,19.4),(.35,0,21.4)],.05,go); star((.35,0,21.8),.55,glow('fff4cc',3) if on else go,.12); INFO['lamp']=(.35,0,17.6)
        for i in range(6): a=i*pi/3+.3; tube([(3.9*math.cos(a),3.6*math.sin(a),.4),(3.9*math.cos(a),3.6*math.sin(a),1.6)],.07,go); ball((3.9*math.cos(a),3.6*math.sin(a),1.8),.24,glow('ffe9a8',2.2 if on else .25))
# ---------------- the Marigold
def ferry():
    or_,cr,rd=cloth('f0a02c','c8741c'),cloth('fbe9c0','dcc088'),mat('b5303a','7e1c2a',.6); go=GO(); w=wood('9a5a38','6c3a26')
    X=[(-14,3.6,.1,.1),(-13,3.6,1.7,1.6),(-10,3.6,3.3,3.1),(-4,3.6,4.3,4.0),(3,3.6,4.2,3.9),(9,3.7,2.9,2.7),(13,3.9,1.2,1.1),(14.6,4,.15,.15)]
    at=loft(X,or_,n=48,pow_=2.0)
    e=bpy.context.scene.collection.objects[-1]; e.data.materials.append(cr); e.data.polygons.foreach_set('material_index',[1 if (i%48)//4%2 else 0 for i in range(len(e.data.polygons))])
    for x in(-11.5,-7.5,-3,1.5,6,10): band(at,x,go,.09,1.01,48)
    lathe([(0.05,-.9),(.5,-.3),(.9,.5)],go,(-13.8,0,3.6),'x',20)
    for s in(-1,1): obj([(9.5,s*2.2,3.7),(13.4,s*1.1,3.9),(15,s*4.0,4.0),(12.6,s*4.4,3.9)],[(0,1,2,3)],rd,solid=.18,bevel=.05)
    obj([(9.6,0,6.0),(13.2,0,4.9),(15,0,8.2),(12.7,0,8.6)],[(0,1,2,3)],rd,solid=.18,bevel=.05); obj([(9.6,0,1.4),(13.2,0,2.7),(14.8,0,-.2),(12.6,0,-.6)],[(0,1,2,3)],rd,solid=.18,bevel=.05)
    for o in bpy.context.scene.collection.objects:
        if o.type in('MESH','CURVE'): o.location.z+=.95
    # hull and two decks
    h=loft([(-9.4,-3.1,.12,.3),(-8,-3.6,1.1,.8),(-4,-3.9,1.75,1.1),(3,-3.9,1.75,1.1),(6.4,-3.7,1.3,.85),(7.2,-3.5,.7,.5)],rd,pow_=2.6); band(h,-4,go,.06); band(h,0,go,.06); band(h,3.4,go,.06)
    box((-.6,0,-2.95),(14.6,3.7,.2),w); box((-.4,0,-2.05),(12.4,3.0,1.7),mat('fbecc8','dcc49a',.8),b=.12); box((-.4,0,-1.1),(13.6,3.6,.18),w); box((-.8,0,-.35),(7.6,2.4,1.3),mat('fbecc8','dcc49a',.8),b=.12); box((-.8,0,.36),(8.4,2.8,.16),rd)
    for i in range(10): win(-5.7+i*1.18,-2.05,.7,.95,-1.52,w)
    for i in range(6): win(-3.8+i*1.18,-.35,.62,.75,-1.22,w)
    box((-5.7,0,-.35),(1.8,2.2,1.4),mat('fbecc8','dcc49a',.8),b=.1); box((-5.75,0,.42),(2.2,2.5,.14),rd); win(-5.7,-.3,1.1,.7,-1.12,w); box((-6.62,0,-.3),(.1,1.6,.7),WIN())
    for i in range(24): x=-8+i*.64; beam((x,-1.85,-2.9),(x,-1.85,-2.3),.06,go)
    tube([(-8,-1.85,-2.3),(6.8,-1.85,-2.3)],.06,go)
    for x in(-7.2,-3,2,6): 
        for y in(-1.6,1.6): tube([(x,y,-2.8),(x*1.05,y*1.6,2.2)],.045,ROPE())
    ring((7.9,0,-3.5),.2,.1,go,'x'); [obj([(7.9,0,-3.5),(7.95,1.9*math.cos(a)-.3*math.sin(a),-3.5+1.9*math.sin(a)+.3*math.cos(a)),(7.85,1.9*math.cos(a)+.3*math.sin(a),-3.5+1.9*math.sin(a)-.3*math.cos(a))],[(0,1,2)],go,solid=.1) for a in(.4,.4+2*pi/3,.4+4*pi/3)]
    ball((-9.6,0,-2.7),.45,glow('ffe9a8',4)); 
    t=bpy.data.curves.new('t','FONT'); t.body='MARIGOLD'; t.size=1.0; t.extrude=.03; t.align_x='CENTER'; t.align_y='CENTER'; t.materials.append(glow('ffe2a0',1.0)); o=bpy.data.objects.new('t',t); bpy.context.scene.collection.objects.link(o); o.location=(-.4,-1.86,-3.72); o.rotation_euler=(pi/2,0,0)
    P=smoothp([(-9.2,-1.0,-2.6),(-4,-2.1,-1.45),(2,-2.1,-1.5),(6.6,-1.2,-2.3)],8)
    for i,p in enumerate(P): 
        if i%2==0: ball(p,.13,glow(['ffcf70','ff9a5a','ffe9b0'][i//2%3],3),n=10)
# ---------------- gadgets, in the craft's own frame. Nose gadgets sit on nose point GN.
GN=(3.3,0,-.08)
def gadget(k):
    go=GO(); ir=IR(); rd=mat('d8402f','a32a20',.5); w=W1()
    if k=='magnet':
        c=Vector((2.05,-.35,-1.0)); beam((1.9,-.3,-.4),(1.95,-.35,-.85),.07,ir); P=[c+Vector((.55,0,.24)),c+Vector((.2,0,.24))]+[c+Vector((-.24*math.sin(a),0,.24*math.cos(a))) for a in np.linspace(0,pi,9)]+[c+Vector((.2,0,-.24)),c+Vector((.55,0,-.24))]
        tube(P,.125,rd); [cyl(c+Vector((.5,0,s*.24)),c+Vector((.74,0,s*.24)),.13,metal('e4ebf0','aab4c0')) for s in(-1,1)]
    if k=='springs':
        for x in(-.75,.95):
            P=[(x+.2*math.cos(a),-.4+.2*math.sin(a),-.62-.62*a/(2*pi*4)) for a in np.linspace(0,8*pi,90)]; tube(P,.05,go); lathe([(.34,0),(.38,-.06),(.34,-.14)],rd,(x,-.4,-1.26),'z',20); lathe([(.26,.05),(.26,-.05)],ir,(x,-.4,-.58),'z',18)
    if k=='scoop':
        c=Vector((1.0,-.42,-.86)); lathe([(.12,-.75),(.17,-.3),(.42,.28),(.46,.36),(.38,.36),(.12,-.25)],metal('d98a4a','a55a28',.3),c,'x',24,False,(0,.1,0)); ring(c+Vector((.36,0,-.03)),.44,.045,go,'x'); tube(smoothp([c+Vector((-.7,0,.06)),c+Vector((-1.0,.05,.15)),c+Vector((-1.15,.2,.45))],5),.1,go); beam(c+Vector((0,.05,.1)),c+Vector((0,.1,.5)),.08,ir)
    if k=='sail':
        x=-1.45; tube([(x,0,.2),(x-.15,0,2.45)],.055,w); tube([(x-.02,0,.75),(x-1.35,-.05,.95)],.045,w); g=mat('ffce5a','f09a34',.5,glow=.35); v=[];f=[];N=8
        for i in range(N+1):
            for j in range(N+1): s=i/N;t=j/N; a=Vector((x-.05-.1*s,0,.82+1.55*s)); b=Vector((x-1.3+1.13*s,-.05,1.0+1.4*s)); p=a.lerp(b,t); p.y-=.28*math.sin(pi*t)*math.sin(pi*min(1,s+.15)); v.append(p)
        f=[(i*(N+1)+j,i*(N+1)+j+1,(i+1)*(N+1)+j+1,(i+1)*(N+1)+j) for i in range(N) for j in range(N)]; obj(v,f,g,solid=.03,angle=180); q=Vector((x-.5,-.36,1.4)); lathe([(.17,-.02),(.17,.02)],rd,q,'y',18); [box(q+Vector((.29*math.cos(a),0,.29*math.sin(a))),(.12,.04,.05),rd,(0,-a,0),.01) for a in np.linspace(0,2*pi,9)[:-1]]
    if k=='bell':
        x=1.72; tube(smoothp([(x-.3,-.1,.25),(x-.3,-.1,1.05),(x-.15,-.1,1.28),(x+.1,-.1,1.22)],6),.05,ir); lathe([(.05,.0),(.16,-.06),(.21,-.25),(.25,-.4),(.34,-.5),(.3,-.5),(.1,-.3)],metal('f2c65a','bb882c',.22),(x+.1,-.1,1.2),'z',26); ball((x+.1,-.1,.66),.075,ir); ring((x+.1,-.1,.95),.215,.02,rd,'z'); tube([(x+.1,-.1,.62),(x+.06,-.1,.42)],.025,ROPE())
    if k=='chain':
        for i in range(5): x=-1.0+i*.45; z=-.42-.16*math.sin(pi*i/4); ring((x,-.95,z),.27,.055,go if i%2==0 else glow('ffcf70',1.4),'y' ,22)
    if k=='ram':
        n=Vector(GN); lathe([(.44,-.45),(.46,-.3),(.3,.15),(.02,.95)],ir,n,'x',8); ring(n+Vector((-.32,0,0)),.46,.06,go,'x'); [ball(n+Vector((-.1,-.36*math.cos(a),.36*math.sin(a))),.06,go,n=8) for a in np.linspace(-1.4,1.4,6)]
    if k=='whirligig':
        n=Vector(GN)+Vector((.25,0,0)); cyl(n-Vector((.35,0,0)),n+Vector((.1,0,0)),.07,w); cs=[rd,mat('f3e2b8','d8bf8a'),mat('4d8fb0','30677f'),mat('f3e2b8','d8bf8a')]
        for i in range(4):
            a=i*pi/2+.35; f=lambda r,b,dx=0:n+Vector((.1,0,0))+Matrix.Rotation(-.75,3,'Z')@Vector((dx,r*math.cos(b),r*math.sin(b))); obj([f(.05,a),f(.62,a-.12,.05),f(.82,a+.18,.16),f(.7,a+.42,.2),f(.3,a+.5,.06)],[(0,1,2,3,4)],cs[i],solid=.05,bevel=.015)
        ball(n+Vector((.12,0,0)),.12,go)
# ---------------- scenery
def gable(c,s,rh,wall,roof,over=.35,along='x'):
    x,y,z=c; L,W,H=s; box((x,y,z+H/2),(L,W,H),wall,b=.06); zt=z+H
    if along=='x':
        for q in(-1,1): obj([(x+q*L/2,y-W/2,zt),(x+q*L/2,y+W/2,zt),(x+q*L/2,y,zt+rh)],[(0,1,2)],wall,solid=.1)
        for q in(-1,1): obj([(x-L/2-over,y,zt+rh+.06),(x+L/2+over,y,zt+rh+.06),(x+L/2+over,y+q*(W/2+over),zt-over*rh/(W/2)+.06),(x-L/2-over,y+q*(W/2+over),zt-over*rh/(W/2)+.06)],[(0,1,2,3)],roof,solid=.16,bevel=.04)
        tube([(x-L/2-over,y,zt+rh+.12),(x+L/2+over,y,zt+rh+.12)],.09,roof)
    else:
        obj([(x-L/2,y-W/2,zt),(x+L/2,y-W/2,zt),(x,y-W/2,zt+rh)],[(0,1,2)],wall,solid=.12)
        for q in(-1,1): obj([(x,y-W/2-over,zt+rh+.06),(x,y+W/2+over,zt+rh+.06),(x+q*(L/2+over),y+W/2+over,zt-over*rh/(L/2)+.06),(x+q*(L/2+over),y-W/2-over,zt-over*rh/(L/2)+.06)],[(0,1,2,3)],roof,solid=.16,bevel=.04)
def chimney(x,y,z,h,m): box((x,y,z+h/2),(.6,.6,h),m,b=.05); box((x,y,z+h),(.76,.76,.16),m,b=.04)
def prop(k):
    go=GO(); w1,w2=W1(),W2(); ir=IR(); st=mat('b8ab9c','887c78',.9); wh=mat('f6ead0','d8c8a6',.95); rd=mat('c8473a','96302a',.8)
    if k=='windmill':
        lathe([(2.2,0),(2.1,.8)],st,(0,0,0),'z',24); lathe([(1.9,.7),(1.25,6.2)],wh,(0,0,0),'z',8,r=(0,0,pi/8)); lathe([(1.55,0),(1.35,.6),(.5,1.6),(.05,1.8)],rd,(0,0,6.1),'z',20); door(0,.8,1.0,1.5,w2,-1.75); win(0,4.3,.6,.8,-1.42)
        h=Vector((.0,-1.75,6.7)); cyl(h+Vector((0,1.2,0)),h,.16,w2); INFO['hub']=h
        for i in range(4):
            a=i*pi/2+.35; u=Vector((math.cos(a),0,math.sin(a))); v=Vector((-math.sin(a),0,math.cos(a))); beam(h,h+u*4.3,.12,w2)
            obj([h+u*1.0,h+u*4.2,h+u*4.2+v*.95,h+u*1.0+v*.95],[(0,1,2,3)],cloth('fbf0d4','dcc79c'),solid=.04); [tube([h+u*q-Vector((0,.05,0)),h+u*q+v*.95-Vector((0,.05,0))],.035,w2) for q in(1,1.8,2.6,3.4,4.2)]; tube([h+u*1-Vector((0,.05,0))+v*.95,h+u*4.2+v*.95-Vector((0,.05,0))],.035,w2)
        ball(h-Vector((0,.1,0)),.24,go)
    if k=='farmhouse':
        gable((0,0,0),(6.4,4.2,2.7),2.1,wh,rd); gable((-1.6,-2.3,0),(2.4,1.2,2.5),1.3,wh,rd,.25,'y'); chimney(2.2,.6,3.2,2.0,st); door(-1.6,0,1.0,1.6,w2,-2.95); [win(x,1.45,.9,1.0,-2.15) for x in(.8,2.3)]; box((0,0,.15),(6.6,4.4,.35),st)
        for i in range(7): blob((.0+i*.5,-2.6,.25),.28,mat(['86a64c','f0a8b8','7f9f48'][i%3],None,.95),3)
    if k=='cottage':
        gable((0,0,0),(4.2,3.4,2.2),2.3,mat('f0d8a8','cfae74',.95),wood('c79a5a','9a7038')); chimney(-1.4,.4,2.8,1.9,st); door(-.7,0,.9,1.4,mat('4d8fb0','30677f'),-1.75); win(.9,1.15,.9,.9,-1.72); box((0,0,.12),(4.4,3.6,.3),st); [blob((.4+i*.45,-2.1,.2),.25,mat(['f6c9d2','86a64c'][i%2],None,.95),3) for i in range(4)]
    if k=='stilthouse':
        for x in(-2.4,-.8,.8,2.4):
            for y in(-1.6,1.4): beam((x*1.05,y,0),(x,y,2.6),.2,w2)
        box((0,-.2,2.65),(6.2,4.4,.22),w1); gable((.3,.2,2.75),(4.2,3.0,2.0),1.7,wood('3d9a98','28706f',2),mat('e89a3c','b9702a',.8)); door(-.6,2.75,.9,1.4,w2,-1.36); win(1.2,3.9,.9,.9,-1.32)
        for i in range(12): beam((-3+i*.545,-2.35,2.7),(-3+i*.545,-2.35,3.35),.06,w2)
        beam((-3.05,-2.35,3.35),(3.05,-2.35,3.35),.09,w1); tube([(-2.9,-2.3,3.4),(-2.9,-2.3,4.6)],.05,w2); lathe([(.1,-.55),(.26,-.42),(.26,-.12),(.1,0)],glow('ffb45c',2),(-2.9,-2.35,4.6),'z',12); [beam((2.4,-2.5,.3*i),(2.9,-2.5,.3*i),.06,w1) for i in range(1,9)]
    if k=='jetty':
        for x in(-3.6,-1.8,0,1.8,3.6):
            for y in(-.7,.7): beam((x,y,0),(x,y,1.6 if abs(x)>3 else 1.25),.2,w2)
        [box((-3.8+i*.42,0,1.15),(.36,1.8,.12),w1 if i%2 else w2,b=.02) for i in range(19)]; tube([(3.6,-.7,1.6),(3.6,-.7,2.7)],.05,ir); lathe([(.1,-.5),(.24,-.38),(.24,-.1),(.1,0)],glow('ffb45c',2),(3.6,-.7,3.1),'z',12); lathe([(.35,0),(.42,.35),(.35,.7)],w2,(-2.6,0,1.2),'z',16); tube(smoothp([(-3.6,-.75,1.5),(-2.7,-.85,.8),(-1.8,-.75,1.2)],6),.04,ROPE())
    if k=='sailboat':
        loft([(-3,.9,.5,.55),(-1.5,.7,.95,.6),(.6,.7,.9,.6),(2.4,.95,.4,.5),(3.1,1.25,.06,.12)],mat('b5303a','7e1c2a',.6)); band(lambda x:(.7,.95,.6),0,go,.001) if 0 else None; beam((-2.9,0,1.42),(2.9,0,1.5),.9,w1,.1); tube([(.2,0,1.2),(.2,0,8.2)],.09,w2); tube([(.2,0,2.1),(-2.9,-.1,2.3)],.07,w2)
        for A,B,C,c in(((.05,0,8),(.05,0,2.3),(-2.8,-.1,2.45),'fbe9c0'),((.4,0,7.5),(3.0,0,1.6),(.5,-.1,2.0),'f0a02c')): 
            v=[];N=8
            for i in range(N+1):
                for j in range(N+1): s=i/N;t=j/N; p=Vector(A).lerp(Vector(B),s).lerp(Vector(A).lerp(Vector(C),s),t); p.y-=.5*math.sin(pi*t)*s; v.append(p)
            obj(v,[(i*(N+1)+j,i*(N+1)+j+1,(i+1)*(N+1)+j+1,(i+1)*(N+1)+j) for i in range(N) for j in range(N)],cloth(c),solid=.03,angle=180)
        obj([(.2,0,8.6),(.2,0,8.2),(-.7,0,8.4)],[(0,1,2)],rd,solid=.03)
    if k=='ropebridge':
        f=lambda x:3.0+.055*x*x; 
        for s in(-1,1):
            for y in(-.7,.7): beam((s*6.4,y,0),(s*6.2,y,6.8),.26,w2)
            beam((s*6.25,-.8,6.4),(s*6.25,.8,6.4),.18,w2)
        for i in range(29): x=-6.1+i*.436; box((x,0,f(x)),(.32,1.3,.09),w1 if i%2 else w2,(0,-math.atan(.11*x),0),.02)
        for y in(-.7,.7):
            tube([(x,y,f(x)+1.15) for x in np.linspace(-6.2,6.2,24)],.05,ROPE()); [tube([(x,y,f(x)),(x,y,f(x)+1.15)],.03,ROPE()) for x in np.linspace(-5.6,5.6,12)]
        for i in range(9): x=-5+i*1.25; obj([(x-.2,-.75,f(x)+1.1),(x+.2,-.75,f(x)+1.1),(x,-.78,f(x)+.6)],[(0,1,2)],cloth(['d8402f','f4e3bd','3d9a98'][i%3]),solid=.02)
    if k=='canyonhut':
        s1,s2=mat('d8754a','a94c32',.95),mat('e79a62','bb6a42',.95); box((0,0,1.4),(5,3.6,2.8),s2,b=.3,taper=.93); box((.9,.3,3.6),(2.8,2.6,1.8),s1,b=.28,taper=.93); door(-1.2,0,.9,1.5,mat('3d8f86','286660'),-1.82); win(.8,1.5,.8,.8,-1.72,w2); win(.9,3.6,.7,.7,-.98,w2)
        [cyl((-2.0+i*.7,-1.6,2.35),(-2.0+i*.7,-2.1,2.35),.08,w2) for i in range(7)]; [obj([(-2.4+i*.55,-1.7,2.4),(-1.85+i*.55,-1.7,2.4),(-1.85+i*.55,-2.9,1.95),(-2.4+i*.55,-2.9,1.95)],[(0,1,2,3)],cloth(['d8402f','f4e3bd'][i%2]),solid=.04) for i in range(5)]; [beam((x,-2.85,0),(x,-2.85,2),.09,w2) for x in(-2.3,.3)]; beam((2.6,-.8,0),(2.2,-.8,3.2),.08,w2); lathe([(.2,0),(.36,.3),(.3,.6),(.18,.7)],s1,(1.9,-2.2,0),'z',16)
    if k=='lightship':
        loft([(-5,1.7,.12,.5),(-4,1.2,1.0,1.0),(-1,.95,1.5,1.1),(2.5,1.0,1.4,1.1),(4.6,1.4,.8,.9),(5,1.6,.4,.6)],mat('b5303a','7e1c2a',.6),pow_=2.6); box((-.2,0,2.2),(8.4,2.4,.16),w1); box((1.2,0,3.0),(3.2,1.9,1.5),wh,b=.1); box((1.2,0,3.85),(3.6,2.3,.14),rd); [win(.3+i*.9,3.05,.55,.6,-.98) for i in range(3)]; lathe([(.5,2.2),(.3,8)],wh,(-1.6,0,0),'z',16); lathe([(.8,0),(.8,.12)],ir,(-1.6,0,8),'z',20); lathe([(.5,0),(.5,1.0)],glow('ffe2a0',3),(-1.6,0,8.1),'z',18); lathe([(.7,0),(.1,.6)],rd,(-1.6,0,9.1),'z',18); [tube([(-1.6,0,7.8),(x,0,2.2)],.035,ir) for x in(-4.6,3.8)]
    if k=='buoy':
        lathe([(.2,-.2),(1.3,.1),(1.4,.6),(1.0,1.0)],rd,(0,0,.2),'z',24); ring((0,0,.7),1.4,.1,wh,'z'); [beam((.8*math.cos(a),.8*math.sin(a),1.1),(.25*math.cos(a),.25*math.sin(a),3.2),.1,ir) for a in(.5,2.07,3.64,5.2)]; lathe([(.35,0),(.35,.6)],glow('ffb45c',2.6),(0,0,3.2),'z',16); lathe([(.45,0),(.05,.4)],ir,(0,0,3.8),'z',16); lathe([(.08,.3),(.3,0),(.36,-.1)],go,(0,0,2.2),'z',16)
    if k=='chalet':
        sn=mat('eef4ff','b9cdf0',.9); gable((0,0,0),(5.4,4,1.6),.01,st,st,0); gable((0,0,1.6),(5.6,4.2,2.0),2.0,wood('8b5a3e','613a2a'),wood('4a5a80','313c5c'),.7); 
        for q in(-1,1): obj([(-3.35,0,5.85),(3.35,0,5.85),(3.35,q*2.6,3.35),(-3.35,q*2.6,3.35)],[(0,1,2,3)],sn,solid=.3,bevel=.13)
        chimney(1.6,.7,4.6,1.8,st); ball((1.6,.7,6.5),.45,sn,(1,1,.4)); [win(-1.8+i*1.8,2.7,.8,.9,-2.15) for i in range(3)]; door(-.9,0,1,1.3,W2(),-2.05); beam((-2.8,-2.6,1.75),(2.8,-2.6,1.75),.5,w2,.12); [beam((-2.7+i*.6,-2.8,1.8),(-2.7+i*.6,-2.8,2.4),.07,w2) for i in range(10)]; beam((-2.8,-2.8,2.4),(2.8,-2.8,2.4),.1,w1); [ball((x,-2.2,.1),.8,sn,(1.4,1,.35)) for x in(-2.4,1.2,2.8)]
    if k=='watchtower':
        sn=mat('eef4ff','b9cdf0',.9); [beam((x,y,0),(x*.62,y*.62,6),.22,w2) for x in(-1.6,1.6) for y in(-1.4,1.4)]; [beam((-1.5+.1*i,-1.3+.08*i,.6+1.8*i),(1.4-.12*i,-1.2+.1*i,2.2+1.8*i),.11,w1) for i in range(3)]; box((0,0,6.1),(3.2,2.9,.22),w1); box((0,0,7.1),(2.2,1.9,1.9),W1(),b=.05); win(0,7.2,.9,.8,-1.0); lathe([(2.2,0),(.1,1.5)],wood('4a5a80','313c5c'),(0,0,8.0),'z',4,r=(0,0,pi/4)); lathe([(2.1,.1),(.2,1.6)],sn,(0,0,8.08),'z',4,r=(0,0,pi/4)); [beam((-1.5+i*.375,-1.4,6.2),(-1.5+i*.375,-1.4,6.9),.06,w2) for i in range(9)]; beam((-1.55,-1.4,6.9),(1.55,-1.4,6.9),.09,w1)
    if k=='skychapel':
        rk=mat('d9a7a4','a8788c',.9); lathe([(.2,-3.2),(1.6,-1.8),(3.4,-.4),(3.7,0),(3,.25)],rk,(0,0,3.2),'z',10); [blob((3*math.cos(a),2.6*math.sin(a),3.4),.5,mat('9fbf86','6f9468',.95),3) for a in np.linspace(0,2*pi,11)]; mb=mat('fbeee6','e2bfc4',.6); rs=mat('e58f9a','b8637a',.6); gable((.7,0,3.4),(3.4,2.4,2.0),1.6,mb,rs); box((-1.5,0,5.2),(1.5,1.5,3.8),mb); lathe([(1.25,0),(.04,2.4)],rs,(-1.5,0,7.1),'z',4,r=(0,0,pi/4)); ball((-1.5,0,9.6),.14,go); lathe([(.12,.3),(.3,-.1),(.38,-.25)],go,(-1.5,-.8,6.3),'z',16); door(-1.5,3.4,.7,1.2,rs,-.78); [win(.3+i*1.2,4.6,.5,1.0,-1.24,go) for i in range(2)]
    if k=='moonhut':
        ms=mat('d9dce8','9aa0bd',.85); dk=mat('46507e','2c3560',.6); lathe([(2.6,0),(2.6,.4)],dk,(0,0,0),'z',28); lathe([(2.4*math.cos(t),.3+2.28*math.sin(t)) for t in np.linspace(0,pi/2,14)],ms,(0,0,0),'z',36); [ring((0,0,z),math.sqrt(max(.1,2.4**2-((z-.3)/.95)**2))+.02,.06,go,'z',32) for z in(.8,1.7)]; cyl((0,-1.6,.95),(0,-2.75,.95),.8,dk); lathe([(.62,-.05),(.62,.05)],go,(0,-2.78,.95),'y',20); ball((0,-2.8,.95),.52,WIN(),(1,.2,1)); ball((1.45,-1.6,1.4),.4,WIN(),(1,.6,1)); tube([(-1.0,0,2.3),(-1.0,0,4.4)],.06,go); star((-1.0,0,4.7),.35,glow('ffe9a8',2.5),.08)
    if k=='telescope':
        dk=mat('46507e','2c3560',.6); [beam((1.1*math.cos(a),1.1*math.sin(a),0),(0,0,2.2),.15,go) for a in(.6,2.7,4.8)]; ball((0,0,2.3),.32,dk); d=Vector((.8,-.05,.6)).normalized(); o=Vector((0,0,2.6)); cyl(o-d*1.5,o+d*.4,.32,dk); cyl(o+d*.3,o+d*2.3,.42,dk); [cyl(o+d*q,o+d*(q+.14),r,go) for q,r in((-1.5,.37),(.3,.48),(2.2,.5))]; cyl(o-d*1.9,o-d*1.5,.16,go); ball(o+d*2.3,.38,glow('bfe0ff',1.2),(1,1,.5))
PROPS='windmill farmhouse cottage stilthouse jetty sailboat ropebridge canyonhut lightship buoy chalet watchtower skychapel moonhut telescope'.split()
ALL=[f'launch_{i}' for i in range(1,6)]+[f'beacon_{i}_{s}' for i in range(1,8) for s in('off','on')]+['ferry']+['g_'+g for g in 'magnet springs scoop sail bell chain ram whirligig'.split()]+PROPS
def go_(want):
    jf=os.path.join(ROOT,'.tmp','raw','props.json')
    for nm in ALL:
        if not any(nm==w or nm.startswith(w) for w in want): continue
        clear(); INFO.clear(); NSC[0]=.3 if nm.startswith('beacon') or nm=='ferry' else 1 if nm[:2] in('la','g_') else .5; R.seed(7); J=json.load(open(jf)) if os.path.exists(jf) else {}
        if nm.startswith('launch'): view(18,14,1024,640,100,level=True); launcher(int(nm[-1]))
        elif nm.startswith('g_'): view(18,14,1024,640,100,level=True); gadget(nm[2:])
        elif nm.startswith('beacon'): view(9,16,720,1080,40,(0,0,11.9),True); beacon(int(nm[7]),nm.endswith('on'))
        elif nm=='ferry': view(5,-14,1100,560,32,(0,0,2.0),True); ferry()
        else: view(10,16,900,720,60,(0,0,5),True); prop(nm)
        render(nm); NSC[0]=1; c=bpy.context.scene.render; b=px((0,0,0)); J[nm]=dict(size=[c.resolution_x,c.resolution_y],base=[c.resolution_x/2+b[0],c.resolution_y/2+b[1]],ppm=V['ppm'],**{k:[c.resolution_x/2+px(v)[0],c.resolution_y/2+px(v)[1]] for k,v in INFO.items()}); json.dump(J,open(jf,'w'),indent=1); print('T',nm)
if __name__=='__main__': setup(); go_(WANT)
