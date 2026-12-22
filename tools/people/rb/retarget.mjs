// Rocketbox (Bip01, A-pose, cm) -> UE skeleton of chars/kohen.glb (T-pose, m). Writes a GLB.
import * as THREE from 'three';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import fs from 'fs';
const [,,FBX,OUT,TEXJSON]=process.argv;
const rd=f=>{const b=fs.readFileSync(f);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
const ue=await new Promise(r=>new GLTFLoader().parse(rd('/home/user/temple-3d/chars/kohen.glb'),'',g=>r(g.scene)));
const rb=new FBXLoader().parse(rd(FBX),'');rb.traverse(o=>{if(o.isBone&&/^Bip0[2-9]/.test(o.name))o.name='Bip01'+o.name.slice(5)});/* children use Bip02 */
ue.updateMatrixWorld(true);rb.updateMatrixWorld(true);
const UB={},RB={};ue.traverse(o=>{if(o.isBone)UB[o.name]=o});rb.traverse(o=>{if(o.isBone)RB[o.name]=o});
const skm=(()=>{let m;rb.traverse(o=>{if(o.isSkinnedMesh)m=o});return m})();
// --- bone map RB -> UE
const MAP={Bip01:'pelvis',Bip01_Pelvis:'pelvis',Bip01_Spine:'spine_01',Bip01_Spine1:'spine_02',Bip01_Spine2:'spine_03',Bip01_Neck:'neck_01',Bip01_Head:'Head'};
const F=['thumb','index','middle','ring','pinky'];
for(const [S,s] of [['L','l'],['R','r']]){
  Object.assign(MAP,{[`Bip01_${S}_Clavicle`]:'clavicle_'+s,[`Bip01_${S}_UpperArm`]:'upperarm_'+s,[`Bip01_${S}_Forearm`]:'lowerarm_'+s,[`Bip01_${S}_Hand`]:'hand_'+s,
  [`Bip01_${S}_Thigh`]:'thigh_'+s,[`Bip01_${S}_Calf`]:'calf_'+s,[`Bip01_${S}_Foot`]:'foot_'+s,[`Bip01_${S}_Toe0`]:'ball_'+s});
  F.forEach((f,k)=>{MAP[`Bip01_${S}_Finger${k}`]=`${f}_01_${s}`;MAP[`Bip01_${S}_Finger${k}1`]=`${f}_02_${s}`;MAP[`Bip01_${S}_Finger${k}2`]=`${f}_03_${s}`});
}
for(const n in RB)if(!MAP[n])MAP[n]=/Bip01_(L|R|M)?[A-Z]/.test(n)&&RB[n].parent&&(RB[n].parent.name==='Bip01_Head'||RB[n].parent.name==='Bip01_MJaw'||n==='Bip01_MJaw')?'Head':null;
for(const n in RB)if(!MAP[n]){let p=RB[n].parent;while(p&&!MAP[p.name])p=p.parent;MAP[n]=p?MAP[p.name]:'pelvis'}
// --- T-pose RB: align bone->child directions with UE
const wp=(o)=>o.getWorldPosition(new THREE.Vector3());
const pairs=[];
for(const [S,s] of [['L','l'],['R','r']]){
  pairs.push([`Bip01_${S}_Clavicle`,`Bip01_${S}_UpperArm`],[`Bip01_${S}_UpperArm`,`Bip01_${S}_Forearm`],[`Bip01_${S}_Forearm`,`Bip01_${S}_Hand`],[`Bip01_${S}_Hand`,`Bip01_${S}_Finger2`],
   [`Bip01_${S}_Thigh`,`Bip01_${S}_Calf`],[`Bip01_${S}_Calf`,`Bip01_${S}_Foot`]);
  for(let k=0;k<5;k++)pairs.push([`Bip01_${S}_Finger${k}`,`Bip01_${S}_Finger${k}1`],[`Bip01_${S}_Finger${k}1`,`Bip01_${S}_Finger${k}2`]);
}
for(const [a,b] of pairs){
  const ra=RB[a],rbb=RB[b],ua=UB[MAP[a]],ub=UB[MAP[b]];if(!ra||!rbb||!ua||!ub){console.error('miss',a,b);continue}
  rb.updateMatrixWorld(true);ue.updateMatrixWorld(true);
  const d=wp(rbb).sub(wp(ra)).normalize(),t=wp(ub).sub(wp(ua)).normalize();
  const q=new THREE.Quaternion().setFromUnitVectors(d,t);
  const pw=ra.parent.getWorldQuaternion(new THREE.Quaternion()),bw=ra.getWorldQuaternion(new THREE.Quaternion());
  ra.quaternion.copy(pw.clone().invert().multiply(q).multiply(bw));
}
rb.updateMatrixWorld(true);
// --- CPU-skin the RB mesh into the new pose (world space, cm)
const geo=skm.geometry, P=geo.attributes.position, N=geo.attributes.normal, SI=geo.attributes.skinIndex, SW=geo.attributes.skinWeight;
const sk=skm.skeleton; sk.update();
const bm=sk.bones.map((b,i)=>new THREE.Matrix4().multiplyMatrices(b.matrixWorld,sk.boneInverses[i]));
const bindM=skm.bindMatrix, bindMI=skm.bindMatrixInverse;
const n=P.count,pos=new Float32Array(n*3),nor=new Float32Array(n*3);
const v=new THREE.Vector3(),nn=new THREE.Vector3(),acc=new THREE.Vector3(),accn=new THREE.Vector3(),tmp=new THREE.Vector3(),m3=new THREE.Matrix3();
for(let i=0;i<n;i++){
  v.fromBufferAttribute(P,i).applyMatrix4(bindM);nn.fromBufferAttribute(N,i).transformDirection(bindM);acc.set(0,0,0);accn.set(0,0,0);
  for(let k=0;k<4;k++){const w=SW.getComponent(i,k);if(!w)continue;const j=SI.getComponent(i,k);tmp.copy(v).applyMatrix4(bm[j]);acc.addScaledVector(tmp,w);tmp.copy(nn).transformDirection(bm[j]);accn.addScaledVector(tmp,w)}
  acc.applyMatrix4(skm.parent?skm.parent.matrixWorld.clone().invert().premultiply(skm.parent.matrixWorld):new THREE.Matrix4());
  pos.set([acc.x*0.01,acc.y*0.01,acc.z*0.01],i*3);accn.normalize();nor.set([accn.x,accn.y,accn.z],i*3);
}
// --- new UE skeleton: joints at RB posed joints
const UEnames=[];ue.traverse(o=>{if(o.isBone)UEnames.push(o.name)});
const inv={};for(const r in MAP){const u=MAP[r];if(!inv[u])inv[u]=r}
inv.pelvis='Bip01_Pelvis';
const newPos={};
for(const u of UEnames){
  if(inv[u]&&RB[inv[u]])newPos[u]=wp(RB[inv[u]]).multiplyScalar(0.01);
}
newPos.root=new THREE.Vector3();
// leaves: parent new pos + UE offset scaled by ratio of parent bone length
for(const u of UEnames)if(!newPos[u]){const b=UB[u],p=b.parent;const off=wp(b).sub(wp(p));newPos[u]=newPos[p.name].clone().add(off)}
// thighs: UE thighs hang from pelvis; RB thighs are at pelvis height; keep RB.
// rotations: rotate old world rot so local +Y aims at (first) child's new position
const newRotW={};
for(const u of UEnames){const b=UB[u];const rw=b.getWorldQuaternion(new THREE.Quaternion());
  const ch=b.children.filter(c=>c.isBone);let main=ch.find(c=>/_01_|^(lowerarm|hand|calf|foot|ball|neck|Head|spine|upperarm|middle_01)/.test(c.name))||ch[0];
  if(u==='hand_l'||u==='hand_r')main=UB['middle_01_'+u.slice(-1)];
  if(u==='spine_03')main=UB.neck_01; if(u==='pelvis')main=UB.spine_01;
  if(!main||u==='root'){newRotW[u]=rw;continue}
  const yOld=new THREE.Vector3(0,1,0).applyQuaternion(rw),dNew=newPos[main.name].clone().sub(newPos[u]).normalize();
  newRotW[u]=process.env.REAIM?new THREE.Quaternion().setFromUnitVectors(yOld,dNew).multiply(rw):rw;
}
// --- rest data for mocap retargeting
{const R={};for(const n in RB){const b=RB[n];R[n]={q:b.getWorldQuaternion(new THREE.Quaternion()).toArray(),p:wp(b).multiplyScalar(0.01).toArray()}}
 const U={};for(const u of UEnames){const b=UB[u];U[u]={q:newRotW[u].toArray(),p:newPos[u].toArray(),parent:b.parent&&b.parent.isBone?b.parent.name:null,src:(u==='pelvis'?'Bip01_Pelvis':inv[u])||null}}
 fs.writeFileSync(OUT+'.rest.json',JSON.stringify({R,U,order:UEnames}));}
// --- write GLB
const ord=UEnames; const bi={};ord.forEach((u,i)=>bi[u]=i);
const rbIdx2ue=sk.bones.map(b=>bi[MAP[b.name]]);
// skin attrs
const J=new Uint16Array(n*4),W=new Float32Array(n*4);
for(let i=0;i<n;i++){const m={};for(let k=0;k<4;k++){const w=SW.getComponent(i,k);if(!w)continue;const u=rbIdx2ue[SI.getComponent(i,k)];m[u]=(m[u]||0)+w}
 const e=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,4);let s=e.reduce((a,x)=>a+x[1],0)||1;e.forEach((x,k)=>{J[i*4+k]=+x[0];W[i*4+k]=x[1]/s})}
const g2=new THREE.BufferGeometry();
g2.setAttribute('position',new THREE.BufferAttribute(pos,3));g2.setAttribute('normal',new THREE.BufferAttribute(nor,3));
g2.setAttribute('uv',geo.attributes.uv.clone());g2.setAttribute('skinIndex',new THREE.BufferAttribute(J,4));g2.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));
// groups -> separate primitives
const mats=Array.isArray(skm.material)?skm.material.map(m=>m.name):[skm.material.name];
const prims=[];
for(const gr of (geo.groups.length?geo.groups:[{start:0,count:n,materialIndex:0}])){
  const idx=[];for(let i=gr.start;i<gr.start+gr.count;i++)idx.push(i);
  let sub=g2.clone();sub.setIndex(idx);sub=sub.toNonIndexed();sub=mergeVertices(sub,1e-5);
  prims.push({geo:sub,mat:mats[gr.materialIndex]});
}
if(process.env.HEADOUT){const hs=prims.filter(p=>/head/.test(p.mat)).map(p=>{const g=p.geo;return {mat:p.mat,pos:Array.from(g.attributes.position.array),nor:Array.from(g.attributes.normal.array),uv:Array.from(g.attributes.uv.array),j:Array.from(g.attributes.skinIndex.array),w:Array.from(g.attributes.skinWeight.array),idx:Array.from(g.index.array)}});
  fs.writeFileSync(process.env.HEADOUT,JSON.stringify({head:newPos.Head.toArray(),neck:newPos.neck_01.toArray(),prims:hs}));console.error('head dump',hs.map(h=>h.mat+':'+h.idx.length/3));process.exit(0)}
if(process.env.KOHEN){ (await import('./kohenize.mjs')).default(prims,{newPos,THREE,bi}); }
if(process.env.CIV){ (await import('./civize.mjs')).default(prims,{newPos,THREE,bi}); }
if(process.env.AN){prims.forEach((p,i)=>{const g=p.geo;g.computeBoundingBox();const bb=g.boundingBox;const uv=g.attributes.uv.array;let u0=9,u1=-9,v0=9,v1=-9;for(let k=0;k<uv.length;k+=2){u0=Math.min(u0,uv[k]);u1=Math.max(u1,uv[k]);v0=Math.min(v0,uv[k+1]);v1=Math.max(v1,uv[k+1])}
 const ix=g.index.array,E=new Map();for(let t=0;t<ix.length;t+=3)for(let e=0;e<3;e++){const a=ix[t+e],b=ix[t+(e+1)%3];const pa=g.attributes.position,ka=[pa.getX(a),pa.getY(a),pa.getZ(a)].map(x=>x.toFixed(4)).join(),kb=[pa.getX(b),pa.getY(b),pa.getZ(b)].map(x=>x.toFixed(4)).join();const k=ka<kb?ka+'|'+kb:kb+'|'+ka;E.set(k,(E.get(k)||0)+1)}
 const bnd=[...E].filter(x=>x[1]==1).map(x=>x[0].split('|').map(s=>s.split(',').map(Number)));const ys={};bnd.forEach(e=>{const y=((e[0][1]+e[1][1])/2).toFixed(1);ys[y]=(ys[y]||0)+1});
 console.log(i,p.mat,bb.min.toArray().map(x=>x.toFixed(2)).join(','),bb.max.toArray().map(x=>x.toFixed(2)).join(','),'uv',u0.toFixed(2),u1.toFixed(2),v0.toFixed(2),v1.toFixed(2),'bnd',JSON.stringify(ys))})}
fs.writeFileSync(OUT+'.json',JSON.stringify({mats,groups:geo.groups}));
// GLB writer
const bin=[];let off=0;const views=[],accs=[];
function addBuf(arr,target){const b=Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength);const pad=(4-(b.length%4))%4;views.push({buffer:0,byteOffset:off,byteLength:b.length,...(target?{target}:{})});bin.push(b,Buffer.alloc(pad));off+=b.length+pad;return views.length-1}
function addAcc(arr,type,ct,target,minmax,norm){const bv=addBuf(arr,target);const comps={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[type];const a={bufferView:bv,componentType:ct,count:arr.length/comps,type};if(norm)a.normalized=true;if(minmax){const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<arr.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],arr[i+k]);mx[k]=Math.max(mx[k],arr[i+k])}a.min=mn;a.max=mx}accs.push(a);return accs.length-1}
const tex=TEXJSON?JSON.parse(fs.readFileSync(TEXJSON)):{};
const images=[],textures=[],materials=[];
const imgCache={};function addImg(f,rep){const ck=f+(rep?'r':'');if(ck in imgCache)return imgCache[ck];const d=fs.readFileSync(f);const bv=addBuf(new Uint8Array(d));images.push({bufferView:bv,mimeType:f.endsWith('.webp')?'image/webp':f.endsWith('.png')?'image/png':'image/jpeg'});textures.push({source:images.length-1,sampler:rep?1:0});return imgCache[ck]=textures.length-1}
const meshPrims=prims.map(p=>{
  const ga=p.geo.attributes;const t=tex[p.mat]||{};
  const m={name:p.mat,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:t.rough??0.8}};
  if(t.color)m.pbrMetallicRoughness.baseColorTexture={index:addImg(t.color,t.repeat)};
  if(t.normal)m.normalTexture={index:addImg(t.normal),scale:t.nscale??1};
  if(t.alpha)m.alphaMode=t.alpha,m.alphaCutoff=0.5;
  if(t.double)m.doubleSided=true;
  materials.push(m);
  return {attributes:{POSITION:addAcc(ga.position.array,'VEC3',5126,34962,true),NORMAL:(()=>{const a=ga.normal.array,o=new Int8Array(a.length/3*4);for(let i=0,k=0;i<a.length;i+=3,k+=4){o[k]=Math.round(a[i]*127);o[k+1]=Math.round(a[i+1]*127);o[k+2]=Math.round(a[i+2]*127)}const bv=addBuf(o,34962);views[bv].byteStride=4;accs.push({bufferView:bv,componentType:5120,normalized:true,count:a.length/3,type:'VEC3'});return accs.length-1})(),TEXCOORD_0:addAcc(ga.uv.array.map((x,i)=>i%2?1-x:x),'VEC2',5126,34962),
    JOINTS_0:addAcc(Uint8Array.from(ga.skinIndex.array),'VEC4',5121,34962),WEIGHTS_0:addAcc((()=>{const w=ga.skinWeight.array,o=new Uint8Array(w.length);for(let i=0;i<w.length;i+=4){let q=[0,1,2,3].map(k=>Math.round(w[i+k]*255));const d=255-q.reduce((a,b)=>a+b,0);let m=0;for(let k=1;k<4;k++)if(q[k]>q[m])m=k;q[m]+=d;q.forEach((x,k)=>o[i+k]=x)}return o})(),'VEC4',5121,34962,false,true)},
    indices:addAcc(Uint16Array.from(p.geo.index.array),'SCALAR',5123,34963),material:materials.length-1};
});
// nodes: 0 = scene root "Armature", 1.. bones, last = mesh
const nodes=[{name:'Armature',children:[]}];
const nodeOf={};ord.forEach((u,i)=>{nodeOf[u]=i+1});
ord.forEach(u=>{const b=UB[u];const pName=b.parent&&b.parent.isBone?b.parent.name:null;
  const pPos=pName?newPos[pName]:new THREE.Vector3(),pRot=pName?newRotW[pName]:new THREE.Quaternion();
  const lp=newPos[u].clone().sub(pPos).applyQuaternion(pRot.clone().invert());const lr=pRot.clone().invert().multiply(newRotW[u]);
  nodes.push({name:u,translation:lp.toArray(),rotation:lr.toArray(),children:[]});
  if(pName)nodes[nodeOf[pName]].children.push(nodeOf[u]);else nodes[0].children.push(nodeOf[u]);
});
const ibm=new Float32Array(ord.length*16);
ord.forEach((u,i)=>{const m=new THREE.Matrix4().compose(newPos[u],newRotW[u],new THREE.Vector3(1,1,1)).invert();ibm.set(m.elements,i*16)});
const ibmAcc=addAcc(ibm,'MAT4',5126);
nodes.push({name:'Kohen_RB',mesh:0,skin:0});nodes[0].children.push(nodes.length-1);
nodes.forEach(n=>{if(n.children&&!n.children.length)delete n.children});
const json={asset:{version:'2.0',generator:'temple-3d rb retarget'},scene:0,scenes:[{nodes:[0]}],nodes,meshes:[{name:'Kohen_RB',primitives:meshPrims}],
 skins:[{joints:ord.map(u=>nodeOf[u]),inverseBindMatrices:ibmAcc,skeleton:nodeOf.root}],materials,accessors:accs,bufferViews:views,buffers:[{byteLength:off}]};
json.extensionsUsed=['KHR_mesh_quantization'];json.extensionsRequired=['KHR_mesh_quantization'];
if(images.length){json.images=images;json.textures=textures;json.samplers=[{magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071},{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:33071}];if(images.some(i=>i.mimeType==='image/webp'))json.extensionsUsed.push('EXT_texture_webp');}
let js=Buffer.from(JSON.stringify(json));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,0x20)]);
const B=Buffer.concat(bin);
const hdr=Buffer.alloc(12);hdr.writeUInt32LE(0x46546C67,0);hdr.writeUInt32LE(2,4);hdr.writeUInt32LE(12+8+js.length+8+B.length,8);
const c1=Buffer.alloc(8);c1.writeUInt32LE(js.length,0);c1.writeUInt32LE(0x4E4F534A,4);const c2=Buffer.alloc(8);c2.writeUInt32LE(B.length,0);c2.writeUInt32LE(0x004E4942,4);
fs.writeFileSync(OUT,Buffer.concat([hdr,c1,js,c2,B]));
console.log('wrote',OUT,prims.map(p=>p.mat+':'+p.geo.attributes.position.count+'v/'+p.geo.index.count/3+'t').join(' '));
