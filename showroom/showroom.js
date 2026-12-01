/* 154.0 · חדר הכלים — תצוגה מקרוב של כלי המקדש ובגדי הכהונה.
   הקובץ נטען רק כשלוחצים על הכפתור "כלים" (64-shell-ui), ולכן אינו מוסיף דבר לטעינת האתר או לתקציב הציור.
   כשהחדר פתוח, הציור של המודל הגדול עוצר (window.__SHOWROOM, 54-loop-labels). ביציאה הכל משתחרר.
   יחידת המידה כאן: טפח אחד = יחידה אחת. תוכנית: showroom-154/תוכנית-חדר-הכלים-154.md בקבצי הפרויקט.
   📜 מפורש · ⚖ הלכה · 💡 הצעה. כל מקור עם קישור ישיר לספריא. */
(function(){
"use strict";
if(window.TempleShowroom)return;
const T=THREE;
const SF=r=>"https://www.sefaria.org/"+r.replace(/ /g,"_").replace(/,/g,"%2C")+"?lang=he";
const BH="Mishneh_Torah, The_Chosen_Temple.",KM="Mishneh_Torah, Vessels_of_the_Sanctuary_and_Those_who_Serve_Therein.",TM="Mishneh_Torah, Daily_Offerings_and_Additional_Offerings.";

/* ---------- materials ---------- */
const MAT={};
function mats(){const NM={envMapIntensity:0.45};
  MAT.gold=new T.MeshStandardMaterial({color:0xE2B254,metalness:1,roughness:0.24});
  MAT.goldD=new T.MeshStandardMaterial({color:0xC99A3E,metalness:1,roughness:0.34});
  MAT.flame=new T.MeshBasicMaterial({color:0xFFC46B,transparent:true,opacity:0.92,depthWrite:false});
  MAT.stone=new T.MeshStandardMaterial({...NM,color:0xD9CDB4,metalness:0,roughness:0.75});
  MAT.marble=new T.MeshStandardMaterial({...NM,color:0xEDE6D8,metalness:0,roughness:0.45});
  MAT.wood=new T.MeshStandardMaterial({...NM,color:0x8A5A32,metalness:0,roughness:0.7});
  MAT.bread=new T.MeshStandardMaterial({...NM,color:0xD9A866,metalness:0,roughness:0.85});
  MAT.incense=new T.MeshStandardMaterial({...NM,color:0xF4F0E4,metalness:0,roughness:0.95});
  MAT.coal=new T.MeshStandardMaterial({color:0x2a1a12,emissive:0x8a2a08,emissiveIntensity:0.6,roughness:0.9});
  MAT.plinth=new T.MeshStandardMaterial({color:0x221F1A,metalness:0,roughness:0.7,envMapIntensity:0.25});
  MAT.body=new T.MeshStandardMaterial({...NM,color:0x9C9282,metalness:0,roughness:0.55});
  MAT.hair=new T.MeshStandardMaterial({color:0x3a2c20,roughness:0.9});
  MAT.linen=new T.MeshStandardMaterial({...NM,color:0xF7F3EA,roughness:0.92,map:checkTex()});
  MAT.linenP=new T.MeshStandardMaterial({...NM,color:0xF7F3EA,roughness:0.95,side:T.DoubleSide});
  MAT.techelet=new T.MeshStandardMaterial({...NM,color:0x1C3480,roughness:0.85,side:T.DoubleSide});
  MAT.argaman=new T.MeshStandardMaterial({...NM,color:0x8E2A4C,roughness:0.8});
  MAT.shani=new T.MeshStandardMaterial({...NM,color:0xB3231E,roughness:0.8});
  MAT.weave=new T.MeshStandardMaterial({color:0xffffff,roughness:0.6,metalness:0.25,map:stripeTex(["#D6A43E","#2F4F9E","#8E2A4C","#B3231E","#F4EFE2"],5),side:T.DoubleSide});
  MAT.avnetK=new T.MeshStandardMaterial({...NM,color:0xffffff,roughness:0.85,map:stripeTex(["#F4EFE2","#1C3480","#F4EFE2","#8E2A4C","#F4EFE2","#B3231E"],6)});
  MAT.avnetB=new T.MeshStandardMaterial({...NM,color:0xF7F3EA,roughness:0.92});
}
function canvasTex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;draw(c.getContext("2d"),w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
// ⚖ "משבצות — בתים בתים כמו בית הכוסות" (כלי המקדש ח, טז). 💡 גודל הבתים.
function checkTex(){const t=canvasTex(128,128,(g,w,h)=>{g.fillStyle="#fbf8f1";g.fillRect(0,0,w,h);g.strokeStyle="#ddd5c4";g.lineWidth=3;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,h);g.stroke();g.beginPath();g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke()}g.fillStyle="#efe9dc";for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.beginPath();g.arc(i*32+16,j*32+16,7,0,7);g.fill()}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(14,10);return t}
function stripeTex(cols,rep){const t=canvasTex(8,cols.length*8,(g,w,h)=>{cols.forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*8,w,8)})});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,rep);t.magFilter=T.NearestFilter;return t}

/* ---------- geometry helpers ---------- */
const V2=(x,y)=>new T.Vector2(x,y);
function lathe(pts,seg,ps,pl){return new T.LatheGeometry(pts.map(p=>V2(p[0],p[1])),seg||24,ps||0,pl==null?Math.PI*2:pl)}
// soft folds on cloth (💡 for looks only)
function folds(geo,n,amp,y0,y1){const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=Math.atan2(z,x),k=Math.max(0,Math.min(1,(y1-y)/(y1-y0)));const s=1+amp*k*Math.sin(a*n);p.setX(i,x*s);p.setZ(i,z*s)}geo.computeVertexNormals();return geo}
function tube(pts,r,seg){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],p[2]||0)));return new T.TubeGeometry(c,seg||24,r,10,false)}
function alignY(m,dir){m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize());return m}

/* ---------- scene state ---------- */
let S=null;
function ringOff(def){if(!S.ringN||!def.ord)return;const head=["migb","mitz","tzitz"].includes(def.key);if(head){def.off=def.key==="tzitz"?[0,6.2,0]:[0,3.6,0];return}
  const k=def.ord-1,r=Math.floor(k/2);def.off=[(k%2?-1:1)*(6.2+r*3.6),0.3,-r*3.4]}
function part(def){ringOff(def);const g=new T.Group();def.g=g;def.mc=new Map();def.cur=0;def.tgt=0;def.delay=0;def.off=def.off||[0,0,0];S.root.add(g);S.parts.push(def);return def}
function pm(p,base){let m=p.mc.get(base);if(!m){m=base.clone();if(base.map)m.map=base.map;p.mc.set(base,m)}return m}
function add(p,geo,base,x,y,z){const m=new T.Mesh(geo,pm(p,base));m.position.set(x||0,y||0,z||0);m.userData.part=p;p.g.add(m);return m}
function addInst(p,geo,base,mats4){const m=new T.InstancedMesh(geo,pm(p,base),mats4.length);mats4.forEach((mt,i)=>m.setMatrixAt(i,mt));m.userData.part=p;p.g.add(m);return m}
const src=(...a)=>a.map(x=>({t:x[0],u:SF(x[1])}));

/* =====================================================================
   1. המנורה
   ===================================================================== */
function buildMenorah(o){
  const R=0.22,RA=0.18;
  const legs=part({key:"legs",name:"שלוש רגליים",off:[0,-1.6,0],text:"⚖ למנורה היו שלוש רגליים (רמב״ם, בית הבחירה ג, ב). גובה הרגליים יחד עם הפרח שעליהן 3 טפחים (ג, י). 💡 צורת הרגל עצמה אינה מפורשת.",src:src(["רמב״ם, בית הבחירה ג, ב",BH+"3.2"],["רמב״ם, בית הבחירה ג, י",BH+"3.10"])});
  const shaft=part({key:"shaft",name:"הקנה האמצעי",off:[0,0,0],text:"📜 \"ועשית מנרת זהב טהור, מקשה\" (שמות כה, לא). ⚖ כל המנורה חתיכה אחת של זהב, ככר אחד עם נרותיה (רמב״ם ג, ד). ⚖ גובהה 18 טפחים. מלמטה: 3 טפחים רגליים ופרח, 2 חלק, טפח של גביע כפתור ופרח, 2 חלק, כפתור ושני קנים, טפח חלק, כפתור ושני קנים, טפח חלק, כפתור ושני קנים, 2 חלק, ו־3 טפחים של שלושה גביעים, כפתור ופרח (ג, י; מנחות כח ע״ב).",src:src(["שמות כה, לא-מ","Exodus.25.31-40"],["רמב״ם, בית הבחירה ג, י",BH+"3.10"],["מנחות כח ע״ב","Menachot.28b"])});
  const round=o.arms==="round";
  const arms=part({key:"arms",name:round?"ששת הקנים, מעוגלים":"ששת הקנים, ישרים",off:[0,0,0],
    text:round?"💡 כך מופיעה המנורה בתבליט שבשער טיטוס ברומא ובציורים רבים. בחז״ל ובפוסקים אין מקור לקנים מעוגלים, ולכן היא מוצגת כאן רק להשוואה. ⚖ לפי רש״י ולפי הציור של הרמב״ם הקנים ישרים.":"⚖ שלושה קנים מכל צד, יוצאים משלושה כפתורים (רמב״ם ג, ב). רש״י: יוצאים \"באלכסון\", התחתון ארוך והעליון קצר, וכולם עולים עד גובה הקנה האמצעי (רש״י שמות כה, לב). כך גם בציור שצייר הרמב״ם בפירוש המשניות (מנחות ג, ז). 💡 רוחב המנורה אינו מפורש.",
    src:src(["רש״י שמות כה, לב","Rashi_on_Exodus.25.32.1"],["ציור הרמב״ם, פירוש המשניות מנחות ג, ז","Rambam_on_Mishnah_Menachot.3.7"],["רמב״ם, בית הבחירה ג, ב",BH+"3.2"])});
  const cups=part({key:"cups",name:"22 גביעים",off:[0,0,4.2],text:"⚖ 4 גביעים בקנה האמצעי ו־3 בכל קנה (רמב״ם ג, א-ג). הם דומים ל\"כוסות אלכסנדריאה, שפיהן רחב ושוליהן קצר\" (ג, ט). 📜 \"משקדים\" — מעשה שקדים (שמות כה, לג). ⚖ אם חסר אחד מכל 42 הקישוטים, כולה פסולה (ג, ג).",src:src(["רמב״ם, בית הבחירה ג, א-ג",BH+"3.1-3"],["רמב״ם ג, ט",BH+"3.9"],["שמות כה, לג","Exodus.25.33"])});
  const knobs=part({key:"knobs",name:"11 כפתורים",off:[0,0,7.6],text:"⚖ 2 כפתורים בקנה האמצעי, עוד 3 שמהם יוצאים ששת הקנים, וכפתור אחד בכל קנה (רמב״ם ג, א-ב). הם \"כמין תפוחים כרותיים, שהן ארוכין מעט כביצה\" (ג, ט).",src:src(["רמב״ם, בית הבחירה ג, א-ג",BH+"3.1-3"],["רמב״ם ג, ט",BH+"3.9"])});
  const flowers=part({key:"flowers",name:"9 פרחים",off:[0,0,-4.2],text:"⚖ 2 פרחים בקנה, ועוד פרח שלישי \"סמוך לירכה\" (במדבר ח, ד), ופרח אחד בכל קנה (רמב״ם ג, א-ב). הם \"כמו פרחי העמודים, שהן כמין קערה ושפתה כפולה לחוץ\" (ג, ט).",src:src(["רמב״ם, בית הבחירה ג, א",BH+"3.1"],["רמב״ם ג, ט",BH+"3.9"],["במדבר ח, ד","Numbers.8.4"])});
  const lamps=part({key:"lamps",name:"7 נרות",off:[0,2.6,0],text:"⚖ הנרות קבועים בקנים, והם חלק מן הככר (רמב״ם ג, ו-ז). ששת הנרות פונים אל האמצעי, והאמצעי פונה למערב, אל קודש הקודשים, והוא \"נר מערבי\" (ג, ח). 📜 \"שמן זית זך כתית למאור, להעלת נר תמיד\" (שמות כז, כ). 💡 צורת הנר.",src:src(["רמב״ם, בית הבחירה ג, ו-ח",BH+"3.6-8"],["שמות כז, כ","Exodus.27.20"])});
  const stone=part({key:"stone",name:"האבן ושלוש המעלות",off:[0,0,4],text:"⚖ \"ואבן היתה לפני המנורה ובה שלש מעלות, שעליה כהן עומד ומטיב את הנרות\" (רמב״ם ג, יא; תמיד ג, ט). 💡 מידות האבן אינן מפורשות.",src:src(["רמב״ם, בית הבחירה ג, יא",BH+"3.11"],["משנה תמיד ג, ט","Mishnah_Tamid.3.9"])});
  const tools=part({key:"tools",name:"מלקחיים, מחתות וכלי השמן",off:[0,3.2,3.2],text:"⚖ אינם מן הככר של המנורה, כי נאמר עליהם \"זהב טהור\" לבד (רמב״ם ג, ו; שמות כה, לח). ⚖ בשעת ההטבה הכהן מניח אותם על האבן (ג, יא). 💡 צורתם.",src:src(["רמב״ם, בית הבחירה ג, ו",BH+"3.6"],["שמות כה, לח","Exodus.25.38"])});
  const G=MAT.gold;
  const vseg=(p,x,y0,y1,r)=>add(p,new T.CylinderGeometry(r,r,y1-y0,14),G,x,(y0+y1)/2,0);
  const gCup=lathe([[0.001,0],[0.1,0.02],[0.14,0.1],[0.3,0.28],[0.42,0.34],[0.4,0.36],[0.001,0.2]],20);
  const gKnob=new T.SphereGeometry(0.3,18,12);
  const gFlower=lathe([[0.001,0],[0.16,0.02],[0.3,0.14],[0.42,0.26],[0.5,0.32],[0.46,0.34],[0.38,0.3],[0.001,0.12]],20);
  const orn=(p,geo,x,y,dir,sy)=>{const m=add(p,geo,G,x,y,0);if(dir)alignY(m,dir);if(sy)m.scale.set(1,sy,1);return m};
  // feet: tefachim 0-3, and the flower "סמוך לירכה"
  for(let i=0;i<3;i++){const an=i*2.0944+Math.PI/2,lx=Math.cos(an)*1.7,lz=Math.sin(an)*1.7;
    const g=tube([[lx,0.25,lz],[lx*0.55,1.1,lz*0.55],[0,2.3,0]],0.17,16);add(legs,g,G);add(legs,new T.SphereGeometry(0.26,12,8),G,lx,0.2,lz)}
  orn(flowers,gFlower,0,2.45);
  vseg(shaft,0,2.4,18,R);
  // 5-6: goblet, knob, flower
  orn(cups,gCup,0,5.05);orn(knobs,gKnob,0,5.55,null,1.3);orn(flowers,gFlower,0,5.7);
  const LX=[6,4,2];
  [8.5,10.5,12.5].forEach((y,k)=>{orn(knobs,gKnob,0,y,null,1.3);const xs=LX[k];
    [-1,1].forEach(sd=>{const X=sd*xs;
      if(!round){ // straight diagonal all the way up (Rashi "באלכסון"; Rambam's drawing)
        add(arms,tube([[0,y,0],[X,18,0]],RA,8),G);
        const d=new T.Vector3(X,18-y,0).normalize();const at=t=>[X*((15-y)+t)/(18-y),y+((15-y)+t)];
        [0.35,0.95,1.55].forEach(t=>{const q=at(t);orn(cups,gCup,q[0],q[1],d)});{const q=at(2.15);orn(knobs,gKnob,q[0],q[1],d,1.3)}{const q=at(2.6);orn(flowers,gFlower,q[0],q[1],d)}
      }else{ // 💡 arcs, Arch of Titus look
        const c=new T.QuadraticBezierCurve3(new T.Vector3(0,y,0),new T.Vector3(X,y,0),new T.Vector3(X,y+Math.abs(X)*0.9,0));
        add(arms,new T.TubeGeometry(c,24,RA,10,false),G);vseg(arms,X,y+Math.abs(X)*0.9,18,RA);
        [15.35,15.95,16.55].forEach(yy=>orn(cups,gCup,X,yy));orn(knobs,gKnob,X,17.15,null,1.3);orn(flowers,gFlower,X,17.6);
      }})});
  [15.35,15.95,16.55].forEach(yy=>orn(cups,gCup,0,yy));orn(knobs,gKnob,0,17.15,null,1.3);orn(flowers,gFlower,0,17.6);
  // seven fixed lamps; the six face the middle, the middle faces west (away from the viewer)
  const gLamp=lathe([[0.001,0],[0.22,0.02],[0.36,0.12],[0.4,0.26],[0.34,0.3],[0.001,0.22]],18);
  S.flames=[];
  [-6,-4,-2,0,2,4,6].forEach((x,i)=>{const l=add(lamps,gLamp,G,x,18,0);
    const dir=x===0?new T.Vector3(0,0,-1):new T.Vector3(-Math.sign(x),0,0);
    const sp=add(lamps,new T.ConeGeometry(0.1,0.42,8),G,x+dir.x*0.36,18.2,dir.z*0.36);sp.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().add(new T.Vector3(0,0.5,0)).normalize());
    const f=new T.Mesh(new T.ConeGeometry(0.09,0.42,8),MAT.flame);f.position.set(x+dir.x*0.52,18.55,dir.z*0.52);f.userData.ph=i*1.7;lamps.g.add(f);S.flames.push(f)});
  // the stone with three steps, in front of the menorah (💡 sizes)
  [0,1,2].forEach(k=>{const d=3.3-1.1*k;add(stone,new T.BoxGeometry(4.2,0.6,d),MAT.marble,0,0.3+0.6*k,2.6+d/2)});
  // tools on the top step: tongs, a fire pan, the oil vessel (💡 shapes)
  {const y=1.8+0.02,z=3.6;add(tools,tube([[-1.4,y+0.05,z],[-0.6,y+0.05,z-0.12]],0.04,4),G);add(tools,tube([[-1.4,y+0.05,z],[-0.6,y+0.05,z+0.12]],0.04,4),G);
    add(tools,lathe([[0.001,0],[0.4,0],[0.42,0.12],[0.38,0.12],[0.001,0.03]],18),G,0.3,y,z);add(tools,new T.CylinderGeometry(0.04,0.04,0.8,6),G,0.3,y+0.08,z+0.75).rotation.x=Math.PI/2;
    add(tools,lathe([[0.001,0],[0.25,0.02],[0.3,0.25],[0.18,0.5],[0.14,0.62],[0.18,0.66],[0.001,0.6]],16),G,1.3,y,z)}
  return {h:18.6,w:13,cy:9.2,title:"המנורה",sub:"18 טפחים, כ־3 אמות · זהב, ככר אחת"};
}

/* =====================================================================
   2. שולחן לחם הפנים
   ===================================================================== */
function buildTable(o){
  const meir=o.dims!=="yehuda",am=meir?6:5,L=2*am,W=am,H=1.5*am,box=o.bread!=="boat",fAbove=o.frame==="above";
  const top=part({key:"top",name:"לוח השולחן",off:[0,0.9,0],text:(meir?"⚖ אורכו 12 טפחים ורוחבו 6 (רבי מאיר, וכך פסק הרמב״ם, בית הבחירה ג, יב). 📜 \"אמתים ארכו, ואמה רחבו, ואמה וחצי קמתו\" (שמות כה, כג). לפי רבי מאיר אמה של כלים היא 6 טפחים.":"⚖ אורכו 10 טפחים ורוחבו 5 (רבי יהודה, מנחות יא, ה), באמה של 5 טפחים. החלות ממלאות את כל השולחן ואין רווח באמצע. ⚖ הרמב״ם פסק כרבי מאיר: 12 על 6.")+" ⚖ אורכו לאורך הבית, ממזרח למערב (ג, יב). 📜 עצי שיטים מצופים זהב טהור (כה, כג-כד).",src:src(["שמות כה, כג-ל","Exodus.25.23-30"],["משנה מנחות יא, ה","Mishnah_Menachot.11.5"],["רמב״ם, בית הבחירה ג, יב",BH+"3.12"])});
  const zer=part({key:"zer",name:"זר הזהב",off:[0,2.6,0],text:"📜 \"ועשית לו זר זהב סביב\" (שמות כה, כד), ועוד זר זהב למסגרת (כה, כה). 💡 צורת הזר.",src:src(["שמות כה, כד-כה","Exodus.25.24-25"])});
  const frame=part({key:"frame",name:fAbove?"המסגרת, למעלה":"המסגרת, למטה",off:fAbove?[0,4,0]:[0,-1.6,0],text:"📜 \"ועשית לו מסגרת טפח סביב\" (שמות כה, כה). ⚖ יש אומרים שהמסגרת למטה, בין הרגליים, ויש אומרים שהיא למעלה, סביב הלחם (מנחות צו ע״ב). "+(fAbove?"כאן: למעלה. לפי זה הלחם יושב בתוך השולחן, כמו בתוך תיבה (שם).":"כאן: למטה."),src:src(["שמות כה, כה","Exodus.25.25"],["מנחות צו ע״ב","Menachot.96b"])});
  const legs=part({key:"legs",name:"4 רגליים",off:[0,-2.6,0],text:"📜 \"על ארבע הפאת אשר לארבע רגליו\" (שמות כה, כו). 💡 עובי הרגליים וצורתן.",src:src(["שמות כה, כו","Exodus.25.26"])});
  const rings=part({key:"rings",name:"4 טבעות ו־2 בדים",off:[0,-1,4.2],text:"📜 ארבע טבעות זהב \"לעמת המסגרת\", \"לבתים לבדים\", ושני בדים של עצי שיטים מצופים זהב לשאת בהם את השולחן (שמות כה, כו-כח). 💡 אורך הבדים.",src:src(["שמות כה, כו-כח","Exodus.25.26-28"])});
  const breads=part({key:"breads",name:"12 חלות לחם הפנים",off:[0,7,0],text:"⚖ 12 חלות בשתי מערכות של 6 (רמב״ם, תמידין ומוספין ה, ב). כל חלה אורכה 10 טפחים ורוחבה 5, וקרנותיה 7 אצבעות (מנחות יא, ד). "+(box?"⚖ צורתה \"כמין תיבה פרוצה\" (רבי חנינא, מנחות צד ע״ב): מניחים אותה לרוחב השולחן, וכופלים את הקצוות למעלה (רמב״ם ה, ט).":"⚖ צורתה \"כמין ספינה רוקדת\" (רבי יוחנן, מנחות צד ע״ב): תחתית מעוגלת, והקצוות עולים כמו ספינה. 💡 העיגול המדויק. ⚖ הרמב״ם מתאר תיבה פרוצה (ה, ט).")+" ⚖ החלות נאפות בשלושה דפוסים של זהב, והם \"קערתיו\" (ה, ח; ג, יד).",src:src(["רמב״ם, תמידין ומוספין ה, ב",TM+"5.2"],["רמב״ם, תמידין ומוספין ה, ח-ט",TM+"5.8-9"],["משנה מנחות יא, ד-ה","Mishnah_Menachot.11.4-5"],["מנחות צד ע״ב","Menachot.94b"])});
  const canes=part({key:"canes",name:"28 קנים",off:[0,7,4.6],text:"⚖ קני זהב \"כחצי קנה חלול\", 14 לכל מערכה: החלה הראשונה מונחת על השולחן עצמו, בין חלה לחלה שלושה קנים, ובין החמישית לשישית שניים בלבד (רמב״ם, בית הבחירה ג, יד-טו). הם כדי שהרוח תנשב בין החלות (תמידין ומוספין ה, ב). 📜 \"ומנקיתיו\" (שמות כה, כט).",src:src(["רמב״ם, בית הבחירה ג, יד-טו",BH+"3.14-15"],["משנה מנחות יא, ו","Mishnah_Menachot.11.6"])});
  const snif=part({key:"snif",name:"4 סניפין",off:[0,1,-4.6],text:"⚖ ארבעה עמודי זהב \"מפוצלין בראשיהן\", שניים לכל מערכה, והם \"קשותיו\" שבתורה (רמב״ם, בית הבחירה ג, יג). "+(box?"⚖ לפי \"תיבה פרוצה\" הסניפין עומדים על הקרקע ליד השולחן (רבי אבא בר ממל, מנחות צד ע״ב).":"⚖ לפי \"ספינה רוקדת\" הסניפין מונחים על גבי השולחן (מנחות צד ע״ב).")+" 💡 הגובה והצורה.",src:src(["רמב״ם, בית הבחירה ג, יג",BH+"3.13"],["מנחות צד ע״ב","Menachot.94b"])});
  const baz=part({key:"baz",name:"2 בזיכי לבונה",off:[0,10,0],text:"📜 \"ונתת על המערכת לבנה זכה\" (ויקרא כד, ז). ⚖ שני כלים, ובכל אחד קומץ לבונה, בצד כל מערכה (רמב״ם, תמידין ומוספין ה, ב). הם \"כפתיו\" שבתורה (בית הבחירה ג, יד). "+(meir?"⚖ אבא שאול: הבזיכים ברווח של טפחיים שבין המערכות (מנחות יא, ה).":"⚖ לפי רבי יהודה אין רווח בין המערכות. 💡 כאן הבזיכים על גבי המערכות, כלשון הפסוק \"על המערכת\"."),src:src(["ויקרא כד, ה-ט","Leviticus.24.5-9"],["רמב״ם, תמידין ומוספין ה, ב",TM+"5.2"],["משנה מנחות יא, ה","Mishnah_Menachot.11.5"])});
  const G=MAT.gold,lg=0.55,th=0.5;
  add(top,new T.BoxGeometry(L,th,W),G,0,H-th/2,0);
  // zer: a rounded rim around the top
  {const y=H-0.05;[[0,W/2],[0,-W/2]].forEach(q=>add(zer,new T.CylinderGeometry(0.13,0.13,L+0.26,10),G,0,y,q[1]).rotation.z=Math.PI/2);[[L/2,0],[-L/2,0]].forEach(q=>add(zer,new T.CylinderGeometry(0.13,0.13,W+0.26,10),G,q[0],y,0).rotation.x=Math.PI/2)}
  // the frame, a tefach wide
  const fy=fAbove?H+0.5:H-th-1.4;
  if(fAbove){[[0,W/2-0.06,L,0.12],[0,-W/2+0.06,L,0.12]].forEach(q=>add(frame,new T.BoxGeometry(q[2],1,q[3]),G,q[0],fy,q[1]));[[L/2-0.06,0],[-L/2+0.06,0]].forEach(q=>add(frame,new T.BoxGeometry(0.12,1,W),G,q[0],fy,q[1]))}
  else{[[0,W/2-lg/2],[0,-W/2+lg/2]].forEach(q=>add(frame,new T.BoxGeometry(L-lg*2,1,0.14),G,0,fy,q[1]));[[L/2-lg/2,0],[-L/2+lg/2,0]].forEach(q=>add(frame,new T.BoxGeometry(0.14,1,W-lg*2),G,q[0],fy,0))}
  [[0,fy+0.52,W/2-(fAbove?0.06:lg/2)],[0,fy+0.52,-W/2+(fAbove?0.06:lg/2)]].forEach(q=>add(frame,new T.CylinderGeometry(0.07,0.07,L-(fAbove?0:lg*2),8),G,0,q[1],q[2]).rotation.z=Math.PI/2);
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>add(legs,new T.BoxGeometry(lg,H-th,lg),G,a*(L/2-lg/2),(H-th)/2,b*(W/2-lg/2)));
  // rings at the four corners, level with the frame; poles along the length
  const ry=fAbove?H-th-0.6:fy;
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const m=add(rings,new T.TorusGeometry(0.32,0.07,8,18),G,a*(L/2-lg/2),ry,b*(W/2+0.34));m.rotation.y=Math.PI/2});
  [1,-1].forEach(b=>add(rings,new T.CylinderGeometry(0.14,0.14,L+6,12),G,0,ry,b*(W/2+0.34)).rotation.z=Math.PI/2);
  // the bread: two stacks of six. Loaf length 10 lies across the table width.
  const gap=meir?2:0,sx=[-(gap/2+2.5),gap/2+2.5],step=2.05,hb=1.75;
  const loafBox=()=>{const g=new T.Group();const fold=(10-W)/2;
    const base=new T.Mesh(new T.BoxGeometry(5,0.35,W),pm(breads,MAT.bread));base.position.y=0.175;g.add(base);
    [-1,1].forEach(sd=>{const w=new T.Mesh(new T.BoxGeometry(5,hb,0.35),pm(breads,MAT.bread));w.position.set(0,hb/2,sd*(W/2-0.175));g.add(w)});
    return g};
  const loafBoat=()=>{const sh=new T.Shape(),n=16,r0=W/2;for(let i=0;i<=n;i++){const a=Math.PI*(i/n);sh.lineTo(-Math.cos(a)*r0,hb-Math.sin(a)*hb)}for(let i=n;i>=0;i--){const a=Math.PI*(i/n);sh.lineTo(-Math.cos(a)*(r0-0.35),hb-Math.sin(a)*(hb-0.35))}
    const geo=new T.ExtrudeGeometry(sh,{depth:5,bevelEnabled:false});geo.translate(0,0,-2.5);const m=new T.Mesh(geo,pm(breads,MAT.bread));m.rotation.y=Math.PI/2;const g=new T.Group();g.add(m);return g};
  sx.forEach(x=>{for(let k=0;k<6;k++){const y=H+k*step;const lf=box?loafBox():loafBoat();lf.position.set(x,y,0);lf.traverse(c=>{if(c.isMesh)c.userData.part=breads});breads.g.add(lf);
    if(k<5)for(let q=-1;q<=1;q++){if(k===4&&q===0)continue;const c=add(canes,new T.CylinderGeometry(0.13,0.13,W+0.5,8,1,true,0,Math.PI),G,x+q*1.6,y+hb+0.05,0);c.rotation.x=Math.PI/2;c.rotation.z=Math.PI;c.material.side=T.DoubleSide}}});
  // sniffin: per Menachot 94b, on the floor for "תיבה פרוצה", on the table for "ספינה רוקדת"
  sx.forEach(x=>[-1,1].forEach(sd=>{const z=sd*(W/2+(box?0.9:0.3)),y0=box?0:H,y1=H+5*step+hb+0.3;
    add(snif,new T.CylinderGeometry(0.16,0.2,y1-y0,10),G,x,(y0+y1)/2,z);
    [-0.5,0.5].forEach(dx=>add(snif,new T.CylinderGeometry(0.09,0.09,0.9,8),G,x+dx,y1+0.3,z));add(snif,new T.BoxGeometry(1.2,0.16,0.18),G,x,y1-0.1,z)}));
  // the two dishes of frankincense
  const bz=(x,y,z)=>{add(baz,lathe([[0.001,0],[0.5,0.02],[0.62,0.3],[0.58,0.32],[0.001,0.1]],20),G,x,y,z);const m=add(baz,new T.SphereGeometry(0.42,14,8,0,Math.PI*2,0,Math.PI/2),MAT.incense,x,y+0.14,z);m.scale.y=0.6};
  if(meir){bz(0,H,1.2);bz(0,H,-1.2)}else{sx.forEach(x=>bz(x,H+5*step+hb,0))}
  const tall=H+5*step+hb+1.5;
  return {h:tall,w:L+(box?2:0)+4,cy:tall*0.5,title:"שולחן לחם הפנים",sub:(meir?"12 × 6 טפחים":"10 × 5 טפחים")+", קומה "+(meir?"9":"7.5")+" טפחים · 12 חלות"};
}

/* =====================================================================
   3. מזבח הזהב
   ===================================================================== */
function buildAltar(o){
  const ez=o.altar==="ezekiel";
  if(ez){
    const body=part({key:"body",name:"המזבח לפי יחזקאל",off:[0,0,0],text:"📜 \"המזבח עץ, שלוש אמות גבה, וארכו שתים אמות, ומקצעותיו לו\" (יחזקאל מא, כב). ⚖ המלבי״ם: יחזקאל ראה רק את העץ, שעתיד לקבל ציפוי זהב, ו\"מסתמא גם רחבו כן\": 2 על 2 אמות וגובה 3, גדול הרבה משל משה. ⚖ לפי רש״י והרמח״ל הפסוק מדבר על השולחן, ולכן מזבח הקטורת הוא כמו בתורה. 💡 כאן אמה = 6 טפחים.",src:src(["יחזקאל מא, כב","Ezekiel.41.22"],["מלבי״ם יחזקאל מא, כב","Malbim_on_Ezekiel.41.22"],["רש״י יחזקאל מא, כב","Rashi_on_Ezekiel.41.22"])});
    const horns=part({key:"horns",name:"המקצעות (הקרנות)",off:[0,3.4,0],text:"📜 \"ומקצעותיו לו\" (יחזקאל מא, כב). ⚖ המלבי״ם: המקצעות הן הקרנות, כמו במזבח של משה. 💡 גודלן.",src:src(["מלבי״ם יחזקאל מא, כב","Malbim_on_Ezekiel.41.22"])});
    const s=12,h=18;add(body,new T.BoxGeometry(s,h,s),MAT.wood,0,h/2,0);
    [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>add(horns,new T.BoxGeometry(1.4,1.4,1.4),MAT.wood,a*(s/2-0.7),h+0.7,b*(s/2-0.7)));
    return {h:h+1.4,w:s*1.5,cy:10,title:"מזבח הזהב",sub:"לפי יחזקאל והמלבי״ם: 2 × 2 אמות, קומה 3 · עץ"};
  }
  const body=part({key:"body",name:"גוף המזבח",off:[0,0,0],text:"📜 \"אמה ארכו ואמה רחבו, רבוע יהיה, ואמתים קמתו\" (שמות ל, ב). ⚖ \"מזבח הקטורת היה מרובע אמה על אמה\" (רמב״ם, בית הבחירה ג, יז). 📜 עצי שיטים מצופים זהב טהור: \"את גגו ואת קירתיו סביב ואת קרנתיו\" (ל, א-ג). ⚖ מקומו באמצע ההיכל, בין השולחן למנורה, ומשוך מעט כלפי חוץ (ג, יז). 💡 כאן אמה = 6 טפחים.",src:src(["שמות ל, א-י","Exodus.30.1-10"],["רמב״ם, בית הבחירה ג, יז",BH+"3.17"])});
  const roof=part({key:"roof",name:"הגג",off:[0,2.2,0],text:"📜 \"את גגו\" מצופה זהב (שמות ל, ג). עליו מקטירים קטורת בבוקר ובערב (ל, ז-ח). ⚖ ביום הכיפורים הכהן הגדול מזה על \"טהרו\", על גגו (יומא ה, ה). 💡 הגחלים והקטורת שעליו.",src:src(["שמות ל, ז-ח","Exodus.30.7-8"],["משנה יומא ה, ה","Mishnah_Yoma.5.5"])});
  const horns=part({key:"horns",name:"4 קרנות",off:[0,4.4,0],text:"📜 \"ממנו קרנתיו\" (שמות ל, ב): הקרנות מאותה חתיכה עם המזבח. ⚖ ביום הכיפורים נותנים מן הדם על קרנותיו (יומא ה, ה). 💡 גודל הקרנות אינו מפורש.",src:src(["שמות ל, ב","Exodus.30.2"],["משנה יומא ה, ה","Mishnah_Yoma.5.5"])});
  const zer=part({key:"zer",name:"זר הזהב",off:[0,3.2,0],text:"📜 \"ועשית לו זר זהב סביב\" (שמות ל, ג). 💡 צורת הזר.",src:src(["שמות ל, ג","Exodus.30.3"])});
  const rings=part({key:"rings",name:"2 טבעות ו־2 בדים",off:[4.8,0,0],text:"📜 \"ושתי טבעת זהב תעשה לו מתחת לזרו, על שתי צלעתיו\" (שמות ל, ד). ⚖ רש״י: \"צלעתיו\" הן זוויות, בשתי זוויות, אחת בכל צד. 📜 הבדים מעצי שיטים מצופים זהב (ל, ה). 💡 אורך הבדים.",src:src(["שמות ל, ד-ה","Exodus.30.4-5"],["רש״י שמות ל, ד","Rashi_on_Exodus.30.4.1"])});
  const s=6,h=12,G=MAT.gold;
  add(body,new T.BoxGeometry(s,h-0.3,s),G,0,(h-0.3)/2,0);
  add(roof,new T.BoxGeometry(s-0.1,0.3,s-0.1),G,0,h-0.15,0);
  {const c=add(roof,new T.CylinderGeometry(1.1,1.2,0.25,16),MAT.coal,0,h+0.12,0);const k=add(roof,new T.SphereGeometry(0.6,12,8,0,Math.PI*2,0,Math.PI/2),MAT.incense,0,h+0.22,0);k.scale.y=0.4;void c}
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const m=add(horns,lathe([[0.001,0],[0.55,0],[0.55,0.5],[0.38,0.95],[0.001,1.05]],4,Math.PI/4),G,a*(s/2-0.55),h,b*(s/2-0.55))});
  {const y=h-0.6;[[0,s/2],[0,-s/2]].forEach(q=>add(zer,new T.CylinderGeometry(0.16,0.16,s+0.32,10),G,0,y,q[1]+Math.sign(q[1])*0.05).rotation.z=Math.PI/2);[[s/2,0],[-s/2,0]].forEach(q=>add(zer,new T.CylinderGeometry(0.16,0.16,s+0.32,10),G,q[0]+Math.sign(q[0])*0.05,y,0).rotation.x=Math.PI/2)}
  // two rings at two diagonal corners (Rashi), under the zer; the poles run along x
  [[1,1],[-1,-1]].forEach(([a,b])=>{const m=add(rings,new T.TorusGeometry(0.34,0.08,8,18),G,a*(s/2-0.6),h-1.4,b*(s/2+0.36));m.rotation.y=Math.PI/2;add(rings,new T.CylinderGeometry(0.15,0.15,s+7,12),G,0,h-1.4,b*(s/2+0.36)).rotation.z=Math.PI/2});
  return {h:h+1.2,w:s*2.4,cy:6.6,title:"מזבח הזהב",sub:"לפי התורה והרמב״ם: אמה על אמה, קומה אמתיים"};
}

/* =====================================================================
   4-5. בגדי כהונה, על גוף תצוגה (💡 בלי פנים)
   גובה הגוף כ־21 טפחים (💡). y=0 רצפה.
   ===================================================================== */
const BODY={neck:18.4,sh:17.6,chest:15.6,navel:12.6,hip:11,knee:6.2,heel:0.4,head:19.9};
function buildBody(){
  const p=part({key:"body",name:"גוף תצוגה",off:[0,0,0],text:"💡 גוף תצוגה בלי פנים, רק כדי להראות איך הבגדים יושבים. 💡 הגובה כ־21 טפחים.",src:[]});
  const B=MAT.body;
  add(p,lathe([[0.001,BODY.hip-0.6],[1.35,BODY.hip-0.4],[1.45,BODY.hip+0.6],[1.25,BODY.navel+0.5],[1.45,BODY.chest],[1.55,BODY.sh-0.4],[1.1,BODY.sh+0.15],[0.42,BODY.neck-0.3],[0.4,BODY.neck+0.4],[0.001,BODY.neck+0.4]],24),B);
  [-0.65,0.65].forEach(x=>{add(p,tube([[x,BODY.hip-0.2,0],[x*1.05,BODY.knee,0.05],[x*1.08,1.0,-0.05]],0.52,12),B);add(p,new T.BoxGeometry(0.85,0.5,1.7),B,x*1.08,0.25,0.35)});
  [-1,1].forEach(sd=>{add(p,tube([[sd*1.6,BODY.sh-0.35,0],[sd*2.25,BODY.chest-2.2,0.15],[sd*2.55,BODY.navel-1.4,0.5]],0.38,14),B);add(p,new T.SphereGeometry(0.4,10,8),B,sd*2.6,BODY.navel-1.75,0.55)});
  const hd=add(p,new T.SphereGeometry(1.05,22,16),B,0,BODY.head,0.05);hd.scale.set(0.9,1.12,1);
  const hr=add(p,new T.SphereGeometry(1.08,22,16,0,Math.PI*2,0,Math.PI*0.5),MAT.hair,0,BODY.head+0.08,0.02);hr.scale.set(0.92,1.1,1.02);
  return p;
}
function garments(o,kg){
  buildBody();S.ringN=kg?6:3;
  const kil=kg||o.avnet!=="butz",ord=kg?{mich:1,kut:2,avn:3,meil:4,ephod:5,choshen:6,mitz:7,tzitz:8}:{mich:1,kut:2,avn:3,migb:4};
  const L=(k,n)=>ord[k]+" · "+n;
  const mich=part({key:"mich",ord:ord.mich,name:L("mich","מכנסיים"),off:[-5.4,-3.5,0],text:"⚖ פשתן לבן, חוטם כפול שישה (רמב״ם, כלי המקדש ח, א). ממעל לטבור, קרוב ללב, עד הברך. יש להם שנצים לקשירה, והם סגורים \"כמין כיס\" (ח, יח). 📜 \"לכסות בשר ערוה, ממתנים ועד ירכים יהיו\" (שמות כח, מב). ⚖ לובשים אותם ראשונים (י, א).",src:src(["רמב״ם, כלי המקדש ח, יח",KM+"8.18"],["רמב״ם, כלי המקדש י, א",KM+"10.1"],["שמות כח, מב","Exodus.28.42"])});
  const kut=part({key:"kut",ord:ord.kut,name:L("kut","כתונת"),off:[5.8,0,-1],text:"⚖ פשתן לבן, ארוגה \"משבצות\": בתים בתים כמו בית הכוסות. השרוולים נארגים לבד ונתפרים לגוף הכתונת (רמב״ם, כלי המקדש ח, טז). אורכה עד מעל העקב, והשרוול עד פס היד (ח, יז). 📜 \"ושבצת הכתנת שש\" (שמות כח, לט). 💡 גודל הבתים.",src:src(["רמב״ם, כלי המקדש ח, טז-יז",KM+"8.16-17"],["שמות כח, לט-מ","Exodus.28.39-40"])});
  const avn=part({key:"avn",ord:ord.avn,name:L("avn","אבנט"),off:[-5.6,1.5,1],text:"⚖ רוחבו כשלוש אצבעות ואורכו 32 אמה, כרוך \"כרך על גבי כרך\" (רמב״ם, כלי המקדש ח, יט). חוגרים אותו כנגד אצילי הידיים, ולא במקום שמזיעים (י, א-ב; יחזקאל מד, יח). "+(kg?"⚖ אבנט הכהן הגדול בשאר ימות השנה של כלאים, פשתן רקום בצמר תכלת, ארגמן ותולעת שני, לדברי הכל (יומא יב ע״ב; רמב״ם ח, ב).":(kil?"⚖ אבנט הכהן ההדיוט: של כלאים, פשתן רקום בצמר (רבי, וכך פסק הרמב״ם ח, א). ⚖ רבי אלעזר ברבי שמעון: של בוץ, פשתן בלבד (יומא יב ע״ב).":"⚖ כאן לפי רבי אלעזר ברבי שמעון: אבנט הכהן ההדיוט של בוץ, פשתן לבן בלבד (יומא יב ע״ב). ⚖ הרמב״ם פסק כרבי: של כלאים (ח, א)."))+" 💡 דוגמת הפסים והקצוות התלויים.",src:src(["רמב״ם, כלי המקדש ח, א-ב",KM+"8.1-2"],["רמב״ם, כלי המקדש ח, יט",KM+"8.19"],["רמב״ם, כלי המקדש י, א-ב",KM+"10.1-2"],["יומא יב ע״ב","Yoma.12b"])});
  // exploded: the garments stand around the body in a ring, numbered in the order of dressing (💡 layout)
  // מכנסיים
  add(mich,folds(lathe([[1.42,BODY.navel+0.9],[1.6,BODY.hip],[1.55,BODY.hip-1]],24),8,0.03,BODY.hip-1,BODY.navel+0.9),MAT.linenP);
  [-0.68,0.68].forEach(x=>add(mich,folds(lathe([[0.85,BODY.hip-0.6],[0.72,BODY.knee+1.5],[0.66,BODY.knee]],18),6,0.05,BODY.knee,BODY.hip),MAT.linenP,x*1.05,0,0.02));
  add(mich,new T.TorusGeometry(1.44,0.05,6,32),MAT.linenP,0,BODY.navel+0.85,0).rotation.x=Math.PI/2;
  // כתונת
  add(kut,folds(lathe([[0.48,BODY.neck],[1.25,BODY.sh+0.1],[1.68,BODY.sh-0.5],[1.62,BODY.chest],[1.58,BODY.navel],[1.75,BODY.hip],[2.0,BODY.knee],[2.25,1.2],[2.24,1.15]],32),12,0.05,1.2,BODY.hip),MAT.linen);
  [-1,1].forEach(sd=>add(kut,tube([[sd*1.55,BODY.sh-0.3,0],[sd*2.27,BODY.chest-2.2,0.15],[sd*2.55,BODY.navel-1.2,0.5]],0.5,14),MAT.linen));
  // אבנט: wraps at the chest, and the two ends hanging (💡)
  const AM=kil?MAT.avnetK:MAT.avnetB;
  for(let i=0;i<5;i++)add(avn,new T.CylinderGeometry(1.74+i*0.02,1.74+i*0.02,0.75,32,1,true),AM,0,BODY.chest-0.9+i*0.17-0.35,0).material.side=T.DoubleSide;
  [-0.35,0.35].forEach(x=>add(avn,new T.BoxGeometry(0.7,7.5,0.08),AM,x,BODY.chest-0.9-3.9,1.72+(x>0?0.04:0)).rotation.z=x*0.08);
  if(!kg){
    const migb=part({key:"migb",ord:4,name:L("migb","מגבעת"),off:[0,4.2,0],text:"⚖ בד פשתן לבן באורך 16 אמה (רמב״ם, כלי המקדש ח, יט). זו המצנפת עצמה, אבל הכהנים \"צונפין בה ככובע, ולפיכך נקראת מגבעת\" (ח, ב; י, ב). 💡 צורת הכריכה.",src:src(["רמב״ם, כלי המקדש ח, ב",KM+"8.2"],["רמב״ם, כלי המקדש ח, יט",KM+"8.19"])});
    const g=folds(lathe([[1.08,BODY.head-0.05],[1.12,BODY.head+0.5],[1.02,BODY.head+1.1],[0.7,BODY.head+1.55],[0.2,BODY.head+1.75],[0.001,BODY.head+1.76]],28),10,0.04,BODY.head+1.7,BODY.head);add(migb,g,MAT.linenP,0,0,0.04);
    for(let i=0;i<4;i++)add(migb,new T.TorusGeometry(1.1-i*0.05,0.09,8,30),MAT.linenP,0,BODY.head+0.05+i*0.28,0.04).rotation.x=Math.PI/2+0.06*(i%2?1:-1);
    return {h:22.5,w:15,cy:11,title:"בגדי כהן הדיוט",sub:"4 בגדים, לפי סדר הלבישה של הרמב״ם",dress:true};
  }
  const meil=part({key:"meil",ord:4,name:L("meil","מעיל"),off:[6,0,1.5],text:"⚖ כולו תכלת, ואין לו שרוולים. הוא נחלק לשתי כנפיים מן הגרון ולמטה, ומחובר רק סביב הגרון. פיו ארוג ולא נתפר, ו\"לא יקרע\" (רמב״ם, כלי המקדש ט, ג). בשוליו 72 רימונים של תכלת, ארגמן ותולעת שני, ו־72 פעמוני זהב, 36 בכל כנף: \"פעמון ורמון, פעמון ורמון\" (ט, ד). ⚖ לובשים אותו אחרי האבנט (י, ג). 💡 אורך המעיל.",src:src(["רמב״ם, כלי המקדש ט, ג-ד",KM+"9.3-4"],["שמות כח, לא-לה","Exodus.28.31-35"])});
  const ephod=part({key:"ephod",ord:5,name:L("ephod","אפוד"),off:[0,0,-6.5],text:"⚖ האפוד מאחור: רוחבו כרוחב הגב מכתף לכתף, ואורכו מכנגד אצילי הידיים עד הרגליים. \"חשב האפוד\" הוא כמו שתי ידות שחוגרים בהן, קשור על הלב מתחת לחושן. ארוג זהב, תכלת, ארגמן, תולעת שני ושש, 28 חוטים (רמב״ם, כלי המקדש ט, ה; ט, ט; ט, יא). על הכתפות שתי אבני שוהם בבתי זהב, ועל כל אחת שמות שישה שבטים (ט, ט). 💡 דוגמת הארג.",src:src(["רמב״ם, כלי המקדש ט, ה",KM+"9.5"],["רמב״ם, כלי המקדש ט, ט-יא",KM+"9.9-11"],["שמות כח, ו-יד","Exodus.28.6-14"])});
  const STONES=[["אדם","#B0202A"],["פטדה","#3C8A3E"],["ברקת","tri"],["נפך","#6FA8DC"],["ספיר","#1E2230"],["יהלם","#F3F1EA"],["לשם","#26375E"],["שבו","mix"],["אחלמה","#8C2A3A"],["תרשיש","#C9B26A"],["שהם","#121212"],["ישפה","rainbow"]];
  const choshen=part({key:"choshen",ord:6,name:L("choshen","חושן"),off:[0,1.5,5.6],text:"⚖ ארוג כמו האפוד, אורכו אמה ורוחבו זרת, ומקופל לשניים: זרת על זרת (רמב״ם, כלי המקדש ט, ו). 12 אבנים בארבעה טורים, כל אחת מרובעת ושקועה בבית של זהב (ט, ו). עליהן שמות השבטים כתולדותם: ראובן על האודם, ובנימין על הישפה (ט, ז). שרשרות זהב למעלה ופתילי תכלת למטה מחברים אותו לאפוד, \"ולא יזח החשן מעל האפוד\" (ט, ח-י). 📜 שמות האבנים: "+STONES.map(s=>s[0]).join(", ")+" (שמות כח, יז-כ). 💡 הצבעים לפי צבעי הדגלים שבמדרש, שהיו \"כצבע של אבנים טובות\" (במדבר רבה ב, ז). זיהוי האבנים שנוי במחלוקת.",src:src(["רמב״ם, כלי המקדש ט, ו-י",KM+"9.6-10"],["שמות כח, טו-ל","Exodus.28.15-30"],["במדבר רבה ב, ז","Bamidbar_Rabbah.2.7"])});
  const mitz=part({key:"mitz",ord:7,name:L("mitz","מצנפת"),off:[-3,4.5,0],text:"⚖ זו המגבעת עצמה, אבל הכהן הגדול \"צונף בה כמי שלופף על השבר\" (רמב״ם, כלי המקדש ח, ב). אורכה 16 אמה (ח, יט). ⚖ שערו נראה בין הציץ למצנפת, ושם הניח תפילין (י, ג; זבחים יט ע״א). 💡 צורת הכריכה.",src:src(["רמב״ם, כלי המקדש ח, ב",KM+"8.2"],["רמב״ם, כלי המקדש י, ג",KM+"10.3"],["זבחים יט ע״א","Zevachim.19a"])});
  const tzitz=part({key:"tzitz",ord:8,name:L("tzitz","ציץ"),off:[3,3.6,2],text:"⚖ טס של זהב ברוחב שתי אצבעות, מאוזן לאוזן. כתוב עליו \"קדש לה׳\" בשתי שורות: \"קדש\" למטה ו\"לה׳\" למעלה, ואם כתבו בשורה אחת כשר. האותיות בולטות (רמב״ם, כלי המקדש ט, א-ב). פתיל תכלת עובר מנקב לנקב וקושר אותו כנגד העורף (ט, ב). 📜 שמות כח, לו-לח.",src:src(["רמב״ם, כלי המקדש ט, א-ב",KM+"9.1-2"],["שמות כח, לו-לח","Exodus.28.36-38"])});
  // מעיל: two wings (front and back), joined only at the neck
  const wing=(ps)=>folds(lathe([[0.5,BODY.neck-0.05],[1.35,BODY.sh+0.05],[1.85,BODY.sh-0.6],[1.86,BODY.chest],[1.92,BODY.navel],[2.1,BODY.hip],[2.35,BODY.knee],[2.55,1.9],[2.54,1.85]],20,ps,Math.PI*0.78),10,0.04,1.9,BODY.hip);
  add(meil,wing(Math.PI*0.11),MAT.techelet);add(meil,wing(Math.PI*1.11),MAT.techelet);
  add(meil,new T.TorusGeometry(0.52,0.09,8,24),MAT.techelet,0,BODY.neck-0.05,0).rotation.x=Math.PI/2;
  {const gB=new T.ConeGeometry(0.17,0.32,10),gP=new T.SphereGeometry(0.18,10,8),mB=[],mP=[],cols=[MAT.techelet,MAT.argaman,MAT.shani],mPc=[[],[],[]];
    let n=0;[Math.PI*0.11,Math.PI*1.11].forEach(ps=>{for(let i=0;i<72;i++){const a=ps+Math.PI*0.78*(i+0.5)/72,r=2.6;const m=new T.Matrix4().makeTranslation(Math.sin(a)*r,1.65,Math.cos(a)*r);if(i%2===0)mB.push(m);else{mPc[n%3].push(m.clone().multiply(new T.Matrix4().makeScale(1,1.25,1)));n++}}});
    addInst(meil,gB,MAT.gold,mB);mPc.forEach((arr,i)=>addInst(meil,gP,cols[i],arr))}
  // אפוד: on the back from the elbows down; the belt (חשב) tied at the heart; the shoulder pieces with the two shoham stones
  add(ephod,folds(lathe([[2.0,BODY.chest-1.6],[2.2,BODY.hip],[2.5,BODY.knee],[2.66,1.5]],18,Math.PI*0.62,Math.PI*0.76),6,0.03,1.5,BODY.chest),MAT.weave);
  add(ephod,new T.CylinderGeometry(1.96,1.96,0.6,32,1,true),MAT.weave,0,BODY.chest-1.25,0);
  [-1,1].forEach(sd=>{add(ephod,tube([[sd*1.0,BODY.chest-1.0,-1.6],[sd*1.15,BODY.sh+0.35,-0.6],[sd*1.15,BODY.sh+0.4,0.4],[sd*1.0,BODY.chest+0.9,1.55]],0.2,14),MAT.weave);
    add(ephod,new T.BoxGeometry(0.6,0.16,0.6),MAT.gold,sd*1.15,BODY.sh+0.55,0);add(ephod,new T.BoxGeometry(0.44,0.18,0.44),pm(ephod,new T.MeshStandardMaterial({color:0x151515,roughness:0.15,metalness:0.2})),sd*1.15,BODY.sh+0.6,0)});
  // חושן: zeret by zeret (3 tefachim) on the heart; 12 stones in four rows
  {const cz=1.78,cy=BODY.chest+0.25;add(choshen,new T.BoxGeometry(3,3,0.14),MAT.weave,0,cy,cz);
    STONES.forEach((s,i)=>{const r=Math.floor(i/3),c=i%3,x=(1-c)*0.85,y=cy+1.1-r*0.75; // first stone at the wearer's right (💡)
      add(choshen,new T.BoxGeometry(0.66,0.56,0.08),MAT.gold,x,y,cz+0.1);
      let mt;if(s[1]==="tri"||s[1]==="mix"||s[1]==="rainbow"){const cols=s[1]==="tri"?["#F3F1EA","#151515","#B0202A"]:s[1]==="mix"?["#F3F1EA","#202020","#F3F1EA","#202020"]:["#B0202A","#E39A2B","#E8D24A","#3C8A3E","#3A6FB0","#6A3D9A"];mt=new T.MeshStandardMaterial({map:stripeTex(cols,1),roughness:0.12,metalness:0.1})}else mt=new T.MeshStandardMaterial({color:s[1],roughness:0.12,metalness:0.1});
      add(choshen,new T.BoxGeometry(0.52,0.42,0.12),mt,x,y,cz+0.16)});
    [-1,1].forEach(sd=>{add(choshen,tube([[sd*1.4,cy+1.45,cz],[sd*1.25,BODY.sh-0.2,1.1],[sd*1.15,BODY.sh+0.4,0.3]],0.05,10),MAT.gold);add(choshen,tube([[sd*1.4,cy-1.45,cz],[sd*1.55,BODY.chest-1.1,1.2]],0.04,6),MAT.techelet)})}
  // מצנפת: wrapped high, like a bandage
  add(mitz,folds(lathe([[1.0,BODY.head+0.55],[1.22,BODY.head+0.95],[1.24,BODY.head+1.45],[1.05,BODY.head+1.85],[0.6,BODY.head+2.05],[0.001,BODY.head+2.1]],32),9,0.05,BODY.head+2.0,BODY.head+0.6),MAT.linenP,0,0,0.03);
  for(let i=0;i<4;i++){const m=add(mitz,new T.TorusGeometry(1.2-(i===3?0.1:0),0.12,8,32),MAT.linenP,0,BODY.head+0.7+i*0.32,0.03);m.rotation.x=Math.PI/2+(i%2?0.13:-0.11)}
  // ציץ: gold band ear to ear, "קדש לה׳" in two lines (Rambam 9:1)
  {const tx=canvasTex(512,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,"#F2D27A");gr.addColorStop(0.5,"#D6A43E");gr.addColorStop(1,"#B5862C");g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle="#7a5410";g.textAlign="center";g.direction="rtl";g.font="bold 25px 'Frank Ruhl Libre',David,'Times New Roman',serif";g.fillText("לה׳",w/2-14,27);g.fillText("קדש",w/2+14,57)});
    const tm=new T.MeshStandardMaterial({map:tx,metalness:0.85,roughness:0.3,side:T.DoubleSide});tzitz.mc.set("tx",tm);const m=new T.Mesh(new T.CylinderGeometry(1.08,1.08,0.5,40,1,true,-Math.PI/2,Math.PI),tm);m.position.set(0,BODY.head+0.15,0.05);m.userData.part=tzitz;tzitz.g.add(m);
    add(tzitz,new T.TorusGeometry(1.02,0.035,6,30,Math.PI),MAT.techelet,0,BODY.head+0.15,0.05).rotation.set(Math.PI/2,0,Math.PI)}
  return {h:22.5,w:15,cy:11,title:"בגדי כהן גדול",sub:"8 בגדים, בגדי זהב · סדר הלבישה של הרמב״ם",dress:true};
}

/* ---------- catalogue ---------- */
const ITEMS=[
  {key:"menorah",tab:"מנורה",build:buildMenorah,opts:[{k:"arms",def:"straight",ch:[["straight","קנים ישרים"],["round","קנים מעוגלים 💡"]]}]},
  {key:"table",tab:"שולחן",build:buildTable,opts:[{k:"dims",def:"meir",ch:[["meir","12×6 (ר׳ מאיר)"],["yehuda","10×5 (ר׳ יהודה)"]]},{k:"bread",def:"box",ch:[["box","תיבה פרוצה"],["boat","ספינה רוקדת"]]},{k:"frame",def:"below",ch:[["below","מסגרת למטה"],["above","מסגרת למעלה"]]}]},
  {key:"altar",tab:"מזבח הזהב",build:buildAltar,opts:[{k:"altar",def:"torah",ch:[["torah","תורה ורמב״ם"],["ezekiel","יחזקאל ומלבי״ם"]]}]},
  {key:"hedyot",tab:"בגדי כהן הדיוט",build:o=>garments(o,false),opts:[{k:"avnet",def:"kil",ch:[["kil","אבנט כלאים"],["butz","אבנט בוץ"]]}]},
  {key:"kg",tab:"בגדי כהן גדול",build:o=>garments(o,true),opts:[]}
];

/* ---------- UI ---------- */
const CSS=`#showroom{position:fixed;inset:0;z-index:100000;background:radial-gradient(ellipse at 50% 38%,#2b2519 0%,#14120d 55%,#0a0907 100%);color:#F3EAD3;font:15px/1.45 var(--f-body,"Segoe UI",Arial,sans-serif);direction:rtl;display:flex;flex-direction:column;user-select:none;-webkit-user-select:none;overflow:hidden}
#showroom canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;outline:none}
#showroom .sr-top{position:relative;z-index:2;display:flex;align-items:flex-start;gap:10px;padding:12px 16px 0;pointer-events:none}
#showroom .sr-ttl{flex:1;min-width:0}#showroom h2{margin:0;font:700 21px/1.2 var(--f-head,inherit);color:#E6C777;letter-spacing:.01em}
#showroom .sr-sub{font-size:13px;color:#cfc3a6;margin-top:2px}
#showroom button{font:inherit;color:inherit;cursor:pointer;pointer-events:auto}
#showroom .sr-x{width:44px;height:44px;border-radius:50%;border:1px solid #6b5a33;background:#1c1912cc;font-size:20px;flex:none}
#showroom .sr-tabs{position:relative;z-index:2;display:flex;gap:6px;padding:10px 16px 0;overflow-x:auto;scrollbar-width:none}
#showroom .sr-tabs::-webkit-scrollbar{display:none}
#showroom .sr-tabs button{flex:none;border:1px solid #5a4b2c;background:#1c1912cc;border-radius:20px;padding:7px 14px;font-weight:600;font-size:14px}
#showroom .sr-tabs button[aria-pressed=true]{background:linear-gradient(135deg,#E6C777,#B48C30);color:#1a1408;border-color:#B48C30}
#showroom .sr-bot{position:absolute;left:0;right:0;bottom:0;z-index:2;padding:0 12px calc(10px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:8px;pointer-events:none}
#showroom .sr-row{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
#showroom .sr-act{border:1px solid #B48C30;background:#2a2213e6;border-radius:22px;padding:8px 16px;font-weight:700;font-size:14px;min-height:40px}
#showroom .sr-act[aria-pressed=true]{background:linear-gradient(135deg,#E6C777,#B48C30);color:#1a1408}
#showroom .sr-seg{display:inline-flex;border:1px solid #5a4b2c;border-radius:20px;overflow:hidden;background:#1c1912e6;pointer-events:auto}
#showroom .sr-seg button{border:0;background:none;padding:7px 11px;font-size:13px;min-height:36px}
#showroom .sr-seg button[aria-pressed=true]{background:#E6C777;color:#1a1408;font-weight:700}
#showroom .sr-seg span{align-self:center;padding:0 8px 0 4px;font-size:13px;color:#E6C777}
#showroom .sr-parts{display:flex;gap:5px;overflow-x:auto;scrollbar-width:none;padding:2px 2px;pointer-events:auto;justify-content:safe center}
#showroom .sr-parts::-webkit-scrollbar{display:none}
#showroom .sr-parts button{flex:none;border:1px solid #4a3f28;background:#16140fd9;border-radius:16px;padding:5px 11px;font-size:13px}
#showroom .sr-parts button[aria-pressed=true]{border-color:#E6C777;color:#E6C777}
#showroom .sr-card{pointer-events:auto;align-self:center;width:min(640px,100%);box-sizing:border-box;background:#17140ef2;border:1px solid #6b5a33;border-radius:14px;padding:12px 14px 10px;max-height:38vh;overflow:auto;position:relative}
#showroom .sr-card h3{margin:0 0 4px;font-size:17px;color:#E6C777;padding-left:36px}
#showroom .sr-card p{margin:0 0 6px;font-size:14.5px}
#showroom .sr-card .src a{display:inline-block;margin:0 0 4px 10px;color:#9fc3ff;font-size:13px}
#showroom .sr-card .cx{position:absolute;left:8px;top:8px;width:32px;height:32px;border-radius:50%;border:1px solid #5a4b2c;background:none}
#showroom .sr-legend{font-size:12px;color:#a99d82;text-align:center}
#showroom .sr-lbl{position:absolute;z-index:1;transform:translate(-50%,-50%);background:#16140fe0;border:1px solid #8a7240;color:#F3EAD3;border-radius:12px;padding:2px 9px;font-size:12.5px;white-space:nowrap;pointer-events:auto;cursor:pointer;transition:opacity .2s}
#showroom .sr-lbl.on{border-color:#E6C777;color:#E6C777}
#showroom .sr-cap{text-align:center;font-weight:700;color:#E6C777;min-height:1.4em;text-shadow:0 1px 3px #000}
@media (max-width:700px){#showroom h2{font-size:18px}#showroom .sr-sub{font-size:12px}#showroom .sr-card{max-height:42vh}#showroom .sr-lbl{font-size:11.5px;padding:1px 7px}}`;

function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;"})[c])}

function envMap(renderer){
  // a small soft "studio" around the vessel, only for gold reflections
  const sc=new T.Scene(),g=new T.SphereGeometry(50,32,16);
  const col=[],p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/50;const c=new T.Color().lerpColors(new T.Color(0x16120c),new T.Color(0x6e604a),Math.min(1,Math.max(0,(y+0.35)/0.6)));col.push(c.r,c.g,c.b)}
  g.setAttribute("color",new T.Float32BufferAttribute(col,3));sc.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
  [[0,40,10,30,0xffffff,1.6],[-35,15,20,14,0xffe2b0,1.2],[35,10,-20,12,0xfff1da,0.9],[0,8,40,18,0xffffff,0.5],[38,4,22,16,0xffe8c0,0.8],[-30,4,-34,16,0xffe8c0,0.7]].forEach(a=>{const m=new T.Mesh(new T.PlaneGeometry(a[3],a[3]*0.6),new T.MeshBasicMaterial({color:new T.Color(a[4]).multiplyScalar(a[5]),side:T.DoubleSide}));m.position.set(a[0],a[1],a[2]);m.lookAt(0,0,0);sc.add(m)});
  const pm=new T.PMREMGenerator(renderer);const t=pm.fromScene(sc,0.02).texture;pm.dispose();g.dispose();return t;
}
function shadowTex(){return canvasTex(128,128,(g,w,h)=>{const r=g.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,"rgba(0,0,0,.55)");r.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=r;g.fillRect(0,0,w,h)})}

function open(cfg){
  if(S)return;cfg=cfg||{};
  if(!document.getElementById("showroomCSS")){const st=el("style");st.id="showroomCSS";st.textContent=CSS;document.head.appendChild(st)}
  mats();
  const root=el("div");root.id="showroom";root.setAttribute("role","dialog");root.setAttribute("aria-label","חדר הכלים");
  root.innerHTML='<div class="sr-top"><div class="sr-ttl"><h2></h2><div class="sr-sub"></div></div><button type="button" class="sr-x" aria-label="יציאה מחדר הכלים">✕</button></div><div class="sr-tabs" role="tablist"></div><div class="sr-bot"><div class="sr-cap" aria-live="polite"></div><div class="sr-card" hidden></div><div class="sr-parts"></div><div class="sr-row sr-opts"></div><div class="sr-row sr-acts"></div><div class="sr-legend">גוררים לסיבוב · צובטים או גוללים לקירוב · לוחצים על חלק · 📜 מפורש · ⚖ הלכה · 💡 הצעה</div></div>';
  document.body.appendChild(root);
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.innerWidth<=700?2:1.75));renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=0.85;renderer.setClearColor(0x000000,0);
  root.insertBefore(renderer.domElement,root.firstChild);renderer.domElement.setAttribute("aria-hidden","true");
  const scene=new T.Scene();scene.environment=envMap(renderer);
  scene.add(new T.HemisphereLight(0xfff3dc,0x2a2116,0.3));
  const key=new T.DirectionalLight(0xfff0d6,1.0);key.position.set(-8,20,14);scene.add(key);
  const rim=new T.DirectionalLight(0xbcd2ff,0.6);rim.position.set(10,12,-14);scene.add(rim);
  const camera=new T.PerspectiveCamera(32,1,0.1,400);
  const plinth=new T.Mesh(new T.CylinderGeometry(1,1.04,1,64),MAT.plinth);scene.add(plinth);
  const sh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:shadowTex(),transparent:true,depthWrite:false}));sh.rotation.x=-Math.PI/2;scene.add(sh);
  S={ringN:0,root:new T.Group(),parts:[],renderer,scene,camera,dom:root,plinth,sh,yaw:-0.5,pitch:0.12,dist:40,tYaw:-0.5,tPitch:0.12,tDist:40,cy:9,tcy:9,auto:true,exploded:false,sel:null,item:0,opts:{},raf:0,t0:performance.now(),lastUI:0,dressT:null,labels:[],cfg};
  scene.add(S.root);
  ITEMS.forEach(it=>{S.opts[it.key]={};it.opts.forEach(op=>S.opts[it.key][op.k]=op.def)});
  if(cfg.altar)S.opts.altar.altar=cfg.altar;
  const tabs=root.querySelector(".sr-tabs");
  ITEMS.forEach((it,i)=>{const b=el("button",null,esc(it.tab));b.type="button";b.setAttribute("role","tab");b.onclick=()=>show(i);tabs.appendChild(b)});
  root.querySelector(".sr-x").onclick=close;
  // keys: Escape closes; nothing reaches the model behind while the room is open
  S.onKey=e=>{if(!S)return;if(e.key==="Escape"){e.preventDefault();if(S.sel)select(null);else close()}e.stopImmediatePropagation()};
  window.addEventListener("keydown",S.onKey,true);window.addEventListener("keyup",S.onKeyUp=e=>{if(S)e.stopImmediatePropagation()},true);
  S.onResize=()=>resize();window.addEventListener("resize",S.onResize);
  pointer(renderer.domElement);
  window.__SHOWROOM=true;document.body.classList.add("showroom-open");
  let start=0;if(cfg.item){const k=ITEMS.findIndex(x=>x.key===cfg.item);if(k>=0)start=k}
  show(start);resize();loop();
  try{root.querySelector(".sr-x").focus({preventScroll:true})}catch(e){}
}
function close(){
  if(!S)return;cancelAnimationFrame(S.raf);clearTimeout(S.dressT);
  window.removeEventListener("keydown",S.onKey,true);window.removeEventListener("keyup",S.onKeyUp,true);window.removeEventListener("resize",S.onResize);
  clearItem();S.scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){[].concat(o.material).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});
  if(S.scene.environment)S.scene.environment.dispose();Object.values(MAT).forEach(m=>{if(m.map)m.map.dispose();m.dispose()});
  S.renderer.dispose();try{S.renderer.forceContextLoss()}catch(e){}S.dom.remove();S=null;
  window.__SHOWROOM=false;document.body.classList.remove("showroom-open");
  try{const b=document.getElementById("showroomB");if(b)b.focus({preventScroll:true})}catch(e){}
}
function clearItem(){if(!S)return;S.labels.forEach(l=>l.remove());S.labels=[];S.parts.forEach(p=>{p.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});p.mc.forEach(m=>{if(m.map&&!Object.values(MAT).some(b=>b.map===m.map))m.map.dispose();m.dispose()});S.root.remove(p.g)});S.parts=[];S.flames=[];S.sel=null}
function show(i,keepView){
  const it=ITEMS[i];const wasEx=S.exploded&&keepView;clearItem();S.item=i;clearTimeout(S.dressT);S.dressing=false;
  S.ringN=0;const info=it.build(S.opts[it.key]);S.info=info;
  // anchors for the name tags (centre of each part at rest)
  S.parts.forEach(p=>{const b=new T.Box3().setFromObject(p.g);const c=b.isEmpty()?new T.Vector3():b.getCenter(new T.Vector3());p.anchor=c;p.box=b;
    if(p.key==="body")return;const l=el("div","sr-lbl",esc(p.name));l.onclick=e=>{e.stopPropagation();select(p)};S.dom.appendChild(l);p.lbl=l;S.labels.push(l)});
  const R=Math.max(info.w*0.42,4);S.plinth.scale.set(R,0.8,R);S.plinth.position.y=-0.4;S.sh.scale.set(R*1.7,R*1.7,1);S.sh.position.y=0.01;
  if(wasEx){S.parts.forEach(p=>{p.tgt=1;p.cur=1})}else S.exploded=false;
  S.tDist=fitDist();if(!keepView){S.cy=S.tcy;S.tYaw=S.yaw=info.dress?-0.35:-0.5;S.tPitch=S.pitch=0.1;S.tDist=fitDist();S.dist=S.tDist*1.25;S.auto=true}else S.tDist=fitDist();
  S.dom.querySelector("h2").textContent=info.title;S.dom.querySelector(".sr-sub").textContent=info.sub;
  S.dom.querySelectorAll(".sr-tabs button").forEach((b,k)=>b.setAttribute("aria-pressed",k===i?"true":"false"));
  // options (⚖ where the sources disagree)
  const ob=S.dom.querySelector(".sr-opts");ob.innerHTML="";
  it.opts.forEach(op=>{const sg=el("div","sr-seg");sg.appendChild(el("span",null,"⚖"));op.ch.forEach(c=>{const b=el("button",null,esc(c[1]));b.type="button";b.setAttribute("aria-pressed",S.opts[it.key][op.k]===c[0]?"true":"false");b.onclick=()=>{if(S.opts[it.key][op.k]===c[0])return;S.opts[it.key][op.k]=c[0];const sel=S.sel&&S.sel.key;show(i,true);if(sel){const p=S.parts.find(q=>q.key===sel);if(p)select(p)}};sg.appendChild(b)});ob.appendChild(sg)});
  const ab=S.dom.querySelector(".sr-acts");ab.innerHTML="";
  const ex=el("button","sr-act",info.dress?"הפשטה, לפי הסדר":"פירוק לחלקים");ex.type="button";ex.setAttribute("aria-pressed",S.exploded?"true":"false");ex.onclick=()=>explode(!S.exploded);ab.appendChild(ex);S.exBtn=ex;
  if(info.dress){const d=el("button","sr-act","להלביש, שלב אחר שלב ▶");d.type="button";d.onclick=dress;ab.appendChild(d)}
  const pl=S.dom.querySelector(".sr-parts");pl.innerHTML="";
  S.parts.slice().sort((a,b)=>(a.ord||0)-(b.ord||0)).forEach(p=>{const b=el("button",null,esc(p.name));b.type="button";b.onclick=()=>select(S.sel===p?null:p);p.chip=b;pl.appendChild(b)});
  S.dom.querySelector(".sr-cap").textContent="";
  select(null);
}
function fitDist(){const a=S.camera.aspect||1,f=Math.tan(S.camera.fov*Math.PI/360);const bb=new T.Box3(),o=new T.Vector3();
  S.parts.forEach(p=>{if(!p.box||p.box.isEmpty())return;const b=p.box.clone();if(S.exploded&&p.key!=="body")b.translate(o.set(p.off[0],p.off[1],p.off[2]));bb.union(b)});
  if(bb.isEmpty())return 40;S.tcy=(bb.min.y+bb.max.y)/2;const h=(bb.max.y-bb.min.y)*1.22,w=Math.max(Math.abs(bb.min.x),bb.max.x,Math.abs(bb.min.z),bb.max.z)*2*1.12;
  const ph=window.innerWidth<=700?1.45:1.3; /* the panels above and below take part of the screen */
  return Math.max(h*ph/(2*f),w/(2*f*a))+w*0.3}
function explode(on){S.exploded=on;S.dressing=false;clearTimeout(S.dressT);S.dom.querySelector(".sr-cap").textContent="";
  const ps=S.parts.filter(p=>p.key!=="body");const n=ps.length;
  // undressing goes in reverse order (the last garment comes off first); dressing in Rambam's order
  ps.forEach(p=>{p.tgt=on?1:0;p.delay=S.info.dress?(on?(n-(p.ord||0))*0.12:(p.ord||0)*0.12):0});
  if(S.exBtn)S.exBtn.setAttribute("aria-pressed",on?"true":"false");S.tDist=fitDist();if(on&&!S.info.dress){S.tYaw=-0.85;S.tPitch=0.18}S.auto=false}
function dress(){ // 📜 the order of dressing (Rambam, Klei HaMikdash 10:1-3)
  const ps=S.parts.filter(p=>p.key!=="body").sort((a,b)=>a.ord-b.ord);S.exploded=true;ps.forEach(p=>{p.tgt=1;p.delay=0});if(S.exBtn)S.exBtn.setAttribute("aria-pressed","true");S.tDist=fitDist();S.auto=false;S.dressing=true;
  const cap=S.dom.querySelector(".sr-cap");let k=0;clearTimeout(S.dressT);
  const step=()=>{if(!S||!S.dressing)return;if(k>=ps.length){cap.textContent="כך לובשים, לפי הרמב״ם (כלי המקדש י, א-ג)";S.exploded=false;if(S.exBtn)S.exBtn.setAttribute("aria-pressed","false");S.tDist=fitDist();return}
    const p=ps[k++];p.tgt=0;p.delay=0;cap.textContent=p.name;S.dressT=setTimeout(step,1300)};
  S.dressT=setTimeout(step,900)}
function select(p){if(!S)return;S.sel=p;const card=S.dom.querySelector(".sr-card");
  S.parts.forEach(q=>{const on=q===p;q.mc.forEach(m=>{if(m.emissive)m.emissive.setHex(on?0x5a3d0a:0x000000)});if(q.chip)q.chip.setAttribute("aria-pressed",on?"true":"false");if(q.lbl)q.lbl.classList.toggle("on",on)});
  if(!p){card.hidden=true;card.innerHTML="";return}
  card.innerHTML='<button type="button" class="cx" aria-label="סגירה">✕</button><h3>'+esc(p.name)+'</h3><p>'+esc(p.text)+'</p>'+(p.src&&p.src.length?'<div class="src">'+p.src.map(s=>'<a href="'+esc(s.u)+'" target="_blank" rel="noopener">'+esc(s.t)+'</a>').join("")+'</div>':'');
  card.hidden=false;card.scrollTop=0;card.querySelector(".cx").onclick=()=>select(null);S.auto=false;
  if(p.chip)try{p.chip.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})}catch(e){}}

function pointer(cv){
  const pts=new Map();let down=null,pinch0=0,dist0=0;const ray=new T.Raycaster(),v=new T.Vector2();
  cv.addEventListener("pointerdown",e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);S.auto=false;if(pts.size===1)down=[e.clientX,e.clientY,S.yaw,S.pitch,performance.now()];if(pts.size===2){const a=[...pts.values()];pinch0=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);dist0=S.tDist;down=null}});
  cv.addEventListener("pointermove",e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
    if(pts.size===2){const a=[...pts.values()];const d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pinch0>0)S.tDist=clampD(dist0*pinch0/d);return}
    if(down){const dx=e.clientX-down[0],dy=e.clientY-down[1];S.tYaw=S.yaw=down[2]-dx*0.008;S.tPitch=S.pitch=Math.max(-0.15,Math.min(1.2,down[3]+dy*0.006))}});
  const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);
    if(down&&pts.size===0){const m=Math.hypot(e.clientX-down[0],e.clientY-down[1]);if(m<7&&performance.now()-down[4]<600){const r=cv.getBoundingClientRect();v.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(v,S.camera);
      const hit=ray.intersectObjects(S.root.children,true).find(h=>h.object.userData.part&&h.object.userData.part.key!=="body");select(hit?hit.object.userData.part:null)}}
    down=null;if(pts.size<2)pinch0=0};
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  cv.addEventListener("wheel",e=>{e.preventDefault();S.auto=false;S.tDist=clampD(S.tDist*Math.exp(e.deltaY*0.0012))},{passive:false});
}
function clampD(d){const f=fitDist();return Math.max(f*0.28,Math.min(f*2.2,d))}
function resize(){if(!S)return;const w=window.innerWidth,h=window.innerHeight;S.renderer.setSize(w,h,false);S.camera.aspect=w/h;
  // on a phone the panel at the bottom covers part of the view: aim the picture a little higher
  const bot=S.dom.querySelector(".sr-bot"),top=S.dom.querySelector(".sr-tabs");const bh=bot?bot.getBoundingClientRect().height:0,th=top?top.getBoundingClientRect().bottom:0;const shift=(bh-th)*0.5;
  S.camera.setViewOffset(w,h,0,Math.round(Math.max(0,shift)),w,h);S.camera.updateProjectionMatrix()}
const ease=t=>t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function loop(){if(!S)return;S.raf=requestAnimationFrame(loop);
  const now=performance.now(),dt=Math.min(0.05,(now-(S.last||now))/1000);S.last=now;
  if(S.auto)S.tYaw-=dt*0.18,S.yaw=S.tYaw;
  S.yaw+=(S.tYaw-S.yaw)*Math.min(1,dt*8);S.pitch+=(S.tPitch-S.pitch)*Math.min(1,dt*8);S.dist+=(S.tDist-S.dist)*Math.min(1,dt*5);S.cy+=(S.tcy-S.cy)*Math.min(1,dt*5);
  const c=S.camera,cp=Math.cos(S.pitch);c.position.set(Math.sin(S.yaw)*cp*S.dist,S.cy+Math.sin(S.pitch)*S.dist,Math.cos(S.yaw)*cp*S.dist);c.lookAt(0,S.cy,0);
  S.parts.forEach(p=>{if(p.delay>0){p.delay-=dt;return}const sp=S.info.dress?1.5:1.6;p.cur+=Math.sign(p.tgt-p.cur)*Math.min(Math.abs(p.tgt-p.cur),dt*sp);const e=ease(p.cur);
    let off=p.off;if(S.info.dress&&p.key!=="body"){off=p.off}p.g.position.set(off[0]*e,off[1]*e,off[2]*e)});
  (S.flames||[]).forEach(f=>{const s=1+0.12*Math.sin(now*0.011+f.userData.ph)+0.06*Math.sin(now*0.023+f.userData.ph*2);f.scale.set(1,s,1)});
  // name tags: shown when the parts are apart, or on the chosen part
  if(S.labels.length){const w=window.innerWidth,h=window.innerHeight,v=new T.Vector3();
    S.parts.forEach(p=>{if(!p.lbl)return;const vis=(S.exploded&&p.cur>0.6)||S.sel===p;if(!vis){p.lbl.style.opacity="0";p.lbl.style.pointerEvents="none";return}
      v.copy(p.anchor).add(p.g.position);v.project(c);if(v.z>1){p.lbl.style.opacity="0";return}
      p.lbl.style.left=((v.x+1)/2*w).toFixed(1)+"px";p.lbl.style.top=((1-v.y)/2*h).toFixed(1)+"px";p.lbl.style.opacity="1";p.lbl.style.pointerEvents="auto"})}
  S.renderer.render(S.scene,c);
}
window.TempleShowroom={open,close,isOpen:()=>!!S,items:ITEMS.map(i=>i.key),_state:()=>S};
})();
