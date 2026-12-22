# Paint the Rocketbox m204 robe into a plain ketonet: no buttons/pocket, bare feet.
import sys, numpy as np
from PIL import Image, ImageFilter
T=sys.argv[1]; out=sys.argv[2]
c=np.array(Image.open(T+'m204_body_color.tga').convert('RGB')).astype(np.int16)
n=np.array(Image.open(T+'m204_body_normal.tga').convert('RGB')).astype(np.int16)
def mirror_patch(a, x0,x1,y0,y1, cx):
    # copy pixels from the mirror side of vertical axis cx
    xs=np.arange(x0,x1); src=(2*cx-xs).astype(int)
    a[y0:y1, x0:x1]=a[y0:y1, src][:, :]
def shift_patch(a,x0,x1,y0,y1,dx):
    a[y0:y1,x0:x1]=a[y0:y1,x0+dx:x1+dx]
for a,isn in ((c,0),(n,1)):
    # pocket (right chest) from mirror side
    mirror_patch(a,1080,1245,1220,1415,1026)
    if isn: a[1220:1415,1080:1245,0]=255-a[1220:1415,1080:1245,0]  # mirrored normal: flip X
    # button placket: copy a strip from the left
    shift_patch(a,995,1075,1060,1500,-95)
# bare feet: in both sandal boxes, turn leather into skin
skin=np.array([196,140,104])
for (x0,x1,y0,y1) in ((440,800,1740,2048),(1250,1610,1740,2048),(500,620,1490,1745),(1430,1550,1490,1745)):
    p=c[y0:y1,x0:x1].astype(np.float32)
    r,g,b=p[...,0],p[...,1],p[...,2]
    lum=(0.3*r+0.59*g+0.11*b)
    skinlike=(r>140)&(r>g+25)&(g>b)&(lum>110)
    keep=(p.sum(-1)<15)  # empty background
    detail=(lum/np.maximum(1,lum.mean()))[...,None]
    tgt=np.clip(skin*(0.85+0.25*detail),0,255)
    cloth=(lum>150)&((p.max(-1)-p.min(-1))<45)
    m=(~skinlike)&(~keep)&(~cloth)
    p[m]=tgt[m]
    c[y0:y1,x0:x1]=p.astype(np.int16)
    q=n[y0:y1,x0:x1]; q[m]=(q[m]*0.25+np.array([128,128,255])*0.75).astype(np.int16)  # flatten strap bumps
Image.fromarray(np.clip(c,0,255).astype(np.uint8)).resize((1024,1024),Image.LANCZOS).save(out+'body_color.webp',quality=86)
Image.fromarray(np.clip(n,0,255).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(out+'body_normal.webp',quality=88)
Image.fromarray(np.clip(c,0,255).astype(np.uint8)).crop((0,950,2048,2048)).resize((1024,549)).save('/tmp/paintcheck.jpg')
