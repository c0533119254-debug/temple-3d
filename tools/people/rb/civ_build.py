# 174.2: textures + tex.json + GLB for each civilian model.  python3 civ_build.py NAME FBXDIR [SKIRT]
import sys,os,json,subprocess,glob
from PIL import Image
name,d=sys.argv[1],sys.argv[2];skirt=sys.argv[3] if len(sys.argv)>3 else ''
W='/home/user/rbwork/civ/';T=d+'/Textures/';tex={}
for f in sorted(glob.glob(T+'*_color.tga')):
    base=os.path.basename(f)[:-10]  # e.g. f002_body
    kind=base.split('_')[-1]
    im=Image.open(f)
    if kind=='opacity':
        im=im.convert('RGBA').resize((256,256),Image.LANCZOS);out=W+name+'_'+base+'.webp';im.save(out,quality=85,method=6)
        tex[base]={'color':out,'alpha':'MASK','double':True,'rough':0.8};continue
    sz=512;im=im.convert('RGB').resize((sz,sz),Image.LANCZOS);out=W+name+'_'+base+'.webp';im.save(out,quality=82,method=6)
    t={'color':out,'rough':0.85 if kind=='body' else 0.7}
    n=T+base+'_normal.tga'
    if os.path.exists(n):
        o2=W+name+'_'+base+'_n.webp';Image.open(n).convert('RGB').resize((256,256),Image.LANCZOS).save(o2,quality=88,method=6);t['normal']=o2
    tex[base]=t
json.dump(tex,open(W+name+'.json','w'),indent=1)
fbx=glob.glob(d+'/Export/*[0-9].fbx')[0]
env=dict(os.environ,CIV='1');
if skirt:env['SKIRT']=skirt
r=subprocess.run(['node','retarget.mjs',fbx,W+name+'.glb',W+name+'.json'],env=env,capture_output=True,text=True)
print([l for l in r.stdout.split('\n') if 'wrote' in l] or r.stderr[-800:]);print(name,os.path.getsize(W+name+'.glb'))
