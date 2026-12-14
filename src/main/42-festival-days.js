// ---- 150.0: המועדים במקדש. יום הכיפורים כיום שלם לפי משנה יומא והרמב״ם (הלכות עבודת יום הכיפורים): שלבים לפי השעה, קהל בלבן שכורע ונופל על פניו כשהשם יוצא מפי הכהן הגדול, קריאת התורה בעזרת הנשים, והליווי הביתה.
// 📜 מפורש · ⚖️ הלכה · 💡 הצעה לתצוגה. אין כאן קריינות ואין מוזיקה. השחקנים (הכהן הגדול, הפר, השעירים) הם של סיור יום הכיפורים (ACTS.yk), והקהל חדש.
let YKPICK=false,YKSTAGE="vidui1";
/* השעון של «יום במקדש» (149) לא מחליף חג: כל שלב של חג בוחר את החג שלו בכפתור החג, כמו משתמש */const festOn=k=>{const b=document.querySelector('#festSeg button[data-fest="'+k+'"]');if(b&&b.getAttribute("aria-pressed")!=="true")b.click()};
const YKD=(function(){
  const WQ=(u,v,y)=>new THREE.Vector3(COMP.X0+u*A,y*A,-(COMP.N0-v*A));
  const SR="יומא",RM="רמב״ם, הלכות עבודת יום הכיפורים";
  /* השלבים. h: שעה (פונקציה של הזריחה ne, השקיעה sh ואורך שעה זמנית zh), או null = לילה. act/garb: הכהן הגדול. bow: הקהל כורע ונופל על פניו. */
  const SH={"chatzot": "חצות", "barkai": "ברקאי", "tamid": "התמיד", "vidui1": "וידוי א׳", "lots": "הגורלות", "vidui2": "וידוי ב׳", "ketoret": "הקטורת", "hazaot": "ההזאות", "azazel": "השעיר", "read": "קריאת התורה", "eil": "האילים", "kaf": "הכף והמחתה", "erev": "בין הערביים", "home": "הליווי הביתה"},S=(k,n,h,act,garb,bow,r,t,pose)=>({k,n,b:SH[k],h,act,garb,bow,r,t,pose});
  const ST=[
    S("chatzot","חצות הלילה",null,"parh","own",0,SR+" א, ח; "+SR+" א, ו-ז; "+RM+" ד, א",
      "⚖️ ביום הכיפורים תורמים את הדשן מחצות הלילה, ולא בקריאת הגבר כמו בכל יום. 📜 \"ולא היתה קריאת הגבר מגעת עד שהיתה עזרה מלאה מישראל\" (יומא א, ח). 📜 הכהן הגדול אינו ישן כל הלילה: אם היה חכם, דורש, ואם לאו, תלמידי חכמים דורשים לפניו, ופרחי כהונה מקישים לפניו באצבע (יומא א, ו-ז). 💡 מספר האנשים בעזרה ומקומם הם הצעה לתצוגה.",[300,330,46,250,252,8]),
    S("barkai","ברקאי — הטבילה הראשונה",Z=>Z.ne-0.6,"mikve","gold",0,SR+" ג, א-ד",
      "📜 הממונה אומר: צאו וראו אם הגיע זמן השחיטה. הרואה אומר: ברקאי (יומא ג, א). 📜 פורסים סדין של בוץ בינו לבין העם, והוא פושט, יורד וטובל, עולה ומסתפג, לובש בגדי זהב ומקדש ידיו ורגליו (יומא ג, ד). 📜 חמש טבילות ועשרה קידושין טובל ומקדש בו ביום (יומא ג, ג).",[216,236,14,200,214,9]),
    S("tamid","התמיד ומוסף היום",Z=>Z.ne+0.25,"altar","gold",0,SR+" ג, ד; "+RM+" ד, א",
      "📜 הכהן הגדול שוחט את התמיד בעצמו, נכנס להקטיר קטורת של שחר ולהטיב את הנרות (יומא ג, ד). ⚖️ הרמב״ם: אחרי התמיד מקריב את הפר ושבעת הכבשים של מוסף היום, ואחר כך פושט בגדי זהב, טובל ולובש בגדי לבן (רמב״ם ד, א).",[280,288,24,250,262,16]),
    S("vidui1","וידוי ראשון על הפר",Z=>Z.ne+1.3,"bull1","white",1,SR+" ג, ח; "+SR+" ו, ב; "+RM+" ב, ז",
      "📜 הפר עומד בין האולם ולמזבח, והכהן הגדול סומך שתי ידיו עליו ומתוודה: \"אנא השם, עויתי פשעתי חטאתי לפניך אני וביתי\" (יומא ג, ח). 📜 \"והכהנים והעם העומדים בעזרה, כשהיו שומעים שם המפורש שהוא יוצא מפי כהן גדול, היו כורעים ומשתחוים ונופלים על פניהם, ואומרים: ברוך שם כבוד מלכותו לעולם ועד\" (יומא ו, ב). 💡 הקהל בתצוגה כורע שוב ושוב, כל כמה שניות.",[292,212,30,236,248,9]),
    S("lots","הגורלות",Z=>Z.ne+1.7,"lots","white",1,SR+" ד, א-ב",
      "📜 טרף בקלפי והעלה שני גורלות, אחד כתוב עליו לשם ואחד כתוב עליו לעזאזל. הסגן בימינו וראש בית אב משמאלו (יומא ד, א). 📜 נותנם על שני השעירים ואומר: לה׳ חטאת, \"והן עונין אחריו: ברוך שם כבוד מלכותו לעולם ועד\" (יומא ד, א). 📜 קושר לשון של זהורית בראש השעיר המשתלח (יומא ד, ב).",[300,262,30,272,232,8]),
    S("vidui2","וידוי שני ושחיטת הפר",Z=>Z.ne+2.1,"bull2","white",1,SR+" ד, ב-ג",
      "📜 בא לו אצל פרו שנייה, סומך ומתוודה: \"אני וביתי ובני אהרן עם קדושיך\", והם עונים אחריו: ברוך שם כבוד מלכותו לעולם ועד (יומא ד, ב). 📜 שוחט את הפר, ונותן את הדם למי שממרס בו, שלא יקרוש (יומא ד, ג).",[292,212,30,236,248,9]),
    S("ketoret","הקטורת לפני ולפנים",Z=>Z.ne+2.6,"kodesh","white",0,SR+" ה, א; "+RM+" ד, ב",
      "📜 נוטל מחתה בימינו וכף בשמאלו, נכנס לבדו עד הארון, צובר את הקטורת על הגחלים, \"ונתמלא כל הבית כלו עשן\". ביציאה מתפלל תפילה קצרה בהיכל, \"שלא להבעית את ישראל\" (יומא ה, א). ⚖️ בשעת הקטורת כל העם פורשים מן ההיכל בלבד (רמב״ם ד, ב).",[262,250,30,150,250,14]),
    S("hazaot","ההזאות ומזבח הזהב",Z=>Z.ne+3.0,"goldalt","white",0,SR+" ה, ג-ו",
      "📜 מזה מדם הפר ומדם השעיר, אחת למעלה ושבע למטה, וסופר: אחת, אחת ואחת (יומא ה, ג). 📜 מערב את הדמים ומזה על קרנות מזבח הזהב, ועל טהרו שבע פעמים (יומא ה, ה). כל זה בתוך ההיכל, ומבחוץ לא רואים.",[262,250,30,150,250,14]),
    S("azazel","השעיר המשתלח",Z=>Z.ne+3.6,"azazel","white",1,SR+" ו, ב-ח; ויקרא טז, כא-כב",
      "📜 סומך שתי ידיו על השעיר המשתלח ומתוודה על עוונות כל ישראל, והעם בעזרה כורעים ונופלים על פניהם: ברוך שם (יומא ו, ב). 📜 מוסרו למי שהוכן לכך, ומיקירי ירושלים מלווים אותו עד הסוכה הראשונה (יומא ו, ג-ד). 📜 כשהגיע למדבר מניפים בסודרין ויודעים. רבי ישמעאל אומר: לשון של זהורית היה קשור על פתחו של היכל, וכשהגיע השעיר למדבר הלשון מלבין (יומא ו, ח).",[306,208,32,262,242,8]),
    S("read","קריאת התורה בעזרת הנשים",Z=>Z.ne+4.6,"read","white",0,SR+" ז, א-ב; "+RM+" ג, ח-י; "+SR+" סט ע״ב; מלבי״ם, יחזקאל מ, יז",
      "⚖️ \"כיון שהגיע שעיר למדבר, יצא כהן גדול לעזרת הנשים לקרות בתורה\" (רמב״ם ג, ח). 📜 חזן הכנסת נותן את ספר התורה לראש הכנסת, ראש הכנסת לסגן, והסגן לכהן הגדול. הוא קורא \"אחרי מות\" ו\"אך בעשור\", גולל, ואומר: \"יותר ממה שקראתי לפניכם כתוב כאן\", ו\"ובעשור\" שבחומש הפקודים קורא על פה (יומא ז, א). ⚖️ כל העם עומדים לפניו (רמב״ם ג, י). 📜 באותה שעה שורפים את הפר והשעיר, ולכן הרואה את הקריאה אינו רואה את השריפה (יומא ז, ב). 💡 במודל, לפי המלבי״ם, החצר החיצונה היא עזרת הנשים. מקום הקריאה בה הוא הצעה לתצוגה.",[408,226,16,366,246,6]),
    S("eil","אילו ואיל העם",Z=>Z.ne+5.4,"altar","gold",0,SR+" ז, ג",
      "📜 טובל, לובש בגדי זהב, \"ויצא ועשה את אילו ואת איל העם, ואת שבעת כבשים תמימים בני שנה, דברי רבי אליעזר. רבי עקיבא אומר: עם תמיד של שחר היו קרבין\" (יומא ז, ג).",[280,288,24,250,262,16]),
    S("kaf","הוצאת הכף והמחתה",Z=>Z.ne+8.1*Z.zh,"kodesh","white",0,SR+" ז, ד",
      "📜 טובל, לובש בגדי לבן, ומקדש ידיו ורגליו. \"נכנס להוציא את הכף ואת המחתה\" מקודש הקודשים (יומא ז, ד). זו הפעם הרביעית היום שהוא נכנס לפני ולפנים.",[262,250,30,150,250,14]),
    S("erev","תמיד של בין הערביים",Z=>Z.ne+9.5*Z.zh,"goldalt","gold",0,SR+" ז, ד; פסחים ה, א",
      "📜 טובל בפעם החמישית, לובש בגדי זהב, \"ונכנס להקטיר קטרת של בין הערבים ולהטיב את הנרות\" (יומא ז, ד). ⚖️ תמיד של בין הערביים נשחט בשמונה ומחצה וקרב בתשעה ומחצה (פסחים ה, א).",[280,288,24,250,262,16]),
    S("home","מלווים אותו עד ביתו",Z=>Z.sh+0.45,"home","own",0,SR+" ז, ד; תענית ד, ח",
      "📜 \"הביאו לו בגדי עצמו, ולבש, ומלוין אותו עד ביתו. ויום טוב היה עושה לאוהביו בשעה שיצא בשלום מן הקדש\" (יומא ז, ד). 📜 \"לא היו ימים טובים לישראל כחמשה עשר באב וכיום הכפורים\" (תענית ד, ח). 💡 הדרך: בשער הדרומי, כי השער המזרחי סגור (יחזקאל מד, ב). מספר המלווים הוא הצעה לתצוגה.",[214,420,26,250,372,4])];
  const BY={};ST.forEach(s=>BY[s.k]=s);
  const zz=()=>{const d=DOY,ne=hourAtEl(-0.833,true,d),sh=hourAtEl(-0.833,false,d);return{ne,sh,zh:(sh-ne)/12}};
  const hourOf=s=>s.h?Math.round(s.h(zz())*20)/20:null;
  /* ---- הקהל ---- */
  let B=null,par=null;const rs=rng(15010);
  const freeAt=(u,v,y,r)=>{const p=WQ(u,v,y),R=r*A;for(const c of COL){if(c.y1<p.y+0.25||c.y0>p.y+1.9)continue;if(p.x>c.x0-R&&p.x<c.x1+R&&p.z>c.z0-R&&p.z<c.z1+R)return false}return true};
  const scat=(n,u0,v0,u1,v1,y,keep,r)=>{const out=[],hs=new Map(),key=(a,b)=>a*4096+b,cell=q=>Math.floor(q/r);
    const a0=WQ(u0,v0,y),a1=WQ(u1,v1,y),cl=COL.filter(c=>!(c.y1<a0.y+0.25||c.y0>a0.y+1.9||c.x1<a0.x-1||c.x0>a1.x+1||c.z1<Math.min(a0.z,a1.z)-1||c.z0>Math.max(a0.z,a1.z)+1)),R=0.5*A;
    let tr=0;while(out.length<n&&tr++<n*40){const u=u0+rs()*(u1-u0),v=v0+rs()*(v1-v0);if(keep.some(k=>u>k[0]&&u<k[2]&&v>k[1]&&v<k[3]))continue;const cu=cell(u),cv=cell(v);let near=false;
      for(let i=-1;i<=1&&!near;i++)for(let j=-1;j<=1&&!near;j++){const L=hs.get(key(cu+i,cv+j));if(L)for(const q of L)if(Math.abs(q[0]-u)<r&&Math.abs(q[1]-v)<r){near=true;break}}if(near)continue;
      const p=WQ(u,v,y);let hit=false;for(const c of cl)if(p.x>c.x0-R&&p.x<c.x1+R&&p.z>c.z0-R&&p.z<c.z1+R){hit=true;break}if(hit)continue;const q=[u,v];out.push(q);const kk=key(cu,cv);(hs.get(kk)||hs.set(kk,[]).get(kk)).push(q)}return out};
  const skin=new THREE.MeshStandardMaterial({color:0xc99a74,roughness:0.8});
  /* קבוצת אנשים: גוף + ראש, בלבוש לבן של יום הכיפורים (ctx "kippur"). המקומות במטריצות, והמערכת של המרחק (FIG.LOD) מציירת רחוק בפחות פרטים */
  function crowd(gr,pts,y,who,face,info){const n=pts.length,fig=FIG.mesh(n,FIG.mat(0xffffff),{kit:"all",ctx:"kippur",who}),head=new THREE.InstancedMesh(FIG.head(),skin,n);
    fig.frustumCulled=head.frustumCulled=false;fig.castShadow=false;fig.userData=head.userData=info;gr.add(fig,head);PICK.push(fig);
    const P=pts.map((q,i)=>{const p=WQ(q[0],q[1],y),a=face(q[0],q[1]);fig.dress(i,"kippur",who,i*131+7);fig.setAmp(i,0);return{p,a,ph:rs()*0.6,k:-1}});
    const o={fig,head,P,n,t:0,set(i,bow){const q=P[i];if(Math.abs(q.k-bow)<0.004)return false;q.k=bow;const th=bow*1.45,D=o.D;D.position.copy(q.p);D.position.y+=0.1*bow;D.rotation.set(0,q.a,-th);D.scale.setScalar(1);D.updateMatrix();fig.setMatrixAt(i,D.matrix);o.M.makeTranslation(0,1.56,0);o.M.premultiply(D.matrix);head.setMatrixAt(i,o.M);return true},
      D:new THREE.Object3D(),M:new THREE.Matrix4(),
      pose(bowF){let ch=false;for(let i=0;i<n;i++)if(o.set(i,bowF(P[i])))ch=true;if(ch){fig.instanceMatrix.needsUpdate=head.instanceMatrix.needsUpdate=true}}};
    o.pose(()=>0);FIG.LOD.add([fig,head]);return o}
  const INFO={n:"הקהל ביום הכיפורים",r:SR+" א, ח; "+SR+" ו, ב; "+RM+" ב, ז; תענית ד, ח",t:"📜 \"ולא היתה קריאת הגבר מגעת עד שהיתה עזרה מלאה מישראל\" (יומא א, ח). ⚖️ כששומעים את השם המפורש יוצא מפי הכהן הגדול, \"היו כורעים ומשתחוים ונופלים על פניהם, ואומרים: ברוך שם כבוד מלכותו לעולם ועד\" (יומא ו, ב; רמב״ם ב, ז). ⚖️ ביום הכיפורים אסורים בנעילת הסנדל (יומא ח, א), ולכן כולם יחפים. 💡 הלבוש הלבן הוא הצעה לתצוגה, לפי בנות ירושלים שיוצאות \"בכלי לבן\" ביום הכיפורים (תענית ד, ח). מספר האנשים ומקומם הם הצעה לתצוגה."};
  const RINFO={n:"העם עומד לפני הכהן הגדול",r:RM+" ג, י; "+SR+" ז, א",t:"⚖️ \"יושב בעזרת הנשים וכל העם עומדין לפניו\" (רמב״ם ג, י). 📜 הכהן הגדול עומד ומקבל את ספר התורה, וקורא עומד (יומא ז, א). 💡 מספר העומדים ומקומם הם הצעה לתצוגה."};
  const EINFO={n:"מלווים את הכהן הגדול עד ביתו",r:SR+" ז, ד",t:"📜 \"ומלוין אותו עד ביתו. ויום טוב היה עושה לאוהביו בשעה שיצא בשלום מן הקדש\" (יומא ז, ד). 💡 הדרך, דרך השער הדרומי, ומספר המלווים הם הצעה לתצוגה."};
  function build(){const g=new THREE.Group();g.name="YKG";g.visible=false;par=ACTS.yk.g.parent;par.add(g);
    /* העזרה: גברים. לא בין האולם למזבח, לא על המזבח והכבש, ולא במקום הפר, השעירים, הכיור ובית הטבילה */
    /* הנחל שיוצא מתחת למפתן עובר ב־268 (יחזקאל מז, א) */const KI=[[200,265.6,302,270.4],[226,226,274,301],[198,234,231,266],[264,220,286,244],[216,256,230,272],[194,206,208,222],[222,218,236,230]];
    const pin=scat(SMALL?150:560,203,202,298,298,7.5,KI,1.15);
    const cIn=crowd(g,pin,7.5,"m",(u,v)=>Math.atan2(-(250-v),226-u),INFO);
    /* החצר החיצונה (עזרת הנשים לפי המלבי״ם): גברים ונשים. בלי השערים, בלי המבנים, ולא בבית המבשלים */
    const KO=[[300,265.6,500,270.4],[0,150,358,350],[225,-10,275,160],[225,340,275,510],[340,225,510,275],[240,104,392,146],[240,354,392,396],[360,104,392,396],[0,0,46,46],[454,0,500,46],[0,454,46,500],[454,454,500,500],[356,228,428,272]];
    const pout=scat(SMALL?300:1300,10,10,490,490,3.5,KO,1.5);
    const cOut=crowd(g,pout,3.5,null,(u,v)=>Math.atan2(-(250-v),250-u),INFO);
    /* קריאת התורה: העם עומד לפני הכהן הגדול, ממזרח לו */
    const gR=new THREE.Group();gR.visible=false;g.add(gR);
    const prd=[];for(let r=0;prd.length<(SMALL?70:220)&&r<14;r++){const rad=4.5+r*1.25,m=Math.floor(rad*2.6);for(let k=0;k<m&&prd.length<(SMALL?70:220);k++){const th=-1.15+2.3*k/Math.max(1,m-1),u=366+Math.cos(th)*rad,v=246+Math.sin(th)*rad*1.15;if(v<265&&freeAt(u,v,3.5,0.5))prd.push([u,v])}}
    const cRd=crowd(gR,prd,3.5,null,(u,v)=>Math.atan2(-(246-v),366-u),RINFO);
    /* הליווי: תהלוכה מן העזרה דרך השער הפנימי הדרומי והשער החיצון הדרומי. 💡 הדרך */
    const gE=new THREE.Group();gE.visible=false;g.add(gE);
    const path=[[250,290],[250,330],[250,352],[250,400],[250,452],[250,505]].map(q=>{const w=WQ(q[0],q[1],0);return w});
    path.forEach(p=>{p.y=groundAt(p.x,p.z)});const L=[0];for(let i=1;i<path.length;i++)L.push(L[i-1]+path[i].distanceTo(path[i-1]));const TOT=L[L.length-1];
    const at=s=>{s=Math.max(0,Math.min(TOT,s));let i=1;while(i<L.length-1&&L[i]<s)i++;const f=(s-L[i-1])/(L[i]-L[i-1]||1),a=path[i-1],b=path[i];return[a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,a.z+(b.z-a.z)*f,Math.atan2(-(b.z-a.z),b.x-a.x)]};
    /* כשליש הולכים לפניו, והשאר אחריו. s: מרחק מן הכהן הגדול לאורך הדרך, x: הצידה */const NE=SMALL?36:110,EP=[];for(let i=0;i<NE;i++){const ah=i<NE*0.33;EP.push({s:ah?(2.2+rs()*9):-(2.2+rs()*18),x:(rs()-0.5)*6*A})}
    const cEs=crowd(gE,EP.map(()=>[250,330]),3.5,null,()=>0,EINFO);
    /* מקום הכהן הגדול בדרך: מתחיל שוב בכל פעם שמגיע לשער החיצון. 💡 קצב הליכה 1.1 מ׳ לשנייה */B={g,cIn,cOut,gR,cRd,gE,cEs,at,TOT,EP,s0:0,T:()=>((tt0()-B.s0)*1.1)%(TOT+8)};return B}
  /* ---- מצב ---- */
  let sig="",bowT=0,bt0=0;
  const hud=(()=>{let e=document.getElementById("ykHud");if(!e){e=document.createElement("div");e.id="ykHud";e.hidden=true;e.setAttribute("dir","rtl");e.style.cssText="position:absolute;top:calc(env(safe-area-inset-top,0px) + 112px);left:50%;transform:translateX(-50%);z-index:6;max-width:92vw;padding:6px 14px;border-radius:999px;background:rgba(28,24,18,.82);color:#f3e7c9;font:600 13px/1.35 system-ui,sans-serif;pointer-events:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";stage.appendChild(e)}return e})();
  const story=()=>STORY&&typeof STORY_API!=="undefined"?STORY_API.S.key:null;
  const api={ST,BY,hourOf,zz,crowd,scat,WQ,rs,
    get on(){const k=story();return DOY===FEST.yk.doy&&(k?k==="yk":YKPICK)},
    get B(){return B},
    /* בוחרים שלב: השעה, הכהן הגדול, והמצלמה (אם לא בהליכה) */
    go(k,o){o=o||{};const s=BY[k];if(!s)return;YKSTAGE=k;sig="";
      if(!o.noHour){const h=hourOf(s);if(h==null){const b=document.getElementById("tL");if(b)b.click()}else{const sl=document.getElementById("hslider");if(sl){sl.value=String(Math.max(+sl.min||4.5,Math.min(+sl.max||23.5,h)));sl.dispatchEvent(new Event("change"))}else setHour(h)}}
      if(!o.noCam&&s.pose&&!WALK&&!DRONE&&!(TRN&&TRN.riding)&&!story()){try{const [p,t]=AP(...s.pose)();tween={p0:camera.position.clone(),t0:controls.target.clone(),p1:p,t1:t,start:performance.now(),dur:reduce?1:2200,arc:true}}catch(e){}}
      if(!o.noCard)showInfo({n:"יום הכיפורים · "+s.n,r:s.r,t:s.t});if(window.__ykUI)window.__ykUI()},
    tick(dt,tt,still){const on=this.on,tk=story(),k=[on,tk,YKSTAGE,!!ACTS&&ACTS.yk&&ACTS.yk.g.uuid].join();
      if(k!==sig){sig=k;hud.hidden=!on||!!tk;
        if(!on){if(B)B.g.visible=false;if(ACTS&&ACTS.yk){ACTS.yk.ov=null;if(!tk)ACTS.yk.show(false)}return}
        if(!ACTS||!ACTS.yk)return;if(!B||B.g.parent!==ACTS.yk.g.parent){if(B&&B.g.parent)B.g.parent.remove(B.g);B=null;build()}
        B.g.visible=true;const s=BY[YKSTAGE];
        if(!tk){ACTS.yk.show(true);ACTS.yk.ov=null;ACTS.yk.set(s.act,s.garb);B.gR.visible=s.k==="read";B.gE.visible=s.k==="home";
          if(s.k==="home"){B.s0=tt0();ACTS.yk.ov=()=>{const q=B.at(B.T());return{p:new THREE.Vector3(q[0],q[1],q[2]),a:q[3],w:true}}}}
        else{B.gR.visible=B.gE.visible=false}
        hud.textContent="יום הכיפורים · "+s.n;bowT=1;bt0=tt0()}
      if(!on||!B)return;const s=BY[YKSTAGE];
      /* השתחוויה: יורדים בשנייה וחצי, שוכבים שלוש שניות, וקמים. חוזר כל 14 שניות. 💡 הקצב */
      if(still)return;const bow=!tk&&s.bow;if(bow||bowT){const c=(tt0()-bt0)%14,lv=!bow?0:api.fz!=null?api.fz:(c<1.5?c/1.5:c<4.5?1:c<6?1-(c-4.5)/1.5:0); /* fz: לבדיקות בלבד */bowT=bow?1:0;
        const sm=x=>x*x*(3-2*x),f=q=>sm(Math.max(0,Math.min(1,lv*1.25-q.ph*0.4)));B.cIn.pose(f);B.cOut.pose(f)}
      if(B.gE.visible){const T=B.T(),o=B.cEs,D=o.D;for(let i=0;i<o.n;i++){const e=B.EP[i],q=B.at(T+e.s);D.position.set(q[0]+Math.sin(q[3])*e.x,q[1],q[2]+Math.cos(q[3])*e.x);D.rotation.set(0,q[3],0);D.updateMatrix();o.fig.setMatrixAt(i,D.matrix);o.M.makeTranslation(0,1.56,0);o.M.premultiply(D.matrix);o.head.setMatrixAt(i,o.M);o.fig.setAmp(i,1)}o.fig.instanceMatrix.needsUpdate=o.head.instanceMatrix.needsUpdate=true}}};
  const tt0=()=>performance.now()/1000;
  /* 149.x «יום במקדש»: השלבים נרשמים גם לשעון המשותף, אם הוא קיים */
  (window.__DAYQ=window.__DAYQ||[]).push(["kippur",{title:"יום הכיפורים",fest:"yk",stages:ST.map(s=>({k:s.k,h:s.h?(Z=>s.h(Z)):23.5,n:s.n,tag:(s.t.match(/^(📜|⚖️|💡)/)||["📜"])[0],src:s.r,t:s.t,act:null,pose:s.pose?AP(...s.pose):null,apply(){festOn("yk");YKPICK=true;api.go(s.k,{noHour:true,noCam:true,noCard:true})}}))}]);
  return api})();

// ---- 150.2: סוכות — סדר היום לפי השעון. כל שלב שם שעה ומצלמה ומראה את מה שכבר בנוי בשכבת סוכות (118–120). חדש: ההולכים בשחר אל השער המזרחי, שהופכים פניהם למערב (סוכה ה, ד) ----
const SUKD=(function(){const Y=YKD;
  const S=(k,b,n,h,pose,r,t)=>({k,b,n,h,pose,r,t});
  /* pose: מספרים (AP), או שם של תחנה בסיור סוכות שהמבט שלה טוב */
  const ST=[
    S("gever","קריאת הגבר","קריאת הגבר: תקיעות בשער העליון",Z=>Z.ne-1.25,"הלוויים במעלות","סוכה ה, ד; סוכה ה, ה",
      "📜 \"ועמדו שני כהנים בשער העליון שיורד מעזרת ישראל לעזרת נשים, ושתי חצוצרות בידיהן. קרא הגבר, תקעו והריעו ותקעו. הגיעו למעלה עשירית, תקעו והריעו ותקעו. הגיעו לעזרה, תקעו והריעו ותקעו\" (סוכה ה, ד). כך נגמרת שמחת בית השואבה, עם שחר. 💡 ביחזקאל אין חמש עשרה מעלות, ולכן החצוצרות עומדות בראש שמונה המעלות של השער הפנימי המזרחי."),
    S("east","אנו ליה עינינו","בשער המזרחי: \"ואנו ליה עינינו\"",Z=>Z.ne-0.9,[408,206,30,440,246,5],"סוכה ה, ד; יחזקאל מד, ב",
      "📜 \"היו תוקעין והולכין, עד שמגיעין לשער היוצא מזרח. הגיעו לשער היוצא ממזרח, הפכו פניהן למערב, ואמרו: אבותינו שהיו במקום הזה אחוריהם אל היכל ה׳ ופניהם קדמה, והמה משתחוים קדמה לשמש, ואנו ליה עינינו\" (סוכה ה, ד). 📜 השער החיצון המזרחי סגור (יחזקאל מד, ב), ולכן במודל ההולכים נעצרים לפניו והופכים פניהם למערב, אל הבית. 💡 מספר ההולכים ומקומם הם הצעה לתצוגה."),
    S("water","תהלוכת המים","תהלוכת המים מן השילוח",Z=>Z.ne+0.35,"המים מן השילוח","סוכה ד, ט; סוכה ה, ה",
      "📜 \"צלוחית של זהב מחזקת שלשת לוגים היה ממלא מן השילוח. הגיעו לשער המים, תקעו והריעו ותקעו\" (סוכה ד, ט). 📜 בכל יום בחג תוקעים גם \"שלש למלוי המים\" (סוכה ה, ה)."),
    S("nisuch","ניסוך המים","ניסוך המים על המזבח",Z=>Z.ne+0.8,"ניסוך המים","סוכה ד, ט",
      "📜 \"עלה בכבש ופנה לשמאלו, שני ספלים של כסף היו שם... מערבי של מים, מזרחי של יין\". 📜 \"ולמנסך אומרים לו: הגבה ידך, שפעם אחת נסך אחד על גבי רגליו, ורגמוהו כל העם באתרוגיהן\" (סוכה ד, ט)."),
    S("arava","ערבה והקפה","ערבה והקפת המזבח",Z=>Z.ne+3.3,"הקפת המזבח","סוכה ד, ה",
      "📜 מלקטים ערבות במוצא, \"ובאין וזוקפין אותן בצדי המזבח, וראשיהן כפופין על גבי המזבח. תקעו והריעו ותקעו. בכל יום מקיפין את המזבח פעם אחת, ואומרים: אנא ה׳ הושיעה נא, אנא ה׳ הצליחה נא... ואותו היום מקיפין את המזבח שבע פעמים\" (סוכה ד, ה)."),
    S("musaf","מוספי החג","מוספי החג: הפרים הפוחתים",Z=>Z.ne+3.8,[284,300,32,250,252,17.5],"סוכה ה, ו; במדבר כט, יב-לד",
      "📜 \"יום טוב הראשון של חג היו שם שלשה עשר פרים, ואילים שנים, ושעיר אחד\", ונשארו ארבעה עשר כבשים לשמונה משמרות (סוכה ה, ו). 📜 בכל יום פוחתים פר אחד, עד שבעה ביום השביעי (במדבר כט). בחג כל עשרים וארבעה המשמרות עובדות יחד."),
    S("erev","בין הערביים","תמיד של בין הערביים",Z=>Z.ne+9.5*Z.zh,[284,300,32,250,252,17.5],"סוכה ה, ה; פסחים ה, א",
      "📜 בכל יום \"תשע לתמיד של בין הערבים\" תקיעות (סוכה ה, ה). ⚖️ תמיד של בין הערביים נשחט בשמונה ומחצה וקרב בתשעה ומחצה (פסחים ה, א)."),
    S("shoeva","השואבה","שמחת בית השואבה",null,"שמחת בית השואבה","סוכה ה, א-ד",
      "📜 \"כל מי שלא ראה שמחת בית השואבה, לא ראה שמחה מימיו\" (סוכה ה, א). 📜 מנורות של זהב, \"חסידים ואנשי מעשה היו מרקדים לפניהם באבוקות של אור\", והלוויים בכלי שיר על המעלות (סוכה ה, ב-ד). ⚖️ בלילות ט״ז עד כ״א, חוץ משבת.")];
  const BY={};ST.forEach(s=>BY[s.k]=s);let K=null,G=null,t0=0,sig="";
  const poseOf=s=>{if(Array.isArray(s.pose))return AP(...s.pose)();const st=STORIES.sukkot&&STORIES.sukkot.steps.find(q=>q.title===s.pose);if(st&&st.pose)try{return st.pose()}catch(e){}return AP(284,300,32,250,252,17.5)()};
  /* ההולכים בשחר: מן השער הפנימי המזרחי אל השער החיצון המזרחי. 💡 */
  function build(){const g=new THREE.Group();g.name="SUKEAST";g.visible=false;ACTS.yk.g.parent.add(g);const N=SMALL?24:64,pts=[],D=[];
    for(let i=0;i<N;i++){const v=236+Y.rs()*26,u=430+Y.rs()*14;pts.push([u,v]);D.push({u,v,d:Y.rs()*6})}
    const c=Y.crowd(g,pts,3.5,"m",()=>Math.PI,{n:"\"ואנו ליה עינינו\"",r:"סוכה ה, ד",t:BY.east.t});c.fig.dress&&pts.forEach((q,i)=>c.fig.dress(i,"fest","m",i*97+3));c.fig.instanceColor&&(c.fig.instanceColor.needsUpdate=true);G={g,c,D};return G}
  const api={ST,BY,get k(){return K},
    go(k){const s=BY[k];if(!s)return;K=k;t0=performance.now()/1000;sig="";const h=s.h?Math.round(s.h(Y.zz())*20)/20:null;
      if(h==null){const b=document.getElementById("tL");if(b)b.click()}else{const sl=document.getElementById("hslider");if(sl){sl.value=String(Math.max(+sl.min||4.5,Math.min(+sl.max||23.5,h)));sl.dispatchEvent(new Event("change"))}}
      if(!WALK&&!DRONE&&!(TRN&&TRN.riding)&&!(STORY)){try{const [p,t]=poseOf(s);tween={p0:camera.position.clone(),t0:controls.target.clone(),p1:p,t1:t,start:performance.now(),dur:reduce?1:2200,arc:true}}catch(e){}}
      showInfo({n:"סוכות · "+s.n,r:s.r,t:s.t});if(window.__sukUI)window.__sukUI()},
    tick(dt){const on=DOY===FEST.sukkot.doy&&!STORY&&K==="east"&&!!ACTS&&!!ACTS.yk,k=[on,ACTS&&ACTS.yk&&ACTS.yk.g.uuid].join();
      if(DOY!==FEST.sukkot.doy&&K){K=null;if(window.__sukUI)window.__sukUI()}
      if(k!==sig){sig=k;if(G&&(!on||G.g.parent!==ACTS.yk.g.parent)){G.g.visible=false;if(!on){}else{G.g.parent&&G.g.parent.remove(G.g);G=null}}if(on){if(!G)build();G.g.visible=true}}
      if(!on||!G)return;const T=performance.now()/1000-t0,c=G.c,Dm=c.D;
      /* 40 שניות הליכה מזרחה, ואז הופכים פניהם למערב */
      for(let i=0;i<c.n;i++){const d=G.D[i],f=Math.max(0,Math.min(1,(T-d.d)/40)),u=d.u-80*(1-f),p=Y.WQ(u,d.v,3.5),walk=f<1;Dm.position.copy(p);Dm.rotation.set(0,walk?0:Math.PI,0);Dm.updateMatrix();c.fig.setMatrixAt(i,Dm.matrix);c.M.makeTranslation(0,1.56,0);c.M.premultiply(Dm.matrix);c.head.setMatrixAt(i,c.M);c.fig.setAmp(i,walk?1:0.15)}
      c.fig.instanceMatrix.needsUpdate=c.head.instanceMatrix.needsUpdate=true}};
  (window.__DAYQ=window.__DAYQ||[]).push(["sukkot",{title:"יום בחג הסוכות",fest:"sukkot",stages:ST.map(s=>({k:s.k,h:s.h?(Z=>s.h(Z)):23.5,n:s.n,tag:(s.t.match(/^(📜|⚖️|💡)/)||["📜"])[0],src:s.r,t:s.t,act:null,pose:Array.isArray(s.pose)?AP(...s.pose):(()=>poseOf(s)),apply(){festOn("sukkot");K=s.k;t0=performance.now()/1000;sig="";if(window.__sukUI)window.__sukUI()}}))}]);
  return api})();
window.__YKD=YKD;window.__SUKD=SUKD; /* לבדיקות */
