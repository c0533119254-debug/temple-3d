// 151.1: בדיקת סיור "עליה לרגל" (אב ובנו הולכים בגובה אדם מבית ברובע היהודי עד העזרה).
// 1) כל הדרך עוברת בכללי ההליכה של האתר (canStep), בצעדים של 0.25 מ׳ — בלי קיר, בלי טיפוס ובלי נפילה.
// 2) מפעילים את הסיור ונותנים לדמות ללכת בעצמה: בכל תחנה היא מגיעה לסוף הקטע (עד 2 מ׳), והבן לידה (עד 2 מ׳).
// 3) מתחנה 5 ("בלי מקל ובלי נעליים") שניהם יחפים, ולפניה לא.
// 4) אין שגיאת JavaScript. צילום בכל תחנה.
//   python3 -m http.server 8765 &
//   node tools/test/aliya-walk.js http://localhost:8765/ out-dir [phone]
const { chromium, devices } = require("playwright");
const fs = require("fs"), path = require("path");
const URL = process.argv[2] || "http://localhost:8765/", OUT = process.argv[3] || "aliya-out", PHONE = process.argv[4] === "phone";
fs.mkdirSync(OUT, { recursive: true });
const rep = [], probs = [];
(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const ctx = await browser.newContext(PHONE ? { ...devices["iPhone 13"], locale: "he-IL" } : { viewport: { width: 1000, height: 640 }, locale: "he-IL" });
  await ctx.route(/youtube\.com|ytimg\.com|googlevideo\.com/, (r) => r.abort());
  const pg = await ctx.newPage(); const errs = [];
  pg.on("pageerror", (e) => errs.push(String(e).slice(0, 300)));
  await pg.goto(URL, { timeout: 120000, waitUntil: "domcontentloaded" });
  await pg.waitForFunction(() => !document.getElementById("loading") && window.__CITYT, null, { timeout: 600000 }); // 167.5: אין כפתור כניסה, נכנסים לבד. 171.0: מחכים גם לסוף בניית העיר, שנבנית עכשיו אחרי הכניסה
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => { const b = document.querySelector("#intro button:not(.pri)"); if (b) b.click(); });
  await pg.waitForTimeout(1500);
  // 1) הדרך עצמה
  const bad = await pg.evaluate(() => {
    const G = window.__GA, TH = 0.13538, c = Math.cos(TH), s = Math.sin(TH), g2s = (x, n) => [x * c + n * s, -x * s + n * c];
    const step = (x0, n0, x1, n1) => { const a = g2s(x0, n0), b = g2s(x1, n1); return G.canStep(a[0], -a[1], b[0], -b[1]); };
    const out = []; let len = 0;
    window.__TW.LEG.forEach((p, li) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.25)); len += L; let px = a[0], pn = a[1];
      for (let k = 1; k <= n; k++) { const qx = a[0] + (b[0] - a[0]) * k / n, qn = a[1] + (b[1] - a[1]) * k / n; if (!step(px, pn, qx, qn)) { out.push(`קטע ${li + 2}: חסום ליד (${qx.toFixed(1)}, ${qn.toFixed(1)})`); break; } px = qx; pn = qn; } } });
    return { out, len: Math.round(len) };
  });
  rep.push(`הדרך: ${bad.len} מ׳, ${bad.out.length ? "❌ " + bad.out.join("; ") : "✅ כולה עבירה בכללי ההליכה"}`);
  probs.push(...bad.out);
  // 2) הסיור עצמו
  await pg.evaluate(() => window.__STORY.start("aliya"));
  const N = await pg.evaluate(() => window.__STORY.S.def.steps.length);
  for (let i = 0; i < N; i++) {
    if (i) await pg.evaluate(() => window.__STORY.next());
    const t0 = Date.now(); let st = null;
    for (;;) { await pg.waitForTimeout(1500); st = await pg.evaluate(() => ({ busy: window.__TW.busy(), s: window.__TW.state(), i: window.__STORY.S.i, title: window.__STORY.S.def.steps[window.__STORY.S.i].title })); if (!st.busy || Date.now() - t0 > 600000) break; /* במכונת הבדיקה (בלי כרטיס מסך) המעבר בתוך ההר מצויר לאט */ }
    const chk = await pg.evaluate(() => { const st = window.__STORY.S.def.steps[window.__STORY.S.i], e = st.walk[st.walk.length - 1], G = window.__GA, q = G.G2S(e[0], e[1]), s = window.__TW.state();
      return { d: Math.hypot(s.p[0] - q[0], s.p[1] + q[1]), kid: s.kid, bare: s.bare, want: !!st.bare }; });
    const sec = Math.round((Date.now() - t0) / 1000), ok = !st.busy && chk.d < 2 && chk.kid != null && chk.kid < 2 && chk.bare === chk.want;
    if (!ok) probs.push(`תחנה ${i + 1} (${st.title}): ${st.busy ? "לא הגיעה" : ""} מרחק ${chk.d.toFixed(1)} מ׳, הבן ${chk.kid == null ? "חסר" : chk.kid.toFixed(1) + " מ׳"}, יחף ${chk.bare}`);
    rep.push(`${ok ? "✅" : "❌"} ${i + 1}. ${st.title} — ${sec} ש׳, ${chk.d.toFixed(1)} מ׳ מהיעד, הבן ${chk.kid == null ? "-" : chk.kid.toFixed(1)} מ׳${chk.bare ? ", יחפים" : ""}`);
    try { await pg.screenshot({ path: path.join(OUT, `aliya-${PHONE ? "phone" : "desk"}-${String(i + 1).padStart(2, "0")}.png`), timeout: 180000 }); } catch (e) { probs.push(`צילום ${i + 1} לא נשמר`); }
  }
  await pg.evaluate(() => window.__STORY.stop());
  await pg.waitForTimeout(1500);
  const after = await pg.evaluate(() => ({ on: window.__TW.state().on, errs: (window.__ERRS || []).slice(0, 5) }));
  if (after.on) probs.push("אחרי סגירת הסיור מצב ההליכה עדיין פעיל");
  errs.push(...after.errs);
  if (errs.length) probs.push("שגיאות: " + errs.join(" | "));
  rep.push(errs.length ? "❌ שגיאות JavaScript" : "✅ אין שגיאות JavaScript");
  const md = `## עליה לרגל (${PHONE ? "טלפון" : "מחשב"})\n\n` + rep.map((r) => "- " + r).join("\n") + "\n\n" + (probs.length ? "### ❌ תקלות\n" + probs.map((p) => "- " + p).join("\n") : "### ✅ הכול עבר") + "\n";
  fs.writeFileSync(path.join(OUT, "report.md"), md); console.log(md);
  await browser.close(); process.exit(probs.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
