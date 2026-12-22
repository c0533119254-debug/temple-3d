// Rocketbox mocap (Bip01) -> UE bone tracks for chars/kohen_rb.glb. Exact for rotations: UEw = Ranim_w * R_T_w^-1 * UErest_w
import * as THREE from 'three';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import fs from 'fs';
const [,,REST,OUT,...ANIMS]=process.argv;
const rest=JSON.parse(fs.readFileSync(REST));const {R,U,order}=rest;
const Q=a=>new THREE.Quaternion().fromArray(a);
const skipFingers=true;
const out={};
for(const spec of ANIMS){
  const [file,name,fps0]=spec.split(':');const fps=+(fps0||15);
  const b=fs.readFileSync(file);const obj=new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'');
  const clip=obj.animations[0];const B={};obj.traverse(o=>{if(o.isBone)B[o.name]=o});
  const mx=new THREE.AnimationMixer(obj);const act=mx.clipAction(clip);act.play();
  const n=Math.max(2,Math.round(clip.duration*fps)+1);
  const tr={};const pel=[];
  const bones=order.filter(u=>!(skipFingers&&/(thumb|index|middle|ring|pinky)/.test(u))&&!/leaf/.test(u));
  for(let f=0;f<n;f++){
    mx.setTime(Math.min(clip.duration,f/fps));obj.updateMatrixWorld(true);
    const W={};
    for(const u of order){const src=U[u].src;let w;
      if(src&&B[src]&&R[src]){const ra=B[src].getWorldQuaternion(new THREE.Quaternion());w=ra.multiply(Q(R[src].q).invert()).multiply(Q(U[u].q))}
      else{const p=U[u].parent;if(p&&W[p]){const d=W[p].clone().multiply(Q(U[p].q).invert());w=d.multiply(Q(U[u].q))}else w=Q(U[u].q)}
      W[u]=w;}
    for(const u of bones){const p=U[u].parent;const l=p?W[p].clone().invert().multiply(W[u]):W[u].clone();(tr[u]=tr[u]||[]).push(...l.toArray().map(x=>+x.toFixed(4)))}
    // pelvis position in root frame
    const pp=new THREE.Vector3();B.Bip01_Pelvis.getWorldPosition(pp);pp.multiplyScalar(0.01);
    const rootQ=Q(U.root.q),rootP=new THREE.Vector3().fromArray(U.root.p);const lp=pp.sub(rootP).applyQuaternion(rootQ.clone().invert());
    pel.push(+lp.x.toFixed(4),+lp.y.toFixed(4),+lp.z.toFixed(4));
  }
  // in-place check: horizontal drift of pelvis
  // drop horizontal travel (the tour moves the figure itself); keep its length as the stride
  const dx=pel[(n-1)*3]-pel[0],dy=pel[(n-1)*3+1]-pel[1];const stride=Math.hypot(dx,dy);
  for(let f=0;f<n;f++){const k=f/(n-1);pel[f*3]=+(pel[f*3]-pel[0]*0-dx*k-pel[0]+U.pelvis.p[0]*0).toFixed(4);pel[f*3+1]=+(pel[f*3+1]-dy*k-pel[1]).toFixed(4)}
  out[name]={fps,n,dur:(n-1)/fps,tracks:tr,pelvis:pel,stride:+stride.toFixed(3)};
  console.error(name,clip.duration.toFixed(2),'s',n,'frames stride',out[name].stride);
}
fs.writeFileSync(OUT,JSON.stringify(out));console.error('wrote',OUT,fs.statSync(OUT).size);
