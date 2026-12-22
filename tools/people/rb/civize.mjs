// 174.2: generic Rocketbox person (city / pilgrims): merge primitives by material, drop duplicate hair cards, compact.
// SKIRT=y0,y1,yN lengthens a skirt/dress: vertices between y1 (waist) and y0 (old hem) within the skirt radius are stretched down to yN.
import {mergeVertices,mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export default function(prims,{THREE}){
  const byMat={};prims.forEach(p=>{(byMat[p.mat]=byMat[p.mat]||[]).push(p.geo)});
  prims.length=0;
  for(const m in byMat){let gs=byMat[m];
    // identical duplicates (same vertex count and bbox) are double-sided copies: keep one, material doubleSided
    const seen=new Set();gs=gs.filter(g=>{g.computeBoundingBox();const k=g.attributes.position.count+'|'+g.boundingBox.min.toArray().map(v=>v.toFixed(3))+g.boundingBox.max.toArray().map(v=>v.toFixed(3));if(seen.has(k))return false;seen.add(k);return true});
    const g=gs.length>1?mergeGeometries(gs,false):gs[0];prims.push({mat:m,geo:mergeVertices(g.toNonIndexed(),1e-6)})}
  if(process.env.SKIRT){const [y0,y1,yN,rx]=process.env.SKIRT.split(',').map(Number);const body=prims.find(p=>/body/.test(p.mat));const P=body.geo.attributes.position;
    const f=(y1-yN)/(y1-y0);
    for(let i=0;i<P.count;i++){const y=P.getY(i),x=P.getX(i),z=P.getZ(i);if(y>=y1||y<y0-0.02||Math.abs(x)>(rx||0.3))continue;const ny=y1-(y1-y)*f,u=(y1-y)/(y1-y0),fl=1+0.08*Math.pow(Math.min(1,u),1.5);P.setXYZ(i,x*fl,ny,z*fl)}
    body.geo.computeVertexNormals()}
}
