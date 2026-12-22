import fs from 'fs';import * as THREE from 'three';import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const [,,FBX,OUT,TEX]=process.argv;const P=JSON.parse(process.env.POSE||'{}');
const buf=fs.readFileSync(FBX);const root=new FBXLoader().parse(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
let mesh;root.traverse(n=>{if(n.isSkinnedMesh)mesh=n});const B={};root.traverse(n=>{if(n.isBone)B[n.name.replace('sheep_','')]=n});
root.updateMatrixWorld(true);
const q=new THREE.Quaternion(),pq=new THREE.Quaternion();
function rotW(name,axis,ang){const b=B[name];b.updateMatrixWorld(true);b.getWorldQuaternion(q);b.parent.getWorldQuaternion(pq);const R=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...axis).normalize(),ang);const nq=R.multiply(q);b.quaternion.copy(pq.invert().multiply(nq));root.updateMatrixWorld(true)}
// frame: forward = pelvis->head (horizontal), up = +Y
const hp=new THREE.Vector3(),pp=new THREE.Vector3();B.Head.getWorldPosition(hp);B.Pelvis.getWorldPosition(pp);
const fwd=hp.clone().sub(pp);fwd.y=0;fwd.normalize();const side=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),fwd).normalize();// side = left? (up x fwd)
console.log('fwd',fwd.toArray().map(v=>v.toFixed(2)),'side',side.toArray().map(v=>v.toFixed(2)));
function bake(pose){
  // reset
  root.traverse(n=>{if(n.isBone&&n.userData.q0)n.quaternion.copy(n.userData.q0);else if(n.isBone)n.userData.q0=n.quaternion.clone()});root.updateMatrixWorld(true);
  for(const [name,ang,ax] of pose){rotW(name,ax==='f'?fwd.toArray():ax==='u'?[0,1,0]:side.toArray(),ang)}
  mesh.skeleton.update();
  const g=mesh.geometry,pa=g.attributes.position,n=pa.count,out=new Float32Array(n*3),v=new THREE.Vector3();
  for(let i=0;i<n;i++){v.fromBufferAttribute(pa,i);mesh.applyBoneTransform(i,v);v.applyMatrix4(mesh.matrixWorld);out.set([v.x,v.y,v.z],i*3)}
  const ng=new THREE.BufferGeometry();ng.setAttribute('position',new THREE.BufferAttribute(out,3));ng.setAttribute('uv',g.attributes.uv.clone());
  // to local frame: x = -side? we want forward=+Z, up=+Y, x = up x fwd = side
  const M=new THREE.Matrix4().makeBasis(side,new THREE.Vector3(0,1,0),fwd).invert();ng.applyMatrix4(M);ng.scale(0.01,0.01,0.01);
  ng.computeBoundingBox();const bb=ng.boundingBox;ng.translate(-(bb.min.x+bb.max.x)/2,-bb.min.y,-(bb.min.z+bb.max.z)/2);
  const mg=mergeVertices(ng,1e-5);mg.computeVertexNormals();mg.computeBoundingBox();console.log('pose bbox',mg.boundingBox.min.toArray().map(v=>v.toFixed(2)),mg.boundingBox.max.toArray().map(v=>v.toFixed(2)),mg.attributes.position.count,mg.index.count/3);return mg}
const poses={stand:P.stand||[],bound:P.bound||[]};
const geos=Object.entries(poses).map(([k,p])=>[k,bake(p)]);
// GLB
const bin=[];let off=0;const views=[],accs=[];
function addBuf(arr,target){const b=Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength);const pad=(4-(b.length%4))%4;views.push({buffer:0,byteOffset:off,byteLength:b.length,...(target?{target}:{})});bin.push(b,Buffer.alloc(pad));off+=b.length+pad;return views.length-1}
function addAcc(arr,type,ct,target,minmax,norm){const bv=addBuf(arr,target);const comps={SCALAR:1,VEC2:2,VEC3:3}[type];const a={bufferView:bv,componentType:ct,count:arr.length/comps,type};if(norm)a.normalized=true;if(minmax){const mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<arr.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],arr[i+k]);mx[k]=Math.max(mx[k],arr[i+k])}a.min=mn;a.max=mx}accs.push(a);return accs.length-1}
const img=addBuf(new Uint8Array(fs.readFileSync(TEX)));
const meshes=geos.map(([k,g])=>{const ga=g.attributes;const nb=(()=>{const a=ga.normal.array,o=new Int8Array(a.length/3*4);for(let i=0,j=0;i<a.length;i+=3,j+=4){o[j]=Math.round(a[i]*127);o[j+1]=Math.round(a[i+1]*127);o[j+2]=Math.round(a[i+2]*127)}const bv=addBuf(o,34962);views[bv].byteStride=4;accs.push({bufferView:bv,componentType:5120,normalized:true,count:a.length/3,type:'VEC3'});return accs.length-1})();
  return {name:'lamb_'+k,primitives:[{attributes:{POSITION:addAcc(ga.position.array,'VEC3',5126,34962,true),NORMAL:nb,TEXCOORD_0:addAcc(ga.uv.array.map((x,i)=>i%2?1-x:x),'VEC2',5126,34962)},indices:addAcc(Uint16Array.from(g.index.array),'SCALAR',5123,34963),material:0}]}});
const json={asset:{version:'2.0',generator:'temple-3d rb sheep'},scene:0,scenes:[{nodes:geos.map((_,i)=>i)}],nodes:geos.map(([k],i)=>({name:'lamb_'+k,mesh:i})),meshes,
 materials:[{name:'lamb',pbrMetallicRoughness:{baseColorTexture:{index:0},metallicFactor:0,roughnessFactor:0.95}}],images:[{bufferView:img,mimeType:'image/webp'}],textures:[{source:0,sampler:0}],samplers:[{magFilter:9729,minFilter:9987,wrapS:33071,wrapT:33071}],
 accessors:accs,bufferViews:views,buffers:[{byteLength:off}],extensionsUsed:['KHR_mesh_quantization','EXT_texture_webp'],extensionsRequired:['KHR_mesh_quantization']};
let js=Buffer.from(JSON.stringify(json));js=Buffer.concat([js,Buffer.alloc((4-js.length%4)%4,0x20)]);const BB=Buffer.concat(bin);
const hdr=Buffer.alloc(12);hdr.writeUInt32LE(0x46546C67,0);hdr.writeUInt32LE(2,4);hdr.writeUInt32LE(12+8+js.length+8+BB.length,8);
const c1=Buffer.alloc(8);c1.writeUInt32LE(js.length,0);c1.writeUInt32LE(0x4E4F534A,4);const c2=Buffer.alloc(8);c2.writeUInt32LE(BB.length,0);c2.writeUInt32LE(0x004E4942,4);
fs.writeFileSync(OUT,Buffer.concat([hdr,c1,js,c2,BB]));console.log('wrote',OUT,fs.statSync(OUT).size);
