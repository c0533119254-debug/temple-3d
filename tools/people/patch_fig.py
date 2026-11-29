#!/usr/bin/env python3
# 146.0: plug the MakeHuman kit into FIG (src/main/20-living-city.js). Run from the repo root: python3 patch_fig.py kit.json
import sys, json, re
P = 'src/main/20-living-city.js'
s = open(P, encoding='utf-8').read()
kit = json.load(open(sys.argv[1]))
lines = s.split('\n')

# 1) data line (after line 3, before the FIG comment)
data = '/* 146.0 · ערכת האנשים מ־MakeHuman (גוף, שלד ומשקלות: CC0, makehumancommunity/makehuman). נבנית מראש ב־tools/people/build_people.py: גבר, אישה וילד (שינויי צורה), שתי דרגות פירוט (קרוב ואמצע). רישיון: chars/ASSETS_LICENSES.md */const PKIT=' + json.dumps(kit, separators=(',', ':')) + ';'
assert lines[3].startswith('/* 132.0 · ערכת אנשים חדשה')
if 'const PKIT=' in s:
    i = [k for k, l in enumerate(lines) if 'const PKIT=' in l][0]; lines[i] = data
else:
    lines.insert(3, data)
s = '\n'.join(lines)

# 2) build(): near/mid come from the kit; only the far silhouette is still built here
a = s.index('    if(far==="mid"){/* 139.0')
b = s.index('    }else if(far){/* צללית רחוקה')
c = s.index('    }else{\n      /* רגליים: נעל, שוק, ירך')
d = s.index('    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));const F=new Float32Array(A.lg.length*4)')
far = s[b:c].replace('    }else if(far){', '    if(far){', 1)
s = s[:a] + '    if(far!==true)return buildMH(kit,far==="mid"?"mid":"near");\n' + far + '    }\n' + s[d:]
old_end = 'g.setAttribute("fv",new T.BufferAttribute(F,4));g.computeBoundingSphere();return g}'
new_end = ('g.setAttribute("fv",new T.BufferAttribute(F,4));'
           '/* 146.0: לצללית אין שינויי צורה; fw.w=-1 מסמן "גוף ישן" (גפיים קשיחות סביב 0.92/1.37) */'
           'const FW=new Float32Array(A.lg.length*4),Z3=new Float32Array(A.lg.length*3);for(let i=0;i<A.lg.length;i++){const ar=Math.abs(A.lg[i])>1.5;FW[i*4]=A.lg[i]?1:0;FW[i*4+2]=ar?1.37:0.92;FW[i*4+3]=-1}'
           'g.setAttribute("fw",new T.BufferAttribute(FW,4));g.setAttribute("dF",new T.BufferAttribute(Z3,3));g.setAttribute("dK",new T.BufferAttribute(Z3.slice(),3));g.computeBoundingSphere();return g}')
assert old_end in s
s = s.replace(old_end, new_end, 1)

# 3) buildMH: decode the kit, keep the parts of this kit (civ / koh / all), add hat, migba'at and long beard
mh = r'''  /* 146.0 · גוף אדם אמיתי (MakeHuman). עור אחד רציף; בגדים הם "קליפה" מתוך הגוף; גבר/אישה/ילד = שינוי צורה באותה גיאומטריה (dF, dK), לכל אדם בנפרד */
  const PK=(function(){const b64=x=>{const q=atob(x),u=new Uint8Array(q.length);for(let i=0;i<q.length;i++)u[i]=q.charCodeAt(i);return u.buffer};
    const dec=L=>({n:L.n,t:L.t,pos:new Int16Array(b64(L.pos)),dF:new Int16Array(b64(L.dF)),dK:new Int16Array(b64(L.dK)),fv:new Int8Array(b64(L.fv)),fw:new Int16Array(b64(L.fw)),idx:new Uint16Array(b64(L.idx))});
    return{near:dec(PKIT.near),mid:dec(PKIT.mid),H:PKIT.heights,J:PKIT.joints}})();
  const HJ=(w,j,k)=>PK.J[w][j][k];
  function buildMH(kit,level){const K=PK[level],has=g=>g<0||(kit==="all"?true:kit==="koh"?[B.RB,B.AV,B.MG,B.HS,B.BD,B.BL,B.LS,B.KP].includes(g):![B.RB,B.AV,B.MG].includes(g));
    const keep=new Int32Array(K.n).fill(-1),pos=[],dF=[],dK=[],fv=[],fw=[],idx=[];let nv=0;
    for(let t=0;t<K.t*3;t+=3){const a=K.idx[t],b=K.idx[t+1],c=K.idx[t+2];if(!has(K.fv[a*4+2]))continue;
      for(const v of[a,b,c]){if(keep[v]<0){keep[v]=nv++;for(let k=0;k<3;k++){pos.push(K.pos[v*3+k]/1e4);dF.push(K.dF[v*3+k]/1e4);dK.push(K.dK[v*3+k]/1e4)}for(let k=0;k<4;k++){fv.push(K.fv[v*4+k]);fw.push(K.fw[v*4+k]/1e4)}}idx.push(keep[v])}}
    /* חלקים קשיחים שיושבים על הראש (כובע, מגבעת) או מתחת לסנטר (זקן ארוך): זזים עם הראש בשינוי הצורה */
    const prim=(g,pt,gp,jn)=>{if(!has(gp))return;g=g.index?g:g;const p=g.attributes.position,ix=g.index?g.index.array:null,base=nv;
      const df=[0,1,2].map(k=>HJ("F",jn,k)-HJ("M",jn,k)),dk=[0,1,2].map(k=>HJ("K",jn,k)-HJ("M",jn,k));
      for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));dF.push(...df);dK.push(...dk);fv.push(0,pt,gp,1);fw.push(0,0,0,0);nv++}
      if(ix)for(let i=0;i<ix.length;i++)idx.push(base+ix[i]);else for(let i=0;i<p.count;i++)idx.push(base+i)};
    const top=HJ("M","head-2",1),hx=HJ("M","head-2",0)-0.012,mid=level==="mid";
    {const c=new T.CylinderGeometry(0.17,0.17,0.012,mid?6:10,1,false);c.translate(hx,top-0.045,0);prim(c,PT.ACC,B.HT,"head-2");
     const k=new T.CylinderGeometry(0.098,0.108,0.13,mid?5:10,1,false);k.translate(hx,top+0.02,0);prim(k,PT.ACC,B.HT,"head-2")}
    {const m=new T.SphereGeometry(0.118,mid?6:8,mid?3:4,0,Math.PI*2,0,Math.PI*0.62);m.scale(1,0.95,1.02);m.translate(hx+0.008,top-0.06,0);prim(m,PT.WHITE,B.MG,"head-2")}
    {const hy=HJ("M","l-eye",1),ny=HJ("M","neck",1),c=new T.CylinderGeometry(0.098,0.13,hy-ny+0.09,mid?5:9,1,true,Math.PI*1.04,Math.PI*0.92);c.translate(HJ("M","head",0)-0.012,(hy+ny-0.09)/2,0);prim(c,PT.HAIR,B.HL,"head");
     const bn=new T.SphereGeometry(0.06,mid?4:6,mid?2:4);bn.scale(0.9,0.8,1.05);bn.translate(HJ("M","head",0)-0.115,HJ("M","mouth",1)+0.005,0);prim(bn,PT.ACC,B.TI,"head")}
    {const w=PK.J.M.waist,c=new T.CylinderGeometry(1,1,0.075,mid?6:12,1,true);c.scale(w[2]+0.035,1,w[3]+0.035);c.translate(w[0],w[1],0);prim(c,PT.ACC,B.AV,"waist")}
    {const c=new T.ConeGeometry(0.06,0.17,mid?4:7);c.rotateZ(Math.PI);c.translate(HJ("M","mouth",0)+0.045,HJ("M","mouth",1)-0.1,0);prim(c,PT.HAIR,B.BL,"mouth")}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("dF",new T.Float32BufferAttribute(dF,3));g.setAttribute("dK",new T.Float32BufferAttribute(dK,3));
    g.setAttribute("fv",new T.Float32BufferAttribute(fv,4));g.setAttribute("fw",new T.Float32BufferAttribute(fw,4));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();g.boundingSphere.radius=Math.max(g.boundingSphere.radius,1.2);return g}
'''
s = s.replace('  const GEO={},geo=(kit,far)=>', mh + '  const GEO={},geo=(kit,far)=>', 1)

# 4) shader: morph, real gait (hip+knee, shoulder+elbow), old stoop, new colour parts
oldVS = 'const VS="attribute vec4 fv;attribute vec3 ian;attribute vec4 ilk;attribute vec4 icx;uniform float uT;varying vec3 vFC;varying float vFG;\\n'
assert oldVS in s
s = s.replace(oldVS, 'const VS="attribute vec4 fv;attribute vec4 fw;attribute vec3 dF;attribute vec3 dK;attribute vec3 ian;attribute vec4 ilk;attribute vec4 icx;uniform float uT;varying vec3 vFC;varying float vFG;\\n', 1)
jm, jf, jk = kit['joints']['M'], kit['joints']['F'], kit['joints']['K']
def v2(j): return 'vec2(%.4f,%.4f)' % (j[0], j[1])
def d2(a, b): return 'vec2(%.4f,%.4f)' % (b[0] - a[0], b[1] - a[1])
H = kit['heights']
piv = ('vec2 PH=%s+%s*mf+%s*kid,PK=%s+%s*mf+%s*kid,PS=%s+%s*mf+%s*kid,PE=%s+%s*mf+%s*kid;' % (
    v2(jm['l-upper-leg']), d2(jm['l-upper-leg'], jf['l-upper-leg']), d2(jm['l-upper-leg'], jk['l-upper-leg']),
    v2(jm['l-knee']), d2(jm['l-knee'], jf['l-knee']), d2(jm['l-knee'], jk['l-knee']),
    v2(jm['l-shoulder']), d2(jm['l-shoulder'], jf['l-shoulder']), d2(jm['l-shoulder'], jk['l-shoulder']),
    v2(jm['l-elbow']), d2(jm['l-elbow'], jf['l-elbow']), d2(jm['l-elbow'], jk['l-elbow'])))
a = s.index('  const VB=ext=>"#include <begin_vertex>\\n')
b = s.index('"vec3 TOPC=vec3(1.0);\\n#ifdef USE_INSTANCING_COLOR')
newVB = ('  /* 146.0: ilk.z = רוחב + 2*קוד (אישה 1, ילד 2/4 = חצי/מלא, זקן 6). הגפיים מסתובבות במפרקים אמיתיים: ירך וברך, כתף ומרפק, לפי משקלות השלד */\n'
 '  const VB=ext=>"#include <begin_vertex>\\nfloat lg=fv.x,pt=fv.y,gp=fv.z,hd=fv.w,iph=ian.x,iam=ian.y,isp=ian.z;float FL=ilk.x;float bc=floor(ilk.z/2.0+0.0001),iw=ilk.z-bc*2.0,fem=mod(bc,2.0),kid=mod(floor(bc/2.0+0.001),3.0)*0.5,old=floor(bc/6.0+0.001),mf=fem*(1.0-kid);bool oldk=fw.w<-0.5;"+\n'
 '    "if((gp>-0.5&&fbit(FL,gp)<0.5)||(pt>19.5&&mod(ilk.w,4.0)>2.5)){transformed=vec3(0.0);}else{float hs=ilk.y;transformed+=dF*mf+dK*kid;'
 'if(oldk){float hm=mix(mix(%.4f,%.4f,mf),%.4f,kid)/1.70;hs*=hm;if(hd>0.5&&hs<0.95){float hk=pow(hs/0.95,-0.6);transformed=vec3(0.0,1.45,0.0)+(transformed-vec3(0.0,1.45,0.0))*hk;}}\\n"+\n'
 '    "if(abs(lg)>0.5){float sd=sign(lg);bool arm=abs(lg)>1.5;float la=fbit(FL,11.0)>0.5?0.1:(fbit(FL,1.0)>0.5?0.3:0.42);float a;"+((ext&&ext.ang)||"a=sin(uT*7.0*isp+iph)*iam*(arm?-0.45:la)*sd;")+'
 '"%sfloat ph=uT*7.0*isp+iph;vec2 P0=oldk?vec2(0.0,fw.z):(arm?PS:PH),P1=arm?PE:PK;float b=arm?(0.2+0.25*max(0.0,a*sd*-1.0)):(0.75*iam*max(0.0,cos(ph)*sd)+0.15*abs(a));if(oldk)b=0.0;'
 'vec2 q=transformed.xy-P1;float cb=cos(arm?b:-b),sb=sin(arm?b:-b);transformed.xy=mix(transformed.xy,P1+vec2(cb*q.x-sb*q.y,sb*q.x+cb*q.y),fw.y);'
 'q=transformed.xy-P0;float c=cos(a),s=sin(a);transformed.xy=mix(transformed.xy,P0+vec2(c*q.x-s*q.y,s*q.x+c*q.y),fw.x);}"+((ext&&ext.bob)||"")+\n'
 '    "if(old>0.5&&!oldk){float u=smoothstep(0.95,1.25,transformed.y);vec2 q=transformed.xy-vec2(0.0,0.95);float c=cos(-0.13*u),s=sin(-0.13*u);transformed.xy=vec2(0.0,0.95)+vec2(c*q.x-s*q.y,s*q.x+c*q.y);}"+\n'
 '    "if(hd<0.5)transformed.xz*=iw;transformed*=hs;}\\n"+\n    ') % (H['M'], H['F'], H['K'], piv.replace('"', '\\"'))
s = s[:a] + newVB + s[b:]
# colours of the new parts: 11 forearm, 12 thigh, 13 scalp, 14 brow, 15 lip, 16 white of the eye, 17 beard area
oc = 'else if(P==10)C=vec3(0.97,0.96,0.92);vFC=C;vFG=(P==1||P==2||P==4||P==7)?1.0:0.0;'
assert oc in s
s = s.replace(oc, 'else if(P==10)C=vec3(0.97,0.96,0.92);'
  'else if(P==11)C=fbit(FL,3.0)>0.5?(fbit(FL,2.0)>0.5?ic5:TOPC):ic4;'
  'else if(P==12)C=fbit(FL,0.0)>0.5?ic2:(fbit(FL,15.0)>0.5?vec3(0.09,0.08,0.08):ic4);'
  'else if(P==13)C=(fbit(FL,4.0)>0.5||fbit(FL,5.0)>0.5)?ic3:ic4*0.92;'
  'else if(P==14)C=mix(ic3,ic4,0.25)*0.8;'
  'else if(P==15)C=ic4*vec3(0.86,0.66,0.62);'
  'else if(P==16)C=vec3(0.92,0.91,0.87);'
  'else if(P==17)C=fbit(FL,7.0)>0.5?ic3:ic4;'
  'else if(P==18)C=fbit(FL,2.0)>0.5?ic5:TOPC;'
  'else if(P==19)C=fbit(FL,2.0)>0.5?ic5:(fbit(FL,3.0)>0.5?TOPC:ic4);'
  'vFC=C;vFG=(P==1||P==2||P==4||P==7||(P==11&&fbit(FL,3.0)>0.5)||P==18||(P==19&&(fbit(FL,2.0)>0.5||fbit(FL,3.0)>0.5))||(P==12&&fbit(FL,0.0)>0.5))?1.0:0.0;', 1)
s = s.replace('int P=int(pt+0.5);vec3 ic2=unp(icx.x)', 'int P=int(pt+0.5);if(P==20)P=5;vec3 ic2=unp(icx.x)', 1)
# depth material shares VB: it cut at "vec3 TOPC" (unchanged)

# 5) look(): pack body code into ilk.z, height scale relative to the morph height
ol = 'm.look=(i,L)=>{lk[i*4]=L.f;lk[i*4+1]=L.hs;lk[i*4+2]=L.w;'
assert ol in s
s = s.replace(ol, 'm.look=(i,L)=>{const bd=BODY(L);lk[i*4]=L.f;lk[i*4+1]=bd.s;lk[i*4+2]=L.w+2*bd.code;', 1)
body = ('  /* 146.0: איזה גוף. אישה = שינוי צורה F; ילד (גובה עד 0.9) = שינוי K מלא, נער = חצי; זקן = שיער אפור אצל גבר. הגובה הסופי = 1.70 מ׳ × hs (כמו קודם) */\n'
        '  const BODY=L=>{const fem=(L.who==="w"||L.girl)?1:0,kid=L.hs<0.8?1:L.hs<0.95&&L.who==="c"?0.5:0,old=L.old?1:0,mf=fem*(1-kid),hm=(PK.H.M*(1-mf)+PK.H.F*mf)*(1-kid)+PK.H.K*kid;return{code:fem+2*Math.round(kid*2)+6*old,s:1.70*L.hs/hm}};\n')
s = s.replace('  const C3=new T.Color();\n', body + '  const C3=new T.Color();\n', 1)
# mark who / girl / old in LOOK
s = s.replace('let u=r()*100,who=force||(u<mx[0]?"m":u<mx[0]+mx[1]?"w":"c");const L={f:0,', 'let u=r()*100,who=force||(u<mx[0]?"m":u<mx[0]+mx[1]?"w":"c");const L={who,f:0,', 1)
s = s.replace('if(who==="c"){const teen=r()<0.4,girl=r()<0.5;', 'if(who==="c"){const teen=r()<0.4,girl=r()<0.5;L.girl=girl;', 1)
s = s.replace('const old=r()<0.15;if(old)L.hair=', 'const old=r()<0.15;L.old=old;if(old)L.hair=', 1)
# 6) near ring: the new body has more triangles, so the full-detail ring is shorter (desktop 20 -> 11 m, phone 14 -> 11 m)
a = 'RN=SMALL?40:110,RM=SMALL?14:20'
assert a in s
s = s.replace(a, 'RN=SMALL?40:110,RM=SMALL?11:11/* 146.0: הגוף החדש מפורט יותר, ולכן טבעת הפירוט המלא קצרה יותר */', 1)
# 7) near cap: at most CAP people of one group get the full body; the rest of the ring gets the middle body
a = 'if(d2<R2){/* החפצים (parts אחרי הגוף) נשארים גם בדרגת הביניים */for(const q of e.A){if(q.j===0&&d2>=M2)continue;'
assert a in s
s = s.replace(a, 'if(d2<R2){const nr=d2<M2&&(!e.M||k<NCAP);/* החפצים (parts אחרי הגוף) נשארים גם בדרגת הביניים */for(const q of e.A){if(q.j===0&&!nr)continue;', 1)
a = 'kp++;if(d2<M2)k++;else put(e.M,km++,i)}'
assert a in s
s = s.replace(a, 'kp++;if(nr)k++;else put(e.M,km++,i)}', 1)
a = 'RN=SMALL?40:110,RM=SMALL?11:11/* 146.0: הגוף החדש מפורט יותר, ולכן טבעת הפירוט המלא קצרה יותר */'
s = s.replace(a, a + ',NCAP=SMALL?10:16/* 146.0: בכל קבוצה לכל היותר כך וכך אנשים בפירוט מלא; השאר בדרגת הביניים */', 1)
# 8) sweep: FIG crowds made with FIG.mesh directly (not figset) and never registered drew the full body at any distance. Register them (only when nothing else shares their matrices)
a = '  function pre(cam){if(!on||!G.length)return;'
assert a in s
s = s.replace(a, '''  /* 146.0: קבוצות אנשים שנבנו ישר ב־FIG.mesh ולא נרשמו (למשל שוק צורכי הקרבן, הלויים על הדוכן) ציירו גוף מלא בכל מרחק. פעם בכמה זמן מוצאים אותן ורושמים, אם אף רשת אחרת לא חולקת איתן מטריצות */
  let swN=0;function sweep(){if(typeof scene==="undefined")return;const reg=new Set();G.forEach(e=>{e.parts.forEach(m=>reg.add(m));e.fol.forEach(m=>reg.add(m))});const own=new Map(),cand=[];
    scene.traverse(o=>{if(!o.isInstancedMesh)return;const k=o.instanceMatrix;own.set(k,(own.get(k)||0)+1);if(o.__lodFar||reg.has(o)||(o.userData&&o.userData.noLOD)||!o.geometry||!o.geometry.attributes.fw||!o.geometry.attributes.ilk||o.instanceMatrix.count<6)return;const f=o.geometry.attributes.fw.array;if(f[3]<-0.5)return;cand.push(o)});
    let nA=0;cand.forEach(o=>{if(own.get(o.instanceMatrix)===1&&o.parent){add([o]);nA++}});return{cand:cand.length,added:nA}}
  function pre(cam){if(on&&(swN++%30)===2)try{sweep()}catch(e){}if(!on||!G.length)return;''', 1)
a = 'return{add,follow,pre,post,G,set on(v)'
assert a in s
s = s.replace(a, 'return{add,follow,pre,post,G,sweep,set on(v)', 1)
open(P, 'w', encoding='utf-8').write(s)
print('ok', len(s))
