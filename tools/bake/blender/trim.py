# Crops beacons and scenery so the base centre sits at the bottom centre, and copies lamp points to art/craft.json. Run after batch.py.
import json,os; from PIL import Image
R=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..')); jf=R+'/.tmp/raw/props.json'; J=json.load(open(jf)); cf=R+'/art/craft.json'; C=json.load(open(cf)); O=C.setdefault('props',{})
for n,d in J.items():
    if n.startswith(('launch','g_','ferry')) or d.get('trimmed'): continue
    p=f'{R}/.tmp/raw/{n}.png'; im=Image.open(p); mt=os.path.getmtime(p); x0,y0,x1,y1=im.getbbox(); bx,by=d['base']; h=round(max(bx-x0,x1-bx))+4; b=max(y1+2,round(by)); t=max(0,y0-4)
    im.crop((round(bx)-h,t,round(bx)+h,b)).save(p); os.utime(p,(mt,mt)); o=dict(ppm=d['ppm'],w=2*h,h=b-t,sink=round(b-by))
    for k in('lamp','hub'):
        if k in d: o[k]=[round(d[k][0]-bx),round(d[k][1]-b)]
    O[n]=o; d['trimmed']=True; print(n,o)
C['propsNote']='Pixels from bottom centre of the trimmed picture, y down (so lamps are negative). sink: how far the picture reaches below the ground point.'
json.dump(J,open(jf,'w'),indent=1); json.dump(C,open(cf,'w'),indent=1)
