// ---- topic 3, area 1: Jaffa Gate and the Citadel (Tower of David) ----
/* 171.0: עותק של האבן לשווקים המקורים נלקח כאן, לפני המקדש ושכבת הצבע, כמו קודם. העיר נבנית עכשיו אחרי הכניסה */const __stoneLv=M.stoneL.clone();
__CITY(async function(){try{
const GS={wall:[],light:[],dark:[],lead:[],pave:[]};
const LCAP=113.5*0.48-1; // landmarks stay below the top of the Heikhal (smallest amah)
const add=(k,geo,x,y,n,rot,rx)=>{geo=geo.index?geo.toNonIndexed():geo;const m=new THREE.Matrix4();m.makeRotationY(rot||0);if(rx)m.multiply(new THREE.Matrix4().makeRotationX(rx));m.setPosition(x,y,-n);geo.applyMatrix4(m);if(geo.attributes.uv2)geo.deleteAttribute("uv2");GS[k].push(geo)};
const lg=(x,n)=>{const a=TY(x,n),b=H(x,n);return Math.min(a,b)};
// local frame helper: point at distance a along dir rot, b to its left (geo)
const off=(x,n,rot,a,b)=>[x+Math.cos(rot)*a-Math.sin(rot)*b,n+Math.sin(rot)*a+Math.cos(rot)*b];
const crenel=(x,n,rot,len,top,side,k)=>{ // parapet + merlons along a line, shifted `side` m to the left
  const c=off(x,n,rot,0,side);add(k||"wall",wbox(len,1.1,0.8,6),c[0],top+0.55,c[1],rot);
  const m=Math.max(2,Math.floor(len/2.6));for(let i=0;i<m;i++){const a=-len/2+len*(i+0.5)/m,p=off(x,n,rot,a,side);add(k||"wall",wbox(1.3,1.3,0.8,6),p[0],top+1.1+0.65,p[1],rot)}};
// pointed (Ottoman/Crusader) arch, extruded `dep` m, front face at z=0 pointing +z
const archP=(P,w,h)=>{const r=w/2;P.moveTo(-r,0);P.lineTo(-r,h-w*0.62);P.quadraticCurveTo(-r,h-w*0.08,0,h);P.quadraticCurveTo(r,h-w*0.08,r,h-w*0.62);P.lineTo(r,0);P.lineTo(-r,0);return P};
const archG=(w,h,dep,hole)=>{const s=archP(new THREE.Shape(),w,h);if(hole){const hp=archP(new THREE.Path(),hole[0],hole[1]);hp.curves.reverse();s.holes.push(archP(new THREE.Path(),hole[0],hole[1]))}const g=new THREE.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false,curveSegments:6});g.translate(0,0,-dep);return g};
// put an arch on a face: face centre (x,n), outward normal angle nrot (geo), base y
const archOn=(x,n,nrot,y,w,h,dep,frame,open)=>{const rot=nrot+Math.PI/2;if(!open){const g=archG(w,h,dep);g.translate(0,0,0.12);add("dark",g,x,y,n,rot)}if(frame){const f=archG(w+1.4,h+0.8,0.7,[w,h]);f.translate(0,0,0.4);add("light",f,x,y,n,rot)}};
const tower=(x,n,w,d,h,rot,k,pass)=>{let lo=1e9,hi=-1e9;[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].forEach(q=>{const p=off(x,n,rot,q[0]*w/2,q[1]*d/2),y=lg(p[0],p[1]);lo=Math.min(lo,y);hi=Math.max(hi,y)});
  const base=lo-2,top=Math.min(hi+h,LCAP-2.4);if(pass)gatePass(add,off,wbox,Object.assign({x,n,rot,w,d,base,hi,top},pass));else add(k||"wall",wbox(w,top-base,d,6),x,(base+top)/2,n,rot);
  {const ph=pass?0:2.2;add(k||"wall",wbox(w+1.6,hi-base+ph,d+1.6,6),x,(base+hi+ph)/2,n,rot)} // battered plinth
  [[0,d/2-0.4,w],[0,-d/2+0.4,w]].forEach(e=>{const p=off(x,n,rot,0,e[1]);crenel(p[0],p[1],rot,e[2],top,0,k)});
  [[w/2-0.4],[-w/2+0.4]].forEach(e=>{const p=off(x,n,rot,e[0],0);crenel(p[0],p[1],rot+Math.PI/2,d-1.6,top,0,k)});
  /* 128.8: arrow slits are thin plates on each face. They used to be one dark bar right through the tower, and in a gate tower with a passage (שער יפו) the bar hung in mid-air inside the arch */
  for(let f=0;f<2;f++)for(let i=-1;i<=1;i+=2){const yy=hi+(top-hi)*(0.4+0.25*f);for(const sd of[-1,1]){const p=off(x,n,rot,i*w*0.22,sd*(d/2-0.1));add("dark",new THREE.BoxGeometry(0.45,1.5,0.5),p[0],yy,p[1],rot);const p2=off(x,n,rot,sd*(w/2-0.1),i*d*0.22);add("dark",new THREE.BoxGeometry(0.5,1.5,0.45),p2[0],yy,p2[1],rot)}}
  return{top,base,hi}};
// --- the Citadel: an enclosure with towers around a courtyard (💡 simplified plan after the real walls) ---
const P=[[-731,-173],[-700,-161],[-676,-156],[-662,-168],[-666,-190],[-667,-222],[-678,-242],[-686,-252],[-718,-262],[-733,-258],[-728,-205]];
let cx=0,cn=0;P.forEach(p=>{cx+=p[0]/P.length;cn+=p[1]/P.length});
for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),rot=Math.atan2(b[1]-a[1],b[0]-a[0]);
  let lo=1e9,hi=-1e9;for(let t=0;t<=1.001;t+=0.25){const y=lg(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t);lo=Math.min(lo,y);hi=Math.max(hi,y)}
  const mx=(a[0]+b[0])/2,mn=(a[1]+b[1])/2,base=lo-2,top=Math.min(hi+12,LCAP-2.4);
  // which side is outside? left normal = (-sin,cos)
  const lx=-Math.sin(rot),ln=Math.cos(rot),out=((mx-cx)*lx+(mn-cn)*ln)>0?1:-1;
  add("wall",wbox(L+3,top-base,3.2,6),mx,(base+top)/2,mn,rot);
  {const p=off(mx,mn,rot,0,out*1.6);add("wall",wbox(L+3.4,hi-base+3,2.2,6),p[0],(base+hi+3)/2,p[1],rot)} // glacis/plinth outside
  crenel(mx,mn,rot,L+2.4,top,out*1.2);
  {const p=off(mx,mn,rot,0,-out*1.3);add("wall",wbox(L+2,0.7,0.5,6),p[0],top+0.35,p[1],rot)}}
// towers
const ph=tower(-671,-166,20,17,24,0.2);   // Phasael — "Tower of David" of the archaeologists
/* 162.5 (סרטון 2, פרק שער יפו ומגדל דוד): 📜 החלק התחתון של המגדל בנוי אבני גזית גדולות מימי הורדוס, עם שוליים מסותתים סביב בליטה, ומעליהן אבנים קטנות יותר.
   💡 הגובה של החלק ההרודיאני כאן הוא בקירוב (כ־9 מ׳ מעל הבסיס המשופע) */
{const X=-671,N=-166,W=20,D=17,RT=0.2,r=rng(16250);let hi=-1e9;[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].forEach(q=>{const p=off(X,N,RT,q[0]*W/2,q[1]*D/2);hi=Math.max(hi,lg(p[0],p[1]))});
  const y0=hi+2.2,y1=y0+9;[[0,D/2,W,0],[0,-D/2,W,Math.PI],[W/2,0,D,-Math.PI/2],[-W/2,0,D,Math.PI/2]].forEach(([fa,fb,len,turn])=>{
    const fr=RT+turn,nx=fa===0?0:Math.sign(fa),nb=fb===0?0:Math.sign(fb);let y=y0,row=0;
    while(y<y1-0.3){const ch=1.0+r()*0.25;let a=-len/2-(row%2?0.7+r()*0.8:0);
      while(a<len/2){const L=Math.min(1.8+r()*2.6,len/2-a),c0=Math.max(a,-len/2),c1=Math.min(a+L,len/2),w=c1-c0;
        if(w>0.5){const mid=(c0+c1)/2;const lx=fa===0?mid:fa+nx*0.07,lb=fb===0?mid:fb+nb*0.07,p=off(X,N,RT,lx,lb);
          add("light",wbox(w-0.04,ch-0.04,0.16,1),p[0],y+ch/2,p[1],fr);
          if(w>1&&ch>0.8){const lx2=fa===0?mid:fa+nx*0.17,lb2=fb===0?mid:fb+nb*0.17,p2=off(X,N,RT,lx2,lb2);add("light",wbox(w-0.36,ch-0.32,0.08,1),p2[0],y+ch/2,p2[1],fr)}}
        a+=L}
      y+=ch;row++}});
  window.__PHAS=1}
tower(-727,-179,11,11,15,0.35);tower(-730,-222,9,9,14,1.48);tower(-683,-247,12,10,14,0.9);tower(-664,-205,9,8,14,1.53);
// the Ottoman minaret on the south-west (the tower people call "Tower of David"); no crescent, by request
{const x=-723,n=-252,g=lg(x,n),vm=1,y0=g+12*vm,Z=(geo)=>{geo.scale(1,vm,1);return geo};
  add("wall",Z(wbox(6,4,6,6)),x,y0+2*vm,n,0.3);
  add("light",Z(new THREE.CylinderGeometry(2.0,2.2,13,16)),x,y0+10.5*vm,n,0);
  add("light",Z(new THREE.CylinderGeometry(3.0,2.2,1.0,16)),x,y0+17.5*vm,n,0);
  add("light",Z(new THREE.CylinderGeometry(3.0,3.0,0.9,16,1,true)),x,y0+18.4*vm,n,0);
  add("light",Z(new THREE.CylinderGeometry(1.55,1.7,4.2,16)),x,y0+20.1*vm,n,0);
  add("lead",Z(new THREE.ConeGeometry(1.9,4.2,16)),x,y0+24.3*vm,n,0);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+0.3;add("dark",new THREE.BoxGeometry(0.5,1.6*vm,4.6),x,y0+(9+i*1.6)*vm,n,a)}}
// entrance gatehouse on the east, with a stone bridge over the moat line
{const gx=-660,gn=-192,rot=1.5;const t=tower(gx,gn,10,7,10,rot);archOn(gx+4,gn,0.05,t.hi,3.2,5,5.5,true);
  add("light",wbox(9,0.8,4,4),gx+9,lg(gx+9,gn)+0.4,gn,0.05)}
// courtyard: paving, ruins of earlier walls (💡 suggests the excavations), a low round tower base
{const s=new THREE.Shape();const q=P.map(p=>[cx+(p[0]-cx)*0.9,cn+(p[1]-cn)*0.9]);s.moveTo(q[0][0]-cx,q[0][1]-cn);q.slice(1).forEach(p=>s.lineTo(p[0]-cx,p[1]-cn));
  const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/4,uv.getY(i)/4);
  let y=-1e9;for(let a=-30;a<=30;a+=5)for(let b=-45;b<=45;b+=5){const x=cx+a,n=cn+b;if(inPoly(x,n,q))y=Math.max(y,TY(x,n),H(x,n))}y+=0.2;add("pave",g,cx,y,cn,0);
  // foundations of older rooms (💡 a hint of the excavations): low walls in room outlines
  [[-706,-200,14,9,0.3],[-694,-224,10,8,0.3],[-712,-232,12,8,0.25]].forEach(r=>{const[x,n,w,d,rt]=r;[[0,d/2,w,0],[0,-d/2,w,0],[w/2,0,d,1],[-w/2,0,d,1]].forEach(e=>{const p=off(x,n,rt,e[0],e[1]);add("light",wbox(e[2],1.2,0.9,4),p[0],y+0.6,p[1],rt+e[3]*Math.PI/2)})});
  add("light",new THREE.CylinderGeometry(5,5.4,1.6,20),-700,y+0.8,-210,0)}
// --- Jaffa Gate: Ottoman gatehouse with the L-shaped passage (📜 built by Suleiman, 1538) ---
{const gx=-743.5,gn=-151.7;let best=[1e9,0];for(let i=1;i<WALL_LINE.length;i++){const a=WALL_LINE[i-1],b=WALL_LINE[i],dx=b[0]-a[0],dn=b[1]-a[1],l2=dx*dx+dn*dn||1,t=Math.max(0,Math.min(1,((gx-a[0])*dx+(gn-a[1])*dn)/l2)),d=Math.hypot(a[0]+dx*t-gx,a[1]+dn*t-gn);if(d<best[0])best=[d,Math.atan2(dn,dx)]}
  const rot=best[1],lx=-Math.sin(rot),ln=Math.cos(rot),out=((gx+380)*lx+(gn-0)*ln)>0?1:-1; // left side faces away from the city centre?
  /* v114: כניסה מכופפת פתוחה — הפתח החיצוני בצד המגדל, מחוץ לקו החומה, והפתח הפנימי אל העיר */
  const sx=Math.sin(rot)>0?1:-1,nOut=sx>0?rot:rot+Math.PI,nIn=rot+(out>0?-Math.PI/2:Math.PI/2),jb=out*2.9;
  const c=off(gx,gn,rot,0,out*2),t=tower(c[0],c[1],16,14,17,rot,null,{ph:7.9,cor:[[sx>0?-2.1:-8,sx>0?8:2.1,jb-2.1,jb+2.1],[-2.1,2.1,out>0?-7:jb-2.1,out>0?jb+2.1:7]],faces:[[sx*8,jb,nOut,4.2,7.5,true],[0,-out*7,nIn,4.2,7.5,true]]});
  const fo=off(c[0],c[1],rot,sx*8,jb);
  archOn(fo[0],fo[1],nOut,t.hi,4.2,7.5,6,true,true);
  const fi=off(c[0],c[1],rot,0,-out*7);archOn(fi[0],fi[1],nIn,t.hi,4.2,7.5,6,true,true);
  // inscription panel and the machicolation box above the outer arch
  const ip=off(fo[0],fo[1],nOut,0.35,0);add("light",new THREE.BoxGeometry(0.4,1.3,4.2),ip[0],Math.min(t.hi+9.2,t.top-4.6),ip[1],nOut);
  const mp=off(fo[0],fo[1],nOut,0.9,0);add("wall",wbox(1.8,2.4,4.6,4),mp[0],Math.min(t.hi+12.4,t.top-1.4),mp[1],nOut);
  for(let i=-1;i<=1;i++){const q=off(mp[0],mp[1],nOut,0,i*1.8);add("wall",wbox(1.4,0.9,0.5,4),q[0],Math.min(t.hi+12.4,t.top-1.4)-1.6,q[1],nOut)}
  window.__JG={x:c[0],n:c[1],rot,out}}
// merge per material and add to the city group
const info={n:"מגדל דוד והמצודה",r:"ליד שער יפו",t:"המצודה שבפינה המערבית של העיר. 📜 המגדל הגדול בצפון־מזרח (\"מגדל פצאל\") נבנה על יסודות מימי הורדוס. 📜 הצריח העות׳מאני בדרום־מערב הוא מה שרוב האנשים מכנים \"מגדל דוד\". בפנים חצר עם שרידי חומות מתקופות שונות. 💡 התוכנית פשוטה, לפי קווי החומות האמיתיים. 💡 הצריח מוצג בלי סמל בראשו."};
const infoG={n:"שער יפו",r:"שערי העיר העתיקה",t:"📜 שער שבנה הסולטן סולימאן בשנת 1538. הכניסה בו עושה פנייה של 90 מעלות (שער \"מכופף\"), כדי להאט תוקפים. מעל הפתח החיצוני יש לוח כתובת ותא הגנה בולט. 💡 מסלול הכניסה של העולים לרגל מהמערב עובר כאן."};
const MAT={wall:M.wall,light:M.stoneL,dark:M.dark,lead:new THREE.MeshStandardMaterial({color:0x7c838a,metalness:0.5,roughness:0.5}),pave:M.pave};
Object.keys(GS).forEach(k=>{if(!GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MAT[k]);m.castShadow=k!=="pave";m.receiveShadow=true;m.userData=info;WG.add(m);PICK.push(m)});
// the gate parts get their own info: a separate pick box around the gatehouse
if(window.__JG){const J=window.__JG,b=new THREE.Mesh(new THREE.BoxGeometry(17,20,15),new THREE.MeshBasicMaterial({visible:false}));const c=J;b.position.set(c.x,lg(c.x,c.n)+9,-c.n);b.rotation.y=J.rot;b.userData=infoG;WG.add(b);PICK.push(b)}
}catch(e){console.warn("area1",e)}});

// ---- topic 3, area 2: the covered markets (three parallel souqs + the roofed part of David Street) ----
__CITY(async function(){try{
const GS={stone:[],vault:[],dark:[],pave:[],g0:[],g1:[],g2:[],g3:[],wood:[]};let stallT=0;
const add=(k,geo,x,y,n,rot)=>{geo=geo.index?geo.toNonIndexed():geo;const m=new THREE.Matrix4().makeRotationY(rot||0);m.setPosition(x,y,-n);geo.applyMatrix4(m);if(geo.attributes.uv2)geo.deleteAttribute("uv2");GS[k].push(geo)};
const gy=(x,n)=>Math.min(TY(x,n),H(x,n)+0.5);
const off=(x,n,rot,a,b)=>[x+Math.cos(rot)*a-Math.sin(rot)*b,n+Math.sin(rot)*a+Math.cos(rot)*b];
const archP=(P,w,h)=>{const r=w/2;P.moveTo(-r,0);P.lineTo(-r,h-r);P.absarc(0,h-r,r,Math.PI,0,true);P.lineTo(r,0);P.lineTo(-r,0);return P};
const archG=(w,h,dep)=>{const g=new THREE.ExtrudeGeometry(archP(new THREE.Shape(),w,h),{depth:dep,bevelEnabled:false,curveSegments:5});g.translate(0,0,-dep);return g};
const rnd=rng(4242);
// one covered lane along a polyline. lw = lane width, sd = shop-row depth (0 = thin frontage wall), hs = vault springing height
function lane(pl,lw,sd,hs,opt){opt=opt||{};const r=lw/2,STEP=3.2;let k=0;/* 136.0: רחוב מקורה — לקולות הרקע (הד) */(window.__COVL=window.__COVL||[]).push({p:pl,r,h:hs+r+0.3});
  for(let i=1;i<pl.length;i++){const a=pl[i-1],b=pl[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),rot=Math.atan2(b[1]-a[1],b[0]-a[0]),ns=Math.max(1,Math.round(L/STEP)),st=L/ns;
    for(let j=0;j<ns;j++,k++){const t=(j+0.5)/ns,x=a[0]+(b[0]-a[0])*t,n=a[1]+(b[1]-a[1])*t,y=gy(x,n);
      add("pave",wbox(st+0.02,0.4,lw+0.2,2),x,y-0.05,n,rot);
      const top=hs+r+0.5,wd=sd>0?sd:0.7;
      [1,-1].forEach(s=>{const c=off(x,n,rot,0,s*(r+wd/2));add("stone",wbox(st+0.03,top+1.5,wd,4),c[0],y+top/2-0.75,c[1],rot);
        // a shop: arched opening with goods on a low table in front (💡)
        if(k%2===0||opt.dense){const f=off(x,n,rot,0,s*r);add("dark",archG(2.3,3.1,1.3).translate(0,0,0.12),f[0],y,f[1],rot+(s>0?0:Math.PI));
          /* 130.5: הסחורה על שולחן עץ (משטח ושתי רגליים), במקום ארגז שמרחף מעל הרצפה */if(rnd()<0.8){const gk="g"+Math.floor(rnd()*4),q=off(x,n,rot,0,s*(r-0.35)),gh=0.2+rnd()*0.3;add("wood",new THREE.BoxGeometry(1.55,0.05,0.6),q[0],y+0.6,q[1],rot);[-0.68,0.68].forEach(a=>{const l=off(q[0],q[1],rot,a,0);add("wood",new THREE.BoxGeometry(0.06,0.58,0.52),l[0],y+0.29,l[1],rot)});add(gk,new THREE.BoxGeometry(1.35,gh,0.48),q[0],y+0.625+gh/2,q[1],rot);stallT++}}});
      // barrel vault, with a light shaft every fourth bay (📜 the souqs are lit from openings in the roof)
      if(k%4!==2){const v=new THREE.CylinderGeometry(r,r,st+0.04,12,1,true,0,Math.PI);v.rotateZ(Math.PI/2);add("vault",v,x,y+hs,n,rot);
        const sk=new THREE.CylinderGeometry(r+0.45,r+0.45,st+0.04,12,1,true,0,Math.PI);sk.rotateZ(Math.PI/2);add("stone",sk,x,y+hs,n,rot)}
      if(k%2===0){const rb=new THREE.TorusGeometry(r-0.05,0.18,5,12,Math.PI);rb.rotateY(Math.PI/2);add("stone",rb,x,y+hs,n,rot)}}}}
// 📜 three parallel markets from the Crusader period (12th century), on the line of the Roman Cardo. West to east:
lane([[-429.5,-134],[-430,-42],[-432,17]],3.6,5.4,3.9);
lane([[-411.5,-130],[-411.5,-43]],3.6,5.4,3.9);
lane([[-393,-128],[-393,-43]],3.6,5.4,3.9);
// fill what the old blocks covered outside the lanes
add("stone",wbox(37,9,23,4),-455.5,gy(-455.5,-123.5)+3.5,-123.5,0);
add("stone",wbox(12,8.5,62,4),-378,gy(-378,-95)+3.2,-95,0);
// David Street: the roofed eastern part, between the shops (thin frontage on both sides)
lane([[-566,-153],[-538,-152],[-530,-155],[-513,-162],[-506,-164],[-484,-169],[-475,-169],[-466,-168],[-457,-164],[-442,-163],[-436,-161]],3.6,0,3.6,{dense:true});
const sM=M.stoneL,vM=__stoneLv.clone();vM.side=THREE.DoubleSide;
const gm=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85});
const MAT={stone:sM,vault:vM,dark:M.dark,pave:M.pave,g0:gm(0x7a2a12),g1:gm(0x9a6614),g2:gm(0x44521c),g3:gm(0x24395a),wood:M.wood};window.__STALLS=(window.__STALLS||0)+stallT;
const NAMES=[["שוק הקצבים",-429.5,-88],["שוק הבשמים",-411.5,-88],["שוק הצורפים",-393,-88]];
const info={n:"השווקים המקורים",r:"בין רחוב דוד לרחוב השלשלת וחאן א־זית",t:"📜 שלושה שווקים מקבילים ומקורים, מימי הצלבנים (המאה ה־12), על הקו של הקרדו הרומי. ממערב למזרח: שוק הקצבים (אל־לחאמין), שוק הבשמים (אל־עטארין) ושוק הצורפים (אל־ח׳וואג׳את). 📜 התקרה היא קמרון אבן עם פתחי אור. 💡 החנויות והסחורה מצוירות בפשטות. גם החלק המזרחי של רחוב דוד מקורה."};
Object.keys(GS).forEach(k=>{if(!GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MAT[k]);m.castShadow=k==="stone"||k==="vault";m.receiveShadow=true;m.userData=info;WG.add(m);PICK.push(m)});
window.__SOUQN=NAMES;
}catch(e){console.warn("area2",e)}});

// ---- topic 3, area 3: the Church of the Holy Sepulchre and the Muristan (no religious symbols, by request) ----
__CITY(async function(){try{
const GS={stone:[],light:[],dark:[],lead:[],pave:[],white:[],water:[]};
const add=(k,geo,x,y,n,rot)=>{geo=geo.index?geo.toNonIndexed():geo;const m=new THREE.Matrix4().makeRotationY(rot||0);m.setPosition(x,y,-n);geo.applyMatrix4(m);if(geo.attributes.uv2)geo.deleteAttribute("uv2");GS[k].push(geo)};
const off=(x,n,rot,a,b)=>[x+Math.cos(rot)*a-Math.sin(rot)*b,n+Math.sin(rot)*a+Math.cos(rot)*b];
const archP=(P,w,h)=>{const r=w/2;P.moveTo(-r,0);P.lineTo(-r,h-r);P.absarc(0,h-r,r,Math.PI,0,true);P.lineTo(r,0);P.lineTo(-r,0);return P};
const archG=(w,h,dep)=>{const g=new THREE.ExtrudeGeometry(archP(new THREE.Shape(),w,h),{depth:dep,bevelEnabled:false,curveSegments:6});g.translate(0,0,-dep);return g};
// arch on a face whose outward normal has geo angle a (three rotY = a+PI/2)
const archOn=(k,x,n,a,y,w,h,dep,pro)=>add(k,archG(w,h,dep).translate(0,0,pro==null?0.12:pro),x,y,n,a+Math.PI/2);
const ext=(pts,h)=>{const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>s.lineTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/5,uv.getY(i)/5);return g};
const ring=(k,x,n,y,r,h,seg)=>add(k,new THREE.CylinderGeometry(r,r,h,seg||24),x,y+h/2,n,0);
const dome=(k,x,n,y,r,sy)=>{const g=new THREE.SphereGeometry(r,28,12,0,Math.PI*2,0,Math.PI/2);g.scale(1,sy||1,1);add(k,g,x,y,n,0)};
const slits=(x,n,y,r,cnt,h)=>{for(let i=0;i<cnt;i++){const a=i*Math.PI*2/cnt,p=[x+Math.cos(a)*(r-0.25),n+Math.sin(a)*(r-0.25)];archOn("dark",p[0],p[1],a,y,1.1,h,0.6,0.3)}};
const floorAt=(pts)=>{let y=-1e9;let x0=1e9,x1=-1e9,n0=1e9,n1=-1e9;pts.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);n0=Math.min(n0,p[1]);n1=Math.max(n1,p[1])});for(let x=x0;x<=x1;x+=3)for(let n=n0;n<=n1;n+=3)if(inPoly(x,n,pts))y=Math.max(y,H(x,n),TY(x,n));return y};
// ===== Church of the Holy Sepulchre =====
const SP=[[-540.7,29.6],[-540.8,31.3],[-539.9,32.2],[-525.3,33.4],[-524.0,32.7],[-523.8,30.3],[-504.0,32.9],[-505.8,45.8],[-499.7,46.7],[-497.7,45.5],[-499.0,62.8],[-494.5,64.0],[-496.0,75.1],[-491.0,75.6],[-491.8,82.8],[-500.4,82.0],[-500.3,81.0],[-515.7,79.4],[-515.2,75.1],[-517.3,74.8],[-517.8,79.3],[-545.4,73.2],[-545.8,75.7],[-563.6,74.0],[-563.4,71.5],[-570.8,70.7],[-568.5,47.6],[-578.3,46.6],[-576.9,27.8],[-574.0,28.0],[-574.1,28.9],[-564.8,29.6],[-564.7,27.8]];
let lo=1e9;SP.forEach(p=>lo=Math.min(lo,H(p[0],p[1]),TY(p[0],p[1])));
const gtop=floorAt(SP);
// keep everything under the height cap (no building may come within 12 m of the top of the Heikhal)
const LCAP=113.5*0.48-1,gpv=Math.max(H(-533,18),TY(-533,18)),want=31,vs=Math.max(0.3,Math.min(1,(LCAP-gpv)/want)),Y=v=>gpv+v*vs;
{const g=ext(SP,Y(13)-(lo-2));add("stone",g,0,lo-2,0,0)}
// the rotunda (Anastasis) over the tomb: a drum and a wide lead dome with an open oculus
ring("stone",-556,56,Y(13)-0.2,12.5,(Y(19)-Y(13))+0.2,32);slits(-556,56,Y(14),12.5,12,3.2*vs);
{const g=new THREE.SphereGeometry(11.8,32,12,0,Math.PI*2,0,Math.PI*0.43);g.scale(1,0.9*vs,1);add("lead",g,-556,Y(19),56,0)}
ring("light",-556,56,Y(19)+11.8*0.9*vs*0.97,2.6,1.4*vs,16);
// the Katholikon dome, with windows in its drum
ring("stone",-531,57,Y(13)-0.2,6,(Y(20)-Y(13))+0.2,24);slits(-531,57,Y(15),6,8,3*vs);dome("lead",-531,57,Y(20),5.8,0.95*vs);
// small domes: the Chapel of the Franks next to the door, and the Ethiopian monastery roof to the east
add("stone",wbox(6,(Y(10)-lo)+2,5,4),-521,(lo-2+Y(10))/2,36,0.24);dome("light",-521,36,Y(10),2.2,1);
[[-505,40,2.4],[-509,52,2],[-503,60,1.8],[-512,66,2.2]].forEach(d=>{ring("light",d[0],d[1],Y(13),d[2]+0.2,0.8,16);dome("white",d[0],d[1],Y(13)+0.8,d[2],1)});
// the south facade on the courtyard: two great arched doors (the right one walled up since 1187) and two windows above
{const rot=0.24,c=[-532.5,31.0],na=rot-Math.PI/2;const f=off(c[0],c[1],rot,0,-0.9);add("stone",wbox(18,(Y(15)-lo)+2,1.8,4),f[0],(lo-2+Y(15))/2,f[1],rot);
  const ff=off(c[0],c[1],rot,0,-1.8);add("light",wbox(18.6,0.7,0.6,4),ff[0],Y(15)+0.35,ff[1],rot);add("light",wbox(18.6,0.5,0.5,4),ff[0],Y(8.2),ff[1],rot);
  [[-3.9,1],[3.9,0]].forEach(d=>{const p=off(c[0],c[1],rot,d[0],-1.8);archOn("light",p[0],p[1],na,gpv-0.2,4.6,7.6*vs+0.6,0.5,0.35);archOn(d[1]?"dark":"stone",p[0],p[1],na,gpv,3.4,7.2*vs,1.5,0.45);
    archOn("light",p[0],p[1],na,Y(9),3.8,5*vs+0.5,0.5,0.35);archOn("dark",p[0],p[1],na,Y(9.2),2.8,4.6*vs,1.5,0.45)});
  // the parvis (courtyard) in front
  const PV=[[-545,8],[-522,8],[-522,29.5],[-545,28.6]],py=floorAt(PV)+0.15,s=new THREE.Shape();s.moveTo(PV[0][0],PV[0][1]);PV.slice(1).forEach(p=>s.lineTo(p[0],p[1]));const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/4,uv.getY(i)/4);add("pave",g,0,py,0,0)}
// the bell tower west of the door, today cut short (📜 its top storey fell in 1545)
{const x=-547,n=34,top=Y(27),b=lo-2;add("stone",wbox(8.5,top-b,8.5,4),x,(top+b)/2,n,0.08);
  [[0,4.3,Math.PI/2],[0,-4.3,-Math.PI/2],[4.3,0,0],[-4.3,0,Math.PI]].forEach(f=>{const p=off(x,n,0.08,f[0],f[1]);[Y(16),Y(21.5)].forEach(yy=>archOn("dark",p[0],p[1],f[2]+0.08,yy,2.2,3.6*vs,1.2,0.25))});
  add("light",wbox(9.3,0.6,9.3,4),x,top+0.3,n,0.08)}
const infoS={n:"כנסיית הקבר",r:"הרובע הנוצרי",t:"📜 הכנסייה החשובה לנצרות, במקום שבו לפי המסורת שלהם נצלב ונקבר ישו. 📜 הכיפה הגדולה במערב (הרוטונדה) עומדת מעל הקבר, והכיפה הקטנה (הקתוליקון) מעל המקהלה. בחזית הדרומית שתי דלתות ענק, והימנית נאטמה בשנת 1187. 📜 ליד הדלת עומד מגדל פעמונים קטוע. 💡 הצורה פשוטה, לפי קווי הבניין האמיתיים, ובלי סמלים דתיים."+(vs<1?" 💡 הגובה הונמך מעט, כדי שלא יתקרב לגובה ההיכל.":"")};
// ===== Lutheran Church of the Redeemer =====
const RP=[[-459.0,0.2],[-468.5,0.0],[-468.5,-2.2],[-476.9,-2.2],[-477.0,-16.4],[-477.6,-16.4],[-477.6,-25.6],[-467.0,-25.7],[-467.0,-24.3],[-452.8,-24.3],[-452.8,-23.5],[-443.1,-23.6],[-443.1,-22.1],[-442.2,-22.2],[-441.1,-21.3],[-440.5,-19.6],[-441.4,-16.8],[-439.6,-16.5],[-438.3,-15.6],[-437.1,-13.5],[-436.9,-11.9],[-438.3,-9.1],[-439.6,-8.2],[-441.4,-7.7],[-441.0,-4.6],[-441.7,-3.2],[-443.0,-2.2],[-443.0,-0.9],[-452.9,-0.9],[-452.9,-1.9],[-459.0,-1.8]];
const infoR={n:"כנסיית הגואל הלותרנית",r:"מוריסטן",t:"📜 כנסייה מ־1898, על יסודות כנסייה צלבנית. מגדל הפעמונים הלבן שלה הוא אחד הגבוהים בעיר העתיקה. 💡 המגדל נמוך כאן מהמציאות (כ־50 מ׳), כדי שלא יעבור את גובה ההיכל."};
const GR={stone:[],light:[],dark:[],white:[]},addR=(k,geo,x,y,n,rot)=>{const o=GS[k];GS[k]=GR[k];add(k,geo,x,y,n,rot);GS[k]=o};
{let l2=1e9;RP.forEach(p=>l2=Math.min(l2,H(p[0],p[1]),TY(p[0],p[1])));const g0=floorAt(RP);
  addR("stone",ext(RP,g0+14-(l2-2)),0,l2-2,0,0);
  // pitched roof over the nave and a half dome over the apse
  {const s=new THREE.Shape();s.moveTo(-14,0);s.lineTo(14,0);s.lineTo(0,5);s.lineTo(-14,0);const g=new THREE.ExtrudeGeometry(s,{depth:30,bevelEnabled:false});g.translate(0,0,-15);g.rotateY(Math.PI/2);addR("light",g,-458,g0+14,-12.5,0)}
  const tx=-471,tn=-6,tb=l2-2,th=Math.min(g0+44,LCAP-5);
  addR("white",wbox(8,th-tb,8,4),tx,(th+tb)/2,tn,0);
  [[0,4,Math.PI/2],[0,-4,-Math.PI/2],[4,0,0],[-4,0,Math.PI]].forEach(f=>{const p=off(tx,tn,0,f[0],f[1]);archOn("dark",p[0],p[1],f[2],th-7,1.6,4.2,1.2,0.25);archOn("dark",p[0],p[1],f[2],th-16,1.1,2.6,1.2,0.25)});
  addR("light",wbox(8.8,0.8,8.8,4),tx,th+0.4,tn,0);addR("light",new THREE.CylinderGeometry(0.1,3.4,4.2,8),tx,th+0.8+2.1,tn,0)}
// ===== the Muristan fountain (Souq Aftimos), at the meeting of the lanes =====
{const x=-518,n=-60,y=Math.max(H(x,n),TY(x,n));const oct=new THREE.CylinderGeometry(3.6,3.8,0.8,8);add("light",oct,x,y+0.4,n,0);
  add("water",new THREE.CylinderGeometry(3.3,3.3,0.1,8),x,y+0.72,n,0);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;add("light",new THREE.CylinderGeometry(0.22,0.25,4.2,8),x+Math.cos(a)*1.4,y+0.8+2.1,n+Math.sin(a)*1.4,0)}
  add("light",new THREE.CylinderGeometry(1.9,1.9,0.6,12),x,y+5.3,n,0);dome("light",x,n,y+5.6,1.7,1.1);add("light",new THREE.CylinderGeometry(0.4,0.5,1.4,8),x,y+1.5,n,0)}
const infoM={n:"המוריסטן",r:"הרובע הנוצרי",t:"📜 שוק אפתימוס, במקום בית החולים של הצלבנים (\"מוריסטן\" בפרסית: בית חולים). במרכז השוק מזרקה עות׳מאנית, ומסביבה רחובות קטנים בצורת כוכב. 💡 המזרקה מצוירת בפשטות."};
const MAT={stone:M.stoneL,light:M.stone||M.stoneL,dark:M.dark,lead:new THREE.MeshStandardMaterial({color:0x8d949b,metalness:0.45,roughness:0.45}),pave:M.pave,white:new THREE.MeshStandardMaterial({color:0xece6d8,roughness:0.7}),water:new THREE.MeshStandardMaterial({color:0x5d8aa0,roughness:0.15,metalness:0.2})};
const put=(G,info)=>Object.keys(G).forEach(k=>{if(!G[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(G[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MAT[k]);m.castShadow=k!=="pave"&&k!=="water";m.receiveShadow=true;m.userData=info;WG.add(m);PICK.push(m)});
const fountain={light:[],water:[]};["light","water"].forEach(k=>{fountain[k]=GS[k].splice(GS[k].length-(k==="water"?1:8))});
put(GS,infoS);put(GR,infoR);put(fountain,infoM);
}catch(e){console.warn("area3",e)}});

// ---- topic 3, area 4: the Jewish Quarter (Hurva, Ramban, Tiferet Yisrael finished, the Cardo) ----
__CITY(async function(){try{
const LCAP=113.5*0.48-1;
const GS={};const add=(k,geo,x,y,n,rot)=>{geo=geo.index?geo.toNonIndexed():geo;const m=new THREE.Matrix4().makeRotationY(rot||0);m.setPosition(x,y,-n);geo.applyMatrix4(m);if(geo.attributes.uv2)geo.deleteAttribute("uv2");const T=cur?cur.GS:GS;(T[k]=T[k]||[]).push(geo)};let cur=null;
const off=(x,n,rot,a,b)=>[x+Math.cos(rot)*a-Math.sin(rot)*b,n+Math.sin(rot)*a+Math.cos(rot)*b];
const archP=(P,w,h)=>{const r=w/2;P.moveTo(-r,0);P.lineTo(-r,h-r);P.absarc(0,h-r,r,Math.PI,0,true);P.lineTo(r,0);P.lineTo(-r,0);return P};
const archG=(w,h,dep,hole)=>{const s=archP(new THREE.Shape(),w,h);if(hole)s.holes.push(archP(new THREE.Path(),hole[0],hole[1]));const g=new THREE.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false,curveSegments:6});g.translate(0,0,-dep);return g};
const archOn=(k,x,n,a,y,w,h,dep,pro,hole)=>add(k,archG(w,h,dep,hole).translate(0,0,pro==null?0.12:pro),x,y,n,a+Math.PI/2);
const cyl=(k,x,n,y,r,h,seg,r2)=>add(k,new THREE.CylinderGeometry(r2==null?r:r2,r,h,seg||20),x,y+h/2,n,0);
const dome=(k,x,n,y,r,sy)=>{const g=new THREE.SphereGeometry(r,28,12,0,Math.PI*2,0,Math.PI/2);g.scale(1,sy||1,1);add(k,g,x,y,n,0)};
const slits=(x,n,y,r,cnt,w,h)=>{for(let i=0;i<cnt;i++){const a=i*Math.PI*2/cnt+0.13,p=[x+Math.cos(a)*(r-0.3),n+Math.sin(a)*(r-0.3)];archOn("dark",p[0],p[1],a,y,w,h,0.7,0.35)}};
const G=(x,n)=>Math.max(H(x,n),TY(x,n)),lowAt=(pts)=>{let y=1e9;pts.forEach(p=>y=Math.min(y,H(p[0],p[1]),TY(p[0],p[1])));return y};
const faceWin=(cx,cn,rot,w,d,y,fn)=>[[0,d/2,Math.PI/2],[0,-d/2,-Math.PI/2],[w/2,0,0],[-w/2,0,Math.PI]].forEach(f=>{const p=off(cx,cn,rot,f[0],f[1]);fn(p,f[2]+rot,(f[0]===0?w:d))});
const INFO={};const put=(k,info)=>{(INFO[info.n]=INFO[info.n]||{info,keys:{}});};
// ===== the Hurva synagogue (📜 rebuilt in 2010 after the 1864 building) =====
const groups=[];const begin=info=>{cur={info,GS:{}};groups.push(cur)};

const A=add;
begin({n:"בית הכנסת החורבה",r:"הרובע היהודי",t:"📜 בית הכנסת של תלמידי הגר״א, שנבנה בשנת 1864, נהרס ב־1948 ונבנה מחדש ב־2010. 📜 בניין מרובע עם ארבע קשתות גדולות, צריחונים בפינות, ותוף גבוה עם חלונות ועליו כיפה. 💡 הצורה פשוטה, ובגובה שמתחת להיכל."});
{const x=-388,n=-299,rot=-0.059,w=23,d=24,lo=lowAt([[-400,-285],[-375,-286],[-377,-313],[-401,-312]])-2,g=G(x,n),vs=Math.min(1,(LCAP-g)/26.5),Y=v=>g+v*vs;
  A("stone",wbox(w,Y(13)-lo,d,4),x,(lo+Y(13))/2,n,rot);A("light",wbox(w+0.8,0.7,d+0.8,4),x,Y(13)+0.35,n,rot);
  faceWin(x,n,rot,w,d,0,(p,a,fw)=>{archOn("light",p[0],p[1],a,Y(1.5),10,Y(12)-Y(1.5),0.6,0.4,[8.4,Y(11.4)-Y(1.5)]);[-2.6,0,2.6].forEach(o=>{const q=off(p[0],p[1],a-Math.PI/2,o,0);archOn("dark",q[0],q[1],a,Y(o===0?6.2:5),1.4,(o===0?4.2:3.6)*vs,0.8,0.25)});const q=off(p[0],p[1],a-Math.PI/2,0,0);archOn("dark",q[0],q[1],a,g,2.2,3.4,0.8,0.25)});
  [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(c=>{const p=off(x,n,rot,c[0]*(w/2-1.4),c[1]*(d/2-1.4));A("stone",wbox(3.6,Y(16.5)-Y(12),3.6,4),p[0],(Y(12)+Y(16.5))/2,p[1],rot);dome("white",p[0],p[1],Y(16.5),1.8,1)});
  cyl("stone",x,n,Y(13),7.3,Y(19)-Y(13),28);slits(x,n,Y(14.2),7.3,12,1.3,3.4*vs);A("light",new THREE.CylinderGeometry(7.7,7.7,0.6,28),x,Y(19)+0.3,n,0);
  dome("white",x,n,Y(19.6),7.1,1.0*vs);cyl("light",x,n,Y(19.6)+7.1*vs,1.1,1.3,12)}
// ===== the Ramban synagogue next to it (📜 1267, the oldest in the city; mostly below street level) =====
begin({n:"בית הכנסת הרמב״ן",r:"הרובע היהודי",t:"📜 בית הכנסת שייסד הרמב״ן כשהגיע לירושלים בשנת 1267. רובו נמוך מגובה הרחוב, ונכנסים אליו במדרגות. 💡 מוצג כמבנה נמוך עם פתח מקושת."});
{const x=-399,n=-318,rot=1.45,g=G(x,n),lo=lowAt([[-404,-326],[-397,-326],[-394,-311],[-401,-310]])-2;A("stone",wbox(15,g+4.5-lo,7.4,4),x,(lo+g+4.5)/2,n,rot);A("light",wbox(15.6,0.5,8,4),x,g+4.75,n,rot);
  const p=off(x,n,rot,0,-3.7);archOn("dark",p[0],p[1],rot-Math.PI/2,g,1.8,2.8,0.8,0.25)}
// ===== the minaret by the Ramban (Sidna Omar) — the form only, no symbol on top, by request =====
begin({n:"הצריח שליד הרמב״ן",r:"הרובע היהודי",t:"📜 צריח מהמאה ה־15, צמוד לבית הכנסת הרמב״ן. 💡 מוצג בלי סמל בראשו."});
{const x=-389,n=-321,g=G(x,n),hh=Math.min(21,LCAP-g-3),s=hh/21;A("stone",wbox(3.8,hh*0.72,3.8,4),x,g+hh*0.36,n,-0.06);A("light",wbox(4.8,0.5,4.8,4),x,g+hh*0.72+0.25,n,-0.06);
  A("stone",new THREE.CylinderGeometry(1.5,1.7,hh*0.2,8),x,g+hh*0.82+0.25,n,0);dome("lead",x,n,g+hh*0.92+0.25,1.6,1.2);
  [0,1,2,3].forEach(i=>{const a=i*Math.PI/2-0.06,p=[x+Math.cos(a)*1.9,n+Math.sin(a)*1.9];archOn("dark",p[0],p[1],a,g+hh*0.55,0.9,1.8*s+0.4,0.6,0.25)})}
// ===== Tiferet Yisrael, shown finished (💡 by Vered's choice) =====
/* 128.9: 📜 במקום האמיתי ובמידות האמיתיות. קודם עמד כ־97 מ׳ מזרחה, ליד הכניסה לרחבת הכותל. עכשיו לפי טביעת הרגל ב־OpenStreetMap (14.6 × 20.3 מ׳, מרכז ‎-291.3,-289.6)
   ובגובה של מדידת העירייה (26.5 מ׳ עד ראש הכיפה). בניין הדגם של העירייה במקום הזה (שטוח, 26.5 מ׳) לא נבנה, כדי שלא יהיו שניים */
begin({n:"בית הכנסת תפארת ישראל",r:"הרובע היהודי; OpenStreetMap; מדידת עיריית ירושלים",t:"📜 בית הכנסת של החסידים (״ניסן ב״ק״), שנחנך בשנת 1872 ונהרס ב־1948, ונבנה מחדש בימינו באותו מקום. 📜 המקום והמידות לפי המפה: כ־14.6 על 20.3 מ׳, ובגובה כ־26.5 מ׳ עד ראש הכיפה. 💡 הוא מוצג גמור: בניין מרובע עם שתי שורות חלונות מקושתים, תוף מתומן וכיפה. פרטי החזית בפשטות."});
{const x=-291.3,n=-289.6,rot=0.102,w=14.6,d=20.3,lo=lowAt([[-285.1,-278.8],[-299.7,-280.3],[-297.6,-300.5],[-283,-299]])-2,g=G(x,n),vs=Math.min(26.5/27.4,(LCAP-g)/27.4),Y=v=>g+v*vs;
  A("stone",wbox(w,Y(15)-lo,d,4),x,(lo+Y(15))/2,n,rot);A("light",wbox(w+0.8,0.6,d+0.8,4),x,Y(15)+0.3,n,rot);A("light",wbox(w+0.5,0.4,d+0.5,4),x,Y(7.5),n,rot);
  faceWin(x,n,rot,w,d,0,(p,a,fw)=>{(fw<17?[-4,0,4]:[-6,-2,2,6]).forEach(o=>{const q=off(p[0],p[1],a-Math.PI/2,o,0);archOn("dark",q[0],q[1],a,Y(9),1.6,4*vs,0.8,0.25);archOn("dark",q[0],q[1],a,o===0?g:Y(2),o===0?2.4:1.4,(o===0?4:3.4)*vs,0.8,0.25)})});
  const oc=new THREE.CylinderGeometry(6.2,6.2,Y(21)-Y(15),8);oc.rotateY(Math.PI/8);A("stone",oc,x,(Y(15)+Y(21))/2,n,0);slits(x,n,Y(16.2),6.0,8,1.4,3.4*vs);
  dome("lead",x,n,Y(21),5.8,1.0*vs);cyl("light",x,n,Y(21)+6.1*vs,0.9,1.4,10)}
// ===== the Cardo =====
/* 126.1 (בדיקה חוזרת 35): הקרדו נבנה בפועל במפלס החפירה: בור מרוצף כ־3 מ׳ מתחת לרחוב הנמוך שלידו, קירות תמך, מעקה מסביב,
   וגרם מדרגות מהרחוב בצד הצפוני. העמודים עומדים על רצפת הקרדו. הרחוב שמעל "נפתח" בעזרת מסכת עומק (cardoMask): החלקים של הבור מצוירים קודם,
   והמסכה (בלי צבע) מסתירה את פני הרחוב שמעליהם. ההולך יורד במדרגות (cardoY בתוך groundAt), והקצוות חוסמים לפי חוק הצוק */
{const C=cardoGeom();const inf={n:"הקרדו",r:"הרובע היהודי",t:"📜 הרחוב הראשי של ירושלים הביזנטית (המאה ה־6), ברוחב של כ־22 מ׳, עם עמודים משני הצדדים. 📜 לכל עמוד בסיס, גוף שמצטמצם כלפי מעלה, וכותרת בצורת פעמון (כמו קורינתית) עם לוח מרובע מעליה. 💡 עלי הכותרת לא מגולפים, רק הצורה. 📜 חלק ממנו נחשף ברובע היהודי, כמה מטרים מתחת לרחוב של היום. בהדמיה: ⚖️ החפירה נמוכה בכ־3 מ׳ מהרחוב הנמוך שלידה, עם קירות תמך ומעקה מסביב, ויורדים אליה במדרגות מהצד הצפוני. 💡 העומק, מקום המדרגות ומספר העמודים בהערכה, לפי תמונות המקום."};
  const P=(u,v)=>[C.cx+u*C.ux+v*C.vx,C.cn+u*C.un+v*C.vn],rot=-Math.atan2(C.vx,C.vn),GS={pave:[],wall:[],light:[],iron:[]};
  const put=(k,geo,u,v,y)=>{geo=geo.index?geo.toNonIndexed():geo;if(geo.attributes.uv2)geo.deleteAttribute("uv2");const q=P(u,v),m=new THREE.Matrix4().makeRotationY(rot);m.setPosition(q[0],y,-q[1]);geo.applyMatrix4(m);GS[k].push(geo)};
  const fl=C.floor,hw=C.hw,hl=C.hl;
  put("pave",wbox(2*hw,0.3,2*hl,3),0,0,fl-0.15);
  // retaining walls up to the street, a stone coping and an iron railing (open at the top of the stairs)
  const edge=(u0,v0,u1,v1,open)=>{const L=Math.hypot(u1-u0,v1-v0),n=Math.max(1,Math.ceil(L/2));for(let k=0;k<n;k++){const a=k/n,b=(k+1)/n,uu=u0+(u1-u0)*(a+b)/2,vv=v0+(v1-v0)*(a+b)/2,q=P(uu,vv),top=C.top(q[0],q[1]),len=L/n+0.02,horiz=Math.abs(v1-v0)<1e-6;
      const W=(w,h,d)=>horiz?wbox(len,h,d,3):wbox(d,h,len,3);put("wall",W(0,top-fl+0.25,0.7),uu,vv,(top+fl)/2+0.12);put("light",W(0,0.18,0.9),uu,vv,top+0.34);
      if(!(open&&open(uu,vv))){put("iron",W(0,0.06,0.06),uu,vv,top+1.15);put("iron",W(0,0.04,0.04),uu,vv,top+0.75);put("iron",new THREE.CylinderGeometry(0.03,0.03,0.75,6),uu,vv,top+0.8)}}};
  const stairOpen=(u,v)=>Math.abs(u-C.su)<C.stw+0.3&&v>hl-0.5;
  edge(-hw,-hl,hw,-hl);edge(-hw,hl,hw,hl,stairOpen);edge(-hw,-hl,-hw,hl);edge(hw,-hl,hw,hl);
  // the stairs: risers of about 17 cm, from the street at the north edge down to the floor, with low side walls
  {const n=Math.ceil((C.stTop-fl)/0.17),rise=(C.stTop-fl)/n,run=C.run/n;for(let k=0;k<n;k++){const v=hl-run*(k+0.5),y=C.stTop-rise*(k+1);put("light",wbox(2*C.stw,y-fl+rise,run+0.02,3),C.su,v,(y+rise+fl)/2)}
    [-1,1].forEach(sd=>{for(let k=0;k<n;k+=2){const v=hl-run*(k+1),y=C.stTop-rise*(k+1)+1;put("wall",wbox(0.4,y-fl,run*2+0.02,3),C.su+sd*(C.stw+0.2),v,(y+fl)/2)}})}
  // the two colonnades on the Cardo floor
  [-7.5,7.5].forEach(u=>{for(let v=-hl+2;v<=hl-(Math.abs(u-C.su)<C.stw+1?C.run:1);v+=3.6){/* 129.0: 📜 the parts of a classical column, as on the Cardo columns: a square plinth, a round base (torus), a shaft that narrows upward, a bell-shaped capital (Corinthian type) and a square abacus. 💡 the leaves of the capital are not carved, only its outline */put("light",wbox(0.9,0.3,0.9,2),u,v,fl+0.15);put("light",new THREE.CylinderGeometry(0.42,0.46,0.2,12),u,v,fl+0.4);put("light",new THREE.CylinderGeometry(0.30,0.35,3.9,12),u,v,fl+0.5+1.95);{const bell=new THREE.CylinderGeometry(0.52,0.33,0.55,12);put("light",bell,u,v,fl+4.4+0.275)}put("light",wbox(1.1,0.17,1.1,2),u,v,fl+4.95+0.085)}
    put("light",wbox(0.9,0.7,2*hl-2,3),u,0,fl+5.47)});
  const MATS={pave:M.pave||M.stoneL,wall:M.stone||M.stoneL,light:M.stoneL,iron:M.iron||new THREE.MeshStandardMaterial({color:0x2b2b2b,metalness:0.6,roughness:0.5})};
  Object.keys(GS).forEach(k=>{if(!GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MATS[k]);m.renderOrder=-2;m.castShadow=k!=="pave";m.receiveShadow=true;m.userData=inf;WG.add(m);PICK.push(m)});
  // the depth mask over the opening: a grid that follows the street just above it, drawn after the pit and before everything else
  {const nu=Math.ceil(2*hw/1.5),nv=Math.ceil(2*hl/1.5),pos=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=-hw+0.35+(2*hw-0.7)*i/nu,v=-hl+0.35+(2*hl-0.7)*j/nv,q=P(u,v);pos.push(q[0],C.top(q[0],q[1])+0.32,-q[1])}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;idx.push(a,c,b,b,c,d)}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
    const mk=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide}));mk.renderOrder=-1;mk.name="cardoMask";mk.frustumCulled=false;WG.add(mk)}
}
// ===== the Sephardi synagogues: small domes on their roofs (📜 the four are built low, under the street) =====
begin({n:"ארבעת בתי הכנסת הספרדיים",r:"הרובע היהודי",t:"📜 ארבעה בתי כנסת צמודים של הקהילה הספרדית, מהמאה ה־16 וה־17. הם נבנו נמוך, כדי לא להיות גבוהים מהמסגדים, כפי שדרש החוק אז. 💡 מעליהם מוצגות כיפות קטנות."});
[[-339,-336],[-333,-344],[-345,-344],[-327,-336]].forEach(d=>{const t=bldTop(d[0],d[1]),y=t>-1e3?t:G(d[0],d[1])+6;cyl("stone",d[0],d[1],y-0.3,2.4,1.1,16);dome("white",d[0],d[1],y+0.8,2.3,0.9)});
const MAT={stone:M.stoneL,light:M.stone||M.stoneL,dark:M.dark,white:new THREE.MeshStandardMaterial({color:0xebe5d6,roughness:0.65}),lead:new THREE.MeshStandardMaterial({color:0x8d949b,metalness:0.45,roughness:0.45})};
groups.forEach(G=>Object.keys(G.GS).forEach(k=>{if(!G.GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(G.GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MAT[k]);m.castShadow=true;m.receiveShadow=true;m.userData=G.info;WG.add(m);PICK.push(m)}));
}catch(e){console.warn("area4",e)}});

// ---- topic 3, area 5: Zion Gate, the Armenian Quarter, Mount Zion (no religious symbols, by request) ----
__CITY(async function(){try{
const LCAP=113.5*0.48-1;let cur=null;const groups=[],GS={};
const add=(k,geo,x,y,n,rot)=>{geo=geo.index?geo.toNonIndexed():geo;const m=new THREE.Matrix4().makeRotationY(rot||0);m.setPosition(x,y,-n);geo.applyMatrix4(m);if(geo.attributes.uv2)geo.deleteAttribute("uv2");const T=cur?cur.GS:GS;(T[k]=T[k]||[]).push(geo)};
const begin=info=>{cur={info,GS:{}};groups.push(cur)};
const off=(x,n,rot,a,b)=>[x+Math.cos(rot)*a-Math.sin(rot)*b,n+Math.sin(rot)*a+Math.cos(rot)*b];
const G=(x,n)=>Math.max(H(x,n),TY(x,n)),L=(x,n)=>Math.min(H(x,n),TY(x,n));
const archP=(P,w,h,pt)=>{const r=w/2;P.moveTo(-r,0);if(pt){P.lineTo(-r,h-w*0.62);P.quadraticCurveTo(-r,h-w*0.08,0,h);P.quadraticCurveTo(r,h-w*0.08,r,h-w*0.62)}else{P.lineTo(-r,h-r);P.absarc(0,h-r,r,Math.PI,0,true)}P.lineTo(r,0);P.lineTo(-r,0);return P};
const archG=(w,h,dep,hole,pt)=>{const s=archP(new THREE.Shape(),w,h,pt);if(hole)s.holes.push(archP(new THREE.Path(),hole[0],hole[1],pt));const g=new THREE.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false,curveSegments:6});g.translate(0,0,-dep);return g};
const archOn=(k,x,n,a,y,w,h,dep,pro,hole,pt)=>add(k,archG(w,h,dep,hole,pt).translate(0,0,pro==null?0.12:pro),x,y,n,a+Math.PI/2);
const cyl=(k,x,n,y,r,h,seg,r2)=>add(k,new THREE.CylinderGeometry(r2==null?r:r2,r,h,seg||20),x,y+h/2,n,0);
const cone=(k,x,n,y,r,h,seg)=>add(k,new THREE.ConeGeometry(r,h,seg||16),x,y+h/2,n,0);
const dome=(k,x,n,y,r,sy)=>{const g=new THREE.SphereGeometry(r,28,12,0,Math.PI*2,0,Math.PI/2);g.scale(1,sy||1,1);add(k,g,x,y,n,0)};
const crenel=(x,n,rot,len,top)=>{add("wall",wbox(len,1.1,0.8,6),x,top+0.55,n,rot);const m=Math.max(2,Math.floor(len/2.6));for(let i=0;i<m;i++){const p=off(x,n,rot,-len/2+len*(i+0.5)/m,0);add("wall",wbox(1.3,1.3,0.8,6),p[0],top+1.75,p[1],rot)}};
const ext=(pts,h)=>{const s=new THREE.Shape();s.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>s.lineTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/5,uv.getY(i)/5);return g};
// ===== Zion Gate: Ottoman gatehouse with a bent entrance, and the bullet marks of 1948 =====
begin({n:"שער ציון",r:"שערי העיר העתיקה",t:"📜 שער מימי סולימאן (1540), בכניסה \"מכופפת\" כמו בשער יפו. 📜 החזית מלאה סימני קליעים מהקרבות על הרובע היהודי במלחמת העצמאות (1948). 💡 דרך השער עוברים אל הרובע הארמני והרובע היהודי."});
{const gx=-545.3,gn=-568.7;let best=[1e9,0];for(let i=1;i<WALL_LINE.length;i++){const a=WALL_LINE[i-1],b=WALL_LINE[i],dx=b[0]-a[0],dn=b[1]-a[1],l2=dx*dx+dn*dn||1,t=Math.max(0,Math.min(1,((gx-a[0])*dx+(gn-a[1])*dn)/l2)),d=Math.hypot(a[0]+dx*t-gx,a[1]+dn*t-gn);if(d<best[0])best=[d,Math.atan2(dn,dx)]}
  const rot=best[1],w=14,d=12,c=off(gx,gn,rot,0,-1.5);
  let lo=1e9,hi=-1e9;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(q=>{const p=off(c[0],c[1],rot,q[0]*w/2,q[1]*d/2);lo=Math.min(lo,L(p[0],p[1]));hi=Math.max(hi,G(p[0],p[1]))});
  const top=Math.min(hi+14,LCAP-2.4),base=lo-2,zsx=Math.cos(rot)>0?1:-1,zb=-2.9;gatePass(add,off,wbox,{x:c[0],n:c[1],rot,w,d,base,hi,top,ph:7.9,cor:[[zsx>0?-2:-7,zsx>0?7:2,zb-2,zb+2],[-2,2,zb-2,6]],faces:[[zsx*7,zb,zsx>0?rot:rot+Math.PI,4,7.5,true],[0,6,rot+Math.PI/2,4,7.5,true]]});add("wall",wbox(w+1.4,hi-base,d+1.4,6),c[0],(hi+base)/2,c[1],rot);
  [d/2-0.4,-d/2+0.4].forEach(o=>{const p=off(c[0],c[1],rot,0,o);crenel(p[0],p[1],rot,w,top)});[w/2-0.4,-w/2+0.4].forEach(o=>{const p=off(c[0],c[1],rot,o,0);crenel(p[0],p[1],rot+Math.PI/2,d-1.6,top)});
  // outer arch: on the east end of the tower (along the wall); inner arch: on the city (north) side
  const sx=Math.cos(rot)>0?1:-1,fo=off(c[0],c[1],rot,sx*w/2,-2.9),fc=off(c[0],c[1],rot,sx*w/2,0),nOut=sx>0?rot:rot+Math.PI,cu0=sx>0?-2.9:2.9;
  archOn("light",fo[0],fo[1],nOut,hi,5.4,8.3,0.7,0.4,[4,7.5],true);sillSteps(add,off,L,fo[0],fo[1],nOut,hi,4);
  const fi=off(c[0],c[1],rot,0,d/2),nIn=rot+Math.PI/2;archOn("light",fi[0],fi[1],nIn,hi,5.4,8.3,0.7,0.4,[4,7.5],true);sillSteps(add,off,L,fi[0],fi[1],nIn,hi,4);
  // bullet marks: small dark chips scattered on the outer face, thickest around the arch
  const rr=rng(1948);for(let i=0;i<260;i++){const u=(rr()-0.5)*(d-1),v=hi+0.6+rr()*(top-hi-1.5);if(Math.abs(u-cu0)<2.9&&v<hi+8.6)continue;const p=off(fc[0],fc[1],nOut,0.06,0);const q=off(p[0],p[1],nOut,0,u);const s=0.07+rr()*0.12;add("chip",new THREE.BoxGeometry(0.16,s,s*(0.8+rr()*0.5)),q[0],v,q[1],nOut)}}
// ===== St James: the Armenian cathedral — a drum and a ribbed dome over the monastery roofs =====
begin({n:"קתדרלת סנט ג׳יימס",r:"הרובע הארמני",t:"📜 הכנסייה הראשית של הקהילה הארמנית, מהמאה ה־12, בתוך מתחם הפטריארכיה. 📜 הרובע הארמני סגור בחומה משלו, ובתוכו חצרות, מנזר וספרייה. 💡 מוצגת הכיפה מעל הגגות, בלי סמלים. 💡 הרובע הארמני גבוה בכ־45 מ׳ מרחבת ההר, ולכן הכיפה נמוכה מאוד, כדי שלא תעבור את ההיכל."});
{const x=-598,n=-382;let t=-1e4;for(let a=-8;a<=8;a+=2)for(let b=-8;b<=8;b+=2)t=Math.max(t,bldTop(x+a,n+b));const y=t>-1e3?t:G(x,n)+10,hh=Math.min(9,LCAP-y-0.5);
  if(hh>1.5){cyl("stone",x,n,y-0.3,5.2,hh*0.45+0.3,16);for(let i=0;i<8;i++){const a=i*Math.PI/4,p=[x+Math.cos(a)*5.0,n+Math.sin(a)*5.0];archOn("dark",p[0],p[1],a,y+hh*0.08,0.8,hh*0.3,0.5,0.25)}
    cone("lead",x,n,y+hh*0.45,5.6,hh*0.55,16)}}
// ===== Mount Zion: the Dormition — a round church with a conical roof, corner turrets and a tall bell tower =====
begin({n:"כנסיית הדורמיציון",r:"הר ציון",t:"📜 כנסייה גרמנית מ־1910, עגולה, עם גג חרוטי אפור, ארבעה צריחונים ומגדל פעמונים גבוה. היא הסימן המוכר של הר ציון. 💡 בלי סמלים, ובגובה שמתחת להיכל."});
{const DP=[[-635.1,-646.6],[-635.0,-656.5],[-636.5,-667.4],[-638.0,-668.3],[-621.8,-670.0],[-613.4,-674.2],[-603.5,-676.2],[-600.2,-675.9],[-597.7,-656.4],[-588.4,-654.5],[-582.6,-647.9],[-578.8,-640.1],[-580.6,-638.1],[-595.1,-637.5],[-604.0,-637.0],[-609.6,-639.4],[-612.4,-639.3],[-612.2,-642.1],[-617.9,-642.0],[-618.0,-649.8],[-628.8,-658.4],[-630.0,-646.3]];
  let lo=1e9;DP.forEach(p=>lo=Math.min(lo,L(p[0],p[1])));const x=-606,n=-656,g=G(x,n),vs=Math.min(1,(LCAP-g)/26),Y=v=>g+v*vs;
  // the abbey wings, lower than the church
  add("stone",ext(DP,Y(9)-(lo-2)),0,lo-2,0,0);
  cyl("stone",x,n,lo-2,14,Y(15)-(lo-2),24);for(let i=0;i<12;i++){const a=i*Math.PI/6+0.1,p=[x+Math.cos(a)*13.8,n+Math.sin(a)*13.8];archOn("dark",p[0],p[1],a,Y(9.5),1.4,3.6*vs,0.7,0.3)}
  add("light",new THREE.CylinderGeometry(14.6,14.6,0.6,24),x,Y(15)+0.3,n,0);cone("lead",x,n,Y(15.6),14.2,7*vs,24);cyl("lead",x,n,Y(15.6)+7*vs,1.2,1.6*vs,10);
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(c=>{const tx=x+c[0]*10.6,tn=n+c[1]*10.6;cyl("stone",tx,tn,Y(9),2.4,Y(18)-Y(9),12);cone("lead",tx,tn,Y(18),2.7,4*vs,12)});
  const bx=-622,bn=-644,bt=Math.min(Y(33),LCAP-4.5);add("stone",wbox(7.5,bt-(lo-2),7.5,4),bx,(bt+lo-2)/2,bn,0.05);
  [[0,3.75,Math.PI/2],[0,-3.75,-Math.PI/2],[3.75,0,0],[-3.75,0,Math.PI]].forEach(f=>{const p=off(bx,bn,0.05,f[0],f[1]);archOn("dark",p[0],p[1],f[2]+0.05,bt-5,1.6,3.6,0.7,0.25);archOn("dark",p[0],p[1],f[2]+0.05,bt-11,1,2.2,0.7,0.25)});
  add("light",wbox(8.2,0.6,8.2,4),bx,bt+0.3,bn,0.05);cone("lead",bx,bn,bt+0.6,5.4,4,4)}
// ===== the Cenacle and the Tomb of David, south of it =====
begin({n:"קבר דוד וחדר הסעודה",r:"הר ציון",t:"⚖️ לפי מסורת מימי הביניים, כאן קבר דוד המלך. מעליו האולם הצלבני שבו, לפי המסורת הנוצרית, הייתה \"הסעודה האחרונה\". 📜 על הבניין כיפה קטנה וצריח. 💡 הצריח בלי סמל."});
{const x=-590,n=-690,t=bldTop(x,n),y=t>-1e3?t:G(x,n)+8;cyl("stone",x,n,y-0.3,3.2,2.2,16);dome("lead",x,n,y+1.9,3.0,0.9);
  const mx=-580,mn=-683,mt=bldTop(mx,mn),my=mt>-1e3?mt:G(mx,mn)+8,mh=Math.min(10,LCAP-my-1);if(mh>3){add("stone",wbox(2.6,mh*0.8,2.6,4),mx,my+mh*0.4,mn,0);cyl("stone",mx,mn,my+mh*0.8,1.2,mh*0.12,8);dome("lead",mx,mn,my+mh*0.92,1.25,1.1)}}
const MAT={chip:new THREE.MeshStandardMaterial({color:0x5a5248,roughness:1}),wall:M.wall,stone:M.stoneL,light:M.stone||M.stoneL,dark:M.dark,lead:new THREE.MeshStandardMaterial({color:0x7f878e,metalness:0.45,roughness:0.5})};
groups.forEach(G=>Object.keys(G.GS).forEach(k=>{if(!G.GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(G.GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MAT[k]);m.castShadow=true;m.receiveShadow=true;m.userData=G.info;WG.add(m);PICK.push(m)}));
}catch(e){console.warn("area5",e)}});

// ---- topic 3, area 6: the Muslim Quarter by the Mount — the Cotton Merchants' market and the arches of Chain Street ----
__CITY(async function(){try{
const GS={stone:[],vault:[],dark:[],pave:[],g0:[],g1:[],g2:[],g3:[],wood:[]};let stallT=0;
const add=(k,geo,x,y,n,rot)=>{geo=geo.index?geo.toNonIndexed():geo;const m=new THREE.Matrix4().makeRotationY(rot||0);m.setPosition(x,y,-n);geo.applyMatrix4(m);if(geo.attributes.uv2)geo.deleteAttribute("uv2");GS[k].push(geo)};
const gy=(x,n)=>Math.min(TY(x,n),H(x,n)+0.5);
const off=(x,n,rot,a,b)=>[x+Math.cos(rot)*a-Math.sin(rot)*b,n+Math.sin(rot)*a+Math.cos(rot)*b];
const archP=(P,w,h,pt)=>{const r=w/2;P.moveTo(-r,0);if(pt){P.lineTo(-r,h-w*0.62);P.quadraticCurveTo(-r,h-w*0.08,0,h);P.quadraticCurveTo(r,h-w*0.08,r,h-w*0.62)}else{P.lineTo(-r,h-r);P.absarc(0,h-r,r,Math.PI,0,true)}P.lineTo(r,0);P.lineTo(-r,0);return P};
const archG=(w,h,dep,pt)=>{const g=new THREE.ExtrudeGeometry(archP(new THREE.Shape(),w,h,pt),{depth:dep,bevelEnabled:false,curveSegments:5});g.translate(0,0,-dep);return g};
const rnd=rng(1336);
// a Mamluk covered market: a tall pointed vault on two storeys of shops, lit from openings in the roof
function lane(pl,lw,sd,hs){const r=lw/2,STEP=3.4;let k=0;(window.__COVL=window.__COVL||[]).push({p:pl,r,h:hs+r+0.3});
  for(let i=1;i<pl.length;i++){const a=pl[i-1],b=pl[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),rot=Math.atan2(b[1]-a[1],b[0]-a[0]),ns=Math.max(1,Math.round(L/STEP)),st=L/ns;
    for(let j=0;j<ns;j++,k++){const t=(j+0.5)/ns,x=a[0]+(b[0]-a[0])*t,n=a[1]+(b[1]-a[1])*t,y=gy(x,n);
      add("pave",wbox(st+0.02,0.4,lw+0.2,2),x,y-0.05,n,rot);const top=hs+r+0.9;
      [1,-1].forEach(s=>{const c=off(x,n,rot,0,s*(r+sd/2));add("stone",wbox(st+0.03,top+1.5,sd,4),c[0],y+top/2-0.75,c[1],rot);
        const f=off(x,n,rot,0,s*r),fr=rot+(s>0?0:Math.PI);add("dark",archG(2.4,3.0,1.3,true).translate(0,0,0.12),f[0],y,f[1],fr);add("dark",archG(1.1,1.6,1.0,true).translate(0,0,0.12),f[0],y+3.5,f[1],fr);
        /* 130.5: הסחורה על שולחן עץ (משטח ושתי רגליים), במקום ארגז שמרחף מעל הרצפה */if(rnd()<0.75){const gk="g"+Math.floor(rnd()*4),q=off(x,n,rot,0,s*(r-0.35)),gh=0.2+rnd()*0.3;add("wood",new THREE.BoxGeometry(1.55,0.05,0.6),q[0],y+0.6,q[1],rot);[-0.68,0.68].forEach(a=>{const l=off(q[0],q[1],rot,a,0);add("wood",new THREE.BoxGeometry(0.06,0.58,0.52),l[0],y+0.29,l[1],rot)});add(gk,new THREE.BoxGeometry(1.35,gh,0.48),q[0],y+0.625+gh/2,q[1],rot);stallT++}});
      if(k%4!==2){const v=new THREE.CylinderGeometry(r,r,st+0.04,12,1,true,0,Math.PI);v.rotateZ(Math.PI/2);v.scale(1,1.25,1);add("vault",v,x,y+hs,n,rot);
        const sk=new THREE.CylinderGeometry(r+0.5,r+0.5,st+0.04,12,1,true,0,Math.PI);sk.rotateZ(Math.PI/2);sk.scale(1,1.2,1);add("stone",sk,x,y+hs,n,rot)}
      if(k%2===0){const rb=new THREE.TorusGeometry(r-0.05,0.2,5,12,Math.PI);rb.rotateY(Math.PI/2);rb.scale(1,1.25,1);add("stone",rb,x,y+hs,n,rot)}}}}
// 📜 Souq al-Qattanin (the Cotton Merchants' market), built by Tankiz in 1336, from al-Wad Street to the gate of the Mount
lane([[-207,-1],[-160,-1],[-124,-1.5]],4.0,5.2,4.6);
// arches (sabat) over Chain Street, as in the real street
const span=(x,n,rot,w)=>{const y=gy(x,n),r=w/2+0.1;[1,-1].forEach(s=>{const p=off(x,n,rot,0,s*(r+0.4));add("stone",wbox(1.2,4.6,0.9,3),p[0],y+2.3,p[1],rot)});
  const ar=new THREE.TorusGeometry(r+0.3,0.45,6,14,Math.PI);ar.rotateY(Math.PI/2);ar.scale(1,0.9,1);add("stone",ar,x,y+4.4,n,rot);add("stone",wbox(1.4,2.6,w+2.4,3),x,y+4.4+r+0.9,n,rot)};
[[-250,-123.4],[-300,-131.1],[-352,-140.2]].forEach(q=>span(q[0],q[1],-0.17,4.6));
const sM=M.stoneL,vM=__stoneLv.clone();vM.side=THREE.DoubleSide;const gm=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85});
const MAT={stone:sM,vault:vM,dark:M.dark,pave:M.pave,g0:gm(0x7a2a12),g1:gm(0x9a6614),g2:gm(0x44521c),g3:gm(0x24395a),wood:M.wood};window.__STALLS=(window.__STALLS||0)+stallT;
const info={n:"שוק הכותנה (סוק אל־קטאנין)",r:"הרובע המוסלמי, ליד הר הבית",t:"📜 שוק מקורה ומפואר מהתקופה הממלוכית, שבנה המושל תנכיז בשנת 1336. 📜 קמרון גבוה, שתי קומות של חנויות, ופתחי אור בתקרה. השוק מוביל ישר אל שער סוחרי הכותנה של הר הבית. 💡 ברחוב השלשלת נוספו קשתות מעל הרחוב, כמו שיש בו היום."};
Object.keys(GS).forEach(k=>{if(!GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MAT[k]);m.castShadow=k==="stone"||k==="vault";m.receiveShadow=true;m.userData=info;WG.add(m);PICK.push(m)});
}catch(e){console.warn("area6",e)}});

// ---- topic 3, area 7: Damascus Gate, Khan al-Zeit, the Via Dolorosa, St Anne, Lions Gate and Herod's Gate ----
__CITY(async function(){try{
const LCAP=113.5*0.48-1;let cur=null;const groups=[],GS={};
const add=(k,geo,x,y,n,rot)=>{geo=geo.index?geo.toNonIndexed():geo;const m=new THREE.Matrix4().makeRotationY(rot||0);m.setPosition(x,y,-n);geo.applyMatrix4(m);if(geo.attributes.uv2)geo.deleteAttribute("uv2");const T=cur?cur.GS:GS;(T[k]=T[k]||[]).push(geo)};
const begin=info=>{cur={info,GS:{}};groups.push(cur)};
const off=(x,n,rot,a,b)=>[x+Math.cos(rot)*a-Math.sin(rot)*b,n+Math.sin(rot)*a+Math.cos(rot)*b];
const G=(x,n)=>Math.max(H(x,n),TY(x,n)),Lo=(x,n)=>Math.min(H(x,n),TY(x,n)),gy=(x,n)=>Math.min(TY(x,n),H(x,n)+0.5);
const archP=(P,w,h,pt)=>{const r=w/2;P.moveTo(-r,0);if(pt){P.lineTo(-r,h-w*0.62);P.quadraticCurveTo(-r,h-w*0.08,0,h);P.quadraticCurveTo(r,h-w*0.08,r,h-w*0.62)}else{P.lineTo(-r,h-r);P.absarc(0,h-r,r,Math.PI,0,true)}P.lineTo(r,0);P.lineTo(-r,0);return P};
const archG=(w,h,dep,hole,pt)=>{const s=archP(new THREE.Shape(),w,h,pt);if(hole)s.holes.push(archP(new THREE.Path(),hole[0],hole[1],pt));const g=new THREE.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false,curveSegments:6});g.translate(0,0,-dep);return g};
const archOn=(k,x,n,a,y,w,h,dep,pro,hole,pt)=>add(k,archG(w,h,dep,hole,pt).translate(0,0,pro==null?0.12:pro),x,y,n,a+Math.PI/2);
const cyl=(k,x,n,y,r,h,seg,r2)=>add(k,new THREE.CylinderGeometry(r2==null?r:r2,r,h,seg||20),x,y+h/2,n,0);
const dome=(k,x,n,y,r,sy)=>{const g=new THREE.SphereGeometry(r,24,10,0,Math.PI*2,0,Math.PI/2);g.scale(1,sy||1,1);add(k,g,x,y,n,0)};
const crenel=(x,n,rot,len,top,pointed)=>{add("wall",wbox(len,1.1,0.8,6),x,top+0.55,n,rot);const m=Math.max(2,Math.floor(len/2.6));for(let i=0;i<m;i++){const p=off(x,n,rot,-len/2+len*(i+0.5)/m,0);add("wall",wbox(1.3,1.3,0.8,6),p[0],top+1.75,p[1],rot);if(pointed){const c=new THREE.ConeGeometry(0.75,1.1,4);c.rotateY(Math.PI/4);c.scale(1,1,0.6);add("wall",c,p[0],top+2.95,p[1],rot)}}};
const wallDir=(gx,gn)=>{let best=[1e9,0];for(let i=1;i<WALL_LINE.length;i++){const a=WALL_LINE[i-1],b=WALL_LINE[i],dx=b[0]-a[0],dn=b[1]-a[1],l2=dx*dx+dn*dn||1,t=Math.max(0,Math.min(1,((gx-a[0])*dx+(gn-a[1])*dn)/l2)),d=Math.hypot(a[0]+dx*t-gx,a[1]+dn*t-gn);if(d<best[0])best=[d,Math.atan2(dn,dx),a[0]+dx*t,a[1]+dn*t]}return best};
// a gate tower: returns frame info. outward = unit side (+1: left of the wall direction) that faces out of the city
function gateTower(gx0,gn0,w,d,h,pointed,keep,pass){const wd=wallDir(gx0,gn0),rot=wd[1],gx=keep?gx0:wd[2],gn=keep?gn0:wd[3],lx=-Math.sin(rot),ln=Math.cos(rot),out=((gx+380)*lx+(gn-0)*ln)>0?1:-1;
  let lo=1e9,hi=-1e9;[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].forEach(q=>{const p=off(gx,gn,rot,q[0]*w/2,q[1]*d/2);lo=Math.min(lo,Lo(p[0],p[1]));hi=Math.max(hi,G(p[0],p[1]))});
  const top=Math.min(hi+h,LCAP-3.6),base=lo-2;if(pass)gatePass(add,off,wbox,Object.assign({x:gx,n:gn,rot,w,d,base,hi,top},pass(rot,out)));else add("wall",wbox(w,top-base,d,6),gx,(top+base)/2,gn,rot);add("wall",wbox(w+1.4,hi-base,d+1.4,6),gx,(hi+base)/2,gn,rot);
  [d/2-0.4,-d/2+0.4].forEach(o=>{const p=off(gx,gn,rot,0,o);crenel(p[0],p[1],rot,w,top,pointed)});[w/2-0.4,-w/2+0.4].forEach(o=>{const p=off(gx,gn,rot,o,0);crenel(p[0],p[1],rot+Math.PI/2,d-1.6,top,pointed)});
  return{rot,out,hi,top,lo,gx,gn,nOut:rot+out*Math.PI/2,nIn:rot-out*Math.PI/2}}
const gateArch=(x,n,a,y,w,h)=>{archOn("light",x,n,a,y,w+1.4,h+0.8,0.7,0.4,[w,h],true);/* v114: בלי לוח כהה — הפתח פתוח באמת */sillSteps(add,off,Lo,x,n,a,y,w)};
// ===== Damascus Gate: the grandest of the Ottoman gates =====
begin({n:"שער שכם",r:"שערי העיר העתיקה",t:"📜 השער המפואר ביותר בחומות סולימאן (1537), על מקום שער רומי. 📜 שני מגדלים, קשת מחודדת גבוהה, ושורת שיניים מחודדות בראש החומה. 📜 לפני השער יש רחבה במדרגות, כמו תיאטרון, שיורדת אל השער. 💡 מכאן יוצא חאן א־זית דרומה, אל לב העיר."});
{const T=gateTower(-467,418,15,11,14,true,false,(rot,out)=>({ph:7.9,cor:[[-2.2,2.2,-5.5,5.5]],faces:[[0,out*5.5,rot+out*Math.PI/2,4.4,7.5,true],[0,-out*5.5,rot-out*Math.PI/2,4.4,7.5,true]]})),gx=T.gx,gn=T.gn;
  const fo=off(gx,gn,T.rot,0,T.out*5.5);gateArch(fo[0],fo[1],T.nOut,T.hi,5,9);const fi=off(gx,gn,T.rot,0,-T.out*5.5);gateArch(fi[0],fi[1],T.nIn,T.hi,4.4,7.5);
  const mp=off(fo[0],fo[1],T.nOut,0.9,0);add("wall",wbox(1.8,2.2,5,4),mp[0],T.hi+11.6,mp[1],T.nOut+Math.PI/2);
  [-1,1].forEach(s=>{const c=off(gx,gn,T.rot,s*10.8,T.out*0.6),t2=gateTower(c[0],c[1],6.5,8.5,15.5,true,true)});
  // the stepped plaza in front, falling towards the gate (half rings, rising outwards)
  const cx=off(gx,gn,T.rot,0,T.out*6.5);for(let i=1;i<=7;i++){const r0=7+(i-1)*2.4,r1=r0+2.4,s=new THREE.Shape();const a0=T.nOut-Math.PI/2;s.absarc(0,0,r1,0,Math.PI,false);s.absarc(0,0,r0,Math.PI,0,true);
    const g=new THREE.ExtrudeGeometry(s,{depth:i*0.42+1.2,bevelEnabled:false,curveSegments:16});g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let q=0;q<uv.count;q++)uv.setXY(q,uv.getX(q)/3,uv.getY(q)/3);add("pave",g,cx[0],T.hi-1.2,cx[1],-a0)}}
// ===== Herod's Gate (Flowers Gate): a smaller gate with a bent entrance =====
begin({n:"שער הפרחים",r:"שערי העיר העתיקה",t:"📜 שער קטן בצפון החומה, עם כניסה מכופפת: הפתח החיצוני בצד המגדל. 📜 על השער יש עיטור אבן בצורת פרח, ומכאן שמו בעברית. 💡 מכאן מגיע אחד ממסלולי העולים לרגל."});
{const T=gateTower(-162.5,549,12,12,12,false,false,(rot,out)=>{const sx=Math.cos(rot)>0?1:-1,b0=out*3.5,h=1.7;return{ph:6.8,cor:[[sx>0?-h:-6,sx>0?6:h,b0-h,b0+h],[-h,h,out>0?-6:b0-h,out>0?b0+h:6]],faces:[[sx*6,b0,sx>0?rot:rot+Math.PI,3.4,6.4,true],[0,-out*6,rot-out*Math.PI/2,3.4,6.4,true]]}}),gx=T.gx,gn=T.gn;const sx=Math.cos(T.rot)>0?1:-1,fo=off(gx,gn,T.rot,sx*6,T.out*3.5);gateArch(fo[0],fo[1],sx>0?T.rot:T.rot+Math.PI,T.hi,3.4,6.4);
  const fi=off(gx,gn,T.rot,0,-T.out*6);gateArch(fi[0],fi[1],T.nIn,T.hi,3.4,6.4);
  const fl=off(gx,gn,T.rot,0,T.out*6.15);add("light",new THREE.CylinderGeometry(0.9,0.9,0.3,12).rotateX(Math.PI/2),fl[0],T.hi+8.2,fl[1],T.nOut+Math.PI/2)}
// ===== Lions Gate: a straight gate with two pairs of reliefs =====
begin({n:"שער האריות",r:"שערי העיר העתיקה",t:"📜 שער במזרח החומה, מול הר הזיתים. 📜 משני צדי הפתח יש ארבעה תבליטים של חיות (בעצם נמרים), סמל של הסולטן בייברס. 📜 דרך השער הזה פרצו הצנחנים לעיר העתיקה בשנת 1967. 💡 מכאן נכנסים מהר הזיתים ומבית שער הפרה."});
{const T=gateTower(144.2,314.5,14,9,11,false,false,(rot,out)=>({ph:7,cor:[[-1.8,1.8,-4.5,4.5]],faces:[[0,out*4.5,rot+out*Math.PI/2,3.6,6.6,true],[0,-out*4.5,rot-out*Math.PI/2,3.6,6.6,true]]})),gx=T.gx,gn=T.gn;const fo=off(gx,gn,T.rot,0,T.out*4.5);gateArch(fo[0],fo[1],T.nOut,T.hi,3.6,6.6);const fi=off(gx,gn,T.rot,0,-T.out*4.5);gateArch(fi[0],fi[1],T.nIn,T.hi,3.6,6.6);
  [-4.2,-2.9,2.9,4.2].forEach(u=>{const p=off(gx,gn,T.rot,u,T.out*4.65);add("light",wbox(1.1,0.75,0.25,1),p[0],T.hi+7.6,p[1],T.rot);add("dark",wbox(0.8,0.45,0.1,1),p[0],T.hi+7.6,p[1]+0,T.rot)})}
// ===== Khan al-Zeit: the southern, roofed part of the market street from Damascus Gate =====
begin({n:"חאן א־זית",r:"הרובע המוסלמי",t:"📜 רחוב השוק הראשי, שיורד משער שכם דרומה עד השווקים המקבילים. הוא נמצא על הקו של הקרדו הרומי. 📜 החלק הדרומי שלו מקורה בקמרונות. 💡 החנויות מצוירות בפשטות."});
{const pl=[[-426,140],[-426,111],[-424,83],[-424,64],[-423,44],[-423,19]],lw=3.6,r=lw/2,hs=3.6,STEP=3.2,rnd=rng(77);let k=0;(window.__COVL=window.__COVL||[]).push({p:pl,r,h:hs+r+0.3});
  for(let i=1;i<pl.length;i++){const a=pl[i-1],b=pl[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),rot=Math.atan2(b[1]-a[1],b[0]-a[0]),ns=Math.max(1,Math.round(L/STEP)),st=L/ns;
    for(let j=0;j<ns;j++,k++){const t=(j+0.5)/ns,x=a[0]+(b[0]-a[0])*t,n=a[1]+(b[1]-a[1])*t,y=gy(x,n);add("pave",wbox(st+0.02,0.4,lw+0.2,2),x,y-0.05,n,rot);
      [1,-1].forEach(s=>{const c=off(x,n,rot,0,s*(r+0.35));add("stone",wbox(st+0.03,hs+r+2,0.7,4),c[0],y+(hs+r)/2,c[1],rot);const f=off(x,n,rot,0,s*r);add("dark",archG(2.2,2.9,1.2).translate(0,0,0.12),f[0],y,f[1],rot+(s>0?0:Math.PI));
        if(rnd()<0.8){const q=off(x,n,rot,0,s*(r-0.35));add("g"+Math.floor(rnd()*4),new THREE.BoxGeometry(1.4,0.35+rnd()*0.35,0.5),q[0],y+0.45,q[1],rot)}});
      if(k%4!==2){const v=new THREE.CylinderGeometry(r,r,st+0.04,12,1,true,0,Math.PI);v.rotateZ(Math.PI/2);add("vault",v,x,y+hs,n,rot);const sk=new THREE.CylinderGeometry(r+0.45,r+0.45,st+0.04,12,1,true,0,Math.PI);sk.rotateZ(Math.PI/2);add("stone",sk,x,y+hs,n,rot)}
      if(k%2===0){const rb=new THREE.TorusGeometry(r-0.05,0.18,5,12,Math.PI);rb.rotateY(Math.PI/2);add("stone",rb,x,y+hs,n,rot)}}}}
// ===== the Ecce Homo arch over the Via Dolorosa =====
begin({n:"קשת אקה הומו",r:"ויה דולורוזה",t:"📜 קשת רומית מימי הקיסר אדריאנוס (המאה ה־2), שחוצה את הרחוב. 📜 הרחוב הוא ויה דולורוזה, הדרך שבה, לפי המסורת הנוצרית, הלך ישו אל הצליבה. 💡 בלי סמלים."});
{const x=-150,n=290,rot=0.19,y=gy(x,n),w=5.2,r=w/2;[1,-1].forEach(s=>{const p=off(x,n,rot,0,s*(r+0.6));add("stone",wbox(1.6,5.4,1.2,3),p[0],y+2.7,p[1],rot)});
  const ar=new THREE.TorusGeometry(r+0.4,0.55,6,16,Math.PI);ar.rotateY(Math.PI/2);add("stone",ar,x,y+5.2,n,rot);add("stone",wbox(2.2,3.4,w+3.4,3),x,y+5.2+r+1.4,n,rot);
  [1,-1].forEach(s=>{const p=off(x,n,rot,s*1.15,0);archOn("dark",p[0],p[1],rot+(s>0?0:Math.PI),y+5.2+r+0.6,0.8,1.3,0.6,0.15)})}
// ===== St Anne: the Crusader church by the Pool of Bethesda — a small dome over the crossing =====
begin({n:"כנסיית סנט אן",r:"ליד שער האריות",t:"📜 כנסייה צלבנית מהמאה ה־12, אחת השמורות בארץ, ולידה שרידי בריכת בית חסדא. 📜 בכנסייה יש כיפה קטנה מעל מרכזה, והאקוסטיקה שלה מפורסמת. 💡 בלי סמלים."});
{const x=102,n=377;let t=-1e4;for(let a=-6;a<=6;a+=2)for(let b=-6;b<=6;b+=2)t=Math.max(t,bldTop(x+a,n+b));const y=t>-1e3?t:G(x,n)+12,hh=Math.min(6,LCAP-y-0.5);
  if(hh>1.5){cyl("stone",x,n,y-0.3,3.6,hh*0.45+0.3,12);for(let i=0;i<8;i++){const a=i*Math.PI/4,p=[x+Math.cos(a)*3.5,n+Math.sin(a)*3.5];archOn("dark",p[0],p[1],a,y+hh*0.08,0.6,hh*0.3,0.5,0.25)}dome("lead",x,n,y+hh*0.45,3.6,hh*0.55/3.6)}}
const sM=M.stoneL,vM=__stoneLv.clone();vM.side=THREE.DoubleSide;const gm=c=>new THREE.MeshStandardMaterial({color:c,roughness:0.85});
const MAT={wall:M.wall,stone:sM,vault:vM,light:M.stone||M.stoneL,dark:M.dark,pave:M.pave,lead:new THREE.MeshStandardMaterial({color:0x7f878e,metalness:0.45,roughness:0.5}),g0:gm(0x7a2a12),g1:gm(0x9a6614),g2:gm(0x44521c),g3:gm(0x24395a)};
groups.forEach(G=>Object.keys(G.GS).forEach(k=>{if(!G.GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(G.GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MAT[k]);m.castShadow=k!=="pave";m.receiveShadow=true;m.userData=G.info;WG.add(m);PICK.push(m)}));
}catch(e){console.warn("area7",e)}});

// ---- topic 3, area 8: the walls — crenellated towers all around, and the New Gate ----
__CITY(async function(){try{
const LCAP=113.5*0.48-1;const GS={wall:[],dark:[],light:[]};
const add=(k,geo,x,y,n,rot)=>{geo=geo.index?geo.toNonIndexed():geo;const m=new THREE.Matrix4().makeRotationY(rot||0);m.setPosition(x,y,-n);geo.applyMatrix4(m);if(geo.attributes.uv2)geo.deleteAttribute("uv2");GS[k].push(geo)};
const off=(x,n,rot,a,b)=>[x+Math.cos(rot)*a-Math.sin(rot)*b,n+Math.sin(rot)*a+Math.cos(rot)*b];
const crenel=(x,n,rot,len,top)=>{add("wall",wbox(len,1.0,0.8,6),x,top+0.5,n,rot);const m=Math.max(2,Math.floor(len/2.6));for(let i=0;i<m;i++){const p=off(x,n,rot,-len/2+len*(i+0.5)/m,0);add("wall",wbox(1.3,1.3,0.8,6),p[0],top+1.65,p[1],rot)}};
const archP=(P,w,h)=>{const r=w/2;P.moveTo(-r,0);P.lineTo(-r,h-w*0.62);P.quadraticCurveTo(-r,h-w*0.08,0,h);P.quadraticCurveTo(r,h-w*0.08,r,h-w*0.62);P.lineTo(r,0);P.lineTo(-r,0);return P};
const archOn=(k,x,n,a,y,w,h,dep,pro,hole)=>{const s=archP(new THREE.Shape(),w,h);if(hole)s.holes.push(archP(new THREE.Path(),hole[0],hole[1]));const g=new THREE.ExtrudeGeometry(s,{depth:dep,bevelEnabled:false,curveSegments:6});g.translate(0,0,-dep+(pro==null?0.12:pro));add(k,g,x,y,n,a+Math.PI/2)};
// the same towers the wall code places (every ~110 m), now with battlements and arrow slits
/* 125.3 (ביקורת 37): אותם מגדלים שקוד החומה בונה, במקומות האמיתיים (wallTowers), עם שיניים בראש וחרכי ירי בחזית */
wallTowers().forEach(T=>{if(T.top==null)return;const x=T.x,n=T.n,ang=T.ang,top=T.top,hw=T.w/2,hd=T.d/2;
    [hd-0.4,-hd+0.4].forEach(o=>{const p=off(x,n,ang,0,o);crenel(p[0],p[1],ang,T.w,top)});[hw-0.4,-hw+0.4].forEach(o=>{const p=off(x,n,ang,o,0);crenel(p[0],p[1],ang+Math.PI/2,T.d-0.8,top)});
    const fo=-(hd+0.02),k=Math.max(1,Math.round(T.w/5));for(let j=0;j<k;j++){const u=-hw+T.w*(j+0.5)/k,p=off(x,n,ang,u,0);const q=[p[0]-T.ix*(hd+0.03),p[1]-T.inn*(hd+0.03)];add("dark",new THREE.BoxGeometry(0.4,1.6,0.12),q[0],top-5,q[1],ang)}});
// the New Gate (1889): a straight gate between two small battlemented towers
{const g0=[-871.6,144.3];let best=[1e9,0,0,0];for(let i=1;i<WALL_LINE.length;i++){const a=WALL_LINE[i-1],b=WALL_LINE[i],dx=b[0]-a[0],dn=b[1]-a[1],l2=dx*dx+dn*dn||1,t=Math.max(0,Math.min(1,((g0[0]-a[0])*dx+(g0[1]-a[1])*dn)/l2)),d=Math.hypot(a[0]+dx*t-g0[0],a[1]+dn*t-g0[1]);if(d<best[0])best=[d,Math.atan2(dn,dx),a[0]+dx*t,a[1]+dn*t]}
  const rot=best[1],gx=best[2],gn=best[3],lx=-Math.sin(rot),ln=Math.cos(rot),out=((gx+380)*lx+gn*ln)>0?1:-1,base=Math.min(H(gx,gn),TY(gx,gn))-2,hi=Math.max(H(gx,gn),TY(gx,gn)),top=Math.min(hi+13,LCAP-2.4);
  gatePass(add,off,wbox,{x:gx,n:gn,rot,w:9,d:5,base,hi,top,ph:7.7,cor:[[-2.1,2.1,-2.5,2.5]],faces:[[0,2.5,rot+Math.PI/2,4.2,7.3,false],[0,-2.5,rot-Math.PI/2,4.2,7.3,false]]});crenel(...off(gx,gn,rot,0,out*2.1),rot,9,top);
  [-1,1].forEach(s=>{const c=off(gx,gn,rot,s*6.5,out*0.8);add("wall",wbox(4.5,top+2-base,6.6,6),c[0],(top+2+base)/2,c[1],rot);[3.3-0.4,-3.3+0.4].forEach(o=>{const p=off(c[0],c[1],rot,0,o);crenel(p[0],p[1],rot,4.5,top+2)})});
  [1,-1].forEach(s=>{const f=off(gx,gn,rot,0,s*2.5);const nrm=rot+s*Math.PI/2;archOn("light",f[0],f[1],nrm,hi,5.6,8,0.6,0.35,[4.2,7.3])})}
const info={n:"חומות העיר העתיקה",r:"נבנו בימי סולימאן, 1537–1541",t:"📜 החומות של היום, באורך של כ־4 ק״מ, עם כ־34 מגדלים ושבעה שערים פתוחים. 📜 בראש החומות ובראש המגדלים יש שיניים (צינה) וחרכי ירי. 📜 המגדלים עומדים במקומות שלהם לפי קו החומה במפה (OpenStreetMap), שבו כל מגדל בולט החוצה. 📜 השער החדש נפתח רק בשנת 1889."};
const MAT={wall:M.wall,dark:M.dark,light:M.stone||M.stoneL};
Object.keys(GS).forEach(k=>{if(!GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MAT[k]);m.castShadow=true;m.receiveShadow=true;m.userData=info;WG.add(m);PICK.push(m)});
}catch(e){console.warn("area8",e)}});

// ---- topic 3: the Southern Steps before the Double (Huldah) Gate, 64 m wide, rising 6.8 m ----
__CITY(async function(){return;try{const GS=[];const ox=0.1743,on=-0.9847,R=0.1752;
  for(let k=0;k<30;k++){const tc=6+0.7*k+0.35,top=HUL-(k+1)*6.8/30,bot=HUL-8.2,g=wbox(64,top-bot,0.74,4),m=new THREE.Matrix4().makeRotationY(R);m.setPosition(45+ox*tc,(top+bot)/2,-(-237.15+on*tc));g.applyMatrix4(m);if(g.attributes.uv2)g.deleteAttribute("uv2");GS.push(g.index?g.toNonIndexed():g)}
  const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(GS,false);if(!mg)return;const me=new THREE.Mesh(mg,M.pave||M.stone2||M.wall);me.receiveShadow=true;me.castShadow=true;
  me.userData={n:"המדרגות הדרומיות",r:"חפירות העופל; מדידות וורן וכספי",t:"📜 מדרגות רחבות, כ־64 מטר, שעולות מהרחוב שמדרום להר אל שערי חולדה. 📜 מפתן השערים בגובה 725.4 מטר, והמדרגות עולות אליו כ־6.8 מטר. 💡 במודל יש 30 מדרגות שוות. במציאות המדרגות לא שוות: מדרגה צרה ומדרגה רחבה לסירוגין."};WG.add(me);PICK.push(me)}catch(e){console.warn("ssteps",e)}});

// ---- 125.5 (תמונות Mapillary): חנויות בקומת הרחוב של רחובות השוק ----
// 📜 בתמונות הרחוב (Mapillary, 2018–2023) ברחוב דוד, ברחוב השלשלת, בחאן א־זית, בוויה דולורוזה ובמוריסטן, קומת הרחוב היא שורה של חנויות פתוחות:
// פתח כהה, סחורה על דוכן לפני הפתח, תריס מתכת מגולגל מעל, ולפעמים סוכך בד. בדגם היה שם קיר עם חלונות. השווקים המקורים (אזור 2) כבר בנויים עם חנויות ולא נוגעים בהם.
__CITY(async function(){try{
  const SP=[[[-720,-165],[-631,-142.5],[-568,-142.5],[-510,-139],[-478,-137],[-440,-122]],[[-440,-125],[-300,-131],[-120,-117]],[[-462,400],[-424,80],[-418,20]],[[-120,296],[-300,300],[-424,290]],[[-545,-30],[-518,-60],[-490,-90]],[[-462,400],[-350,300]],
    /* 141.2 (תמונות Mapillary 2015–2023 ברובע הנוצרי): רחוב הנוצרים (חארת א־נסארה), מרחוב דוד צפונה עד ליד כנסיית הקבר, הוא רחוב שוק עם חנויות משני הצדדים, ובדגם היו בו רק קירות */
    [[-538,-140],[-534,-94],[-545,-77],[-546,-34],[-537,5],[-535,31]]];
  const nearSpine=(x,n)=>SP.some(L=>{for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dn=b[1]-a[1],l2=dx*dx+dn*dn,t=Math.max(0,Math.min(1,((x-a[0])*dx+(n-a[1])*dn)/l2));if(Math.hypot(a[0]+dx*t-x,a[1]+dn*t-n)<9)return true}return false});
  const inB=(x,n)=>{const L=CB.b.get(cbK(Math.floor(x/CB.st),Math.floor(n/CB.st)));if(!L)return false;for(const o of L){if(x<o.xa||x>o.xb||n<o.na||n>o.nb)continue;if(inPoly(x,n,o.p))return true}return false};
  const souq=(x,n)=>x>-442&&x<-384&&n>-140&&n<22;
  const F=[],seen=new Set(),r=rng(1254);
  ROADS.forEach(rd=>{if(rd.c!==4)return;let nxt=1.6,acc=0;/* הנקודות של קו הרחוב צפופות (פחות ממטר), אז הולכים לאורך הקו כולו ודוגמים כל 3.2 מ׳ */for(let i=0;i<rd.p.length-1;i++){const a=rd.p[i],b=rd.p[i+1],dx=b[0]-a[0],dn=b[1]-a[1],L=Math.hypot(dx,dn);if(L<1e-3)continue;const ux=dx/L,un=dn/L,a0=acc;acc+=L;
    for(;nxt<acc;nxt+=3.2){const s=nxt-a0,x=a[0]+ux*s,n=a[1]+un*s;if(!inPoly(x,n,OLD)||souq(x,n))continue;if(!nearSpine(x,n)||inB(x,n))continue;
      [1,-1].forEach(sd=>{const px=-un*sd,pn=ux*sd;let d=-1;for(let q=0.6;q<=rd.w/2+3.5;q+=0.3){if(inB(x+px*q,n+pn*q)){d=q;break}}if(d<0)return;
        const fx=x+px*(d-0.05),fn=n+pn*(d-0.05),k=Math.round(fx/2.4)+"_"+Math.round(fn/2.4);if(seen.has(k))return;seen.add(k);
        /* החזית צריכה להיות ישרה כאן: גם 1 מ׳ לכל צד עדיין קיר */
        if(!inB(fx+px*0.3+ux*1.1,fn+pn*0.3+un*1.1)||!inB(fx+px*0.3-ux*1.1,fn+pn*0.3-un*1.1))return;
        F.push({w:rd.w,x:fx,n:fn,g:surfY(fx-px*0.4,fn-pn*0.4),a:Math.atan2(pn,px),o:r(),o2:r(),o3:r()})})}}});
  /* 130.0: החנויות הן גם מקור ההמולה של השוק (66-ambient-sound) */window.__MKTP=F.map(f=>[f.x,f.n]);
  if(!F.length)return;
  const N=F.length,d=new THREE.Object3D(),col=new THREE.Color();
  const mk=(geo,mat,cnt)=>{const m=new THREE.InstancedMesh(geo,mat,cnt);m.castShadow=false;m.receiveShadow=true;return m};
  const dark=mk(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x2a2119,roughness:1}),N);
  const shut=mk(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x5f6366,metalness:0.3,roughness:0.7}),N);
  const goods=mk(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:0.85}),N*3);
  const awn=mk(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:0.9,side:THREE.DoubleSide}),N);
  const shutC=mk(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:0.6,metalness:0.25}),N),seam=mk(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x222222,roughness:0.8}),N);let ci=0,si=0,rli=0;const rollT=tex(cv(64,256,(x,w,h)=>{x.fillStyle="#9a9c9c";x.fillRect(0,0,w,h);for(let y=0;y<h;y+=10){x.fillStyle="rgba(40,40,40,.45)";x.fillRect(0,y,w,2);x.fillStyle="rgba(255,255,255,.18)";x.fillRect(0,y+3,w,2)}noiseFill(x,w,h,10,1623)}),true),roll=mk(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({map:rollT,roughness:0.55,metalness:0.35}),N);
  /* 161.1 (סרטון ההליכה ברובע המוסלמי והנוצרי): סחורה תלויה על הקיר משני צדי הפתח — בגדים, צעיפים, שטיחים ותיקים, על מוט ברזל */
  const hang=mk(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({roughness:0.95,side:THREE.DoubleSide}),N*4),rod=mk(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:0x3a3530,metalness:0.5,roughness:0.6}),N*2);let hi=0,ri=0;
  const PAL=[0xb2412f,0x2f6d8c,0xd9a441,0x6b8f3a,0x8c3f6b,0xe0d3b8,0x4a3a2a,0xc96f2d];
  let gi=0,ai=0;
  F.forEach((f,i)=>{const c=Math.cos(f.a),s=Math.sin(f.a),P=(al,out)=>[f.x+c*out-s*al,f.n+s*out+c*al];/* out: מהקיר אל הרחוב (הכיוון ההפוך לנורמל), al: לאורך הקיר */
    const W=2.2+f.o*0.6,Hh=2.5;
    {const p=P(0,-0.04);d.position.set(p[0],f.g+Hh/2,-p[1]);d.rotation.set(0,f.a,0);d.scale.set(0.12,Hh,W);d.updateMatrix();dark.setMatrixAt(i,d.matrix)}
    {const p=P(0,-0.08);d.position.set(p[0],f.g+Hh+0.2,-p[1]);d.rotation.set(0,f.a,0);d.scale.set(0.14,0.4,W+0.1);d.updateMatrix();shut.setMatrixAt(i,d.matrix)}
    /* 162.1 (סרטון 2, רחוב הגיא וויה דולורוזה): חלק מהחנויות סגורות בדלתות מתכת כפולות, צבועות ירוק, טורקיז, כתום או כחול */
    /* 162.3 (סרטון 1): הרבה חנויות סגורות בתריס גלילה אפור עם פסים */
    if(f.o2>0.6&&f.o2<=0.72){const p=P(0,-0.1);d.position.set(p[0],f.g+Hh/2,-p[1]);d.rotation.set(0,f.a,0);d.scale.set(0.08,Hh,W);d.updateMatrix();roll.setMatrixAt(rli++,d.matrix)}
    else if(f.o2>0.72){const p=P(0,-0.1);d.position.set(p[0],f.g+Hh/2,-p[1]);d.rotation.set(0,f.a,0);d.scale.set(0.08,Hh,W);d.updateMatrix();shutC.setMatrixAt(ci,d.matrix);shutC.setColorAt(ci,col.setHex([0x2f6b4a,0x2b7a78,0xb5652a,0x2f5f8a,0x3d7a3a][Math.floor(f.o3*5)%5]));ci++;
      {const p2=P(0,-0.16);d.position.set(p2[0],f.g+Hh/2,-p2[1]);d.scale.set(0.04,Hh-0.1,0.05);d.updateMatrix();seam.setMatrixAt(si,d.matrix);si++}}
    else for(let k=0;k<3;k++){const al=(k-1)*W/3,h=0.3+((f.o2*7+k*3)%1)*0.45,p=P(al,-0.25);d.position.set(p[0],f.g+h/2,-p[1]);d.rotation.set(0,f.a,0);d.scale.set(0.4,h,W/3-0.15);d.updateMatrix();goods.setMatrixAt(gi,d.matrix);goods.setColorAt(gi,col.setHex(PAL[Math.floor(((f.o3*13+k*5)%1)*PAL.length)]));gi++}
    if(f.o2<0.7)[-1,1].forEach(sd=>{const al0=sd*(W/2+0.55),n2=1+Math.floor(((f.o*11+sd)%1+1)%1*2);{const p=P(al0,-0.18);d.position.set(p[0],f.g+2.75,-p[1]);d.rotation.set(0,f.a,0);d.scale.set(0.04,0.04,0.95);d.updateMatrix();rod.setMatrixAt(ri++,d.matrix)}
      for(let k=0;k<n2;k++){const w=0.8/n2,h=0.9+((f.o3*17+k*0.37+sd)%1+1)%1*0.7,p=P(al0+(k-(n2-1)/2)*w,-0.2-k*0.03);d.position.set(p[0],f.g+2.72-h/2,-p[1]);d.rotation.set(0,f.a,0);d.scale.set(0.03,h,w-0.04);d.updateMatrix();hang.setMatrixAt(hi,d.matrix);hang.setColorAt(hi,col.setHex(PAL[Math.floor(((f.o2*23+k*0.41+sd*0.3)%1+1)%1*PAL.length)]));hi++}});
    if(f.o3<(f.w>=4?0.45:0.3)&&f.w>=2.6){const p=P(0,-0.42);d.position.set(p[0],f.g+Hh+0.05,-p[1]);d.rotation.set(0,f.a,0.3);d.scale.set(0.85,0.04,W+0.2);d.updateMatrix();awn.setMatrixAt(ai,d.matrix);awn.setColorAt(ai,col.setHex(f.o<0.5?0x9c3b2c:0x2e5f7a));ai++}});
  awn.count=ai;hang.count=hi;rod.count=ri;goods.count=gi;shutC.count=ci;seam.count=si;roll.count=rli;window.__ROLL=rli;window.__HANG=hi;window.__SHUTC=ci;[dark,shut,goods,awn,hang,rod,shutC,seam,roll].forEach(m=>{m.frustumCulled=false;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.userData={n:"חנויות ברחובות השוק",r:"תמונות רחוב (Mapillary, 2018–2023)",t:"📜 ברחובות השוק של העיר העתיקה (רחוב דוד, השלשלת, חאן א־זית, ויה דולורוזה, המוריסטן, רחוב הנוצרים) קומת הרחוב היא שורה של חנויות פתוחות, עם סחורה לפני הפתח, תריס מתכת מעל, ולפעמים סוכך. 📜 ליד הפתח תלויה סחורה על מוטות: בגדים, צעיפים, שטיחים ותיקים. 📜 חלק מהחנויות סגורות בדלתות מתכת כפולות וצבועות (ירוק, טורקיז, כתום, כחול), וחלק בתריס גלילה אפור. 💡 צבעי הסחורה ומקום כל חנות בדיוק הם השלמה."};WG.add(m);PICK.push(m)});

}catch(e){console.warn("shops",e)}});

// ---- 126.3 (תמונות Mapillary): כיכר החורבה וכיכר עומר אל־חטאב ----
// 📜 כיכר החורבה בתמונות: רחבה מרוצפת באבן בהירה עם פסים של אבן אדמדמה, עצים גדולים בערוגות אבן עגולות, ספסלים ופנסים. בדגם היה שם חול.
// 📜 כיכר עומר אל־חטאב (בתוך שער יפו): רחבה מרוצפת, פנסים גבוהים ודקים, ושמשיות וסחורה לפני החנויות שבצד הצפוני.
__CITY(async function(){try{
  const inB=(x,n)=>{const L=CB.b.get(cbK(Math.floor(x/CB.st),Math.floor(n/CB.st)));if(!L)return false;for(const o of L){if(x<o.xa||x>o.xb||n<o.na||n>o.nb)continue;if(inPoly(x,n,o.p))return true}return false};
  const clear=(x,n,r)=>{for(let a=0;a<6.283;a+=0.785)if(inB(x+Math.cos(a)*r,n+Math.sin(a)*r))return false;return !inB(x,n)};
  const d=new THREE.Object3D(),MAT=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.85},o||{}));
  const put=(list,mat,info,geo,shadow)=>{if(!list.length)return;const m=new THREE.InstancedMesh(geo||new THREE.BoxGeometry(1,1,1),mat,list.length);list.forEach((q,i)=>{d.position.set(q[0],q[1],-q[2]);d.rotation.set(0,q[3]||0,0);d.scale.set(q[4],q[5],q[6]);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true;m.castShadow=shadow!==false;m.receiveShadow=true;m.userData=info;WG.add(m);PICK.push(m)};
  const lampM=MAT(0x34383c,{metalness:0.5}),stoneM=M.stoneL||MAT(0xd8ccb2),woodM=MAT(0x6b4a2f),leafM=MAT(0x4f6b34,{roughness:0.95}),barkM=MAT(0x5a4632);
  // 1) כיכר החורבה
  {const HI={n:"כיכר החורבה",r:"תמונות רחוב (Mapillary, 2014–2023)",t:"📜 רחבה מרוצפת באבן בהירה, עם פסים של אבן אדמדמה, עצים גדולים בערוגות אבן, ספסלים ופנסים, כמו בתמונות. 💡 המקום המדויק של כל עץ, ספסל ופנס הוא השלמה."};
    const X0=-405,X1=-350,N0=-314,N1=-280,free=(x,n)=>!inB(x,n)&&!onRoad(x,n),P=[],U=[],R=[];
    for(let x=X0;x<X1;x+=1)for(let n=N0;n<N1;n+=1){const cx=x+0.5,cn=n+0.5;if(!free(cx,cn))continue;
      const c=[[x,n],[x+1,n],[x+1,n+1],[x,n+1]].map(q=>[q[0],surfY(q[0],q[1])+0.05,q[1]]);
      const red=((cx-X0)%8<0.9)||((cn-N0)%8<0.9),A=red?R:P;[0,1,2,0,2,3].forEach(k=>{A.push(c[k][0],c[k][1],-c[k][2])})}
    [[P,M.pave||MAT(0xd9cdb4)],[R,MAT(0x9a5a44,{roughness:0.8})]].forEach(([A,mat])=>{if(!A.length)return;const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(A,3));const uv=[];for(let i=0;i<A.length;i+=3)uv.push(A[i]/3,A[i+2]/3);g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.userData=HI;WG.add(m);PICK.push(m)});
    const T=[];for(let x=X0+4;x<X1-3;x+=7)for(let n=N0+4;n<N1-3;n+=7){if(T.length>=6)break;if(!free(x,n)||!clear(x,n,4.5)||onRoad(x+3,n)||onRoad(x-3,n)||onRoad(x,n+3)||onRoad(x,n-3))continue;if(T.some(t=>Math.hypot(t[0]-x,t[1]-n)<8))continue;T.push([x,n,surfY(x,n)])}
    const PL=[],TR=[],CN=[],BE=[],BL=[],LP=[],LH=[];
    T.forEach(([x,n,g],i)=>{PL.push([x,g+0.25,n,0,2.8,0.5,2.8]);cwAdd(x,n,0,2.8,2.8,g-1,g+0.5);TR.push([x,g+1.9,n,0,0.35,3.3,0.35]);CN.push([x,g+4.6,n,i,4.2,3.2,4.2]);CN.push([x+0.9,g+5.6,n-0.6,i+1,2.8,2.4,2.8]);
      const a=i*1.3;BE.push([x+Math.cos(a)*2.4,g+0.45,n+Math.sin(a)*2.4,-a,0.5,0.08,1.8]);BL.push([x+Math.cos(a)*2.4,g+0.22,n+Math.sin(a)*2.4,-a,0.45,0.44,0.12])});
    const corners=[[X0+3,N0+3],[X1-3,N0+3],[X0+3,N1-3],[X1-3,N1-3],[(X0+X1)/2,(N0+N1)/2]];corners.forEach(([x0,n0])=>{let best=null;for(let r=0;r<8&&!best;r+=1)for(let a=0;a<6.283&&!best;a+=0.785){const x=x0+Math.cos(a)*r,n=n0+Math.sin(a)*r;if(free(x,n)&&clear(x,n,0.8)&&!T.some(t=>Math.hypot(t[0]-x,t[1]-n)<3))best=[x,n]}if(best){const g=surfY(best[0],best[1]);LP.push([best[0],g+2.25,best[1],0,0.12,4.5,0.12]);LH.push([best[0],g+4.6,best[1],0,0.45,0.35,0.45])}});
    window.__SQ={trees:T.length,hlamps:LP.length};    put(PL,stoneM,HI,new THREE.CylinderGeometry(0.5,0.5,1,20));put(TR,barkM,HI,new THREE.CylinderGeometry(0.4,0.5,1,7));put(CN,leafM,HI,new THREE.IcosahedronGeometry(0.5,1));put(BE,woodM,HI,null,false);put(BL,lampM,HI,null,false);
    put(LP,lampM,{n:"פנס רחוב",r:"תמונות רחוב (Mapillary)",t:"📜 פנסים בכיכר, כמו בתמונות. 💡 המקום של כל פנס הוא השלמה."});put(LH,MAT(0xf2e6c8,{emissive:0x332a18}),{n:"פנס רחוב",r:"תמונות רחוב (Mapillary)",t:"📜 פנסים בכיכר."})}
  // 2) כיכר עומר אל־חטאב: פנסים לאורך הרחבה, ושמשיות לפני החנויות בצד הצפוני
  {const OI={n:"כיכר עומר אל־חטאב",r:"תמונות רחוב (Mapillary, 2015–2023)",t:"📜 הרחבה שבתוך שער יפו: אבן מרוצפת, פנסים גבוהים ודקים, ושמשיות וסחורה לפני החנויות, כמו בתמונות. 📜 כמו בכל העיר העתיקה במודל, אין כאן נסיעה. 💡 המקום המדויק של כל פנס ושמשייה הוא השלמה."};
    const L=[[-722,-160.5],[-708,-155.8],[-695.7,-151.9],[-685,-148],[-672,-145.5],[-660,-143.5]],LP=[],LH=[],UP=[],UC=[],RK=[];let lastU=null;
    for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dn=b[1]-a[1],len=Math.hypot(dx,dn),ux=dx/len,un=dn/len,px=-un,pn=ux;
      for(let s=0;s<len;s+=3){const x=a[0]+ux*s,n=a[1]+un*s;
        if(Math.round((i*len+s)/3)%4===0)[1,-1].forEach(sd=>{for(let q=7;q>=3;q-=0.5){const lx=x+px*q*sd,ln=n+pn*q*sd;if(onRoad(lx,ln)&&clear(lx,ln,0.6)){const g=surfY(lx,ln);LP.push([lx,g+3.5,ln,0,0.14,7,0.14]);LH.push([lx,g+7.05,ln,0,0.7,0.18,0.35]);break}}});
        let fd=-1,sg=1;for(let q=2;q<=18&&fd<0;q+=0.5)for(const z of [1,-1])if(fd<0&&inB(x+px*q*z,n+pn*q*z)){fd=q;sg=z}if(fd<0)continue;const ux2=x+px*sg*(fd-2.2),un2=n+pn*sg*(fd-2.2);
        if(!onRoad(ux2,un2)||!clear(ux2,un2,1.2)||(lastU&&Math.hypot(lastU[0]-ux2,lastU[1]-un2)<6.5)||UP.length>=6)continue;lastU=[ux2,un2];const g=surfY(ux2,un2);
        UP.push([ux2,g+1.15,un2,0,0.06,2.3,0.06]);UC.push([ux2,g+2.3,un2,UP.length,2.6,0.5,2.6]);
        const rx=x+px*sg*(fd-0.6),rn=n+pn*sg*(fd-0.6);RK.push([rx,surfY(rx,rn)+0.8,rn,Math.atan2(-ux,un),1.6,1.6,0.45])}}
    put(LP,lampM,OI);put(LH,MAT(0x2a2d30,{metalness:0.5}),OI);put(UP,MAT(0xdddddd,{metalness:0.4}),OI,new THREE.CylinderGeometry(0.5,0.5,1,6),false);
    put(UC,MAT(0xf3efe6,{side:THREE.DoubleSide}),OI,new THREE.ConeGeometry(0.5,1,8,1,true));put(RK,MAT(0xa8432f),OI);window.__SQ=Object.assign(window.__SQ||{},{lamps:LP.length,umb:UP.length})}
}catch(e){console.warn("squares",e)}});

// ---- 126.6 (תמונות Mapillary): רחוב דוד צר, מדורג ומקורה ----
// 📜 בתמונות: רחוב צר (כ־3 מ׳), יורד במדרגות רחבות ונמוכות, ובחלקו המזרחי מקורה בקמרון אבן עם קשתות מחודדות. 💡 תחילת הקירוי (כ־35 מ׳ מזרחה לשער יפו) ופתחי האור בגג הם השלמה.
__CITY(async function(){try{
  const DI={n:"רחוב דוד",r:"תמונות רחוב (Mapillary, 2015–2023)",t:"📜 רחוב השוק הראשי משער יפו מזרחה: צר, כ־3 מ׳, יורד במדרגות רחבות ונמוכות, עם חנויות משני הצדדים, ובחלקו המזרחי מקורה בקמרון אבן עם קשתות מחודדות. 💡 המקום שבו מתחיל הקירוי ופתחי האור בגג הם השלמה."};
  const inB=(x,n)=>{const Lb=CB.b.get(cbK(Math.floor(x/CB.st),Math.floor(n/CB.st)));if(!Lb)return false;for(const o of Lb){if(x<o.xa||x>o.xb||n<o.na||n>o.nb)continue;if(inPoly(x,n,o.p))return true}return false};
  const W=2.8,L=DAVID_ST,d=new THREE.Object3D(),RF=[],RB=[],ST=[],VA=[];
  /* 136.0: החלק המקורה (מזרחית ל־x -596) — לקולות הרקע */(window.__COVL=window.__COVL||[]).push({p:[[-596,-142.5]].concat(L.filter(q=>q[0]>-596)),r:W/2,h:4.6});
  let acc=0,lastY=null,bay=0;
  for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dn=b[1]-a[1],len=Math.hypot(dx,dn),ux=dx/len,un=dn/len,ang=Math.atan2(dn,dx);
    for(let s=0;s<len;s+=0.5){const x=a[0]+ux*s,n=a[1]+un*s,g=surfY(x,n);acc+=0.5;
      if(lastY===null)lastY=g;if(lastY-g>=0.14){ST.push([x,g+(lastY-g)/2,n,ang,0.32,lastY-g,W]);lastY=g}else if(g-lastY>=0.14){ST.push([x,lastY+(g-lastY)/2,n,ang,0.32,g-lastY,W]);lastY=g}
      if(x>-596&&Math.round(acc*2)%10===0){bay++;const top=g+4.4,px=-un,pn=ux,side=sg=>{for(let q=0.6;q<=7;q+=0.3)if(inB(x+px*q*sg,n+pn*q*sg))return q;return null};let dl=side(1),dr=side(-1);
        /* הגג נשען על הבתים; אם בצד אחד אין בית קרוב, הקמרון נשען על עמוד בשפת הרחוב */if(dl==null&&dr==null)continue;if(dl==null)dl=W/2+0.4;if(dr==null)dr=W/2+0.4;
        const sp=dl+dr+0.6,o=(dl-dr)/2,cx=x+px*o,cn=n+pn*o;
        /* קמרון חבית (חצי גליל) נשען בגובה ~3 מ׳, ומעליו גג אבן שטוח; כל קשת רביעית פתח אור */
        if(bay%4!==0){VA.push([cx,top-1.4,cn,ang,5.4,2.8,sp]);RF.push([cx,top+0.25,cn,ang,5.6,0.5,sp+0.4])}
        RB.push([cx,top-1.45,cn,ang,0.5,2.6,sp-0.25])}}}
  const put=(list,mat,geo)=>{if(!list.length)return;const m=new THREE.InstancedMesh(geo||new THREE.BoxGeometry(1,1,1),mat,list.length);list.forEach((q,i)=>{d.position.set(q[0],q[1],-q[2]);d.rotation.set(0,q[3],0);d.scale.set(q[4],q[5],q[6]);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true;m.castShadow=true;m.receiveShadow=true;m.userData=DI;WG.add(m);PICK.push(m)};
  const VM=new THREE.MeshStandardMaterial({color:0xcdbd9c,roughness:0.9}),RM=new THREE.MeshStandardMaterial({color:0xb9a684,roughness:0.9});const HC=()=>{const v=new THREE.CylinderGeometry(0.5,0.5,1,14,1,true,0,Math.PI);v.rotateZ(Math.PI/2);return v};put(VA,new THREE.MeshStandardMaterial({color:0xcdbd9c,roughness:0.95,side:THREE.DoubleSide}),HC());put(RF,VM);put(RB,new THREE.MeshStandardMaterial({color:0xb9a684,roughness:0.9,side:THREE.DoubleSide}),HC());put(ST,M.pave||M.stoneL);
}catch(e){console.warn("david st",e)}});

// ---- 126.8: עיר דוד — בריכת השילוח, רחוב העולים, מקוואות, מעיין הגיחון וגן המלך (תוכנית: city-of-david/תוכנית-עיר-דוד.md) ----
// 📜 נחמיה ג, טו: "ואת חומת ברכת השלח לגן המלך ועד המעלות היורדות מעיר דויד". הקואורדינטות ב־COD8 (10-setup).
__CITY(async function(){try{
  const C=COD8,PL=C.pool,U=PL.U,A=PL.A,MAT=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.88},o||{}));
  const I=(n,r,t)=>({n,r,t});
  const INF={
    pool:I("בריכת השילוח","ישעיה ח, ו; נחמיה ג, טו; סוכה ד, ט; פרה ג, ב-ג","📜 \"מי השלח ההלכים לאט\" (ישעיה ח, ו). 📜 \"ואת חומת ברכת השלח לגן המלך ועד המעלות היורדות מעיר דויד\" (נחמיה ג, טו). ⚖️ מכאן ממלאים בסוכות את המים לניסוך: \"צלוחית של זהב מחזקת שלשת לוגים היה ממלא מן השילוח\" (סוכה ד, ט). ⚖️ לכאן יורדים הילדים שממלאים מים לפרה אדומה: \"הגיעו לשילוח, ירדו ומלאו ועלו\" (פרה ג, ב-ג). 📜 בחפירות נמצאה בריכה גדולה עם מדרגות סביב: שלוש מערכות של חמש מדרגות, ומשטח מנוחה ביניהן. 💡 המקום לפי צילום הלוויין, והגודל (כ־50 על 30 מ׳) בקירוב."),
    street:I("רחוב העולים — המעלות היורדות מעיר דוד","נחמיה ג, טו; יב, לז; ראש השנה טז ע״ב","📜 \"ועל שער העין ונגדם עלו על מעלות עיר דויד במעלה לחומה\" (נחמיה יב, לז). ⚖️ \"חייב אדם לטהר עצמו ברגל\" (ראש השנה טז ע״ב): העולים טובלים בשילוח ובמקוואות שבדרך, ועולים ברחוב הזה אל הר הבית. 📜 בחפירות נמצא רחוב מדורג רחב, מרוצף באבנים גדולות, שעולה מהשילוח צפונה בגיא. 💡 במודל הרחוב עובר על תוואי הכביש של היום, כי הרחוב הקדום חפור מתחתיו. אין בו מכוניות. 💡 הרוחב (7.5 מ׳), מקום המדרגות והפנסים הם הצעה."),
    mik:I("מקווה לעולים","יומא ג, ג; ראש השנה טז ע״ב","⚖️ \"אין אדם נכנס לעזרה לעבודה, אפילו טהור, עד שיטבול\" (יומא ג, ג). ⚖️ \"חייב אדם לטהר עצמו ברגל\" (ראש השנה טז ע״ב). 📜 לאורך הדרך לעיר נמצאו הרבה מקוואות חצובים, עם מדרגות ומחיצה באמצע: יורדים מצד אחד ועולים מהצד השני. 💡 המקום והמספר של המקוואות כאן הם הצעה."),
    gihon:I("מעיין הגיחון","מלכים א א, לג-לט; הוריות יב ע״א; דברי הימים ב לב, ל","📜 \"והורדתם אתו אל גחון, ומשח אתו שם צדוק הכהן ונתן הנביא למלך על ישראל\" (מלכים א א, לג-לד). ⚖️ \"אין מושחין את המלכים אלא על המעיין, כדי שתמשך מלכותן\" (הוריות יב ע״א). 📜 \"והוא יחזקיהו סתם את מוצא מימי גיחון העליון ויישרם למטה מערבה לעיר דויד\" (דברי הימים ב לב, ל): מכאן יוצאת נקבת חזקיהו, ובה המים עוברים מתחת לעיר אל בריכת השילוח. 💡 בית המעיין, המדרגות והבריכה הקטנה הם הצעה לתצוגה."),
    garden:I("גן המלך","נחמיה ג, טו; מלכים ב כה, ד","📜 \"ברכת השלח לגן המלך\" (נחמיה ג, טו). 📜 \"דרך שער בין החמתים אשר על גן המלך\" (מלכים ב כה, ד). 💡 הגן מוצג במקום שבו הגיא פוגש את נחל קדרון, לפי המסורת. העצים (זית, תאנה ותמר) הם הצעה.")};
  const GS={pave:[],wall:[],light:[],iron:[],water:[],dark:[]},MATS={pave:M.pave||M.stoneL,wall:M.stone||M.stoneL,light:M.stoneL,iron:M.iron||MAT(0x2b2b2b,{metalness:0.6,roughness:0.5}),water:MAT(0x3d7584,{roughness:0.12,metalness:0.1}),dark:MAT(0x2a2620,{roughness:1})};
  const GI={};Object.keys(GS).forEach(k=>GI[k]=[]);
  const add=(k,geo,x,y,n,rot,inf)=>{geo=geo.index?geo.toNonIndexed():geo;if(geo.attributes.uv2)geo.deleteAttribute("uv2");const m=new THREE.Matrix4().makeRotationY(rot||0);m.setPosition(x,y,-n);geo.applyMatrix4(m);GS[k].push(geo);GI[k].push(inf)};
  const PU=(u,v)=>[PL.c[0]+u*U[0]+v*A[0],PL.c[1]+u*U[1]+v*A[1]],rotP=Math.atan2(U[1],U[0]);
  const putP=(k,geo,u,v,y)=>{const q=PU(u,v);add(k,geo,q[0],y,q[1],rotP,INF.pool)};
  const top=(x,n)=>surfY(x,n);
  // ---- 1) בריכת השילוח ----
  const hw=PL.hw,hl=PL.hl;let y0=1e9;for(let u=-hw;u<=hw;u+=3)for(const v of [-hl,hl]){const q=PU(u,v);y0=Math.min(y0,top(q[0],q[1]))}for(let v=-hl;v<=hl;v+=3)for(const u of [-hw,hw]){const q=PU(u,v);y0=Math.min(y0,top(q[0],q[1]))}
  y0=Math.round((y0+0.25)*10)/10;const NST=15,RISE=0.2,TREAD=0.42,LAND=1.4,fl=y0-NST*RISE-0.3,wl=y0-NST*RISE+0.7;
  const inset=k=>k*TREAD+Math.floor(k/5)*LAND;
  for(let k=0;k<NST;k++){const a=inset(k),b=inset(k+1),yt=y0-RISE*(k+1),h=yt-fl,w=b-a;
    putP("light",wbox(w,h,2*(hl-a),3),-hw+a+w/2,0,fl+h/2);putP("light",wbox(w,h,2*(hl-a),3),hw-a-w/2,0,fl+h/2);
    putP("light",wbox(2*(hw-b),h,w,3),0,-hl+a+w/2,fl+h/2);putP("light",wbox(2*(hw-b),h,w,3),0,hl-a-w/2,fl+h/2)}
  {const b=inset(NST);putP("pave",wbox(2*(hw-b)+0.02,0.4,2*(hl-b)+0.02,3),0,0,fl-0.2+0.01);putP("water",new THREE.BoxGeometry(2*(hw-inset(11))-0.1,0.05,2*(hl-inset(11))-0.1),0,0,wl)}
  // שפת הבריכה: קיר תמך מסביב, מגובה הקרקע עד שפת האבן (בצד הנמוך הבריכה עומדת על בסיס, בצד הגבוה הקרקע נעצרת בקיר)
  const edge=(u0,v0,u1,v1)=>{const L=Math.hypot(u1-u0,v1-v0),nn=Math.max(1,Math.ceil(L/2.5)),horiz=Math.abs(v1-v0)<1e-6;for(let k=0;k<nn;k++){const t=(k+0.5)/nn,uu=u0+(u1-u0)*t,vv=v0+(v1-v0)*t,q=PU(uu,vv),g=top(q[0],q[1]),lo=Math.min(g,y0)-0.6,hi=Math.max(g,y0)+0.25,len=L/nn+0.02;
      const W=(h,d)=>horiz?wbox(len,h,d,3):wbox(d,h,len,3);putP("wall",W(hi-lo,1.2),uu,vv,(hi+lo)/2);putP("light",W(0.16,1.4),uu,vv,hi+0.08);
      if(g<y0+0.9){putP("iron",W(0.06,0.06),uu,vv,hi+1.05);putP("iron",new THREE.CylinderGeometry(0.03,0.03,0.9,6),uu,vv,hi+0.6)}}
    const a=PU(u0,v0),b=PU(u1,v1);cwAdd((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],b[0]-a[0]),L,1.4,fl-1,y0+3)};
  const E=0.6;edge(-hw-E,-hl-E,hw+E,-hl-E);edge(-hw-E,hl+E,hw+E,hl+E);edge(-hw-E,-hl-E,-hw-E,hl+E);edge(hw+E,-hl-E,hw+E,hl+E);
  // מסכת עומק מעל הפתח: הקרקע לא נראית בתוך הבריכה (כמו בקרדו)
  {const nu=Math.ceil(2*hw/1.5),nv=Math.ceil(2*hl/1.5),pos=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=-hw+0.1+(2*hw-0.2)*i/nu,v=-hl+0.1+(2*hl-0.2)*j/nv,q=PU(u,v);pos.push(q[0],Math.max(top(q[0],q[1]),y0)+0.32,-q[1])}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;idx.push(a,c,b,b,c,d)}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
    const mk=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide}));mk.renderOrder=-1;mk.name="codMask";mk.frustumCulled=false;WG.add(mk)}
  PL.y0=y0;PL.fl=fl;PL.wl=wl;
  // ---- 2) רחוב העולים: מדרגות (שורת אבן כל פעם שהרחוב עולה 16 ס״מ, ולפחות כל 7 מ׳), אבני שפה ופנסים ----
  const SR=ROADS.filter(rd=>rd.cod),LP=[],LH=[];let lampSide=1;
  SR.forEach(rd=>{const P=rd.p;let last=null,dist=0,since=0;
    for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<0.05)continue;const ux=(b[0]-a[0])/L,un=(b[1]-a[1])/L,px=-un,pn=ux,rot=Math.atan2(un,ux);
      for(let s=0;s<L;s+=0.6){const x=a[0]+ux*s,n=a[1]+un*s,y=top(x,n);since+=0.6;dist+=0.6;
        if(last===null)last=y;if(Math.abs(y-last)>=0.16||since>=7){add("light",wbox(0.4,0.2,rd.w-0.3,2),x,Math.max(y,last)-0.04,n,rot,INF.street);last=y;since=0}
        if(Math.round(dist/0.6)%4===0)[1,-1].forEach(sd=>{const cx=x+px*sd*(rd.w/2+0.25),cn=n+pn*sd*(rd.w/2+0.25);add("wall",wbox(2.45,0.42,0.42,2),cx,top(cx,cn)+0.12,cn,rot,INF.street)});
        if(Math.round(dist/0.6)%36===0){const cx=x+px*lampSide*(rd.w/2+0.9),cn=n+pn*lampSide*(rd.w/2+0.9),g=top(cx,cn);LP.push([cx,g+2.1,cn,0,0.12,4.2,0.12]);LH.push([cx,g+4.35,cn,0,0.42,0.42,0.42]);lampSide=-lampSide}}}});
  // ---- 3) מקוואות: אחד ליד הבריכה ושניים לאורך העלייה. מבנה אבן קטן עם שני פתחים (יורדים בזה ועולים בזה) ----
  const inB=(x,n)=>{const L=CB.b.get(cbK(Math.floor(x/CB.st),Math.floor(n/CB.st)));if(!L)return false;for(const o of L){if(x<o.xa||x>o.xb||n<o.na||n>o.nb)continue;if(inPoly(x,n,o.p))return true}return false};
  const MIK=[];[[-80,-872],[-98,-650],[-45,-480]].forEach(t=>{let best=null;for(let r=0;r<26&&!best;r+=2)for(let a=0;a<6.283&&!best;a+=0.524){const x=t[0]+Math.cos(a)*r,n=t[1]+Math.sin(a)*r;const sd=segDist(x,n,C.way)[0],q=C.loc(x,n);if(sd<9||sd>16||(Math.abs(q[0])<hw+7&&Math.abs(q[1])<hl+7))continue;if([[4,0],[-4,0],[0,4],[0,-4],[0,0]].some(o=>inB(x+o[0],n+o[1])||onRoad(x+o[0],n+o[1])))continue;best=[x,n]}if(best)MIK.push(best)});
  MIK.forEach(([x,n])=>{let k=0,bd=1e9;for(let i=0;i<C.way.length-1;i++){const d=segDist(x,n,[C.way[i],C.way[i+1]])[0];if(d<bd){bd=d;k=i}}const a=C.way[k],b=C.way[k+1],rot=Math.atan2(b[1]-a[1],b[0]-a[0]);
    let g=1e9;[[3.5,3],[-3.5,3],[3.5,-3],[-3.5,-3]].forEach(o=>{const xx=x+Math.cos(rot)*o[0]-Math.sin(rot)*o[1],nn=n+Math.sin(rot)*o[0]+Math.cos(rot)*o[1];g=Math.min(g,top(xx,nn))});
    add("wall",wbox(7,4.2,6,3),x,g+2.0,n,rot,INF.mik);add("light",wbox(7.4,0.3,6.4,3),x,g+4.2,n,rot,INF.mik);
    const ux=Math.cos(rot),un=Math.sin(rot),px=-un,pn=ux,side=segDist(x+px*3,n+pn*3,C.way)[0]<segDist(x-px*3,n-pn*3,C.way)[0]?1:-1;
    [-1.6,1.6].forEach(o=>{const dx=x+ux*o+px*side*3.02,dn=n+un*o+pn*side*3.02;add("dark",wbox(1.1,2.2,0.08,1),dx,g+1.1,dn,rot,INF.mik)});
    cwAdd(x,n,rot,7,6,g-1,g+4.5)});
  // ---- 4) מעיין הגיחון: בית מעיין מאבן במורד, מדרגות יורדות אל פתח המערה, בריכה קטנה ותעלה ----
  {const [gx,gn]=C.gihon;let g=1e9,gh=-1e9;for(let a=0;a<6.283;a+=0.785){const y=top(gx+Math.cos(a)*6,gn+Math.sin(a)*6);g=Math.min(g,y);gh=Math.max(gh,y)}
    const rot=0;/* הפתח פונה מזרחה, אל הנחל */
    add("wall",wbox(10,Math.max(5,gh-g+4),9,3),gx-2,g+Math.max(5,gh-g+4)/2-0.5,gn,rot,INF.gihon);
    {const s=new THREE.Shape();s.moveTo(-2,0);s.lineTo(-2,2.4);s.absarc(0,2.4,2,Math.PI,0,true);s.lineTo(2,0);s.lineTo(-2,0);const ag=new THREE.ExtrudeGeometry(s,{depth:0.3,bevelEnabled:false});ag.rotateY(Math.PI/2);add("dark",ag,gx+3.05,g,gn,0,INF.gihon)}
    add("light",wbox(1.2,0.5,6,2),gx+3.4,g+4.7,gn,0,INF.gihon);
    for(let k=0;k<6;k++)add("light",wbox(0.9,0.6,5,2),gx+3.9+k*0.9,g-0.2*(k+1)-0.3,gn,0,INF.gihon);
    const pc=[gx+12,gn],pg=top(pc[0],pc[1]),py=Math.min(pg,g-1.1);add("wall",wbox(7,1.2,6,3),pc[0],py-0.1,pc[1],0,INF.gihon);add("water",new THREE.BoxGeometry(5.8,0.05,4.8),pc[0],py+0.42,pc[1],0,INF.gihon);
    add("light",wbox(7.4,0.2,6.4,3),pc[0],py+0.6,pc[1],0,INF.gihon);cwAdd(gx-2,gn,0,10,9,g-1,g+6);C.gihonY=g;/* 136.2: המים לקולות הרקע: המעיין והבריכה הקטנה */(window.__WATERS=window.__WATERS||[]).push({k:"gihon",x:pc[0],n:pc[1],hw:3,hl:2.5,r:0})}
  // merge by material; each merged mesh carries the card of its first part (the cards differ by area, so split by card)
  Object.keys(GS).forEach(k=>{const by=new Map();GS[k].forEach((geo,i)=>{const inf=GI[k][i];if(!by.has(inf))by.set(inf,[]);by.get(inf).push(geo)});
    by.forEach((list,inf)=>{const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(list,false);if(!mg)return;const m=new THREE.Mesh(mg,MATS[k]);m.renderOrder=inf===INF.pool?-2:0;m.castShadow=k!=="pave"&&k!=="water";m.receiveShadow=true;m.userData=inf;WG.add(m);PICK.push(m)})});
  {const d=new THREE.Object3D(),put=(list,mat,info)=>{if(!list.length)return;const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat,list.length);list.forEach((q,i)=>{d.position.set(q[0],q[1],-q[2]);d.rotation.set(0,0,0);d.scale.set(q[4],q[5],q[6]);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true;m.castShadow=true;m.receiveShadow=true;m.userData=info;WG.add(m);PICK.push(m)};
    put(LP,MAT(0x34383c,{metalness:0.5}),INF.street);put(LH,MAT(0xf2e6c8,{emissive:0x332a18}),INF.street)}
  // ---- 5) גן המלך: זיתים, תאנים ותמרים ----
  {const r=rng(1268),T={olive:[],fig:[],palm:[]};let xa=1e9,xb=-1e9,na=1e9,nb=-1e9;C.garden.forEach(q=>{xa=Math.min(xa,q[0]);xb=Math.max(xb,q[0]);na=Math.min(na,q[1]);nb=Math.max(nb,q[1])});
    for(let x=xa;x<xb;x+=6.5)for(let n=na;n<nb;n+=6.5){const xx=x+(r()-0.5)*3,nn=n+(r()-0.5)*3;if(!inPoly(xx,nn,C.garden)||onRoad(xx,nn)||inB(xx,nn))continue;const q=r(),k=q<0.55?"olive":q<0.85?"fig":"palm";T[k].push([xx,TY(xx,nn),-nn,0.8+r()*0.35,r()*6.28])}
    Object.keys(T).forEach(k=>{if(T[k].length)TREES5.plant(WG,k,T[k],INF.garden)});C.trees=T.olive.length+T.fig.length+T.palm.length}
  // ---- תוויות לחיפוש ולטיסה ----
  __AFTER(()=>{try{const L=(t,x,n,y,inf)=>{const q=G2S(x,n);label(t,q[0],y,-q[1],null,inf)};
    L("בריכת השילוח",PL.c[0],PL.c[1],y0+9,INF.pool);L("מעיין הגיחון",C.gihon[0],C.gihon[1],(C.gihonY||0)+10,INF.gihon);L("גן המלך",33,-918,TY(33,-918)+9,INF.garden);
    const mid=C.way[14];L("רחוב העולים",mid[0],mid[1],TY(mid[0],mid[1])+8,INF.street)}catch(e){console.warn("cod labels",e)}});
  window.__COD8={mik:MIK.length,lamps:LP.length,steps:GS.light.length,trees:C.trees,y0,streets:SR.length};
}catch(e){console.warn("cityOfDavid",e)}});

// ---- 126.9: מקום המשואות בראש הר הזיתים (📜 ראש השנה ב, ד: "ומאין היו משיאין משואות? מהר המשחה לסרטבא") ----
__CITY(async function(){try{
  let best=null;for(let r=0;r<=90;r+=6)for(let a=0;a<6.283;a+=r?6/r:7){const x=840+Math.cos(a)*r,n=50+Math.sin(a)*r;const L=CB.b.get(cbK(Math.floor(x/CB.st),Math.floor(n/CB.st)));let inb=false;if(L)for(const o of L)if(x>=o.xa&&x<=o.xb&&n>=o.na&&n<=o.nb&&inPoly(x,n,o.p))inb=true;if(inb||onRoad(x,n))continue;const h=TY(x,n);if(!best||h>best[2])best=[x,n,h]}
  if(!best)return;const [x,n]=best;let g=1e9;for(let a=0;a<6.283;a+=0.785)g=Math.min(g,TY(x+Math.cos(a)*5,n+Math.sin(a)*5));
  const inf={n:"מקום המשואות",r:"ראש השנה ב, ב-ד",t:"📜 \"ומאין היו משיאין משואות? מהר המשחה לסרטבא\" (ראש השנה ב, ד). 📜 כך הודיעו לכל הגולה שבית הדין קידש את החודש: \"מביאין כלונסות של ארז ארוכין וקנים ועצי שמן ונעורת של פשתן... ומוליך ומביא ומעלה ומוריד, עד שהוא רואה את חבירו שהוא עושה כן בראש ההר השני\" (ראש השנה ב, ג). 📜 המשנה מספרת שאחר כך החליפו את המשואות בשלוחים (ראש השנה ב, ב). 💡 כאן מוצג המקום בראש ההר, עם רחבת אבן, כלונסות ארז ועצים מוכנים. אם ידליקו משואות בזמן הבא, זו הצעה."};
  const GS=[],WD=[],add=(arr,geo,px,py,pn,rx,rz)=>{geo=geo.index?geo.toNonIndexed():geo;if(geo.attributes.uv2)geo.deleteAttribute("uv2");const m=new THREE.Matrix4();m.makeRotationFromEuler(new THREE.Euler(rx||0,0,rz||0));m.setPosition(px,py,-pn);geo.applyMatrix4(m);arr.push(geo)};
  add(GS,wbox(12,Math.max(1,best[2]-g+1),12,3),x,g+(best[2]-g+1)/2-0.6,n);add(GS,wbox(12.4,0.25,12.4,3),x,best[2]+0.5,n);
  add(GS,wbox(3,0.9,3,2),x,best[2]+1.05,n);
  for(let k=0;k<6;k++){const a=k*Math.PI/3;add(WD,new THREE.CylinderGeometry(0.09,0.12,7,6),x+Math.cos(a)*0.4,best[2]+4.3,n+Math.sin(a)*0.4,Math.sin(a)*0.06,-Math.cos(a)*0.06)}
  for(let k=0;k<8;k++)add(WD,new THREE.CylinderGeometry(0.12,0.12,3.6,6),x+3.2+(k%4)*0.28,best[2]+0.75+Math.floor(k/4)*0.25,n-3.5,0,Math.PI/2);
  [[GS,M.stoneL||M.stone],[WD,M.wood||new THREE.MeshStandardMaterial({color:0x6b4a2f,roughness:0.9})]].forEach(([arr,mat])=>{const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(arr,false);if(!mg)return;const m=new THREE.Mesh(mg,mat);m.castShadow=true;m.receiveShadow=true;m.userData=inf;WG.add(m);PICK.push(m)});
  cwAdd(x,n,0,12,12,g-1,best[2]+0.5);
  __AFTER(()=>{try{const q=G2S(x,n);label("מקום המשואות",q[0],best[2]+12,-q[1],null,inf)}catch(e){console.warn("beacon label",e)}});
  window.__BEACON=best;
}catch(e){console.warn("beacon",e)}});

/* 126.1 (בדיקה חוזרת 35): מידות הקרדו החפור, וגובה ההליכה בתוכו (קואורדינטות גאוגרפיות x מזרח, n צפון) */
function cardoGeom(){if(cardoGeom.C)return cardoGeom.C;const cx=-418,cn=-329,L=Math.hypot(0.03,1),vx=0.03/L,vn=1/L,ux=vn,un=-vx,hw=10,hl=12,stw=2,su=3.6;
  const top=(x,n)=>surfY(x,n);let mn=1e9;for(let u=-hw;u<=hw;u+=2)for(let v=-hl;v<=hl;v+=2){const x=cx+u*ux+v*vx,n=cn+u*un+v*vn;mn=Math.min(mn,top(x,n))}
  const floor=Math.round((mn-3)*10)/10,sx=cx+su*ux+hl*vx,sn=cn+su*un+hl*vn,stTop=top(sx,sn),run=Math.max(6,(stTop-floor)/0.56);
  return cardoGeom.C={cx,cn,ux,un,vx,vn,hw,hl,stw,su,floor,stTop,run,top}}
function cardoY(x,n){const C=cardoGeom.C;if(!C)return null;const dx=x-C.cx,dn=n-C.cn,u=dx*C.ux+dn*C.un,v=dx*C.vx+dn*C.vn;if(Math.abs(u)>C.hw||Math.abs(v)>C.hl)return null;
  if(Math.abs(u-C.su)<=C.stw&&v>C.hl-C.run){const t=(v-(C.hl-C.run))/C.run;return C.floor+(C.stTop-C.floor)*t}return C.floor}

// ---- 127.5: מדרחוב ממילא — משער יפו צפון־מערבה, בין שתי שורות חנויות (תמונות Mapillary, CC BY-SA 4.0) ----
__CITY(async function(){try{
  const C=MAM10,MAT=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.88},o||{}));
  const INF={n:"מדרחוב ממילא",r:"💡 תמונות רחוב Mapillary (CC BY-SA 4.0); צילום לוויין",t:"מדרחוב אבן רחב בין ממילא לשער יפו. משני הצדדים שורות חנויות מאבן ירושלמית, עם פתחים מקושתים בקומת הרחוב. לאורך הרחוב יש פנסים, עצים באדניות ובתי קפה עם שמשיות, ובריצוף יש עיגולי אבן גדולים. 💡 בדגם כאן מתחילה דרך העולים מממילא אל שער השלשלת: מי שבא מהמערב עובר במדרחוב, נכנס בשער יפו ועולה ברחוב דוד אל הר הבית."};
  const inB=(x,n)=>{const L=CB.b.get(cbK(Math.floor(x/CB.st),Math.floor(n/CB.st)));if(!L)return false;for(const o of L){if(x<o.xa||x>o.xb||n<o.na||n>o.nb)continue;if(inPoly(x,n,o.p))return true}return false};
  const P=(s,o)=>[C.a[0]+C.ux*s+C.un*o,C.a[1]+C.un*s-C.ux*o],rot=Math.atan2(C.un,C.ux),top=(x,n)=>surfY(x,n);
  const GS={stone:[],dark:[],glass:[],ring:[],wood:[]},MATS={stone:M.stoneL||M.stone,dark:MAT(0x3a3530,{roughness:0.95}),glass:MAT(0x221e1a,{roughness:0.8,metalness:0}),ring:MAT(0xb9a98c,{roughness:0.9,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),wood:MAT(0x6b4a2f,{roughness:0.9})};
  const add=(k,geo,x,y,n,r)=>{geo=geo.index?geo.toNonIndexed():geo;if(geo.attributes.uv2)geo.deleteAttribute("uv2");const m=new THREE.Matrix4().makeRotationY(r===undefined?rot:r);m.setPosition(x,y,-n);geo.applyMatrix4(m);GS[k].push(geo)};
  // 1) חזיתות: פתחי חנויות מקושתים בקומת הרחוב, בקיר הבניין הקרוב בכל צד
  const arch=(()=>{const s=new THREE.Shape();s.moveTo(-1.5,0);s.lineTo(-1.5,2.6);s.absarc(0,2.6,1.5,Math.PI,0,true);s.lineTo(1.5,0);s.lineTo(-1.5,0);return s})();
  let shops=0;for(const sd of [1,-1])for(let s=4;s<C.L-3;s+=5.5){let fd=-1;for(let q=2.5;q<=10&&fd<0;q+=0.25){const p=P(s,sd*q);if(inB(p[0],p[1]))fd=q}if(fd<0)continue;{let lo=fd-0.25,hi=fd;for(let it=0;it<8;it++){const m=(lo+hi)/2,q=P(s,sd*m);if(inB(q[0],q[1]))hi=m;else lo=m}fd=lo}
    const p=P(s,sd*(fd-0.07)),g=top(p[0],p[1]),ag=new THREE.ExtrudeGeometry(arch,{depth:0.12,bevelEnabled:false});ag.translate(0,0,-0.06);add("glass",ag,p[0],g,p[1],rot+(sd>0?Math.PI:0));
    const f=P(s,sd*(fd-0.2));add("stone",wbox(3.6,0.35,0.5,2),f[0],g+4.35,f[1]);shops++}
  // 2) עיגולי אבן בריצוף (כמו בתמונות), פנסים, אדניות עם עצים, ספסלים
  const LP=[],LH=[],TR=[],r=rng(1272);let rings=0;
  for(let s=14;s<C.L-8;s+=32){const p=P(s,0),g=top(p[0],p[1]);add("ring",new THREE.CylinderGeometry(2.7,2.7,0.04,40),p[0],g+0.04,p[1],0);add("stone",new THREE.CylinderGeometry(1.8,1.8,0.05,40),p[0],g+0.05,p[1],0);add("ring",new THREE.CylinderGeometry(0.8,0.8,0.06,24),p[0],g+0.06,p[1],0);rings++}
  for(let s=4;s<C.L;s+=13)for(const sd of [1,-1]){const p=P(s+(sd>0?0:6.5),sd*2.95);if(inB(p[0],p[1]))continue;const g=top(p[0],p[1]);LP.push([p[0],g+2.1,p[1],0.12,4.2,0.12]);LH.push([p[0],g+4.35,p[1],0.4,0.5,0.4])}
  for(let s=8;s<C.L-4;s+=19){const sd=(Math.round(s/19)%2)?1:-1,p=P(s,sd*2.3);if(inB(p[0],p[1]))continue;const g=top(p[0],p[1]);add("stone",wbox(1.6,0.6,1.6,2),p[0],g+0.3,p[1]);TR.push([p[0],g+0.6,-p[1],0.75+r()*0.2,r()*6.28]);cwAdd(p[0],p[1],rot,1.6,1.6,g-1,g+0.7);
    const b=P(s+4,sd*2.95);add("wood",wbox(1.8,0.12,0.5,1),b[0],top(b[0],b[1])+0.46,b[1]);add("stone",wbox(0.3,0.42,0.45,1),b[0],top(b[0],b[1])+0.21,b[1])}
  if(TR.length)TREES5.plant(WG,"olive",TR,INF);
  // 3) בתי קפה: שמשיות ושולחנות בשלושה מקומות לאורך הרחוב
  /* 130.5: שולחן קפה עגול על רגל אחת ובסיס (קודם המשטח ריחף באוויר), שני כיסאות מתכת עם מושב קש, ושתי כוסות. 💡 הכל השלמה, כמו בתי הקפה ברחוב היום */
  const UP=[],UC=[],TB=[],TL=[],TBS=[],CUP=[];let cafeChairs=0;[0.18,0.5,0.82].forEach((t,i)=>{const sd=i%2?1:-1;for(let j=0;j<3;j++){const p=P(C.L*t+(j-1)*3.4,sd*1.9);if(inB(p[0],p[1]))continue;const g=top(p[0],p[1]);UP.push([p[0],g+1.2,p[1],0.06,2.4,0.06]);UC.push([p[0],g+2.4,p[1],2.4,0.55,2.4]);TB.push([p[0],g+0.74,p[1],0.8,0.04,0.8]);TL.push([p[0],g+0.37,p[1],0.07,0.72,0.07]);TBS.push([p[0],g+0.015,p[1],0.5,0.03,0.5]);
    [1,-1].forEach(d=>{const cx=p[0]+C.ux*d*0.72,cn=p[1]+C.un*d*0.72;if(inB(cx,cn))return;const gc=top(cx,cn),bx=cx+C.ux*d*0.2,bn=cn+C.un*d*0.2;add("wood",new THREE.BoxGeometry(0.42,0.04,0.42),cx,gc+0.46,cn);add("dark",new THREE.BoxGeometry(0.03,0.4,0.4),bx,gc+0.68,bn);
      [[0.17,0.17],[0.17,-0.17],[-0.17,0.17],[-0.17,-0.17]].forEach(([a,b])=>add("dark",new THREE.BoxGeometry(0.025,0.45,0.025),cx+a*C.ux+b*C.un,gc+0.225,cn+a*C.un-b*C.ux));
      CUP.push([p[0]+C.ux*d*0.2,g+0.8,p[1]+C.un*d*0.2,0.08,0.09,0.08]);cafeChairs++})}});
  Object.keys(GS).forEach(k=>{if(!GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MATS[k]);m.castShadow=k!=="ring";m.receiveShadow=true;m.userData=INF;WG.add(m);PICK.push(m)});
  {const d=new THREE.Object3D(),put=(list,mat,geo)=>{if(!list.length)return;const m=new THREE.InstancedMesh(geo||new THREE.BoxGeometry(1,1,1),mat,list.length);list.forEach((q,i)=>{d.position.set(q[0],q[1],-q[2]);d.scale.set(q[3],q[4],q[5]);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true;m.castShadow=true;m.receiveShadow=true;m.userData=INF;WG.add(m)};
    put(LP,MAT(0x2a2d30,{metalness:0.5}));put(LH,MAT(0xf2e6c8,{emissive:0x332a18}));put(UP,MAT(0xdddddd,{metalness:0.4}),new THREE.CylinderGeometry(0.5,0.5,1,6));
    put(UC,MAT(0xf3efe6,{side:THREE.DoubleSide}),new THREE.ConeGeometry(0.5,1,8,1,true));put(TB,MAT(0x8a8378),new THREE.CylinderGeometry(0.5,0.5,1,12));
    put(TL,MAT(0x2a2d30,{metalness:0.5}),new THREE.CylinderGeometry(0.5,0.5,1,6));put(TBS,MAT(0x2a2d30,{metalness:0.5}),new THREE.CylinderGeometry(0.5,0.5,1,12));put(CUP,MAT(0xf4f1ea,{roughness:0.5}),new THREE.CylinderGeometry(0.5,0.4,1,8))}
  __AFTER(()=>{try{const p=P(C.L*0.45,0),q=G2S(p[0],p[1]);label("מדרחוב ממילא",q[0],top(p[0],p[1])+9,-q[1],null,INF)}catch(e){console.warn("mamilla label",e)}});
  window.__MAM10={shops,rings,lamps:LP.length,trees:TR.length,cafes:UP.length,cafeChairs};
}catch(e){console.warn("mamilla",e)}});
// ---- 127.8: גיא בן הינום — בריכת הסולטן, שביל בקרקעית הגיא, חורשה לפי צילום הלוויין וטרסות בגיא התחתון ----
// 📜 ירמיהו לא, מ: "וכל העמק הפגרים והדשן ... עד נחל קדרון ... קדש לה'". 💡 העיצוב הוא הצעה.
__CITY(async function(){try{
  const C=HIN11,P=C.P,MAT=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.88},o||{})),r=rng(1278);
  const INFP={n:"בריכת הסולטן",r:"צילום לוויין; מודל גובה",t:"📜 בריכה עתיקה בקרקעית גיא בן הינום. הסכר בצדה הדרומי, שהדרך לחברון עוברת עליו, נבנה מחדש בימי סולימאן (1536). היום הבריכה יבשה וקרקעיתה מדשאה, וכך היא בדגם."};
  const INFV={n:"גיא בן הינום",r:"ירמיהו לא, מ; ירמיהו ז, לא; 💡 הצעה",t:"📜 \"וכל העמק הפגרים והדשן וכל השדמות עד נחל קדרון ... קדש לה', לא ינתש ולא יהרס עוד לעולם\" (ירמיהו לא, מ). בימי הבית הראשון עבדו כאן עבודה זרה (\"במות התפת אשר בגיא בן הנם\", ירמיהו ז, לא). לפי הנבואה, בעתיד הגיא הוא חלק מהעיר הקדושה. 💡 בדגם: חורשת אורנים במקומות שבהם יש עצים היום (לפי צילום הלוויין), שביל אבן בקרקעית הגיא, ובגיא התחתון טרסות אבן עם זיתים ותאנים. אין כאן קברים."};
  const inB=(x,n)=>{const L=CB.b.get(cbK(Math.floor(x/CB.st),Math.floor(n/CB.st)));if(!L)return false;for(const o of L){if(x<o.xa||x>o.xb||n<o.na||n>o.nb)continue;if(inPoly(x,n,o.p))return true}return false};
  const GS={stone:[],light:[],dark:[],wood:[]},MATS={stone:M.stoneL||M.stone,light:M.stone||M.stoneL,dark:MAT(0x3a3530,{roughness:0.95}),wood:MAT(0x6b4a2f,{roughness:0.9})};
  const add=(k,geo,x,y,n,ro)=>{geo=geo.index?geo.toNonIndexed():geo;if(geo.attributes.uv2)geo.deleteAttribute("uv2");const m=new THREE.Matrix4().makeRotationY(ro||0);m.setPosition(x,y,-n);geo.applyMatrix4(m);GS[k].push(geo)};
  // 1) בריכת הסולטן כמו היום: קרקעית של מדשאה, משתלבת בנוף. 127.9 (שמואל): בלי קירות, בלי מים ובלי בנייה שאין לה מקור
  const cx=(P.x0+P.x1)/2;GROUND.poly([[P.x0+4,P.n0+4],[P.x1-4,P.n0+4],[P.x1-4,P.n1-4],[P.x0+4,P.n1-4]],"rgba(98,124,64,0.75)");GROUND.update();
  // 3) שביל הגיא: פנסים וספסלים
  const LP=[],LH=[];let benches=0;{const p=C.path;let acc=0;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,un=(b[1]-a[1])/L;
    for(let t=0;t<L;t+=4){acc+=4;if(acc%20)continue;const sd=(acc/20)%2?1:-1,x=a[0]+ux*t-un*sd*2.6,n=a[1]+un*t+ux*sd*2.6;if(inB(x,n)||(onRoad(x,n)&&!C.onPath(x,n)))continue;const g=TY(x,n);LP.push([x,g+2.1,n,0.12,4.2,0.12]);LH.push([x,g+4.35,n,0.4,0.5,0.4]);
      if((acc/20)%3===1){const bx=x+ux*2,bn=n+un*2,gb=TY(bx,bn),ro=Math.atan2(un,ux);add("wood",wbox(1.8,0.12,0.5,1),bx,gb+0.46,bn,ro);add("stone",wbox(0.3,0.42,0.45,1),bx,gb+0.21,bn,ro);benches++}}}}
  Object.keys(GS).forEach(k=>{if(!GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MATS[k]);m.castShadow=true;m.receiveShadow=true;m.userData=k==="wood"?INFV:INFP;WG.add(m);PICK.push(m)});
  {const d=new THREE.Object3D(),put=(list,mat)=>{if(!list.length)return;const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat,list.length);list.forEach((q,i)=>{d.position.set(q[0],q[1],-q[2]);d.scale.set(q[3],q[4],q[5]);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.instanceMatrix.needsUpdate=true;m.castShadow=true;m.userData=INFV;WG.add(m)};
    put(LP,MAT(0x2a2d30,{metalness:0.5}));put(LH,MAT(0xf2e6c8,{emissive:0x332a18}))}
  // 4) החורשה: עץ בכל נקודה של 5 מ׳ שיש בה עצים בצילום הלוויין (רוב העצים בגיא הם אורן ירושלים)
  const free=(x,n)=>!inPoly(x,n,OLD)&&!inPoly(x,n,MOUNT_BIG)&&clearAt(x,n,2.2)&&!C.inPool(x,n,3)&&!C.onPath(x,n)&&!MAM10.zone(x,n);
  const BY={pine:[],cypress:[],olive:[],carob:[],fig:[]},cap=SMALL?650:1500;let nT=0;
  C.trees().forEach(q=>{if(nT>=cap)return;const x=q[0]+(r()-0.5)*3,n=q[1]+(r()-0.5)*3;if(!free(x,n))return;const v=r(),k=v<0.7?"pine":v<0.8?"cypress":v<0.9?"carob":"olive";BY[k].push([x,TY(x,n),-n,0.8+r()*0.45,r()*6.28]);nT++});
  // 5) הגיא התחתון (מחוץ לצילום הלוויין): טרסות אבן נמוכות בכל 3.5 מ׳ של גובה, ועליהן זיתים ותאנים, עד 40 מ׳ מקו הגיא
  const LOW=[[-840, -865], [-820, -886], [-798, -908], [-777, -929], [-756, -950], [-735, -971], [-712, -992], [-687, -1007], [-661, -1023], [-636, -1038], [-606, -1043], [-578, -1051], [-548, -1058], [-518, -1058], [-488, -1058], [-458, -1058], [-428, -1058], [-398, -1058], [-369, -1054], [-340, -1045], [-310, -1042], [-280, -1042], [-250, -1042], [-220, -1042], [-190, -1042], [-160, -1042], [-130, -1042], [-101, -1042], [-72, -1050], [-45, -1064], [-24, -1082], [-24, -1082]];let OL=0;const WL=[],wcap=SMALL?1800:4500,st=SMALL?3:2.5;
  {let xa=1e9,xb=-1e9,na=1e9,nb=-1e9;LOW.forEach(q=>{xa=Math.min(xa,q[0]);xb=Math.max(xb,q[0]);na=Math.min(na,q[1]);nb=Math.max(nb,q[1])});
    for(let x=xa-40;x<xb+40;x+=st)for(let n=na-40;n<nb+40;n+=st){if(segDist(x,n,LOW)[0]>40||!free(x,n)||segDist(x,n,KIDRON)[0]<30)continue;const h=TY(x,n),lv=Math.floor(h/3.5);
      [[st,0],[0,st]].forEach(([dx,dn])=>{if(WL.length>=wcap)return;const x2=x+dx,n2=n+dn;if(!free(x2,n2))return;const h2=TY(x2,n2);if(Math.floor(h2/3.5)===lv)return;const gx=TY(x+0.5,n)-TY(x-0.5,n),gn=TY(x,n+0.5)-TY(x,n-0.5),ang=Math.atan2(gn,gx)+Math.PI/2;WL.push([(x+x2)/2,Math.min(h,h2),(n+n2)/2,ang,Math.abs(h2-h)])});
      if(OL<(SMALL?350:900)&&Math.round(x/st)%3===0&&Math.round(n/st)%3===0&&r()<0.8){const tx=x+(r()-0.5)*2,tn=n+(r()-0.5)*2;(r()<0.7?BY.olive:BY.fig).push([tx,TY(tx,tn),-tn,0.7+r()*0.35,r()*6.28]);OL++}}}
  Object.keys(BY).forEach(k=>{if(BY[k].length)TREES5.plant(WG,k,BY[k],INFV)});
  if(WL.length){const d=new THREE.Object3D(),c=new THREE.Color(),wm=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),MAT(0xcbbd9f,{roughness:0.95,envMapIntensity:0.3}),WL.length);
    WL.forEach((w,i)=>{const hh=Math.min(1.6,Math.max(0.6,w[4]+0.4));d.rotation.set(0,w[3],0);d.position.set(w[0],w[1]+hh/2-0.2,-w[2]);d.scale.set(3.1,hh,0.55);d.updateMatrix();wm.setMatrixAt(i,d.matrix);c.setRGB(0.95+r()*0.05,0.92+r()*0.06,0.86+r()*0.06);wm.setColorAt(i,c)});
    wm.castShadow=true;wm.receiveShadow=true;wm.userData=INFV;WG.add(wm);PICK.push(wm)}
  __AFTER(()=>{try{const q=G2S(cx,(P.n0+P.n1)/2);label("בריכת הסולטן",q[0],TY(cx,(P.n0+P.n1)/2)+10,-q[1],null,INFP);const v=[-700,-1000],q2=G2S(v[0],v[1]);label("גיא בן הינום",q2[0],TY(v[0],v[1])+16,-q2[1],null,INFV)}catch(e){console.warn("hinnom label",e)}});
  HIN11.LOW=LOW;/* 129.8: לשימוש בעצי הלוויין בדרום, כדי לא לשתול על הטרסות */
  window.__HIN11={lamps:LP.length,benches,trees:nT,orchard:OL,terraces:WL.length};
}catch(e){console.warn("hinnom",e)}});
/* 129.7: משכנות שאננים וימין משה, לפי תמונות Mapillary והלוויין: מעקה משונן על הגג השטוח של השורה הארוכה, ושמות לשכונות */
__CITY(async function(){try{const INFM={n:"משכנות שאננים",r:"📜 היסטוריה; תמונות Mapillary ולוויין",t:"📜 השכונה הראשונה מחוץ לחומות העיר העתיקה, נבנתה בשנת 1860 ביוזמת משה מונטיפיורי. שורה ארוכה של דירות בקומה אחת עם גג שטוח ומעקה משונן, מול הר ציון."},
  INFY={n:"ימין משה",r:"📜 היסטוריה; תמונות Mapillary ולוויין",t:"📜 שכונה שנבנתה בשנות ה־90 של המאה ה־19 ליד משכנות שאננים, על שם משה מונטיפיורי. בתים נמוכים מאבן עם גגות רעפים אדומים, וסמטאות מדרגות מרוצפות בין הגינות."};
  const MER=[];YM12.M.forEach(B=>{const p=B.pts;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.floor(L/1.6);for(let j=0;j<k;j++){const t=(j+0.5)/k;MER.push([a[0]+(b[0]-a[0])*t,B.y,a[1]+(b[1]-a[1])*t,Math.atan2(b[1]-a[1],b[0]-a[0])])}}});
  if(MER.length){const d=new THREE.Object3D(),m=new THREE.InstancedMesh(new THREE.BoxGeometry(0.75,0.7,0.45),new THREE.MeshStandardMaterial({color:0xd9ccb0,roughness:0.9}),MER.length);
    MER.forEach((q,i)=>{d.rotation.set(0,q[3],0);d.position.set(q[0],q[1]+0.3,-q[2]);d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.castShadow=true;m.receiveShadow=true;m.userData=INFM;WG.add(m);PICK.push(m)}
  /* טחנת הרוח של מונטיפיורי (1857): מגדל אבן עגול, גג כיפה כהה וארבע כנפיים. המיקום לפי ויקישיתוף (31.771555, 35.224177) והצל של המגדל בלוויין. 💡 הכיוון של הכנפיים משוער */
  const INFW={n:"טחנת הרוח של מונטיפיורי",r:"📜 היסטוריה; ויקישיתוף ולוויין",t:"📜 טחנת קמח שבנה משה מונטיפיורי בשנת 1857 ליד משכנות שאננים, כדי לתת פרנסה לתושבים. מגדל אבן עגול, גג כהה מסתובב וארבע כנפיים. 💡 הכיוון של הכנפיים משוער."};
  {const [mx,mn]=YM12.mill,g=new THREE.Group(),y=TY(mx,mn),st=new THREE.MeshStandardMaterial({color:0xc9b48e,roughness:0.95}),dk=new THREE.MeshStandardMaterial({color:0x4a4640,roughness:0.7}),wd=new THREE.MeshStandardMaterial({color:0x6b5137,roughness:0.85});
    const tw=new THREE.Mesh(new THREE.CylinderGeometry(3.0,3.6,12,20),st);tw.position.y=5.5;g.add(tw);
    const cap=new THREE.Mesh(new THREE.SphereGeometry(3.15,20,10,0,Math.PI*2,0,Math.PI/2),dk);cap.position.y=11.5;cap.scale.y=0.75;g.add(cap);
    const hub=new THREE.Group();hub.position.set(0,11.6,3.5);g.add(hub);
    for(let i=0;i<4;i++){const arm=new THREE.Group();arm.rotation.z=Math.PI/4+i*Math.PI/2;const sp=new THREE.Mesh(new THREE.BoxGeometry(0.25,8.5,0.2),wd);sp.position.y=4.3;arm.add(sp);const sl=new THREE.Mesh(new THREE.BoxGeometry(1.6,6.2,0.08),new THREE.MeshStandardMaterial({color:0x8a7356,roughness:0.9,transparent:true,opacity:0.85}));sl.position.set(0.85,5.2,0);arm.add(sl);hub.add(arm)}
    const dr=new THREE.Mesh(new THREE.BoxGeometry(1.3,2.3,0.3),wd);dr.position.set(0,1.15,3.5);g.add(dr);
    [[4.5,0],[8,Math.PI/2],[8,-Math.PI/2]].forEach(([wy,a])=>{const w=new THREE.Mesh(new THREE.BoxGeometry(0.7,1.1,0.3),dk);w.position.set(Math.sin(a)*3.25,wy,Math.cos(a)*3.25);w.rotation.y=a;g.add(w)});
    g.rotation.y=Math.PI/2/* הכנפיים לכיוון מזרח, אל העיר העתיקה */;g.position.set(mx,y,-mn);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.userData=INFW}});WG.add(g);g.traverse(o=>{if(o.isMesh)PICK.push(o)})}
  __AFTER(()=>{try{const a=[-993,-760],q=G2S(a[0],a[1]);label("משכנות שאננים",q[0],TY(a[0],a[1])+12,-q[1],null,INFM);const b=[-1015,-640],q2=G2S(b[0],b[1]);label("ימין משה",q2[0],TY(b[0],b[1])+16,-q2[1],null,INFY);const c=YM12.mill,q3=G2S(c[0],c[1]);label("טחנת הרוח",q3[0],TY(c[0],c[1])+17,-q3[1],null,INFW)}catch(e){console.warn("ym label",e)}});
  window.__YM12={mish:YM12.M.length,merlons:MER.length}}catch(e){console.warn("yemin moshe",e)}});
/* 129.8: דרך חברון ואבו טור, לפי צילום הלוויין (sat19) ותמונות Mapillary: בפארקים ובגינות יש עצים, ובמודל הייתה שם קרקע ריקה. כל עץ נשתל רק במקום שבו רואים צמרת ירוקה בלוויין (משבצת של 5 מ׳), ורק במקום פנוי. 💡 סוג העץ משוער */
__CITY(async function(){try{const B=atob("3vty+t77mvre+5763vs4/N77evze+3783vuE/N77kvze+5j85Pts+uT7hvrk+5765Puk+uT78vvk+y785Ptc/OT7cPzk+3T85Pt6/OT7hPzk+5L85Pum/Oj7hvro+4r66Puk+uj7qPro+2L76PuY++j72vvo+9776Pvk++j76Pvo+/L76Pv4++j7Lvzo+zT86Pt+/Oj7iPzo+4786PuS/Oj7mPzo+6z87vuK+u776Pvu+/L77vtm/O77iPzu+4787vuY/O77rPzy+zr78vuU+/L7DPzy+xD88vsW/PL7JPzy+yr88vuE/PL7kvzy+5j88vuc/Pj71vr4+wb8+PsM/Pj7EPz4+xb8+Psa/Pj7IPz4+yT8+Ptc/Pj7YPz4+5j8+Puc/Pz7zPr8+9D6/PvW+vz75Pr8++r6/Pvu+vz79Pr8+/j6/Pv++vz75Pv8+wb8/PsM/Pz7EPz8+yD8/Psk/AL8xvoC/Mz6AvzQ+gL8wPsC/DT8Avxm/AL8avwG/Ir7BvwC/Ab8DPwG/Cr8Bvw+/Ab8YPwG/Gb8Bvx+/Ab8jvwG/JL8BvyY/Ab8nPwM/BL7DPxi+wz8ZvsM/AL8DPwG/Az8DPwM/Cr8DPwu/Az8NPwM/Dj8DPw+/Az8ZvwM/H78DPyO/Az8kvwM/Jj8DPym/BD8lPoQ/BL7EPxi+xD8ZvsQ/Pz7EPwC/BD8DPwQ/DT8EPw4/BD8PvwQ/H78EPyE/BD8kvwQ/Jj8EPyi/BD8pvwW/Jj7FvxC/Bb8TPwW/H78FvyE/Bb8kvwW/Jj8Fvyi/Bb8pvwW/Kz8Gvyu+hr8gPsa/IT7Gvz4+xr8EPwa/Cr8GvxM/Br8Uvwa/HD8Gvx0/Br8hPwa/JL8GvyY/Br8nPwa/KL8IPyA+yD8hPsg/AL8IPxM/CD8Uvwg/HT8IPyc/CT8/Psk/AL8JPwk/CT8SPwk/GD8JPxm/CT8dPwk/Hr8JPx+/CT8hPwk/JL8KvzM+ir80Poq/Pz7KvwC/Cr8Bvwq/Bb8Kvwk/Cr8Qvwq/Ej8Kvx6/Cr8fvwq/Jz8Kvys/C780Pou/Pz7LvwG/C78DPwu/D78LvxC/C78evwu/H78NPxo+jT8bPo0/P76NPwg/DT8OPw0/D78NPx6/DT8iPw4/GL6OPxo+jj8bPo4/HL6OPxO+zj8OPw4/D78OPxW/Dj8YPw4/H78PvyG+j78ivo+/Az7Pvwa/D78IPw+/Dj8Pvxc/D78YPw+/Gb8Pvx+/D78iPw+/I78QvyA+kL8hvpC/Ir6Qvya+kL8+PtC/Pz7Qvxc/EL8ZvxI/Ir6SPya+kj8UvtI/Pj7SPz8+0j8AvxI/Fz8TPza+kz8IPtM/Hb7TPyi/FL8YvpS/Gb7UvyY/Fb8YvpW/LL6XPzQ+lz81vpc/Cb7XPwq+2D8vPpg/ND6YPzu+mD89Ppm/GL6avza+nD8YPxw/Gb8dPxi+nT8aPp0/Gz6dPxy+nT8dvp0/Hz6dPyA+nT8Fvt0/Bz7dPwG/HT8YPx0/Gb8evx2+nr8Fvt6/J77fvx2+n78hvp+/CD8hPx2+oT8OvuI/Gj6iPx2+oj8fPqI/CD7iPww+4j8dvuI/Lb7jvxs+o78dvqO/LL6jvwI+478JvuO/DT7jvx2+478tvuO/DT8jvw4/JL8aPqS/Gz6kvxy+pL8dvqS/Hz6kvyQ+pL8svqS/Az7kvw0+5L8PvuS/Dj8kvw+/JL8pvyS/Kz8mPxi+pj8cvqY/Hb6mPy8+pj8CPuY/Dr7mPw++5j8lPuY/Jj7mPym/Jz8bPqc/HL6nPx2+pz8fPqc/ID6nPyG+pz8rvqc/LL6nPy4+pz8vPqc/AL7nPyU+5z8mPuc/ND7nPzU+5z82vuc/DT8nPx6/Jz8kvyc/Jj8ovxs+qL8cvqi/Hb6ovyu+qL8svqi/Lj6ovz++qL8Evui/Bb7ovwc+6L8Kvui/DD7ovxi+6L8ovui/Kj7ovzG+6L8yvui/AL8ovwQ/KL8Lvyi/JL8ovyY/Kb8rvqm/Lj6pvwS+6b8Fvum/Bz7pvxc+6b8Fvym/Cr8pvys/Kz8pPqs/Lj6rPzM+qz89Pqs/Bz7rPxs+6z8hPus/AL8rPwa/Kz8SPys/Fz8rPys/LD8kPqw/Lj6sPzM+rD80Pqw/Nb6sPzg+rD85Pqw/O76sPwq+7D8Ovuw/GL7sPyE+7D8ivuw/I77sPyU+7D8Gvyw/FL8sPyE/LD8pvyw/Kz8tvyy+rb8vPq2/ML6tvza+rb86vq2/Cr7tvww+7b8NPu2/Dr7tvw++7b8cPu2/I77tvyU+7b8ovu2/Kj7tvxg/Lb8Zvy2/Gr8tvyO/Lb8kvy2/Kz8uvx8+rr8uPq6/Lz6uvzC+rr82vq6/OD6uvwq+7r8RPu6/Ej7uvx6+7r8nvu6/KL7uvyo+7r8Pvy6/Fz8uvxg/Lr8Zvy6/Ij8uvyO/Lr8kvy6/Kz8wPzC+sD84PrA/DD7wPw0+8D8SPvA/FL7wPxs+8D8rPvA/LL7wPxS/MD8VvzA/Fz8wPxg/MD8hPzA/Ij8wPyO/MD8kvzA/Kz8xPxy+sT8pPrE/ML6xPwM+8T8EvvE/Bb7xPww+8T8NPvE/Dr7xPxE+8T8SPvE/E77xPxS+8T8rPvE/LL7xPz4+8T8JPzE/Cr8xPwu/MT8QvzE/Ej8xPxM/MT8UvzE/HT8xPx6/MT8fvzE/IT8xPyI/MT8jvzE/Kb8xPys/Mr8bPrK/HL6yvx2+sr8fPrK/ID6yvyu+sr8/vrK/Cr7yvww+8r8OvvK/D77yvxE+8r8SPvK/E77yvxS+8r8dvvK/Hr7yvyA+8r8ivvK/J77yvyi+8r8rPvK/LL7yvz4+8r8GvzK/CT8yvw0/Mr8OPzK/D78yvxC/Mr8SPzK/Ez8yvxS/Mr8VvzK/HD8yvx0/Mr8evzK/H78yvyE/Mr8iPzK/Jz8yvym/Mr8rPzO/Gz6zvx2+s78fPrO/ID6zvy4+s784PrO/OT6zvww+878PvvO/ET7zvxI+878WPvO/HD7zvx2+878gPvO/Jj7zvye+878IPzO/C78zvw0/M78OPzO/D78zvxC/M78SPzO/Ez8zvxw/M78dPzO/Hr8zvx+/M78hPzO/I78zvyS/M78mPzO/Jz8zvym/NT8dvrU/ID61PzG+tT84PrU/Pj61Pww+9T8OvvU/D771PxE+9T8SPvU/E771Pxw+9T8dvvU/Hr71PyA+9T8mPvU/J771Pyy+9T85PvU/Cr81Pwu/NT8NPzU/Dj81PxI/NT8TPzU/FL81Px0/NT8evzU/H781PyE/NT8iPzU/I781PyS/NT8mPzY/GL62Pxy+tj8dvrY/Hz62Pzg+tj85PrY/Pj62Pwq+9j8MPvY/D772PxE+9j8cPvY/Hb72Pye+9j8rPvY/LL72Pwq/Nj8LvzY/DT82PxI/Nj8TPzY/FL82Pxw/Nj8dPzY/Hr82Px+/Nj8hPzY/Ij82PyO/Nj8kvze/GL63vx2+t78fPre/Lz63vzC+t785Pre/Or63vww+978ivve/I773vyU+978mPve/J773vyi+978qPve/Kz73vyy+978wPve/PL73vwg/N78Pvze/EL83vxM/N78Uvze/Fb83vxc/N78YPze/Gb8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"),r=rng(1298),INF={n:"עצים בדרום העיר",r:"צילום לוויין; 💡 סוג העץ משוער",t:"העצים נשתלו לפי הצמרות הירוקות שרואים בצילום הלוויין, בפארקים ובגינות של דרך חברון ואבו טור. 💡 סוג כל עץ משוער."},
  BY={pine:[],olive:[],cypress:[],carob:[]},cap=SMALL?600:1600,LOW=HIN11.LOW||[];let n0=0;
  for(let i=0;i+3<B.length&&n0<cap;i+=4){let x=B.charCodeAt(i)|(B.charCodeAt(i+1)<<8),n=B.charCodeAt(i+2)|(B.charCodeAt(i+3)<<8);if(x>32767)x-=65536;if(n>32767)n-=65536;
    if(n>-930&&x>-760)continue;/* הר ציון: כבר יש שם זיתים */if(LOW.length&&segDist(x,n,LOW)[0]<42)continue;/* טרסות גיא בן הינום */
    const tx=x+(r()-0.5)*2.5,tn=n+(r()-0.5)*2.5;if(inPoly(tx,tn,OLD)||!clearAt(tx,tn,2.2))continue;const v=r(),k=v<0.5?"pine":v<0.7?"olive":v<0.85?"cypress":"carob";BY[k].push([tx,TY(tx,tn),-tn,0.8+r()*0.4,r()*6.28]);n0++}
  Object.keys(BY).forEach(k=>{if(BY[k].length)TREES5.plant(WG,k,BY[k],INF)});window.__SAT13={trees:n0}}catch(e){console.warn("south trees",e)}});
/* 129.9: מוסררה, רחוב הנביאים ומרכז העיר שמצפון לחומה, באותה שיטה: עץ רק במקום שבו רואים בלוויין צמרת ירוקה עם מרקם של עלווה (לא דשא סינתטי ולא פאנלים סולאריים), ורק במקום פנוי. בתוך החומה ובבתי הקברות לא שותלים. 💡 סוג העץ משוער */
__CITY(async function(){try{const B=atob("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"),r=rng(1299),INF={n:"עצים בצפון העיר",r:"צילום לוויין; תמונות Mapillary; 💡 סוג העץ משוער",t:"העצים נשתלו לפי הצמרות הירוקות שרואים בצילום הלוויין, בגינות ובחצרות של מוסררה, רחוב הנביאים ומרכז העיר. 💡 סוג כל עץ משוער."},
  BY={pine:[],olive:[],cypress:[],carob:[]},cap=SMALL?500:1100;let n0=0;
  for(let i=0;i+3<B.length&&n0<cap;i+=4){let x=B.charCodeAt(i)|(B.charCodeAt(i+1)<<8),n=B.charCodeAt(i+2)|(B.charCodeAt(i+3)<<8);if(x>32767)x-=65536;if(n>32767)n-=65536;
    const tx=x+(r()-0.5)*2.5,tn=n+(r()-0.5)*2.5;if(inPoly(tx,tn,OLD)||inPoly(tx,tn,MOUNT_BIG)||MAM10.zone(tx,tn)||!clearAt(tx,tn,2.2))continue;const v=r(),k=v<0.45?"pine":v<0.7?"olive":v<0.85?"cypress":"carob";BY[k].push([tx,TY(tx,tn),-tn,0.8+r()*0.4,r()*6.28]);n0++}
  Object.keys(BY).forEach(k=>{if(BY[k].length)TREES5.plant(WG,k,BY[k],INF)});window.__SAT14={trees:n0}}catch(e){console.warn("north trees",e)}});

// ---- 160.0 (סרטוני הליכה בעיר העתיקה, 2025, ותמונות Mapillary): הסמטאות שבין רחובות השוק ----
// 📜 בסרטונים: בסמטאות יש דלתות קטנות בקיר האבן (ברובע המוסלמי צבועות טורקיז, ירוק וכחול; ברובע היהודי והארמני עץ חום ומתכת כהה), פנסים על זרועות ברזל בקירות,
// ובסמטאות הצרות קשתות אבן מעל הרחוב (חלקן נושאות חדר מעל). בדגם היו שם קירות חלקים בלבד. 💡 המקום של כל דלת, פנס וקשת הוא השלמה לפי צפיפות שנראית בסרטונים.
__CITY(async function(){try{
  const inB=(x,n)=>{const L=CB.b.get(cbK(Math.floor(x/CB.st),Math.floor(n/CB.st)));if(!L)return false;for(const o of L){if(x<o.xa||x>o.xb||n<o.na||n>o.nb)continue;if(inPoly(x,n,o.p))return true}return false};
  const MK=window.__MKTP||[],GR=new Map();MK.forEach(p=>{const k=Math.floor(p[0]/6)+"_"+Math.floor(p[1]/6);(GR.get(k)||GR.set(k,[]).get(k)).push(p)});
  const nearShop=(x,n)=>{const gx=Math.floor(x/6),gn=Math.floor(n/6);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const p of GR.get((gx+i)+"_"+(gn+j))||[])if(Math.hypot(p[0]-x,p[1]-n)<4)return true;return false};
  const souq=(x,n)=>x>-442&&x<-384&&n>-140&&n<22;
  const r=rng(1600),D=[],DF=[],LB=[],LL=[],AR=[],AW=[],seen=new Set(),PALM=[0x2f7a74,0x285e4c,0x2f6188,0x4a7a68,0x2e5f74],PALC=[0x284f3c,0x5a3e27,0x335d78,0x463728],PALJ=[0x5a3e28,0x4a4a48,0x6b4a2f,0x2f4f6b,0x6e5236];
  const cap=SMALL?0.55:1;
  ROADS.forEach(rd=>{if(rd.c!==4||rd.w>6)return;let acc=0,nd=[4+r()*6,4+r()*6],nl=6+r()*8,na=12+r()*20;
    for(let i=0;i<rd.p.length-1;i++){const a=rd.p[i],b=rd.p[i+1],dx=b[0]-a[0],dn=b[1]-a[1],L=Math.hypot(dx,dn);if(L<0.01)continue;const ux=dx/L,un=dn/L,px=-un,pn=ux;
      for(let s=0;s<L;s+=1.5){acc+=1.5;const x=a[0]+ux*s,n=a[1]+un*s;if(!inPoly(x,n,OLD)||inPoly(x,n,MOUNT)||souq(x,n))continue;
        const dist=sd=>{for(let q=0.4;q<=rd.w/2+2.5;q+=0.25)if(inB(x+px*q*sd,n+pn*q*sd))return q;return -1};
        const dl=dist(1),dr=dist(-1),g=surfY(x,n),Q=n>-128?(x>-420?PALM:PALC):PALJ;
        [[1,dl],[-1,dr]].forEach(([sd,d],si)=>{if(d<0||acc<nd[si])return;nd[si]=acc+8+r()*7;if(r()>0.72*cap)return;
          const fx=x+px*sd*d,fn=n+pn*sd*d,k=Math.round(fx/3)+"_"+Math.round(fn/3);if(seen.has(k)||nearShop(fx,fn))return;
          /* הקיר צריך להיות ישר כאן: גם 0.8 מ׳ לכל צד עדיין בית */if(!inB(fx+px*sd*0.25+ux*0.8,fn+pn*sd*0.25+un*0.8)||!inB(fx+px*sd*0.25-ux*0.8,fn+pn*sd*0.25-un*0.8))return;seen.add(k);
          const ang=Math.atan2(pn*sd,px*sd),gw=surfY(fx-px*sd*0.3,fn-pn*sd*0.3);DF.push([fx-px*sd*0.03,gw+1.27,fn-pn*sd*0.03,ang,0.1,2.55,1.5]);D.push([fx-px*sd*0.07,gw+1.1,fn-pn*sd*0.07,ang,0.1,2.2,1.05,Q[Math.floor(r()*Q.length)]])});
        if(acc>=nl){nl=acc+12+r()*8;const sd=(LB.length%2)?1:-1,d=sd>0?dl:dr;if(d>0&&r()<0.8*cap){const fx=x+px*sd*d,fn=n+pn*sd*d,ang=Math.atan2(pn*sd,px*sd);
          LB.push([fx-px*sd*0.25,g+3.55,fn-pn*sd*0.25,ang,0.5,0.05,0.05]);LL.push([fx-px*sd*0.48,g+3.3,fn-pn*sd*0.48,ang,0.2,0.32,0.2])}}
        if(acc>=na&&dl>0&&dr>0&&dl+dr<=4.6&&rd.w<=4.5){na=acc+28+r()*30;if(r()<0.55*cap){const sp=dl+dr,o=(dl-dr)/2,cx=x+px*o,cn=n+pn*o,R=sp/2,ang=Math.atan2(pn,px),hs=g+2.5+r()*0.5;/* בסרטונים הקשת מתחילה בערך בגובה הדלתות ושיאה כ־4–5 מ׳ */
          AR.push([cx,hs,cn,ang,R]);if(r()<0.45)AW.push([cx,hs+R+0.9,cn,ang,sp+0.2,1.9,0.7]);else AW.push([cx,hs+R+0.25,cn,ang,sp+0.1,0.5,0.7])}}}}});
  const d=new THREE.Object3D(),col=new THREE.Color(),INFO={n:"סמטה בעיר העתיקה",r:"סרטוני הליכה בעיר העתיקה (2025); תמונות רחוב Mapillary",t:"📜 דלתות קטנות בקיר האבן, פנסים על זרועות ברזל וקשתות מעל הסמטאות הצרות, כמו היום. ברובע המוסלמי הדלתות צבועות טורקיז, ירוק וכחול; ברובע היהודי והארמני עץ ומתכת כהה. 💡 המקום של כל דלת, פנס וקשת הוא השלמה."};
  const put=(list,mat,geo,colr)=>{if(!list.length)return;const m=new THREE.InstancedMesh(geo||new THREE.BoxGeometry(1,1,1),mat,list.length);m.castShadow=false;m.receiveShadow=true;
    list.forEach((q,i)=>{d.position.set(q[0],q[1],-q[2]);d.rotation.set(0,q[3],0);d.scale.set(q[4],q[5],q[6]);d.updateMatrix();m.setMatrixAt(i,d.matrix);if(colr)m.setColorAt(i,col.setHex(q[7]))});
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;m.userData=INFO;WG.add(m);PICK.push(m);return m};
  put(DF,M.stoneL||new THREE.MeshStandardMaterial({color:0xd8ccb2,roughness:0.9}));
  put(D,new THREE.MeshStandardMaterial({roughness:0.7,metalness:0.15}),null,true);
  const iron=new THREE.MeshStandardMaterial({color:0x26282a,metalness:0.6,roughness:0.5});put(LB,iron);
  put(LL,new THREE.MeshStandardMaterial({color:0x2c2a26,emissive:0x6a4a1a,emissiveIntensity:0.6,roughness:0.5}));
  /* קשת: חצי טבעת עבה בין שני הקירות, ומעליה קיר (לפעמים חדר) */
  /* M.wall לא עובד עם InstancedMesh (בדקתי: הקשתות לא נראו), לכן חומר אבן משלו */const ARM=M.stone||M.stoneL||new THREE.MeshStandardMaterial({color:0xa99779,roughness:0.95});if(AR.length){const g=new THREE.TorusGeometry(1,0.16,6,14,Math.PI),m=new THREE.InstancedMesh(g,ARM,AR.length);AR.forEach((q,i)=>{d.position.set(q[0],q[1],-q[2]);d.rotation.set(0,q[3],0);d.scale.set(q[4],q[4],0.7/0.32);d.updateMatrix();m.setMatrixAt(i,d.matrix)});
    m.instanceMatrix.needsUpdate=true;m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.userData=INFO;WG.add(m);PICK.push(m)}
  put(AW,ARM);
  window.__ALLEY={doors:D.length,lamps:LL.length,arches:AR.length};
}catch(e){console.warn("alleys 160",e)}});

// ---- 160.1: החומה הרחבה ברובע היהודי (סרטון הליכה 2, הפרק "Hezekiah's Broad Wall"; תמונת Mapillary 2014; ויקיפדיה לפי חפירות אביגד) ----
// 📜 בסרטון ובתמונת הרחוב: בור חפירה מתחת לרחוב, עם קירות תמך מאבן, מעקה מעמודי מתכת כחולים־אפורים, כבלי פלדה ומאחז נירוסטה, ובתוכו שרידי החומה: אבני שדה גסות
// ומילוי, שהחלק העליון שלהן כ־2 מ׳ מתחת לרחוב. 📜 רוחב החומה כ־7 מ׳, ונשתמרה עד גובה כ־3.3 מ׳. המקום: הצומת שמצפון־מערב לרחוב פלוגת הכותל (ויקיפדיה; תמונת Mapillary מ־‎-353,-241 שמביטה צפונה אל הבור).
// 💡 גודל הבור (12 על 12 מ׳) והכיוון המדויק של החומה בתוכו הם השלמה; בסרטון החומה חוצה את הבור באלכסון. העבודה כמו בקרדו: הבור מצויר קודם, ומסכת עומק מסתירה את פני הרחוב שמעליו.
__CITY(async function(){try{
  const cx=-353,cn=-237,H=5.6,GS={soil:[],core:[],rub:[],wall:[],light:[],iron:[],steel:[]};let mn=1e9,mx=-1e9;for(let u=-H;u<=H;u+=1)for(let v=-H;v<=H;v+=1){const y=surfY(cx+u,cn+v);mn=Math.min(mn,y);mx=Math.max(mx,y)}
  const fl=Math.round((mn-3.8)*10)/10,top=(x,n)=>surfY(x,n),r=rng(1610);
  const put=(k,geo,x,n,y,a)=>{geo=geo.index?geo.toNonIndexed():geo;if(geo.attributes.uv2)geo.deleteAttribute("uv2");const m=new THREE.Matrix4().makeRotationY(a||0);m.setPosition(x,y,-n);geo.applyMatrix4(m);GS[k].push(geo)};
  put("soil",wbox(2*H,0.3,2*H,3),cx,cn,fl-0.15);
  /* החומה: רצועה של 7 מ׳ באלכסון (💡 כ־40° מהמזרח לצפון), בנויה מאבני שדה בגבהים לא אחידים */
  const A=40*Math.PI/180,ax=Math.cos(A),an=Math.sin(A);
  /* 160.1: לא קוביות — גוף החומה נמוך ומעליו ובצדדיו אבני שדה לא סדורות (כמו בסרטון ובתמונה) */
  const inPit=(x,n)=>Math.abs(x-cx)<H-0.3&&Math.abs(n-cn)<H-0.3,hAt=d=>2.7-Math.max(0,Math.abs(d)-2.6)*1.2,stone=(x,n,y,sz)=>{const g=new THREE.IcosahedronGeometry(1,0);g.scale(sz*(0.9+r()*0.5),sz*(0.55+r()*0.3),sz*(0.8+r()*0.4));g.rotateY(r()*3.14);put("rub",g,x,n,y,0)};
  for(let u=-H;u<H;u+=0.5)for(let v=-H;v<H;v+=0.5){const x=cx+u+0.25,n=cn+v+0.25,d=-(x-cx)*an+(n-cn)*ax;if(Math.abs(d)>3.4||!inPit(x,n))continue;const h=hAt(d)-0.35;put("core",wbox(0.52,h,0.52,1),x,n,fl+h/2,0)}
  for(let u=-H;u<H;u+=0.6)for(let v=-H;v<H;v+=0.6){const x=cx+u+(r()-0.5)*0.4,n=cn+v+(r()-0.5)*0.4,d=-(x-cx)*an+(n-cn)*ax;if(Math.abs(d)>3.5||!inPit(x,n))continue;stone(x,n,fl+hAt(d)-0.2+r()*0.25,0.3+r()*0.2)}
  /* הפנים של החומה: שורות של אבנים לאורך שני הצדדים */
  [-1,1].forEach(sd=>{for(let t=-H*1.5;t<=H*1.5;t+=0.7)for(let y=0.3;y<2.4;y+=0.55){const x=cx+ax*t-an*sd*3.45,n=cn+an*t+ax*sd*3.45;if(!inPit(x,n))continue;stone(x+(r()-0.5)*0.15,n+(r()-0.5)*0.15,fl+y,0.32+r()*0.12)}});
  /* קירות תמך עד הרחוב, נדבך עליון ומעקה: עמודים כל 1.5 מ׳, שלושה כבלים ומאחז */
  const side=(x0,n0,x1,n1)=>{const L=Math.hypot(x1-x0,n1-n0),k=Math.ceil(L/1.5),a=Math.atan2(n1-n0,x1-x0);for(let i=0;i<k;i++){const t=(i+0.5)/k,x=x0+(x1-x0)*t,n=n0+(n1-n0)*t,tp=top(x,n),len=L/k+0.02;
      put("wall",wbox(len,tp-fl+0.3,0.6,3),x,n,(tp+fl)/2+0.15,a);put("light",wbox(len,0.25,0.8,3),x,n,tp+0.42,a);
      put("iron",wbox(0.08,1.0,0.08,1),x,n,tp+1.05,a);put("steel",wbox(len,0.05,0.07,1),x,n,tp+1.56,a);[0.85,1.1,1.35].forEach(h=>put("steel",wbox(len,0.012,0.012,1),x,n,tp+h,a));
      cwAdd(x,n,a,len,0.6,tp-4,tp+1.6)}};
  const c=[[cx-H,cn-H],[cx+H,cn-H],[cx+H,cn+H],[cx-H,cn+H]];for(let i=0;i<4;i++)side(c[i][0],c[i][1],c[(i+1)%4][0],c[(i+1)%4][1]);
  const MAT={soil:new THREE.MeshStandardMaterial({color:0x9a8466,roughness:1}),core:new THREE.MeshStandardMaterial({color:0x8f8470,roughness:1}),rub:new THREE.MeshStandardMaterial({color:0xa09276,roughness:1,flatShading:true}),wall:M.stone||M.stoneL,light:M.stoneL,iron:new THREE.MeshStandardMaterial({color:0x34465a,metalness:0.5,roughness:0.5}),steel:new THREE.MeshStandardMaterial({color:0xd6d9dc,metalness:0.85,roughness:0.25})};
  const inf={n:"החומה הרחבה",r:"נחמיה ג, ח; חפירות נחמן אביגד ברובע היהודי (ויקיפדיה); סרטון הליכה בעיר העתיקה (2025); תמונת רחוב Mapillary",t:"📜 \"ויעזבו ירושלם עד החומה הרחבה\" (נחמיה ג, ח). 📜 חומת עיר מימי בית ראשון שנחשפה ברובע היהודי: רוחבה כ־7 מ׳, ונשתמרה עד גובה כ־3.3 מ׳. 📜 היום רואים אותה בבור חפירה מתחת לרחוב, עם מעקה מסביב. 💡 גודל הבור והכיוון המדויק של החומה בתוכו הם השלמה."};
  Object.keys(GS).forEach(k=>{if(!GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MAT[k]);m.renderOrder=-2;m.castShadow=k!=="soil";m.receiveShadow=true;m.userData=inf;WG.add(m);PICK.push(m)});
  {const nu=8,pos=[],idx=[];for(let j=0;j<=nu;j++)for(let i=0;i<=nu;i++){const x=cx-H+0.3+(2*H-0.6)*i/nu,n=cn-H+0.3+(2*H-0.6)*j/nu;pos.push(x,top(x,n)+0.32,-n)}
    for(let j=0;j<nu;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c2=a+nu+1,d=c2+1;idx.push(a,c2,b,b,c2,d)}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);
    const mk=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,side:THREE.DoubleSide}));mk.renderOrder=-1;mk.name="broadWallMask";mk.frustumCulled=false;WG.add(mk)}
  window.__BW={floor:fl,top:mx};
}catch(e){console.warn("broad wall",e)}});

// ---- 160.2 (סרטון הליכה 1, הפרקים של שער שכם, שער הפרחים ושער האריות): צמחים בחומה ומעקה עם ערוגה סביב הרחבה של שער שכם ----
// 📜 בסרטון: בין אבני החומה, בעיקר בחלק התחתון ובצד החיצוני, צומחים שיחים ירוקים קטנים (כמו צלף), ומעל הרחבה המדורגת של שער שכם יש מעקה מתכת ולאורכו ערוגת פרחים.
// 💡 המקום של כל שיח הוא השלמה לפי הצפיפות שבסרטון.
__CITY(async function(){try{
  const r=rng(1620),TU=[],d=new THREE.Object3D(),W=WALL_LINE,gaps=[[GATES.dung,8]].concat(WGAPS.map(q=>[q[0],q[1]+6]));
  for(let i=0;i<W.length-1;i++){const a=W[i],b=W[i+1],dx=b[0]-a[0],dn=b[1]-a[1],L=Math.hypot(dx,dn);if(L<0.5)continue;const ux=dx/L,un=dn/L,lx=-un,ln=ux;
    for(let s=1;s<L;s+=2.2){const x=a[0]+ux*s,n=a[1]+un*s;if(nearEdge(x,n,MOUNT)[0]<8||gaps.some(([g,h])=>Math.hypot(g[0]-x,g[1]-n)<h))continue;
      const out=((x+380)*lx+n*ln)>0?1:-1,lo=Math.min(H(x,n),H(x+lx*4,n+ln*4),H(x-lx*4,n-ln*4)),top=H(x,n)+11;
      [[out,0.42],[-out,0.12]].forEach(([sd,p])=>{if(r()>p)return;const k=1+(r()<0.4?1:0);for(let j=0;j<k;j++){const g=Math.max(lo,H(x+lx*sd*3,n+ln*sd*3)),y=g+0.6+Math.pow(r(),1.6)*Math.max(1,top-g-1.5),sz=0.25+r()*0.35;
        TU.push([x+lx*sd*(1.82+sz*0.3)+ux*(r()-0.5)*1.6,y,n+ln*sd*(1.82+sz*0.3)+un*(r()-0.5)*1.6,sz])}})}}
  if(TU.length){const g=new THREE.IcosahedronGeometry(1,0),m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({color:0x5a7636,roughness:0.95,flatShading:true}),TU.length),c=new THREE.Color();
    TU.forEach((q,i)=>{d.position.set(q[0],q[1],-q[2]);d.rotation.set(r()*0.5,r()*6.28,0);d.scale.set(q[3]*1.3,q[3]*0.8,q[3]*1.2);d.updateMatrix();m.setMatrixAt(i,d.matrix);m.setColorAt(i,c.setHex([0x5a7636,0x6b8a40,0x4d6a30,0x7a8f4a][i%4]))});
    m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;
    m.userData={n:"צמחים בין אבני החומה",r:"סרטון הליכה בעיר העתיקה (2025)",t:"📜 בין אבני החומה צומחים שיחים קטנים, כמו בכל החומות הישנות בירושלים. 💡 המקום של כל שיח הוא השלמה."};WG.add(m);PICK.push(m)}
  /* מעקה וערוגה בשפת הרחבה המדורגת של שער שכם: אותו חישוב מקום כמו gateTower */
  {let best=[1e9,0,0,0];for(let i=1;i<W.length;i++){const a=W[i-1],b=W[i],dx=b[0]-a[0],dn=b[1]-a[1],l2=dx*dx+dn*dn||1,t=Math.max(0,Math.min(1,((-467-a[0])*dx+(418-a[1])*dn)/l2)),dd=Math.hypot(a[0]+dx*t+467,a[1]+dn*t-418);if(dd<best[0])best=[dd,Math.atan2(dn,dx),a[0]+dx*t,a[1]+dn*t]}
    const rot=best[1],gx=best[2],gn=best[3],lx=-Math.sin(rot),ln=Math.cos(rot),out=((gx+380)*lx+gn*ln)>0?1:-1,off=(x,n,a,b)=>[x+Math.cos(rot)*a-Math.sin(rot)*b,n+Math.sin(rot)*a+Math.cos(rot)*b];
    let hi=-1e9;[[-1,-1],[1,-1],[1,1],[-1,1],[0,0]].forEach(q=>{const p=off(gx,gn,q[0]*7.5,q[1]*5.5);hi=Math.max(hi,H(p[0],p[1]),TY(p[0],p[1]))});
    const c=off(gx,gn,0,out*6.5),nOut=rot+out*Math.PI/2,R=7+7*2.4+0.35,yTop=hi-1.2+7*0.42+1.2,P=[],BED=[],FL=[];
    for(let k=0;k<=40;k++){const ph=nOut-Math.PI/2+Math.PI*k/40;if(Math.abs(ph-nOut)<0.2)continue;const x=c[0]+Math.cos(ph)*R,n=c[1]+Math.sin(ph)*R,y=Math.max(yTop,surfY(x,n));P.push([x,y,n,ph]);
      const xb=c[0]+Math.cos(ph)*(R+0.8),nb=c[1]+Math.sin(ph)*(R+0.8);BED.push([xb,Math.max(yTop,surfY(xb,nb)),nb,ph]);if(k%1===0)FL.push([xb+(r()-0.5)*0.5,Math.max(yTop,surfY(xb,nb))+0.45,nb+(r()-0.5)*0.5])}
    const GS={iron:[],bed:[],soil:[]},put=(k,geo,x,y,n,a)=>{geo=geo.index?geo.toNonIndexed():geo;if(geo.attributes.uv2)geo.deleteAttribute("uv2");const m=new THREE.Matrix4().makeRotationY(a||0);m.setPosition(x,y,-n);geo.applyMatrix4(m);GS[k].push(geo)},seg=2*Math.PI*R/80+0.05;
    P.forEach(([x,y,n,ph])=>{const a=ph+Math.PI/2;put("iron",wbox(0.06,1.0,0.06,1),x,n?y+0.5:y,n,a);put("iron",wbox(0.05,0.05,seg,1),x,y+1.0,n,ph);put("iron",wbox(0.03,0.03,seg,1),x,y+0.5,n,ph)});
    BED.forEach(([x,y,n,ph])=>{put("bed",wbox(0.9,0.35,seg,2),x,y+0.17,n,ph);put("soil",wbox(0.7,0.06,seg,1),x,y+0.36,n,ph)});
    const MT={iron:new THREE.MeshStandardMaterial({color:0x5b6066,metalness:0.6,roughness:0.45}),bed:M.stoneL,soil:new THREE.MeshStandardMaterial({color:0x5c4a36,roughness:1})},inf={n:"שער שכם — המעקה והערוגה",r:"סרטון הליכה בעיר העתיקה (2025)",t:"📜 מעל הרחבה המדורגת שלפני שער שכם יש מעקה מתכת, ולאורכו ערוגת פרחים, כמו היום. 💡 המקום של הפתחים במעקה הוא השלמה."};
    Object.keys(GS).forEach(k=>{if(!GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MT[k]);m.receiveShadow=true;m.userData=inf;WG.add(m);PICK.push(m)});
    if(FL.length){const fm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.28,0),new THREE.MeshStandardMaterial({roughness:0.9,flatShading:true}),FL.length),cc=new THREE.Color();FL.forEach((q,i)=>{d.position.set(q[0],q[1],-q[2]);d.rotation.set(0,r()*6,0);d.scale.set(1,0.8,1);d.updateMatrix();fm.setMatrixAt(i,d.matrix);fm.setColorAt(i,cc.setHex([0xd9b23a,0xe0d64f,0x5e8a3a,0xc9483a][i%4]))});fm.instanceMatrix.needsUpdate=true;fm.instanceColor.needsUpdate=true;fm.frustumCulled=false;fm.userData=inf;WG.add(fm);PICK.push(fm)}}
  window.__WALLPL=TU.length;
}catch(e){console.warn("walls 160.2",e)}});
// ---- 160.3 · הכותל הקטן: קטע של הכותל המערבי של הר הבית בסוף רחוב שער הברזל ----
__CITY(async function(){try{
  const d=new THREE.Object3D(),r=rng(16003),X0=-127,N0=44;
  let best=[1e9];for(let i=0;i<MOUNT.length;i++){const a=MOUNT[i],b=MOUNT[(i+1)%MOUNT.length],dx=b[0]-a[0],dn=b[1]-a[1],l2=dx*dx+dn*dn||1,t=Math.max(0,Math.min(1,((X0-a[0])*dx+(N0-a[1])*dn)/l2)),px=a[0]+dx*t,pn=a[1]+dn*t,e=Math.hypot(px-X0,pn-N0);if(e<best[0])best=[e,px,pn,Math.atan2(dn,dx)]}
  const wa=best[3],fx=Math.cos(wa),fn=Math.sin(wa);let ox=-fn,on=fx;if(inPoly(best[1]+ox*3,best[2]+on*3,MOUNT)){ox=-ox;on=-on}
  const P=(al,nn)=>[best[1]+fx*al+ox*nn,best[2]+fn*al+on*nn],LEN=9,DEEP=4.2;
  // the floor of the small court: flat, at the highest ground under it, with a stone pad down to the lowest
  let hi=-1e9,lo=1e9;for(let a=-LEN/2;a<=LEN/2;a+=1.5)for(let b=0.3;b<=DEEP;b+=1){const p=P(a,b),y=surfY(p[0],p[1]);hi=Math.max(hi,y);lo=Math.min(lo,y)}
  const y0=hi+0.06,top=Math.max(y0+1.6,1.0),GS={ash:[],boss:[],pave:[]},col=[];
  const put=(k,w,h,dp,al,nn,y)=>{const g=wbox(w,h,dp,1);const geo=g.index?g.toNonIndexed():g;if(geo.attributes.uv2)geo.deleteAttribute("uv2");const p=P(al,nn),m=new THREE.Matrix4().makeRotationY(wa);m.setPosition(p[0],y,-p[1]);geo.applyMatrix4(m);GS[k].push(geo)};
  // Herodian ashlars: long courses about a metre high, each stone with a flat drafted margin round a slightly raised boss
  let y=y0-0.4,row=0;while(y<top-0.3){const ch=Math.min(0.95+r()*0.3,top-y);let a=-LEN/2-(row%2?r()*1.5:0);
    while(a<LEN/2){const L=Math.min(2.2+r()*3.2,LEN/2-a+0.01),c0=Math.max(a,-LEN/2),c1=Math.min(a+L,LEN/2),w=c1-c0;if(w>0.4){const mid=(c0+c1)/2;put("ash",w-0.03,ch-0.03,0.5,mid,0.2,y+ch/2);if(w>0.9&&ch>0.6)put("boss",w-0.32,ch-0.3,0.08,mid,0.47,y+ch/2)}a+=L}
    y+=ch;row++}
  put("pave",LEN+1.2,y0-lo+0.6,DEEP,0,DEEP/2+0.45,(y0+lo-0.6)/2);
  // low stone side walls of the court, open towards the street
  [-1,1].forEach(s=>put("ash",0.5,1.1,DEEP,s*(LEN/2+0.35),DEEP/2+0.45,y0+0.55));
  const MT={ash:new THREE.MeshStandardMaterial({color:0xe6cf9c,roughness:0.95,emissive:0x2a2010}),boss:new THREE.MeshStandardMaterial({color:0xf0dcae,roughness:0.9,emissive:0x2a2010}),pave:M.stoneL||M.stone},
    inf={n:"הכותל הקטן",r:"נחמיה ג; מידות א, ג; תמונות Mapillary (2023)",t:"📜 קטע קצר של הכותל המערבי של הר הבית, בסוף רחוב שער הברזל, ליד השער. 📜 רואים בו אבנים גדולות מימי בית שני, עם שוליים מסותתים סביב בליטה במרכז, כמו בכותל ליד הרחבה הגדולה. 📜 היום מתפללים כאן בחצר קטנה בין הבתים. 💡 אורך הקטע (כ־9 מ׳), מספר השורות והגובה של החצר הם השלמה לפי תמונות."};
  Object.keys(GS).forEach(k=>{if(!GS[k].length)return;const mg=THREE.BufferGeometryUtils.mergeBufferGeometries(GS[k],false);if(!mg)return;const m=new THREE.Mesh(mg,MT[k]);m.castShadow=k!=="pave";m.receiveShadow=true;m.userData=inf;WG.add(m);PICK.push(m)});
  window.__KK={x:best[1],n:best[2],y0,top,stones:GS.ash.length};
}catch(e){console.warn("kotel katan 160.3",e)}});
// ---- 161.0 · מדרגות ברחובות המדרון של העיר העתיקה (לפי סרטוני ההליכה ו־Mapillary) ----
// 📜 בסמטאות התלולות (רחוב השלשלת, רחוב הנוצרים, סמטאות הרובע היהודי ועוד) הרחוב יורד במדרגות רחבות ונמוכות. 💡 המקום של כל מדרגה מחושב מהשיפוע.
__CITY(async function(){try{
  let RUN=0;const d=new THREE.Object3D(),ST=[],nearD=(x,n)=>{for(let i=0;i<DAVID_ST.length;i++){const q=DAVID_ST[i];if(Math.abs(q[0]-x)<6&&Math.abs(q[1]-n)<6)return true}return false};
  ROADS.forEach(rd=>{if(rd.c!==4||rd.w>6)return;const W=Math.max(2,Math.min(rd.w,4.5));let lastY=null,prev=[];RUN++;
    for(let i=0;i<rd.p.length-1;i++){const a=rd.p[i],b=rd.p[i+1],dx=b[0]-a[0],dn=b[1]-a[1],len=Math.hypot(dx,dn);if(len<1e-3)continue;const ux=dx/len,un=dn/len,ang=Math.atan2(dn,dx);
      for(let s=0;s<len;s+=0.5){const x=a[0]+ux*s,n=a[1]+un*s;if(!inPoly(x,n,OLD)||inPoly(x,n,MOUNT)||nearD(x,n)){lastY=null;prev=[];RUN++;continue}
        const g=surfY(x,n);prev.push(g);if(prev.length>8)prev.shift();
        /* רק במקום שהרחוב באמת תלול: יותר מ־7% על פני 4 מ׳ */const steep=prev.length===8&&Math.abs(prev[0]-prev[7])/3.5>0.07;
        if(lastY===null||!steep){if(lastY!==null&&!steep)RUN++;lastY=g;continue}
        const dh=lastY-g;if(Math.abs(dh)>=0.15){ST.push([x,(lastY+g)/2,n,ang,0.34,Math.abs(dh),W,RUN,Math.max(lastY,g)]);lastY=g}}}});
  if(ST.length){const m=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),M.pave||M.stoneL,ST.length);ST.forEach((q,i)=>{d.position.set(q[0],q[1],-q[2]);d.rotation.set(0,q[3],0);d.scale.set(q[4],q[5],q[6]);d.updateMatrix();m.setMatrixAt(i,d.matrix)});
    m.instanceMatrix.needsUpdate=true;m.receiveShadow=true;m.frustumCulled=false;m.userData={n:"מדרגות בסמטה",r:"סרטוני הליכה בעיר העתיקה; תמונות Mapillary",t:"📜 בסמטאות התלולות של העיר העתיקה הרחוב יורד במדרגות רחבות ונמוכות, כמו ברחוב דוד. 💡 המקום של כל מדרגה מחושב מהשיפוע של הרחוב במודל."};WG.add(m);PICK.push(m)}
  window.__STEPS=ST.length;window.__STEPS_P=ST.filter((_,i)=>i%250===0).map(q=>[Math.round(q[0]),Math.round(q[2]),+q[3].toFixed(2)]);

  /* 162.6 (סרטון 2, הדרך מהקרדו הקטן אל המדרגות הדרומיות; סרטון 1): 📜 לאורך גרמי המדרגות בסמטאות הרובע היהודי יש מאחז מתכת ליד הקיר.
     💡 צד המאחז והמקום של כל עמוד הם השלמה */
  {const RU=new Map();ST.forEach(q=>{if(!RU.has(q[7]))RU.set(q[7],[]);RU.get(q[7]).push(q)});const PO=[],RL=[],up=new THREE.Vector3(0,1,0);
    const JQ=(x,n)=>x>-480&&x<-130&&n<-150&&n>-480;/* רק ברובע היהודי, כמו בסרטון */
    RU.forEach(L=>{if(L.length<4||!JQ(L[0][0],L[0][2]))return;const W=L[0][6],side=W/2-0.22;
      const P=L.map(q=>{const c=Math.cos(q[3]),sn=Math.sin(q[3]);return[q[0]-sn*side,q[8]+0.9,q[2]+c*side]});
      /* קצה עליון ותחתון: עמוד בכל קצה ובכל 3 מדרגות */
      P.forEach((p,i)=>{if(i%3===0||i===P.length-1)PO.push([p[0],p[1],p[2]]);if(i>0){const a=P[i-1];RL.push([a,p])}})});
    if(PO.length){const pm=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03,0.03,0.9,6),new THREE.MeshStandardMaterial({color:0x3e4246,metalness:0.6,roughness:0.45}),PO.length);
      PO.forEach((p,i)=>{d.position.set(p[0],p[1]-0.45,-p[2]);d.rotation.set(0,0,0);d.scale.set(1,1,1);d.updateMatrix();pm.setMatrixAt(i,d.matrix)});
      const rg=new THREE.CylinderGeometry(0.025,0.025,1,6);rg.translate(0,0.5,0);rg.rotateX(Math.PI/2);const rm=new THREE.InstancedMesh(rg,pm.material,RL.length),A=new THREE.Vector3(),B=new THREE.Vector3();
      RL.forEach(([a,b],i)=>{A.set(a[0],a[1],-a[2]);B.set(b[0],b[1],-b[2]);d.position.copy(A);d.scale.set(1,1,1);d.up.copy(up);d.lookAt(B);d.scale.set(1,1,A.distanceTo(B));d.updateMatrix();rm.setMatrixAt(i,d.matrix)});
      const inf={n:"מאחז במדרגות",r:"סרטוני הליכה בעיר העתיקה (2025)",t:"📜 לאורך גרמי המדרגות בסמטאות הרובע היהודי יש מאחז מתכת ליד הקיר, כמו בסרטון. 💡 הצד של המאחז והמקום של כל עמוד הם השלמה."};
      [pm,rm].forEach(m=>{m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;m.castShadow=false;m.userData=inf;WG.add(m);PICK.push(m)});window.__RAILS={posts:PO.length,rails:RL.length}}}
}catch(e){console.warn("alley steps 161.0",e)}});
// ---- 161.2 · כיפות קטנות על הגגות של העיר העתיקה (כמו שרואים מטיילת הגגות בסרטון 2 ובתמונות) ----
__CITY(async function(){try{
  const r=rng(16102),seen=new Set(),D=[],d=new THREE.Object3D();
  const edge=(x,n,p)=>{let m=1e9;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dn=b[1]-a[1],l2=dx*dx+dn*dn||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(n-a[1])*dn)/l2));m=Math.min(m,Math.hypot(a[0]+dx*t-x,a[1]+dn*t-n))}return m};
  CB.b.forEach(L=>L.forEach(o=>{if(seen.has(o))return;seen.add(o);const p=o.p;if(!p||p.length<3)return;
    let cx=0,cn=0;p.forEach(q=>{cx+=q[0];cn+=q[1]});cx/=p.length;cn/=p.length;if(!inPoly(cx,cn,OLD)||inPoly(cx,cn,MOUNT))return;
    const area=(o.xb-o.xa)*(o.nb-o.na);if(area<45||r()>0.55)return;
    const tries=area>220?3:area>110?2:1;for(let k=0;k<tries;k++){const x=k?o.xa+r()*(o.xb-o.xa):cx,n=k?o.na+r()*(o.nb-o.na):cn;if(!inPoly(x,n,p))continue;
      const e=edge(x,n,p),R=Math.min(2.0,e-0.6);if(R<1.1)continue;if(D.some(q=>Math.hypot(q[0]-x,q[2]-n)<q[3]+R+0.8))continue;D.push([x,o.y1,n,R])}}));
  if(D.length){const cap=new THREE.SphereGeometry(1,14,7,0,Math.PI*2,0,Math.PI/2),drum=new THREE.CylinderGeometry(1,1,1,14),
      mat=new THREE.MeshStandardMaterial({color:0xd8d1c1,roughness:0.95}),info={n:"כיפות על הגגות",r:"סרטון סיור בעיר העתיקה; תמונות",t:"📜 רוב הבתים הישנים בעיר העתיקה מקורים בקמרונות אבן, ועל הגג רואים כיפות קטנות ולבנות. 💡 המקום והגודל של כל כיפה הם השלמה."};
    const mc=new THREE.InstancedMesh(cap,mat,D.length),md=new THREE.InstancedMesh(drum,mat,D.length);
    D.forEach((q,i)=>{d.rotation.set(0,0,0);d.position.set(q[0],q[1]+0.35,-q[2]);d.scale.set(q[3],q[3]*0.62,q[3]);d.updateMatrix();mc.setMatrixAt(i,d.matrix);d.position.set(q[0],q[1]+0.175,-q[2]);d.scale.set(q[3]+0.08,0.35,q[3]+0.08);d.updateMatrix();md.setMatrixAt(i,d.matrix)});
    [mc,md].forEach(m=>{m.instanceMatrix.needsUpdate=true;m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;m.userData=info;WG.add(m);PICK.push(m)})}
  window.__DOMES=D.length;
}catch(e){console.warn("roof domes 161.2",e)}});
// ---- 162.2 (סרטון הליכה 1, הרובע המוסלמי והנוצרי): מרפסות סגורות בסורג וצמחי בוגנוויליה על הקירות ----
// 📜 בסרטון: מעל הסמטאות בולטות מרפסות קטנות וסגורות בסורג מתכת (ירוק, אפור), ועל חלק מהקירות מטפס צמח בוגנוויליה עם פרחים סגולים־ורודים.
__CITY(async function(){try{
  const inB=(x,n)=>{const L=CB.b.get(cbK(Math.floor(x/CB.st),Math.floor(n/CB.st)));if(!L)return false;for(const o of L){if(x<o.xa||x>o.xb||n<o.na||n>o.nb)continue;if(inPoly(x,n,o.p))return true}return false};
  const r=rng(16202),BX=[],BF=[],BG=[],VN=[],FL=[],d=new THREE.Object3D(),seen=new Set();
  ROADS.forEach(rd=>{if(rd.c!==4||rd.w>6)return;let acc=0,nb=10+r()*20,nv=20+r()*30;
    for(let i=0;i<rd.p.length-1;i++){const a=rd.p[i],b=rd.p[i+1],dx=b[0]-a[0],dn=b[1]-a[1],L=Math.hypot(dx,dn);if(L<0.01)continue;const ux=dx/L,un=dn/L,px=-un,pn=ux;
      for(let s=0;s<L;s+=1.5){acc+=1.5;const x=a[0]+ux*s,n=a[1]+un*s;if(!inPoly(x,n,OLD)||inPoly(x,n,MOUNT)||n<=-128)continue;
        const want=acc>=nb?"b":acc>=nv?"v":null;if(!want)continue;const sd=r()<0.5?1:-1;let dd=-1;for(let q=0.4;q<=rd.w/2+2.5;q+=0.25)if(inB(x+px*q*sd,n+pn*q*sd)){dd=q;break}if(dd<0)continue;
        const fx=x+px*sd*dd,fn=n+pn*sd*dd,k=Math.round(fx/4)+"_"+Math.round(fn/4);if(seen.has(k))continue;
        if(!inB(fx+px*sd*0.25+ux*1.2,fn+pn*sd*0.25+un*1.2)||!inB(fx+px*sd*0.25-ux*1.2,fn+pn*sd*0.25-un*1.2))continue;seen.add(k);
        const ang=Math.atan2(pn*sd,px*sd),g=surfY(x,n),top=bldTop(fx+px*sd*0.6,fn+pn*sd*0.6);if(top<g+5.5)continue;
        const O=(o,al,h)=>[fx-px*sd*o+ux*al,h,fn-pn*sd*o+un*al];
        if(want==="b"){nb=acc+25+r()*25;if(rd.w<2.4)continue;const y=g+4.3+r()*0.6,W=1.4+r()*0.6,c=[0x3d6b4f,0x5a6066,0x2f5f6a,0x6b6a5c][Math.floor(r()*4)];
          let p=O(0.38,0,y);BX.push([p[0],p[1],p[2],ang,0.72,1.5,W,c]);p=O(0.38,0,y-0.85);BF.push([p[0],p[1],p[2],ang,0.85,0.2,W+0.2]);p=O(0.38,0,y+0.85);BF.push([p[0],p[1],p[2],ang,0.85,0.2,W+0.2]);
          for(let t=-W/2+0.12;t<W/2;t+=0.16){p=O(0.76,t,y);BG.push([p[0],p[1],p[2],ang,0.03,1.45,0.03])}}
        else{nv=acc+35+r()*40;if(r()<0.4)continue;const h0=g+2.2+r()*1.2,h1=Math.min(top-0.3,g+5.5+r()*1.5);for(let t=0;t<22;t++){const al=(r()-0.5)*2.4,hh=h0+r()*(h1-h0),p=O(0.12,al,hh),sz=0.16+r()*0.2;VN.push([p[0],p[1],p[2],sz]);if(r()<0.75){const q=O(0.22,al+(r()-0.5)*0.4,hh+(r()-0.5)*0.4);FL.push([q[0],q[1],q[2],sz*0.75])}}
          {const p=O(0.1,0,(g+h0)/2);BG.push([p[0],p[1],p[2],ang,0.08,h0-g,0.08])}}}}});
  const INFO={n:"מרפסות וצמחים בסמטה",r:"סרטון הליכה בעיר העתיקה (2025); תמונות Mapillary",t:"📜 מעל הסמטאות של הרובע המוסלמי והנוצרי בולטות מרפסות קטנות וסגורות בסורג מתכת, ועל חלק מהקירות מטפס צמח בוגנוויליה עם פרחים סגולים־ורודים. 💡 המקום של כל מרפסת וכל צמח הוא השלמה."},col=new THREE.Color();
  const put=(list,mat,geo,colr,blob)=>{if(!list.length)return;const m=new THREE.InstancedMesh(geo||new THREE.BoxGeometry(1,1,1),mat,list.length);
    list.forEach((q,i)=>{d.position.set(q[0],q[1],-q[2]);if(blob){d.rotation.set(i*0.7,i*1.3,0);d.scale.set(q[3],q[3]*0.8,q[3])}else{d.rotation.set(0,q[3],0);d.scale.set(q[4],q[5],q[6])}d.updateMatrix();m.setMatrixAt(i,d.matrix);if(colr)m.setColorAt(i,col.setHex(typeof colr==="function"?colr(q,i):q[7]))});
    m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.frustumCulled=false;m.receiveShadow=true;m.userData=INFO;WG.add(m);PICK.push(m)};
  put(BX,new THREE.MeshStandardMaterial({roughness:0.7,metalness:0.2}),null,true);put(BF,M.stoneL||M.stone);put(BG,new THREE.MeshStandardMaterial({color:0x2a2c2e,metalness:0.6,roughness:0.5}));
  const ico=new THREE.IcosahedronGeometry(1,0);put(VN,new THREE.MeshStandardMaterial({roughness:0.95,flatShading:true}),ico,(q,i)=>[0x3f6b2e,0x4f7a36,0x355e28][i%3],true);
  put(FL,new THREE.MeshStandardMaterial({roughness:0.9,flatShading:true}),ico,(q,i)=>[0xb0306e,0xc23a85,0x9a2f7a,0xd0508f][i%4],true);
  window.__BALC={b:BX.length,v:VN.length,vp:VN.filter((_,i)=>i%400===5).map(q=>[Math.round(q[0]),Math.round(q[2])])};
}catch(e){console.warn("balconies 162.2",e)}});
// ---- 162.4 (סרטון הליכה 1, מהדקה 4 עד 15, ותמונות רחוב של Mapillary 2018–2024): מדרכת אבן רחבה לאורך החומה הצפונית מבחוץ ----
// 📜 בסרטון ובתמונות: בין החומה לכביש יש מדרכה רחבה מאבן בהירה, משער שכם ועד הפינה הצפונית־מזרחית ומשם דרומה אל שער האריות.
// 📜 במקומות מסוימים יוצא סלע טבעי ליד יסוד החומה, ולאורך המדרכה עומדים עצים צעירים. בדגם היה שם רק אדמה אפורה.
// 💡 הרוחב נקבע לפי המרחק לכביש שבמפה, והמקום המדויק של כל עץ ושל כל סלע הוא השלמה.
__CITY(async function(){try{
  const r=rng(16240),W=WALL_LINE,d=new THREE.Object3D();
  const inArea=(x,n)=>(n>380&&x>-470&&x<140)||(x>100&&n>330&&n<640);
  const gaps=[[GATES.damascus,24],[GATES.herod,9],[GATES.lions,12]];
  const CR=[];ROADS.forEach(rd=>{if(!rd.p)return;for(let i=0;i<rd.p.length-1;i++){const a=rd.p[i],b=rd.p[i+1];if(Math.max(a[1],b[1])<300||Math.min(a[0],b[0])>260||Math.max(a[0],b[0])<-560)continue;CR.push([a,b,rd.w/2])}});
  const dSeg=(x,n,a,b)=>{const dx=b[0]-a[0],dn=b[1]-a[1],l2=dx*dx+dn*dn||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(n-a[1])*dn)/l2));return Math.hypot(a[0]+dx*t-x,a[1]+dn*t-n)};
  /* 167.1 מהירות: הקטעים נשמרים ברשת של 20 מ׳, וכל נקודה נבדקת רק מול הקטעים שליד המשבצת שלה. אותה תשובה, בלי לעבור על כל כבישי העיר בכל נקודה */
  const CRG=new Map(),CRS=20,crK=(i,j)=>i*100003+j;CR.forEach(c=>{const[a,b,h]=c,m=h+0.5;for(let i=Math.floor((Math.min(a[0],b[0])-m)/CRS);i<=Math.floor((Math.max(a[0],b[0])+m)/CRS);i++)for(let j=Math.floor((Math.min(a[1],b[1])-m)/CRS);j<=Math.floor((Math.max(a[1],b[1])+m)/CRS);j++){const k=crK(i,j);let L=CRG.get(k);if(!L)CRG.set(k,L=[]);L.push(c)}});
  const onRoad=(x,n)=>{const L=CRG.get(crK(Math.floor(x/CRS),Math.floor(n/CRS)));if(L&&L.some(([a,b,h])=>dSeg(x,n,a,b)<h+0.5))return true;const gx=Math.floor((x-RG.x0)/RG.st),gn=Math.floor((n-RG.n0)/RG.st);if(gx<0||gn<0||gx>=RG.nx||gn>=RG.nn)return false;const k=gn*RG.nx+gx;return RG.d[k]<=0.001&&RG.c[k]>=1};/* גם מדרכה או שביל שכבר מצוירים בדגם */
  const inB=(x,n)=>{const L=CB.b.get(cbK(Math.floor(x/CB.st),Math.floor(n/CB.st)));if(!L)return false;for(const o of L){if(x<o.xa||x>o.xb||n<o.na||n>o.nb)continue;if(inPoly(x,n,o.p))return true}return false};
  const ROCKX=x=>(x>-335&&x<-175)||(x>15&&x<115);/* 📜 סלע ליד יסוד החומה בתמונות (-255,543) ו־(56,633); 💡 אורך הקטעים בקירוב */
  const gy=(x,n)=>{const t=(typeof TMESH!=="undefined"&&TMESH&&TMESH.ready)?TMESH.y(x,n):NaN;return Math.max(isNaN(t)?TY(x,n):t,H(x,n))};
  const POS=[],UV=[],IDX=[],TR=[],RK=[],CS=1,CELL=new Map(),VI=new Map();let area=0,trAcc=0,rkAcc=0;
  const key=(i,j)=>i*100003+j;
  for(let i=0;i<W.length-1;i++){const a=W[i],b=W[i+1],dx=b[0]-a[0],dn=b[1]-a[1],L=Math.hypot(dx,dn);if(L<0.5)continue;const ux=dx/L,un=dn/L;let lx=-un,ln=ux;
    const mx=(a[0]+b[0])/2,mn=(a[1]+b[1])/2;if(!inArea(mx,mn))continue;if(inPoly(mx+lx*4,mn+ln*4,OLD)){lx=-lx;ln=-ln}
    /* קטעים לאורך הקו: עצים, וסלע ליד היסוד */
    for(let s=0;s<=L;s+=1.5){const x=a[0]+ux*s,n=a[1]+un*s;if(!inArea(x,n)||gaps.some(([g,h])=>Math.hypot(g[0]-x,g[1]-n)<h))continue;const rock=ROCKX(x);
      trAcc+=1.5;if(trAcc>20+r()*14){const tx=x+lx*(rock?5.2:3.0),tn=n+ln*(rock?5.2:3.0);if(!onRoad(tx,tn)&&!onRoad(x+lx*7,n+ln*7)&&!inB(tx,tn)){trAcc=0;TR.push([tx,gy(tx,tn),tn,0.8+r()*0.5])}}
      rkAcc+=1.5;if(rock&&rkAcc>2.8){rkAcc=0;const ro=2.1+r()*1.6,rx=x+lx*ro+ux*(r()-0.5)*1.2,rn=n+ln*ro+un*(r()-0.5)*1.2;if(!onRoad(rx,rn)){const hh=Math.max(0.25,(4.3-ro)*0.3+r()*0.25);RK.push([rx,gy(rx,rn),rn,0.8+r()*0.6,hh])}}}
    /* תאים של מטר על מטר בין יסוד החומה (או הסלע) לכביש */
    const x0=Math.floor((Math.min(a[0],b[0])-10)/CS),x1=Math.ceil((Math.max(a[0],b[0])+10)/CS),n0=Math.floor((Math.min(a[1],b[1])-10)/CS),n1=Math.ceil((Math.max(a[1],b[1])+10)/CS);
    for(let gi=x0;gi<=x1;gi++)for(let gj=n0;gj<=n1;gj++){const k=key(gi,gj);if(CELL.has(k))continue;const cx=gi*CS,cn=gj*CS;
      const t=((cx-a[0])*ux+(cn-a[1])*un);if(t<-1||t>L+1)continue;const off=(cx-a[0])*lx+(cn-a[1])*ln;const o0=ROCKX(cx)?4.0:1.9;if(off<o0||off>o0+14)continue;
      if(!inArea(cx,cn)||inPoly(cx,cn,OLD)||gaps.some(([g,h])=>Math.hypot(g[0]-cx,g[1]-cn)<h))continue;CELL.set(k,[gi,gj])}}
  const vid=(gi,gj)=>{const k=key(gi,gj);let v=VI.get(k);if(v===undefined){v=POS.length/3;const x=gi*CS,n=gj*CS;POS.push(x,gy(x,n)+0.07,-n);UV.push(x/2,n/2);VI.set(k,v)}return v};
  const Q=new Set();CELL.forEach(([gi,gj],k)=>{const x=gi*CS,n=gj*CS;if(!onRoad(x,n)&&!inB(x,n))Q.add(k)});
  const done=new Set();Q.forEach(k=>{const v=CELL.get(k);for(const[di,dj]of[[0,0],[-1,0],[0,-1],[-1,-1]]){const gi=v[0]+di,gj=v[1]+dj,ck=key(gi,gj);if(done.has(ck))continue;done.add(ck);
    const c=[[gi,gj],[gi+1,gj],[gi+1,gj+1],[gi,gj+1]],f=c.map(q=>Q.has(key(q[0],q[1]))),cnt=f.filter(Boolean).length;if(cnt<3)continue;
    if(cnt===4){const[a0,a1,a2,a3]=c.map(q=>vid(q[0],q[1]));IDX.push(a0,a1,a2,a0,a2,a3);area+=CS*CS}
    else{const m=f.indexOf(false),tri=[c[(m+1)%4],c[(m+2)%4],c[(m+3)%4]].map(q=>vid(q[0],q[1]));IDX.push(tri[0],tri[1],tri[2]);area+=CS*CS/2}}});
  if(IDX.length){const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(POS,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(UV,2));g.setIndex(IDX);g.computeVertexNormals();
    const pt=cv(256,256,(c)=>{c.fillStyle="#d9cfb9";c.fillRect(0,0,256,256);const rr=rng(1624);for(let y=0;y<256;y+=32){let x=-(y/32%2)*40;while(x<256){const w=48+rr()*40;c.fillStyle=`hsl(${38+rr()*8},${18+rr()*10}%,${74+rr()*9}%)`;c.fillRect(x+2,y+2,w-4,28);x+=w}}
      c.strokeStyle="rgba(120,105,85,0.55)";c.lineWidth=2;for(let y=0;y<=256;y+=32){c.beginPath();c.moveTo(0,y);c.lineTo(256,y);c.stroke()}});
    const tx=new THREE.CanvasTexture(pt);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.anisotropy=4;
    const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tx,roughness:0.92,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;
    m.userData={n:"המדרכה שלאורך החומה הצפונית",r:"סרטון הליכה בעיר העתיקה (2025); תמונות רחוב Mapillary (2018–2024)",t:"📜 מחוץ לחומה הצפונית, משער שכם עד הפינה ומשם אל שער האריות, יש מדרכה רחבה מאבן בהירה בין החומה לכביש. 📜 במקומות מסוימים יוצא הסלע הטבעי ליד יסוד החומה, ולאורך המדרכה עומדים עצים. 💡 הרוחב לפי המרחק לכביש במפה; המקום של כל עץ וסלע הוא השלמה."};WG.add(m);PICK.push(m);
    const inf=m.userData;
    if(TR.length){const tg=new THREE.CylinderGeometry(0.09,0.14,1,6);tg.translate(0,0.5,0);const tm=new THREE.InstancedMesh(tg,new THREE.MeshStandardMaterial({color:0x6b5a45,roughness:1}),TR.length);
      const cg=new THREE.IcosahedronGeometry(1,1),cm=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({color:0x4f6b35,roughness:0.95,flatShading:true}),TR.length*2),cc=new THREE.Color();
      TR.forEach((q,i)=>{const s=q[3];d.position.set(q[0],q[1],-q[2]);d.rotation.set(0,r()*6.28,0);d.scale.set(s,2.6*s,s);d.updateMatrix();tm.setMatrixAt(i,d.matrix);
        for(let j=0;j<2;j++){d.position.set(q[0]+(r()-0.5)*0.8*s,q[1]+(2.6+0.9*j)*s,-q[2]+(r()-0.5)*0.8*s);d.scale.set((1.5-0.35*j)*s,(1.1-0.2*j)*s,(1.4-0.3*j)*s);d.updateMatrix();cm.setMatrixAt(i*2+j,d.matrix);cm.setColorAt(i*2+j,cc.setHex([0x4f6b35,0x5d7a3c,0x46602f][(i+j)%3]))}});
      [tm,cm].forEach(x=>{x.instanceMatrix.needsUpdate=true;if(x.instanceColor)x.instanceColor.needsUpdate=true;x.frustumCulled=false;x.castShadow=false;x.userData=inf;WG.add(x);PICK.push(x)})}
    if(RK.length){const rg=new THREE.DodecahedronGeometry(1,0),rm=new THREE.InstancedMesh(rg,new THREE.MeshStandardMaterial({roughness:1,flatShading:true,emissive:0x2e2416}),RK.length),cc=new THREE.Color();
      RK.forEach((q,i)=>{d.position.set(q[0],q[1]+q[4]*0.2,-q[2]);d.rotation.set(r()*0.3,r()*6.28,r()*0.3);d.scale.set(q[3]*1.4,q[4],q[3]*1.1);d.updateMatrix();rm.setMatrixAt(i,d.matrix);rm.setColorAt(i,cc.setHex([0xe3d6b6,0xd8c9a6,0xe8dcc0,0xcfbf9c][i%4]))});
      rm.instanceMatrix.needsUpdate=true;rm.instanceColor.needsUpdate=true;rm.frustumCulled=false;rm.receiveShadow=true;rm.userData=inf;WG.add(rm);PICK.push(rm)}}
  window.__NWALK={area:Math.round(area),trees:TR.length,rocks:RK.length};
}catch(e){console.warn("north wall walk 162.4",e)}});
