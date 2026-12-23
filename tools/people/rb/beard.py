# 174.1/174.2: paint a beard on a Rocketbox male head texture, using the beard of Male_Adult_05 (m009) as the hair detail.
# python3 beard.py in.webp out.webp R,G,B|keep  [normal_in normal_out]
import sys,numpy as np
from PIL import Image
src,out,col=sys.argv[1:4]
L=lambda f,s=None:np.asarray(Image.open(f).convert('RGB').resize(s) if s else Image.open(f).convert('RGB')).astype(np.float32)
a=L(src);S=a.shape[1::-1]
b=L('/home/user/rbwork/m009_head_color.webp',S);m=np.asarray(Image.open('/home/user/rbwork/beardmask.png').resize(S)).astype(np.float32)/255;M=m[...,None]
lb=b.mean(-1,keepdims=True);mb=(lb[...,0]*m).sum()/m.sum()
if col=='keep':beard=np.clip(b*1.08,0,255);op=1.0
else:hc=np.array([float(x) for x in col.split(',')],np.float32);beard=np.clip(hc*(lb/mb)**1.5,0,255);op=0.93
Image.fromarray((a*(1-M*op)+beard*M*op).astype(np.uint8)).save(out,quality=86,method=6)
if len(sys.argv)>5:
  n=L(sys.argv[4]);nb=L('/home/user/rbwork/m009_head_normal.webp',n.shape[1::-1]);mm=np.asarray(Image.open('/home/user/rbwork/beardmask.png').resize(n.shape[1::-1])).astype(np.float32)[...,None]/255
  Image.fromarray((n*(1-mm)+nb*mm).astype(np.uint8)).save(sys.argv[5],quality=88,method=6)
