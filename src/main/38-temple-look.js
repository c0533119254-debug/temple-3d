// ==== 169.1–169.3: מראה המקדש — אבן לפי סוג המבנה, ודלתות זהב בשערים (תוכנית: project files temple-look-169/תוכנית-מראה-המקדש-169.md) ====
// אין כאן שום מידה ושום שינוי בצורת המבנים: רק איזה חומר מקבל כל חלק, ודלתות פתוחות שצמודות לקירות המעבר.
// רץ בסוף build(), לפני mergeStatic, כי האיחוד מקבץ רשתות לפי חומר.
const LOOK=(function(){
  let MT=null;
  function mats(){if(MT)return MT;MT={};
    // 💡 הבית: שיש לבן, ושורה אחת מכל ארבע בגוון אפור־כחלחל ("כוחלא"), שורה בולטת ושורה שוקעת.
    // 📜 "באבני שישא כוחלא ומרמרא. אפיק שפה ועייל שפה, כי היכי דלקבל סידא... דמיתחזי כאדותא דימא" (סוכה נא ע״ב; בבא בתרא ד ע״א).
    // רש״י שם: מרמרא — שיש לבן; כוחלא — שיש צבוע ככחול; "שורה של אבנים נכנסה ושורה יוצאה".
    const S=512,CH=S/4,r=rng(1690),rows=[];
    for(let j=0;j<4;j++){const xs=[0];let x=r()*S*0.4;while(x<S){xs.push(x);x+=S*(0.3+r()*0.28)}rows.push(xs)}
    const col=cv(S,S,(x,w,h)=>{for(let j=0;j<4;j++){const kc=j===2,y0=j*CH;rows[j].forEach((x0,i)=>{const x1=i+1<rows[j].length?rows[j][i+1]:S,v=r();
        const base=kc?[200+v*8,204+v*8,206+v*8]:[228+v*10,224+v*10,214+v*10];x.fillStyle="rgb("+base.map(c=>Math.min(255,c|0)).join(",")+")";x.fillRect(x0,y0,x1-x0,CH);
        // עורקי שיש דקים
        x.strokeStyle=kc?"rgba(120,132,148,.28)":"rgba(160,150,135,.16)";x.lineWidth=1;for(let k=0;k<3;k++){x.beginPath();let px=x0+r()*(x1-x0),py=y0;x.moveTo(px,py);while(py<y0+CH){px+=(r()-0.5)*14;py+=6+r()*8;x.lineTo(px,Math.min(py,y0+CH))}x.stroke()}
        if(i===0&&rows[j][0]===0){}x.fillStyle="rgba(120,110,95,.38)";x.fillRect(x0,y0,2,CH)});x.fillStyle="rgba(120,110,95,.45)";x.fillRect(0,y0,w,2)}
      noiseFill(x,w,h,10,1691)});
    const hc=cv(S,S,(x,w,h)=>{for(let j=0;j<4;j++){const y0=j*CH,out=j%2===0;const g=x.createLinearGradient(0,y0,0,y0+CH);const a=out?235:150,b=out?205:130;
        g.addColorStop(0,"rgb(60,60,60)");g.addColorStop(0.05,"rgb("+a+","+a+","+a+")");g.addColorStop(0.92,"rgb("+b+","+b+","+b+")");g.addColorStop(1,"rgb(60,60,60)");x.fillStyle=g;x.fillRect(0,y0,w,CH);
        rows[j].forEach(x0=>{x.fillStyle="rgb(70,70,70)";x.fillRect(x0-1,y0,3,CH)})}noiseFill(x,w,h,14,1692)});
    const cT=tex(col,true),nT=tex(normalFrom(hc,2.4));[cT,nT].forEach(t=>t.repeat.set(0.5,0.5));
    MT.house=new THREE.MeshStandardMaterial({map:cT,normalMap:nT,roughness:0.72,envMapIntensity:0.42,color:0xffffff});weather(MT.house,0.06,0.05);
    // ⚖️ הבית מסויד לבן: "ומלבנים אותן פעמים בשנה... וההיכל — פעם אחת בפסח" (מידות ג, ד). לכן גם הקורנישים, המסגרות והיסוד של הבית בהירים
    MT.houseT=M.stoneL.clone();MT.houseT.color=new THREE.Color(0xf1ebdf);MT.houseT.envMapIntensity=0.5;MT.houseT.onBeforeCompile=M.stoneL.onBeforeCompile;MT.houseT.customProgramCacheKey=M.stoneL.customProgramCacheKey;
    // 💡 הלשכות, המטבחות והסטווים: אבן גיר מקומית חמה (גוון דבש), כהה מעט מהבית, כדי שהבית יבלוט. הצבע לא מפורש במקורות
    const warm=(m,c)=>{const q=m.clone();q.color=new THREE.Color(c);q.onBeforeCompile=m.onBeforeCompile;q.customProgramCacheKey=m.customProgramCacheKey;return q};
    MT.chL=warm(M.stoneL,0xe9cf9f);MT.ch2=warm(M.stone2,0xdcc192);MT.chS=warm(M.stone,0xe4c999);
    // ⚖️ דלתות השערים מצופות זהב: "כל השערים שהיו שם נשתנו להיות של זהב, חוץ משער ניקנור" (מידות ב, ג); "אפילו שערי העזרה מחפין אותן זהב אם מצאה ידם" (רמב״ם, בית הבחירה א, יט)
    const dc=cv(128,512,(x,w,h)=>{x.fillStyle="#b98b34";x.fillRect(0,0,w,h);const pn=(y0,y1)=>{x.fillStyle="#d6a94e";x.fillRect(16,y0,w-32,y1-y0);x.strokeStyle="rgba(80,52,12,.7)";x.lineWidth=3;x.strokeRect(16,y0,w-32,y1-y0);x.strokeStyle="rgba(255,232,170,.5)";x.lineWidth=1.5;x.strokeRect(22,y0+6,w-44,y1-y0-12)};
      pn(18,150);pn(170,330);pn(350,494);x.fillStyle="rgba(80,52,12,.8)";for(let y=40;y<h;y+=56){x.beginPath();x.arc(8,y,3,0,7);x.fill();x.beginPath();x.arc(w-8,y,3,0,7);x.fill()}noiseFill(x,w,h,12,1693)});
    MT.door=new THREE.MeshStandardMaterial({map:tex(dc,true),metalness:0.72,roughness:0.36,roughnessMap:T.metR,color:0xffffff,emissive:0x2a1904,emissiveIntensity:0.35,envMapIntensity:1.0});
    return MT}
  const STONE=new Set(),HOUSE_SKIP=/שולחן|שלחן|מנורה|כיור|מזבח/,
    CHAMB=/לשכ|בתי הכהנים|בית המבשלים|בית אבטינס|מקום הבישול|בית המטבחיים|סטווים|הסטיו|מטבח|בתי טבילה|מרכז|בית המדרש|בן אחיה|הבניין שמול|המסיבה לבית|בית דין/;
  const GATE_N="דלתות השער",GATE_T=" ⚖️ דלתות השער מצופות זהב: \"כל השערים שהיו שם נשתנו להיות של זהב, חוץ משער ניקנור\" (מידות ב, ג), ו\"אפילו שערי העזרה מחפין אותן זהב אם מצאה ידם\" (רמב״ם, הלכות בית הבחירה א, יט). 💡 שתי כנפיים פתוחות ביום וצמודות לקירות המעבר; מקומן בקצה השער, הגובה והעיטור הם הצעה.";
  // X0,N0,A: אותו מיפוי כמו W(u,v) בתוך build
  function apply(g,X0,N0,info){const m=mats();STONE.clear();[M.stone,M.stone2,M.stoneL,M.marble,M.stepD].forEach(q=>q&&STONE.add(q));
    const U=x=>(x-X0)/A,V=z=>(z+N0)/A,bb=new THREE.Box3(),c=new THREE.Vector3();g.updateMatrixWorld(true);
    const hv0=info.vmin-1,hv1=info.vmax+1,list=[],chBoxes=[];let nH=0,nC=0;
    g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry||!o.geometry.attributes.position)return;if(o.geometry.boundingBox==null)o.geometry.computeBoundingBox();bb.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);bb.getCenter(c);
      const n=o.userData&&o.userData.n||"",e={o,u:U(c.x),v:V(c.z),y:c.y/A,n,box:bb.clone()};list.push(e);if(n&&CHAMB.test(n))chBoxes.push(bb.clone().expandByScalar(1.2*A))});
    const inHouse=e=>e.u>97.5&&e.u<203&&e.v>hv0&&e.v<hv1&&e.y>7.4&&!HOUSE_SKIP.test(e.n);
    const swap=(o,f)=>{if(Array.isArray(o.material)){o.material=o.material.map(q=>STONE.has(q)?f(q):q);return true}if(!STONE.has(o.material))return false;o.material=f(o.material);return true};
    const toHouse=q=>q===M.marble?m.house:m.houseT,toCh=q=>q===M.stoneL?m.chL:q===M.stone?m.chS:q===M.marble?q:m.ch2;
    list.forEach(e=>{if(inHouse(e)){if(swap(e.o,toHouse))nH++;return}
      let ch=e.n?CHAMB.test(e.n):false;if(!e.n&&!ch){for(const b of chBoxes)if(b.containsPoint(e.box.getCenter(c))){ch=true;break}}
      if(ch&&swap(e.o,toCh))nC++});
    // ⚖️ דלתות זהב בשערים הפתוחים (לא בשער המזרחי הפנימי, שכבר יש לו דלתות נחושת, ולא בשער המזרחי החיצוני הסגור)
    let nD=0;const di={n:GATE_N,r:"מידות ב, ג; רמב״ם, הלכות בית הבחירה א, יט",t:GATE_T.trim()};
    (GLIST||[]).forEach(G=>{if(G.axis==="e")return;const MI=G.floor>4,hB=GATE==="high"?40:20,top=G.floor+hB-5.05,s0=MI?44.4:0.6,s1=s0+4.9;
      [-1,1].forEach(sd=>{const a0=G.outward*(G.L/2-s0),a1=G.outward*(G.L/2-s1),w0=sd*(G.pass/2-0.02),w1=sd*(G.pass/2-0.28);
        const u0=Math.min(a0,a1),u1=Math.max(a0,a1),p0=Math.min(w0,w1),p1=Math.max(w0,w1);
        const bx=G.axis==="n"?[G.cu+p0,G.cv+u0,G.cu+p1,G.cv+u1]:[G.cu+u0,G.cv+p0,G.cu+u1,G.cv+p1];
        const w=(bx[2]-bx[0])*A,d=(bx[3]-bx[1])*A,h=(top-G.floor)*A,geo=new THREE.BoxGeometry(w,h,d),uv=geo.attributes.uv;
        const mesh=new THREE.Mesh(geo,m.door);mesh.position.set(X0+(bx[0]+bx[2])/2*A,(G.floor+top)/2*A,-(N0-(bx[1]+bx[3])/2*A));mesh.castShadow=false;mesh.receiveShadow=true;mesh.userData=di;cPick.push(mesh);g.add(mesh);nD++})});
    // הסבר בכרטיסים
    list.forEach(e=>{const d=e.o.userData;if(!d||!d.t||d.look169)return;
      if(d.n==="הבית"){d.look169=1;d.t+=" ⚖️ הבית מסויד לבן: \"ומלבנים אותן פעמים בשנה... וההיכל — פעם אחת בפסח\" (מידות ג, ד). 💡 אבן השיש הלבנה, עם שורה אפורה־כחלחלה, ושורה בולטת ושורה שוקעת, לפי בניין הבית השני: \"באבני שישא כוחלא ומרמרא, אפיק שפה ועייל שפה... דמיתחזי כאדותא דימא\" (סוכה נא ע״ב; רש״י שם: \"שורה של אבנים נכנסה ושורה יוצאה\"). ביחזקאל אין חומר לקירות מבחוץ."}
      else if(d.n==="לשכה בחצר החיצונה"){d.look169=1;d.t+=" 💡 אבן הלשכות בגוון חם, כהה מעט מאבן הבית, כדי שהבית יבלוט. הצבע לא מפורש במקורות."}});
    window.__LOOK169={house:nH,chambers:nC,doors:nD};return window.__LOOK169}
  return{apply,mats}
})();
