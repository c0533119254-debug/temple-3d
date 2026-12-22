import fs from 'fs';
// Turn the Rocketbox m204 (robe + cap) into a kohen hedyot:
//  - cap removed -> migbaat "כמין כובע" (Rambam Klei HaMikdash 10:2)
//  - ketonet down to above the heel (8:17)
//  - avnet 3 fingers wide, wound layer over layer (8:19), at the heart (10:2, Ezek 44:18)
import {mergeVertices,mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export default function(prims,{newPos,THREE,bi}){
  const keepTris=(g,fn)=>{const ix=g.index.array,P=g.attributes.position,U=g.attributes.uv,out=[];
    for(let t=0;t<ix.length;t+=3){const a=ix[t],b=ix[t+1],c=ix[t+2];if(fn([a,b,c].map(i=>({y:P.getY(i),x:P.getX(i),z:P.getZ(i),u:U.getX(i),v:1-U.getY(i)}))))out.push(a,b,c)}
    g.setIndex(out);};
  for(const p of prims)if(/head/.test(p.mat))keepTris(p.geo,vs=>{const u=(vs[0].u+vs[1].u+vs[2].u)/3,v=(vs[0].v+vs[1].v+vs[2].v)/3;
    if(Math.hypot(u-0.854,v-0.854)<0.135)return false; if(u>0.10&&u<0.875&&v>0.625&&v<0.755)return false; return true});
  for(const p of prims)if(/body/.test(p.mat))keepTris(p.geo,vs=>{
    // trousers panels (texture top corners): hidden under the ketonet, removed so they never poke through
    const u=(vs[0].u+vs[1].u+vs[2].u)/3,v=(vs[0].v+vs[1].v+vs[2].v)/3,y=(vs[0].y+vs[1].y+vs[2].y)/3;if(y<1.0&&v<0.42&&(u<0.30||u>0.68))return false;return true});
  // merge prims of the same material
  const byMat={};prims.forEach(p=>{(byMat[p.mat]=byMat[p.mat]||[]).push(p.geo)});
  prims.length=0;for(const m in byMat)prims.push({mat:m,geo:byMat[m].length>1?mergeGeometries(byMat[m].map(g=>g.index?g:g),false):byMat[m][0]});
  const body=prims.find(p=>/body/.test(p.mat)),head=prims.find(p=>/head/.test(p.mat));
  // other faces: heads of other Rocketbox men, moved so their Head joint sits on this one's
  const variants=[];
  for(const id of (process.env.VARIANTS||'').split(',').filter(Boolean)){
    const V=JSON.parse(fs.readFileSync('/home/user/rbwork/head_'+id+'.json'));const off=newPos.Head.clone().sub(new THREE.Vector3().fromArray(V.head));
    const gs=V.prims.filter(p=>p.idx.length>=300).map(p=>{const g=new THREE.BufferGeometry();const P=new Float32Array(p.pos);for(let i=0;i<P.length;i+=3){P[i]+=off.x;P[i+1]+=off.y;P[i+2]+=off.z}
      g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(p.nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(p.uv,2));
      g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(p.j,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(p.w,4));g.setIndex(p.idx);return g});
    const g=gs.length>1?mergeGeometries(gs,false):gs[0];keepTris(g,vs=>!vs.every(q=>q.y>1.745));variants.push({mat:V.prims[0].mat,geo:g});console.error('variant',id,V.prims[0].mat,g.index.count/3,'off',off.toArray().map(x=>x.toFixed(3)).join())}
  const ptsOf=(g)=>{const P=g.attributes.position,ix=g.index.array,used=new Set(ix),a=[];used.forEach(i=>a.push([P.getX(i),P.getY(i),P.getZ(i),i]));return a};
  const HP=[head,...variants].flatMap(h=>ptsOf(h.geo)),BP=ptsOf(body.geo);
  // radius of a point set around (cx,cz) in angle bins
  function prof(pts,y,dy,cx,cz,nb,filt){const r=new Array(nb).fill(0);pts.forEach(q=>{if(Math.abs(q[1]-y)>dy)return;if(filt&&!filt(q))return;const a=Math.atan2(q[0]-cx,q[2]-cz);const k=((Math.round(a/(2*Math.PI)*nb)%nb)+nb)%nb;r[k]=Math.max(r[k],Math.hypot(q[0]-cx,q[2]-cz))});
    for(let it=0;it<nb;it++)for(let k=0;k<nb;k++)if(!r[k])r[k]=(r[(k+nb-1)%nb]||r[(k+1)%nb]||0);
    return r.map((x,k)=>(x*2+r[(k+1)%nb]+r[(k+nb-1)%nb])/4)}
  const center=(pts,y,dy,filt)=>{let cx=0,cz=0,n=0;pts.forEach(q=>{if(Math.abs(q[1]-y)<dy&&(!filt||filt(q))){cx+=q[0];cz+=q[2];n++}});return [cx/n,cz/n]};
  const W1=(name)=>[[bi[name],1]];
  // grid surface builder
  function surf(R,S,fn,closeS=true){const pos=[],uv=[],sj=[],sw=[],idx=[];
    for(let i=0;i<=R;i++)for(let j=0;j<=S;j++){const o=fn(i/R,j/S);pos.push(...o.p);uv.push(o.uv[0],1-o.uv[1]);const w=o.w.slice(0,4);while(w.length<4)w.push([0,0]);const s=w.reduce((a,x)=>a+x[1],0)||1;w.forEach(x=>{sj.push(x[0]);sw.push(x[1]/s)})}
    for(let i=0;i<R;i++)for(let j=0;j<S;j++){const a=i*(S+1)+j,b=a+1,c=a+S+1,d=c+1;idx.push(a,c,b,b,c,d)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(sj,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));g.setIndex(idx);g.computeVertexNormals();
    // weld the seam normals
    if(closeS){const N=g.attributes.normal;for(let i=0;i<=R;i++){const a=i*(S+1),b=a+S;const n=new THREE.Vector3().fromBufferAttribute(N,a).add(new THREE.Vector3().fromBufferAttribute(N,b)).normalize();N.setXYZ(a,n.x,n.y,n.z);N.setXYZ(b,n.x,n.y,n.z)}}
    return g}
  // linen region in body texture (clean robe cloth, top-origin uv)
  const LIN=(u,v)=>[0.405+0.19*u,0.70+0.25*v];
  const add=[];
  // ---- ketonet: lengthen the robe from the waist down to just above the heel (Rambam 8:17), A-line, skirt-like weights
  {const g=body.geo,P=g.attributes.position,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight;const yW=0.95,yH=0.565,yN=0.12,f=(yW-yN)/(yW-yH);
   const robeF=q=>Math.abs(q[0])<0.36;const [rcx,rcz]=center(BP,0.75,0.05,robeF);
   for(let i=0;i<P.count;i++){const y=P.getY(i);if(y<=0.5||y>=yW)continue;const x=P.getX(i),z=P.getZ(i);if(Math.abs(x)>0.4)continue;
     const d=(yW-y)/(yW-yH),u=Math.min(1,d);const ny=yW-(yW-y)*f;const fl=1+0.12*Math.pow(u,1.5);
     P.setXYZ(i,rcx+(x-rcx)*fl,ny,rcz+(z-rcz)*fl);
     // weights: blend to a skirt rig (pelvis at the waist, thighs, a little calf at the hem)
     const a=Math.atan2(x-rcx,z-rcz),side=Math.max(-1,Math.min(1,Math.sin(a)*1.5)),L=0.5+0.5*side,sh=0.38*Math.min(1,u*1.1),cf=0;/* 174.1: the skirt hangs mostly from the pelvis, so a kneeling kohen does not spread it like a sheet */
     const sk={};const put=(j,w)=>{if(w>0.001)sk[j]=(sk[j]||0)+w};
     put(bi.pelvis,1-sh);put(bi.thigh_l,sh*L*(1-cf));put(bi.thigh_r,sh*(1-L)*(1-cf));put(bi.calf_l,sh*L*cf);put(bi.calf_r,sh*(1-L)*cf);
     const k=Math.min(1,u*1.6),m={};for(let c=0;c<4;c++){const w=SW.getComponent(i,c);if(w>0)m[SI.getComponent(i,c)]=(m[SI.getComponent(i,c)]||0)+w*(1-k)}
     for(const j in sk)m[j]=(m[j]||0)+sk[j]*k;const e=Object.entries(m).sort((p,q)=>q[1]-p[1]).slice(0,4),s_=e.reduce((t,x)=>t+x[1],0);
     for(let c=0;c<4;c++){SI.setComponent(i,c,e[c]?+e[c][0]:0);SW.setComponent(i,c,e[c]?e[c][1]/s_:0)}}
   g.computeVertexNormals();}
  const NB=48;
  // ---- migbaat: wound linen hat
  const [hcx,hcz]=center(HP,1.72,0.012);
  const hr=prof(HP,1.715,0.02,hcx,hcz,NB);
  const yb=1.700,yt=1.852;
  // profile (height above base, radius factor): rounded wound cap, a little wider than the head
  const PR=[[0,1.05],[0.02,1.10],[0.045,1.14],[0.07,1.15],[0.095,1.13],[0.115,1.06],[0.132,0.92],[0.145,0.70],[0.153,0.42],[0.157,0.0]];
  const prI=t=>{const x=t*(PR.length-1),i=Math.min(PR.length-2,Math.floor(x)),f=x-i;return [PR[i][0]+(PR[i+1][0]-PR[i][0])*f,PR[i][1]+(PR[i+1][1]-PR[i][1])*f]};
  add.push(surf(27,NB,(t,s)=>{const a=s*2*Math.PI,k=Math.round(s*NB)%NB;
     const tilt=0.016*Math.cos(a);const [dy,rf]=prI(t);
     // the cloth is wound around: diagonal folds that rise one band per turn, uneven in depth
     const ph=dy/0.026+s*1.0,amp=(0.0055+0.002*Math.sin(a*2+dy*90))*Math.min(1,rf*1.6);
     const rid=amp*(Math.pow(Math.abs(Math.cos(Math.PI*ph)),0.7)-0.5);
     const r=Math.max(0,hr[k]*rf+rid*(rf>0.2?1:0));
     return {p:[hcx+Math.sin(a)*r,yb+dy+tilt*(1-dy/0.2),hcz+Math.cos(a)*r],uv:LIN(s<0.5?s*2:2-s*2,0.1+t*0.45),w:W1('Head')}}));
  // ---- avnet: band at the heart, 3 fingers (~6 cm) wide, layers wound one over another
  const ya=1.285,bw=0.062,th=0.009;const chestF=q=>Math.abs(q[0])<0.24;
  const [acx,acz]=center(BP,ya,0.03,chestF);
  const rA=prof(BP,ya,bw/2+0.01,acx,acz,NB,chestF);
  // nearest body vertex weights
  const SI=body.geo.attributes.skinIndex,SW=body.geo.attributes.skinWeight;
  const nearW=(x,y,z)=>{let best=1e9,bi_=0;for(const q of BP){const d=(q[0]-x)**2+(q[1]-y)**2+(q[2]-z)**2;if(d<best){best=d;bi_=q[3]}}const w=[];for(let k=0;k<4;k++){const ww=SW.getComponent(bi_,k);if(ww>0.001)w.push([SI.getComponent(bi_,k),ww])}return w};
  // profile across the band: bottom face -> outer face -> top face
  const prof5=[[0,bw/2],[th,bw/2-0.004],[th*1.15,0],[th,-bw/2+0.004],[0,-bw/2]];
  const av=surf(4,NB,(t,s)=>{const a=s*2*Math.PI,k=Math.round(s*NB)%NB;const fi=Math.min(3,Math.floor(t*4)),ft=t*4-fi;const pa=prof5[fi],pb=prof5[fi+1];const off=pa[0]+(pb[0]-pa[0])*ft,dy=pa[1]+(pb[1]-pa[1])*ft;
     const r=rA[k]+0.004+off,x=acx+Math.sin(a)*r,z=acz+Math.cos(a)*r,y=ya+dy;return {p:[x,y,z],uv:[s*6,0.5+dy/bw],w:[[bi.spine_03,0.7],[bi.spine_02,0.3]]}});
  // append skirt+turban to body material, avnet as own material
  const strip=g=>{const o=g.index?g:g;['skinIndex','skinWeight','position','normal','uv'].forEach(n=>{if(!o.attributes[n])throw n});return o};
  const merged=mergeGeometries([body.geo,...add.map(strip)].map(g=>{const c=new THREE.BufferGeometry();['position','normal','uv','skinIndex','skinWeight'].forEach(n=>{let at=g.attributes[n];if(n==='skinIndex'&&!(at.array instanceof Uint16Array))at=new THREE.Uint16BufferAttribute(Array.from(at.array),4);if(n==='skinWeight'&&!(at.array instanceof Float32Array))at=new THREE.Float32BufferAttribute(Array.from(at.array),4);c.setAttribute(n,at)});c.setIndex(Array.from(g.index.array));return c}),false);
  const compact=g=>mergeVertices(g.toNonIndexed(),1e-6);
  body.geo=compact(merged);head.geo=compact(head.geo);
  prims.push({mat:'avnet',geo:av});
  variants.forEach(v=>prims.push({mat:v.mat,geo:compact(v.geo)}));
  console.error('kohen: body',merged.index.count/3,'head',head.geo.index.count/3,'avnet',av.index.count/3);
}
