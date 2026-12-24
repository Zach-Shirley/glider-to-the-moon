# One Blender process, many pictures (each new process recompiles shaders). Work list: lines of .tmp/todo.txt, re-read as it goes.
#   c2 body,wing_even_3     craft stage 2, only names containing those words (none = all)
#   p launch beacon_2       props by prefix
import sys,os,time,importlib; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib,craft,props; from lib import *
todo=os.path.join(ROOT,'.tmp','todo.txt'); idle=0; setup(level=True)
while idle<60:
    L=[l.strip() for l in open(todo) if l.strip()] if os.path.exists(todo) else []
    if not L: idle+=1; time.sleep(5); continue
    idle=0; open(todo,'w').write('\n'.join(L[1:])); j=L[0].split(); print('START',L[0],flush=True)
    if j[0]=='quit': break
    try:
        for m in(craft,props): importlib.reload(m)
        for k in('mat',): pass
        if j[0][0]=='c':
            n=int(j[0][1]); view(18,14,1024,640,100,level=True)
            for name,fn in craft.allparts(n):
                if len(j)>1 and not any(f in name for f in j[1].split(',')): continue
                clear(); fn(); render(name); print('T',name,flush=True)
            craft.save()
        else: props.go_(j[1:])
    except Exception:
        import traceback; traceback.print_exc()
