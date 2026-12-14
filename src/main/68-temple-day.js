// ==== 149.0: "יום במקדש" — the whole day of the Temple service on one clock (plan: project files temple-day/תוכנית-יום-במקדש.md) ====
// The clock moves the sun (setHour) and, at every stage of the day, moves the 13 kohanim of the tamid (ACTS.tm) and the full tour figures exactly as the "סדר התמיד" tour does.
// Nothing new is drawn: the same actors and places, now driven by the hour. Each stage has a card: 📜 written in the source, ⚖️ the ruling / reading, 💡 our choice for the display.
// All sources checked on Sefaria (1.12.2026). The hours inside the morning are not given in the Mishna and are marked 💡; the anchors (the east lit, 8½ and 9½ seasonal hours, sunset) are from the sources.
// window.__DAYLINE: register(key,def) / open(key,k) / close() / go(k), for the festival days thread (150.x). Before this file loads, push to window.__DAYQ.
(function(){
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const src=r=>{try{return window.__SRC?window.__SRC(r):esc(r)}catch(e){return esc(r)}};
// the times of the day for the chosen date: ne = sunrise, sh = sunset, zh = one seasonal hour (⚖️ sunrise to sunset in 12, as in 50-time-of-day)
const Zof=()=>{const z=zmanim(DOY),f=n=>(z.find(q=>q.n===n)||{}).h;const ne=f("הנץ החמה"),sh=f("שקיעת החמה");return{ne,sh,zh:(sh-ne)/12,dawn:f("עלות השחר"),east:f("האיר פני כל המזרח"),tzet:f("צאת הכוכבים")}};
const RM="רמב״ם, הלכות תמידין ומוספין ";
// 📜 Tamid 7:4: the song of each day of the week (Sunday = 0)
const PS=[["כד","לַה׳ הָאָרֶץ וּמְלוֹאָהּ"],["מח","גָּדוֹל ה׳ וּמְהֻלָּל מְאֹד"],["פב","אֱלֹהִים נִצָּב בַּעֲדַת אֵל"],["צד","אֵל נְקָמוֹת ה׳"],["פא","הַרְנִינוּ לֵאלֹהִים עוּזֵּנוּ"],["צג","ה׳ מָלָךְ גֵּאוּת לָבֵשׁ"],["צב","מִזְמוֹר שִׁיר לְיוֹם הַשַּׁבָּת"]];
const DN=["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];
// 💡 the weekday: Shabbat when "שבת" is chosen; otherwise today's weekday in Jerusalem
const wday=()=>{if(DAY==="shabbat")return 6;const d=new Date(Date.now()+2*3600e3).getUTCDay();return d===6?0:d};
const song=()=>{const w=wday(),p=PS[w];return{w,p,txt:"📜 השיר של יום "+DN[w]+(w===6?"":" בשבוע")+": \""+p[1]+"\" (תהלים "+p[0]+"). בכל יום בשבוע שיר אחר (תמיד ז, ד).",src:"תמיד ז, ד; תהלים "+p[0]}};
const shab=()=>DAY==="shabbat";
// one stage: k id, n name, h(Z) hour, tm = the station of the "סדר התמיד" tour whose kohanim and camera are used (null = the regular work of the day), act = ACTS.tm place
const CHOL=[
 {k:"night",n:"המשמר בלילה",h:Z=>Z.dawn-1.3,tm:"לילה — השומרים והמפתחות",act:"night",
  t:"📜 בלילה הכהנים שומרים בשלושה מקומות: בבית אבטינס, בבית הניצוץ ובבית המוקד. והלוויים שומרים בעשרים ואחד מקומות (מידות א, א). 📜 על המזבח בוערים איברי הקרבנות של אתמול, \"כל הלילה עד הבוקר\" (ויקרא ו, ב). 💡 השעה כאן: כשעה וחצי לפני עלות השחר.",src:"מידות א, א; תמיד א, א; ויקרא ו, ב"},
 {k:"tevila",n:"טבילה לפני בוא הממונה",h:Z=>Z.dawn-0.95,tm:"בית הטבילה",act:"night",
  t:"📜 מי שרוצה לתרום את המזבח משכים וטובל, עוד לפני שהממונה בא. 📜 הממונה בא לפעמים מקריאת הגבר, או סמוך לה, לפניה או אחריה. הוא דופק, ופותחים לו (תמיד א, ב). ⚖️ בכל יום תורמים את המזבח בקריאת הגבר או סמוך לה (יומא א, ח). 💡 השעה המדויקת לא כתובה; כאן כשעה לפני עלות השחר.",src:"תמיד א, ב; יומא א, ח"},
 {k:"pais1",n:"הפיס הראשון",h:Z=>Z.dawn-0.7,tm:"הפיס הראשון",act:"pais1",
  t:"📜 בראשונה, מי שרצה לתרום רץ על הכבש, ומי שקדם את חברו בארבע אמות זכה. פעם אחת נדחף אחד, נפל ונשברה רגלו. מאז תיקנו בית הדין לתרום רק בפיס: הכהנים מוציאים אצבע אחת או שתיים, והממונה סופר (יומא ב, א-ב). 💡 השעה כאן.",src:"יומא ב, א-ב; תמיד א, ב"},
 {k:"deshen",n:"תרומת הדשן",h:Z=>Z.dawn-0.5,tm:"תרומת הדשן",act:"deshen",
  t:"📜 הזוכה מקדש ידיו ורגליו מן הכיור, לוקח מחתה של כסף ועולה לראש המזבח, לאור המערכה בלבד. הוא חותה מן הגחלים שנתאכלו בפנים, ויורד (תמיד א, ד). 📜 \"והרים את הדשן... ושמו אצל המזבח\" (ויקרא ו, ג). 💡 השעה כאן.",src:"תמיד א, ד; ויקרא ו, ג"},
 {k:"wood",n:"סידור המערכה",h:Z=>Z.dawn-0.3,tm:"סידור המערכה",act:"wood",
  t:"📜 אחיו רצים, מקדשים ידיים ורגליים, ומעלים את האפר אל התפוח שבאמצע המזבח. מסדרים את המערכה הגדולה, ומערכה שנייה של עצי תאנה לקטורת, ומציתים את שתיהן (תמיד ב, א-ה). ⚖️ אחר כך מוסיפים שני גזרי עצים (רמב״ם, תמידין ומוספין ו, א). 💡 השעה כאן.",src:"תמיד ב, א-ה; "+RM+"ו, א"},
 {k:"pais2",n:"הפיס השני",h:Z=>Z.dawn-0.1,tm:"הפיס השני — 13 כהנים",act:"pais2",
  t:"📜 חוזרים ללשכת הגזית. הממונה אומר: באו והפיסו, מי שוחט, מי זורק, מי מדשן את המזבח הפנימי, מי מדשן את המנורה, ומי מעלה את האיברים לכבש. שלושה עשר כהנים זוכים (תמיד ג, א). 📜 מוציאים מלשכת הכלים תשעים ושלושה כלי כסף וזהב, ומשקים את הטלה בכוס של זהב (תמיד ג, ד). 💡 השעה כאן.",src:"תמיד ג, א; תמיד ג, ד"},
 {k:"east",n:"ברקאי – האיר כל המזרח",h:Z=>Z.east,tm:"ברקאי — האיר המזרח",act:"lamb",
  t:"📜 הממונה אומר: צאו וראו אם הגיע זמן השחיטה. הרואה עונה: ברקאי. מתיא בן שמואל אומר: האיר פני כל המזרח, עד שבחברון (תמיד ג, ב). 💡 השעה לא מפורשת; כאן באמצע בין עלות השחר לזריחה, כמו בסרגל השעה.",src:"תמיד ג, ב"},
 {k:"shechita",n:"השחיטה והזריקה",h:Z=>Z.east+0.15,tm:"השחיטה והזריקה",act:"shechita",
  t:"📜 לא כופתים את הטלה אלא עוקדים אותו, ראשו לדרום ופניו למערב. של שחר נשחט על קרן צפונית־מערבית, על הטבעת השנייה. המקבל זורק את הדם בקרן מזרחית־צפונית ובקרן מערבית־דרומית (תמיד ד, א). ⚖️ בשעה שהשוחט שוחט, מדשנים את המזבח הפנימי (רמב״ם, תמידין ומוספין ו, ב). 💡 השעה כאן.",src:"תמיד ד, א; "+RM+"ו, ב"},
 {k:"heikhal",n:"דישון המזבח הפנימי והמנורה",h:Z=>Z.east+0.27,tm:"דישון המזבח הפנימי והמנורה",act:"heikhal",
  t:"📜 מי שזכו בדישון המזבח הפנימי ובדישון המנורה נכנסים להיכל, וכלי זהב בידם (תמיד ג, ו-ט). ⚖️ אחרי זריקת הדם מטיבים חמישה נרות, ויוצאים (רמב״ם, תמידין ומוספין ו, ג). 💡 השעה כאן.",src:"תמיד ג, ו-ט; "+RM+"ו, ג"},
 {k:"limbs",n:"הולכת האיברים לכבש",h:Z=>Z.east+0.4,tm:"הולכת האיברים לכבש",act:"limbs",
  t:"📜 מפשיטים ומנתחים את הטלה. הזוכים מוליכים את האיברים לכבש: הראש והרגל, שתי הידיים, העוקץ והרגל, החזה והגרה, שתי הדפנות, והקרביים (תמיד ג, א; ד, ג). ⚖️ נותנים אותם מחצי הכבש ולמטה במערבו, ומולחים אותם (רמב״ם, תמידין ומוספין ו, ג). 💡 השעה כאן.",src:"תמיד ד, ב-ג; "+RM+"ו, ג"},
 {k:"shema",n:"קריאת שמע בלשכת הגזית",h:Z=>Z.east+0.55,tm:"קריאת שמע בלשכת הגזית",act:"shema",
  t:"📜 באים ללשכת הגזית. הממונה אומר: ברכו ברכה אחת. קוראים עשרת הדברים, שמע, והיה אם שמוע, ויאמר, ומברכים את העם: אמת ויציב, עבודה וברכת כהנים (תמיד ה, א)."+"{SHAB_SHEMA} 💡 השעה כאן.",src:"תמיד ה, א"},
 {k:"pais4",n:"הפיס השלישי והרביעי",h:Z=>Z.east+0.68,tm:"הפיס השלישי והרביעי",act:"pais4",
  t:"📜 הממונה אומר: חדשים לקטורת, באו והפיסו. ואחר כך: חדשים עם ישנים, באו והפיסו, מי מעלה את האיברים מן הכבש למזבח (תמיד ה, ב). 💡 השעה כאן.",src:"תמיד ה, ב"},
 {k:"ketoret",n:"הקטורת",h:Z=>Z.east+0.8,tm:"הקטורת",act:"ketoret",
  t:"📜 מי שזכה בדישון המנורה מוצא שני נרות מזרחיים דולקים. הוא מדשן את המזרחי, ומניח את המערבי דולק, שממנו מדליקים את המנורה בין הערביים (תמיד ו, א). 📜 המקטיר לא מקטיר עד שהממונה אומר לו: הקטר. העם פורשים, הוא מקטיר, משתחווה ויוצא (תמיד ו, ג). 💡 השעה כאן.",src:"תמיד ו, א-ג; "+RM+"ו, ד"},
 {k:"birkat",n:"ברכת כהנים",h:Z=>Z.east+0.95,tm:"ברכת כהנים",act:"birkat",
  t:"📜 הכהנים עומדים על מעלות האולם ומברכים את העם ברכה אחת. במקדש אומרים את השם ככתבו (תמיד ז, ב). ⚖️ קודם מעלים את האיברים מן הכבש למזבח, ואחר כך ברכת כהנים (רמב״ם, תמידין ומוספין ו, ה). 💡 השעה כאן.",src:"תמיד ז, ב; "+RM+"ו, ה"},
 {k:"shir",n:"המנחות, הנסכים והשיר",h:Z=>Z.east+1.1,tm:"ניסוך, שיר ותקיעות",act:"shir",music:true,
  t:"⚖️ מקריבים את סולת הנסכים, את החביתין ואת היין. 📜 כשהמנסך שוחה לנסך, הסגן מניף בסודרין, בן ארזא מקיש בצלצל, שני כהנים תוקעים בחצוצרות, והלוויים אומרים את השיר. בכל פרק תוקעים, והעם משתחווה (תמיד ז, ג; רמב״ם, תמידין ומוספין ו, ה-ז). {SONG} 💡 השעה כאן.",src:"תמיד ז, ג; "+RM+"ו, ה-ז"},
 {k:"musaf",n:"המוסף",h:Z=>Z.east+1.4,tm:"ניסוך, שיר ותקיעות",act:null,when:()=>DAY!=="chol",
  t:"{MUSAF} 💡 השעה כאן.",src:"{MUSAF_SRC}"},
 {k:"day",n:"קרבנות היחיד, כל היום",h:Z=>Z.east+(DAY!=="chol"?1.9:1.5),tm:null,act:null,pose:"ניסוך, שיר ותקיעות",
  t:"⚖️ מן התמיד של שחר ועד התמיד של בין הערביים מקריבים את קרבנות היחיד והציבור: עולות, שלמים, חטאות, אשמות ותודות. אסור להקריב שום קרבן לפני תמיד של שחר, ולא שוחטים קרבן אחרי תמיד של בין הערביים, חוץ מן הפסח (רמב״ם, תמידין ומוספין א, ג; פסחים נח ע״ב). ⚖️ לכן התמיד של בין הערביים מתאחר עד שמונה שעות ומחצה, אף שזמנו מתחיל משש ומחצה (שם). 💡 כאן הכהנים עובדים סביב המזבח, והשעון רץ מהר.",src:RM+"א, ג; פסחים נח ע״ב"},
 {k:"pm",n:"תמיד של בין הערביים",h:Z=>Z.ne+8.5*Z.zh,tm:"השחיטה והזריקה",act:"shechita",
  t:"⚖️ \"תמיד נשחט בשמונה ומחצה וקרב בתשע ומחצה\", בשעות זמניות (פסחים ה, א). 📜 של בין הערביים נשחט על קרן מזרחית־צפונית, על הטבעת השנייה (תמיד ד, א), כנגד השמש (רמב״ם, תמידין ומוספין א, יא). 💡 בדגם הטלה עומד במקום של הבוקר.",src:"פסחים ה, א; תמיד ד, א; "+RM+"א, יא"},
 {k:"pmshir",n:"איברי התמיד, הנסכים והשיר",h:Z=>Z.ne+9.5*Z.zh,tm:"ניסוך, שיר ותקיעות",act:"shir",music:true,
  t:"⚖️ \"וקרב בתשע ומחצה\" (פסחים ה, א). ⚖️ כסדר הבוקר כך בין הערביים, חוץ מתרומת הדשן, סידור המערכות והפיסות, שהם רק בבוקר (רמב״ם, תמידין ומוספין ו, יא). ⚖️ מחצית החביתין של הכהן הגדול קרבה עכשיו (שם ג, יח).{SHAB_MINCHA}",src:"פסחים ה, א; "+RM+"ו, יא; ג, יח"},
 {k:"pmlight",n:"קטורת בין הערביים והדלקת הנרות",h:Z=>Z.ne+9.5*Z.zh+0.45,tm:"הקטורת",act:"ketoret",
  t:"📜 \"ובהעלות אהרן את הנרות בין הערבים יקטירנה\" (שמות ל, ח). ⚖️ \"תמיד קודם לקטורת, קטורת קודמת לנרות\" (פסחים נט ע״א). 📜 מדליקים את המנורה מן הנר המערבי שנשאר דולק מן הבוקר (תמיד ו, א). ⚖️ נותנים בכל נר חצי לוג שמן, כדי שידלק \"מערב עד בוקר\" (רמב״ם, תמידין ומוספין ג, יא). 💡 השעה כאן: כחצי שעה אחרי התמיד.",src:"שמות ל, ז-ח; פסחים נט ע״א; תמיד ו, א; "+RM+"ג, י-יא"},
 {k:"sunset",n:"שקיעה: האש בוערת כל הלילה",h:Z=>Z.sh,tm:"לילה — השומרים והמפתחות",act:"night",pose:"תרומת הדשן",
  t:"⚖️ אחרי תמיד של בין הערביים לא שוחטים עוד קרבן, אבל מקטירים את האיברים והחלבים, ומה שלא נתאכל הופכים בו כל הלילה (רמב״ם, תמידין ומוספין א, ו; ברכות א, א). 📜 \"היא העולה על מוקדה על המזבח כל הלילה עד הבוקר, ואש המזבח תוקד בו\" (ויקרא ו, ב). 📜 הכהנים והלוויים חוזרים למשמרות הלילה (מידות א, א).",src:RM+"א, ו; ברכות א, א; ויקרא ו, ב; מידות א, א"}
];
// texts that depend on the day (weekday, Shabbat, Rosh Chodesh)
const fill=(s,which)=>{let t=s[which]||"";const so=song();
  t=t.replace("{SONG}",so.txt).replace("{SHAB_SHEMA}",shab()?" 📜 בשבת מוסיפים ברכה אחת למשמר היוצא (תמיד ה, א).":"")
   .replace("{SHAB_MINCHA}",shab()?" ⚖️ במנחה של שבת הלוויים אומרים \"אז ישיר\" (רמב״ם, תמידין ומוספין ו, ט).":"");
  if(s.k==="musaf"){const r=DAY==="rosh";
    t=t.replace("{MUSAF}",r?"📜 בראש חודש: שני פרים, איל אחד ושבעה כבשים עולה, עם מנחות ונסכים, ושעיר עזים לחטאת (במדבר כח, יא-טו). ⚖️ איברי מוסף ראש חודש נותנים למעלה על המזבח, בין קרן לקרן, כדי לפרסם שהיום ראש חודש (רמב״ם, תמידין ומוספין ו, ג). ⚖️ השיר של ראש חודש דוחה את השיר של שבת (שם ו, י).":
      "📜 בשבת: שני כבשים עולה, עם מנחה ונסכים, \"על עולת התמיד\" (במדבר כח, ט-י). ⚖️ איברי המוספים נותנים מחצי הכבש ולמטה במזרחו (רמב״ם, תמידין ומוספין ו, ג). ⚖️ במוסף של שבת הלוויים אומרים את שירת האזינו, פרק אחד בכל שבת (שם ו, ט). ⚖️ מקטירים את שני בזיכי הלבונה של לחם הפנים עם המוספים (שם ו, יא).")
     .replace("{MUSAF_SRC}",r?"במדבר כח, יא-טו; "+RM+"ו, ג; ו, י":"במדבר כח, ט-י; "+RM+"ו, ג; ו, ט; ו, יא")}
  if(which==="src"&&s.k==="shir")t+="; "+so.src;return t};

// ---- the clock ----
const DEFS={chol:{title:"יום במקדש",fest:"chol",stages:CHOL}}; /* 163.0: יום רגיל קובע יום רגיל, ולא רץ על החג שנבחר קודם */
const S={key:null,def:null,list:[],i:-1,h:0,run:false,pace:"norm",follow:true,lastSet:0,lastH:-99,kp:null,figOk:false,end:0};
window.__DAYTM=false;
const box=document.createElement("div");box.className="story daybox";box.id="dayBox";box.hidden=true;box.setAttribute("role","region");box.setAttribute("aria-label","יום במקדש");
box.innerHTML='<div class="sthead"><b id="dyTitle">יום במקדש</b><span id="dyClock"></span><button type="button" id="dyFold" aria-label="קיפול">▾</button><button type="button" id="dyX" aria-label="סגירת יום במקדש">×</button></div>'+
  '<div class="dystrip" id="dyStrip" role="group" aria-label="שלבי היום"></div>'+
  '<div class="dyname"><span id="dyTag"></span><b id="dyName"></b></div><div id="dyText"></div><div class="dysrc" id="dySrc"></div>'+
  '<div class="stctl dyctl"><button type="button" id="dyPrev" aria-label="השלב הקודם">⏮</button><button type="button" id="dyPlay" aria-label="עצירה">⏸</button><button type="button" id="dyNext" aria-label="השלב הבא">⏭</button>'+
  '<select id="dyPace" aria-label="מהירות השעון"><option value="norm">קצב רגיל</option><option value="fast">מהיר</option><option value="real">זמן אמת</option></select>'+
  '<button type="button" id="dyCam" aria-pressed="true">🎥<span class="lbl2"> מצלמה עוקבת</span></button></div>';
(document.getElementById("stage")||document.body).appendChild(box);
{const st=document.createElement("style");st.textContent=
 ".daybox .dystrip{display:flex;gap:2px;margin:6px 0 8px;direction:rtl}.daybox .dystrip button{flex:1 1 0;min-width:0;height:9px;padding:0;border:0;border-radius:3px;background:rgba(127,127,127,.32);cursor:pointer}"+
 ".daybox .dystrip button.done{background:rgba(180,133,38,.55)}.daybox .dystrip button.on{background:#B48526;height:11px;margin-top:-1px}.daybox .dystrip button:focus-visible{outline:2px solid #B48526;outline-offset:1px}"+
 ".daybox .dyname{display:flex;gap:6px;align-items:baseline;font-size:16px;margin:0 0 4px}.daybox #dyText{font-size:14.5px;line-height:1.55;max-height:9.4em;overflow-y:auto;margin:0 0 6px}"+
 ".daybox .dysrc{display:flex;flex-wrap:wrap;gap:4px 10px;font-size:12.5px;opacity:.9;margin:0 0 8px}.daybox .dysrc a{color:inherit;text-decoration:underline;text-underline-offset:2px}"+
 ".daybox .dyctl{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.daybox .dyctl button,.daybox .dyctl select{font:inherit;font-size:13px;padding:4px 9px;border-radius:9px;border:1px solid rgba(127,127,127,.45);background:transparent;color:inherit;cursor:pointer}"+
 ".daybox .dyctl button[aria-pressed=false]{opacity:.55}.daybox #dyClock{font-variant-numeric:tabular-nums}.daybox.fold #dyText,.daybox.fold .dysrc{display:none}#dyFold+#dyX{margin-inline-start:0}"+
 "body.dayon #mplate,body.dayon #cta{display:none!important}"+
 ".daygo{display:block;margin-top:8px;width:100%;padding:8px 10px;border-radius:10px;border:1px solid #B48526;background:rgba(180,133,38,.12);color:inherit;font:inherit;font-weight:600;cursor:pointer;text-align:start}"+
 "@media (max-width:640px){body.dayon #hud,body.dayon #verTag{display:none!important}}"+
 "@media (max-width:640px){.daybox #dyText{font-size:13px;max-height:5.6em}.daybox .dyname{font-size:14px}.daybox .dyctl .lbl2{display:none}.daybox .dystrip{margin:4px 0 5px}}";document.head.appendChild(st)}
const fmt=h=>{h=((h%24)+24)%24;let H=Math.floor(h),M=Math.floor((h-H)*60+1e-6);return(H<10?"0":"")+H+":"+(M<10?"0":"")+M};
const HN=["","ראשונה","שנייה","שלישית","רביעית","חמישית","שישית","שביעית","שמינית","תשיעית","עשירית","אחת עשרה","שתים עשרה"];
// ⚖️ the seasonal hour (שעה זמנית), from sunrise; before sunrise and after sunset by name
const zman=(h,Z)=>h<Z.dawn?"לילה":h<Z.ne?"לפני הנץ":h>=Z.sh?(h<Z.tzet?"בין השמשות":"לילה"):"שעה "+HN[Math.min(12,Math.floor((h-Z.ne)/Z.zh)+1)];
const tamidIdx=t=>{try{return STORIES.tamid.steps.findIndex(s=>s.title===t)}catch(e){return-1}};
const stageH=(s,Z)=>typeof s.h==="function"?s.h(Z):s.h;
function build(){const Z=Zof();S.Z=Z;S.list=S.def.stages.filter(s=>!s.when||s.when()).map(s=>Object.assign({},s,{H:stageH(s,Z)})).sort((a,b)=>a.H-b.H);
  S.end=S.def.end!=null?stageH({h:S.def.end},Z):Math.max(Z.tzet+0.6,(S.list.length?S.list[S.list.length-1].H:0)+0.75);
  const sp=$("dyStrip");sp.innerHTML="";S.list.forEach((s,i)=>{const b=document.createElement("button");b.type="button";b.title=fmt(s.H)+" · "+s.n;b.setAttribute("aria-label",s.n+", "+fmt(s.H));b.onclick=()=>go(i);sp.appendChild(b)})}
function stageAt(h){let k=0;for(let i=0;i<S.list.length;i++)if(S.list[i].H<=h+1e-6)k=i;return k}
// the sun: setHour is heavy (sky, shadows), so it runs in steps: every 2 game minutes and at most once a second
function sun(h,force){const now=performance.now();if(!force&&(Math.abs(h-S.lastH)<2/60||now-S.lastSet<1000))return;S.lastSet=now;S.lastH=h;
  const sl=$("hslider");if(sl&&h>=+sl.min&&h<=+sl.max){sl.value=String(h);sl.dispatchEvent(new Event("change"))}else setHour(h)}
function fly(pose){if(!S.follow||!pose)return;/* 163.0: בהליכה, ברחפן וברכבת המצלמה של המשתמש */if(WALK||DRONE||(TRN&&TRN.riding))return;try{S.lastFly=performance.now();const q=pose();let p=q[0].clone(),t=q[1].clone();/* 💡 phone (portrait): a narrow screen and a card over the bottom third, so the camera steps back along the same line and a little up */if(innerHeight>innerWidth*1.2){p=t.clone().add(p.clone().sub(t).multiplyScalar(1.7));p.y+=2}if(typeof needFade==="function"&&needFade(camera.position,p)){routeTo(p,t,2400);return}tween={p0:camera.position.clone(),t0:controls.target.clone(),p1:p,t1:t,start:performance.now(),dur:2400}}catch(e){console.warn("day fly",e)}}
function poseOf(s){const t=s.pose||s.tm;if(!t)return null;const j=tamidIdx(t);return j>=0?STORIES.tamid.steps[j].pose:null}
function figs(s){S.figOk=false;const TF=window.__TOURFIG;if(!TF)return;try{if(s.tm&&s.act){const j=tamidIdx(s.tm);if(j>=0&&TF.ready){TF.onStep(STORIES.tamid,j,STORIES.tamid.steps[j]);S.figOk=true}}else TF.clear()}catch(e){console.warn("day figs",e)}}
function enter(i,jump){const s=S.list[i];if(!s)return;const prev=S.list[S.i];if(prev&&prev!==s&&prev.leave)try{prev.leave()}catch(e){}S.i=i;
  const tm=!!(s.tm&&s.act);window.__DAYTM=tm;
  try{if(ACTS&&ACTS.tm){ACTS.tm.show(tm);if(tm)ACTS.tm.set(s.act);ACTS.amb.forEach(m=>m.visible=!tm)}}catch(e){}
  figs(s);
  try{if(s.music){SND.levites(0.18);setTimeout(()=>{if(S.key&&S.list[S.i]===s)SND.trumpets()},900)}else SND.levites(0)}catch(e){}
  if(s.apply)try{s.apply()}catch(e){console.warn("day apply",e)}
  $("dyName").textContent=s.n;$("dyTag").textContent=fmt(s.H);$("dyText").textContent=fill(s,"t");$("dySrc").innerHTML=src(fill(s,"src"));
  $("dyStrip").querySelectorAll("button").forEach((b,k)=>{b.classList.toggle("on",k===i);b.classList.toggle("done",k<i);if(k===i)b.setAttribute("aria-current","step");else b.removeAttribute("aria-current")});
  if(jump){S.h=s.H;sun(S.h,true)}
  fly(poseOf(s));clock()}
function go(i){if(!S.key)return;i=Math.max(0,Math.min(S.list.length-1,i));if(S.pace==="real"){S.pace="norm";$("dyPace").value="norm"}enter(i,true)}
function clock(){if(!S.key)return;$("dyClock").textContent=fmt(S.h)+" · "+zman(S.h,S.Z)}
// ⚖️ "זמן אמת": the hour in Jerusalem now, local standard time (UTC+2, the hours of the sun, as in 50-time-of-day)
const nowJ=()=>{const d=new Date(Date.now()+2*3600e3);return d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600};
// pace: a stage lasts about one real second per game minute, between 10 and 24 seconds; "מהיר" = half of that
function speed(){if(S.pace==="real")return 1;const s=S.list[S.i],n=S.list[S.i+1],dur=((n?n.H:S.end)-(s?s.H:S.h))*3600,real=Math.max(10,Math.min(24,dur/60))*(S.pace==="fast"?0.5:1);return Math.max(30,dur/real)}
let last=0;
function tick(){if(!S.key)return;const now=performance.now(),dt=last?Math.min(2,(now-last)/1000):0;last=now;
  if(typeof STORY!=="undefined"&&STORY){close(true);return}
  if(S.run){if(S.pace==="real")S.h=nowJ();else S.h+=dt*speed()/3600;
    if(S.pace!=="real"&&S.h>=S.end){S.h=S.end;S.run=false;$("dyPlay").textContent="↻";$("dyPlay").setAttribute("aria-label","מההתחלה")}
    const k=stageAt(S.h);if(k!==S.i)enter(k,false);sun(S.h,false);clock()}
  const s=S.list[S.i];if(s&&s.tm&&s.act&&!S.figOk&&window.__TOURFIG&&window.__TOURFIG.ready)figs(s)}
setInterval(tick,100);
function open(key,k){const d=DEFS[key||"chol"];if(!d)return;
  try{closeInfo()}catch(e){}/* 163.0: יציאה אחת מכל מצבי המצלמה (סיור, הליכה, רחפן, רכבת) */try{endModes()}catch(e){}
  /* 163.0: במעבר מיום ליום שומרים את מה שהיה לפני היום הראשון (שעה, חג, שלב), ולא את השעה של השעון */const kp0=S.key?S.kp:null;
  if(S.key)close(false);S.key=key||"chol";S.def=d;S.kp=kp0||(window.__KEEP?window.__KEEP.keep():{hour:HOUR,time:TIME});
  if(d.fest)try{const b=document.querySelector('#festSeg button[data-fest="'+d.fest+'"]');if(b&&b.getAttribute("aria-pressed")!=="true")b.click()}catch(e){}
  try{SND.init()}catch(e){}if(d.open)try{d.open()}catch(e){}
  document.body.classList.add("dayon");build();$("dyTitle").textContent=d.title||"יום במקדש";box.hidden=false;S.run=true;S.follow=true;$("dyCam").setAttribute("aria-pressed","true");$("dyPlay").textContent="⏸";$("dyPlay").setAttribute("aria-label","עצירה");
  let i=0;if(k!=null){const j=typeof k==="number"?k:S.list.findIndex(s=>s.k===k);if(j>=0)i=j}
  S.i=-1;last=0;enter(i,true)}
function close(restore){if(!S.key)return;const s=S.list[S.i];if(s&&s.leave)try{s.leave()}catch(e){}if(S.def&&S.def.close)try{S.def.close()}catch(e){}
  S.key=null;S.run=false;box.hidden=true;document.body.classList.remove("dayon");window.__DAYTM=false;
  try{SND.levites(0)}catch(e){}
  try{if(ACTS&&ACTS.tm){ACTS.tm.show(false);ACTS.amb.forEach(m=>m.visible=true);["fig","head","hat"].forEach(q=>{if(ACTS.tm[q])ACTS.tm[q].visible=true})}}catch(e){}
  try{if(window.__TOURFIG)window.__TOURFIG.clear()}catch(e){}
  /* 163.0: בסגירה חוזרים לשעה, לחג ולשלב שהיו לפני (שלבי החג בחרו חג בכפתור) */if(restore!==false&&S.kp){const k=S.kp;if(window.__KEEP&&k.doy!=null)try{window.__KEEP.back(k)}catch(e){console.warn("day back",e)}else{const sl=$("hslider");if(k.hour!=null&&sl){sl.value=String(k.hour);sl.dispatchEvent(new Event("change"))}else{const b=$({morning:"tM",noon:"tN",evening:"tE",night:"tL"}[k.time]);if(b)b.click()}}}
  S.kp=null}
$("dyX").onclick=()=>close(true);
$("dyFold").onclick=e=>{box.classList.toggle("fold");e.currentTarget.textContent=box.classList.contains("fold")?"▴":"▾"};
$("dyPrev").onclick=()=>{const s=S.list[S.i];go(s&&S.h-s.H>0.05&&S.pace!=="real"?S.i:S.i-1)};
$("dyNext").onclick=()=>go(S.i+1);
$("dyPlay").onclick=e=>{if(!S.run&&S.h>=S.end-1e-6){go(0);S.run=true}else S.run=!S.run;last=0;e.currentTarget.textContent=S.run?"⏸":"▶";e.currentTarget.setAttribute("aria-label",S.run?"עצירה":"המשך")};
$("dyPace").onchange=e=>{S.pace=e.target.value;S.run=true;$("dyPlay").textContent="⏸";if(S.pace==="real"){S.h=nowJ();const k=stageAt(S.h);enter(k,false);sun(S.h,true)}};
$("dyCam").onclick=e=>{S.follow=!S.follow;e.currentTarget.setAttribute("aria-pressed",S.follow?"true":"false");if(S.follow)fly(poseOf(S.list[S.i]))};
// a drag on the model gives the camera back to the user (the clock keeps running)
{let p0=null;const cv=renderer.domElement;cv.addEventListener("pointerdown",e=>{p0=S.key?[e.clientX,e.clientY]:null},true);
  cv.addEventListener("pointermove",e=>{if(p0&&S.follow&&Math.hypot(e.clientX-p0[0],e.clientY-p0[1])>8){S.follow=false;$("dyCam").setAttribute("aria-pressed","false");p0=null}},true);
  cv.addEventListener("wheel",()=>{if(S.key&&S.follow){S.follow=false;$("dyCam").setAttribute("aria-pressed","false")}},{passive:true,capture:true})}
/* 163.0: Escape של השעון עבר למקום האחד שמטפל ב־Escape (64-shell-ui), שכבה אחת בכל לחיצה */
const unfollow=()=>{if(!S.key||!S.follow)return;S.follow=false;$("dyCam").setAttribute("aria-pressed","false")};
const pause=()=>{if(!S.key||!S.run)return;S.run=false;$("dyPlay").textContent="▶";$("dyPlay").setAttribute("aria-label","המשך")};
const API={register(key,def){if(!key||!def||!def.stages)return;DEFS[key]=def},open,close:()=>close(true),unfollow,pause,go:k=>{const j=typeof k==="number"?k:S.list.findIndex(s=>s.k===k);if(j>=0)go(j)},
  get active(){return S.key},get stage(){const s=S.list[S.i];return s?s.k:null},get hour(){return S.h},get list(){return S.list.map(s=>({k:s.k,n:s.n,h:s.H}))},S,defs:DEFS,cam:()=>[camera.position.toArray().map(x=>+x.toFixed(1)),controls.target.toArray().map(x=>+x.toFixed(1)),!!tween]};
window.__DAYLINE=API;
(window.__DAYQ||[]).forEach(q=>{try{API.register(q[0],q[1])}catch(e){}});window.__DAYQ={push:q=>API.register(q[0],q[1])};
// a link with ?day=1 (or #day) opens the clock after the model is entered
try{if(/[?&]day=1|#day\b/.test(location.search+location.hash)){const w=()=>{if(window.__ENTER&&window.__ENTER.entered&&!document.getElementById("loading"))setTimeout(()=>open("chol"),1200);else setTimeout(w,500)};w()}}catch(e){}
})();
