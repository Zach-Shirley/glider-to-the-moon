# Stack craft parts into previews and contact sheets. python sheet.py craft 12 | python sheet.py list out name name...
import sys,os; from PIL import Image
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','.tmp','raw')); L=lambda n:Image.open(f'{R}/{n}.png').convert('RGBA')
def craft(n,sh,w,e,k,t,b):
    im=Image.new('RGBA',(1024,640))
    for p in(f'farwing_{sh}_{w}',f'tail_{t}',f'engine_{k}_{e}',f'body_{b}',f'nearwing_{sh}_{w}'): im.alpha_composite(L(f's{n}_{p}'))
    return im
def grid(ims,cols,w,h,bg=(150,176,190,255)):
    s=Image.new('RGBA',(cols*w,-(-len(ims)//cols)*h),bg)
    for i,m in enumerate(ims): m=m.copy(); m.thumbnail((w,h),Image.LANCZOS); s.alpha_composite(m,((i%cols)*w+(w-m.width)//2,(i//cols)*h+(h-m.height)//2))
    return s
if sys.argv[1]=='craft':
    for c in sys.argv[2]:
        n=int(c); v=[craft(n,'even',1,1,'steady',1,1),craft(n,'broad',2,2,'steady',2,1),craft(n,'swept',3,3,'burst',3,2),craft(n,'even',3,3,'steady',3,2)]
        v[3].save(f'{R}/preview_s{n}.png'); g=grid(v,2,800,500); row=grid(v+[craft(n,'broad',1,1,'burst',1,1),craft(n,'broad',3,3,'steady',3,2),craft(n,'swept',1,1,'steady',1,1),craft(n,'even',2,2,'burst',2,1)],16,100,64)
        o=Image.new('RGBA',(1600,1064),(150,176,190,255)); o.paste(g,(0,0)); o.paste(row,(0,1000)); o.convert('RGB').save(f'{R}/sheet_s{n}.png')
else:
    ims=[L(a) for a in sys.argv[3:]]; c=min(len(ims),4); grid(ims,c,1600//c,int(1600//c*.8)).convert('RGB').save(f'{R}/{sys.argv[2]}.png')
