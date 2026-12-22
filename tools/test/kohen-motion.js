// 170.0: בדיקה שהכוהנים בסיורים אינם "פסלים".
// 1) בכל תחנה שנבדקת, כל כוהן של התחנה זז (שלד הזרועות, הגב או הראש משתנה בין שתי מדידות).
// 2) המקבל בתחנת "השחיטה והזריקה" עובר את הסדר של משנה תמיד ד, א: מקבל ליד הצוואר, זורק בקרן מזרחית צפונית, זורק בקרן מערבית דרומית, ושופך על יסוד דרומי.
// 3) אין שגיאת JavaScript. צילום בכל תחנה.
//   python3 -m http.server 8765 &
//   node tools/test/kohen-motion.js http://localhost:8765/ out-dir
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const URL = process.argv[2] || "http://localhost:8765/", OUT = process.argv[3] || "kohen-out";
fs.mkdirSync(OUT, { recursive: true });
const rep = [], probs = [];
const CHECK = { tamid: ["השחיטה והזריקה", "בית המטבחיים", "הולכת האיברים לכבש", "ניסוך, שיר ותקיעות"], yk: ["הגורלות", "וידוי שני ושחיטת הפר", "הזאות הדם", "מזבח הזהב"] };
(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 640 }, locale: "he-IL" });
  await ctx.route(/youtube\.com|ytimg\.com|googlevideo\.com/, (r) => r.abort());
  const pg = await ctx.newPage(); const errs = [];
  pg.on("pageerror", (e) => errs.push(String(e).slice(0, 300)));
  await pg.goto(URL, { timeout: 120000, waitUntil: "domcontentloaded" });
  await pg.waitForFunction(() => !document.getElementById("loading"), null, { timeout: 600000 });
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => { const b = document.querySelector("#intro button:not(.pri)"); if (b) b.click(); });
  for (const key of Object.keys(CHECK)) {
    await pg.evaluate((k) => window.__STORY.start(k), key);
    await pg.waitForFunction(() => window.__TOURFIGS_READY, null, { timeout: 300000 });
    for (const title of CHECK[key]) {
      const i = await pg.evaluate((t) => window.__STORY.S.def.steps.findIndex((s) => s.title === t), title);
      if (i < 0) { probs.push(`${key}: אין תחנה "${title}"`); continue; }
      await pg.evaluate((i) => window.__STORY.go(i), i);
      await pg.waitForTimeout(5000);
      const snap = () => pg.evaluate(() => {
        const B = ["upperarm_r", "lowerarm_r", "upperarm_l", "spine_01", "neck_01", "thigh_r"];
        return window.__TF.g.children.map((c) => c.userData.fig).filter((o) => o && !o.amb && o.root.visible).map((o) => {
          const q = {}; o.body.traverse((b) => { if (B.includes(b.name)) q[b.name] = b.quaternion.toArray(); });
          return { q, clip: o._clip || o.spec.clip || "Idle", p: o.root.position.toArray() };
        });
      });
      const a = await snap();
      // מקדמים את השעון של כל דמות פעמיים (0.45 ואחר כך עוד 0.8 שניות) (בלי לחכות לפריימים: במכונת הבדיקה יש מעט מאוד פריימים בשנייה)
      const adv = (dt) => pg.evaluate((dt) => window.__TF.g.children.map((c) => c.userData.fig).filter((o) => o && !o.amb && o.root.visible).forEach((o) => { o.mixer.update(dt); if (o.spec.seq || o.spec.path) o.t = (o.t || 0) + dt; o.body.updateMatrixWorld(true); }), dt);
      await adv(0.45); const b = await snap(); await adv(0.8); const c2 = await snap();
      let still = 0;
      a.forEach((f, k) => { let mx = 0, moved = false;
        [b[k], c2[k]].forEach((g) => { if (!g) return;
          Object.keys(f.q).forEach((n) => { const x = f.q[n], y = g.q[n]; if (!y) return; const d = Math.abs(x[0] * y[0] + x[1] * y[1] + x[2] * y[2] + x[3] * y[3]); mx = Math.max(mx, 2 * Math.acos(Math.min(1, d))); });
          if (Math.hypot(f.p[0] - g.p[0], f.p[2] - g.p[2]) > 0.01) moved = true; });
        if (mx < 0.002 && !moved) { still++; probs.push(`${title}: כוהן ${k + 1} (${f.clip}) לא זז`); } });
      rep.push(`${still ? "❌" : "✅"} ${title}: ${a.length} כוהנים, ${a.length - still} זזים`);
      if (key === "tamid" && title === "השחיטה והזריקה") {
        // מקדמים את השעון של המקבל לכל שלב ובודקים איפה הוא ומה הוא עושה
        const seq = await pg.evaluate(() => {
          const o = window.__TF.g.children.map((c) => c.userData.fig).filter((q) => q && q.spec.seq && q.spec.prop === "bowl")[0]; if (!o) return null;
          const sq = o.spec._sq, out = [];
          sq.ph.forEach((p) => { if (p.to) return; o.t = (p.t0 + p.t1) / 2; o._pi = -1; const w = performance.now(); while (performance.now() - w < 12) {} window.__TF.tick(0.016); out.push({ clip: o._clip, at: p.at.slice(0, 2).map((v) => Math.round(v * 10) / 10) }); });
          return out;
        });
        const want = [["Kabbalah", 240.6, 221.25], ["Zerikah", 267.3, 232.7], ["Zerikah", 232.6, 266.5], ["Pour", 235.6, 266.55]];
        if (!seq) probs.push("אין מקבל עם מזרק בתחנת השחיטה");
        else want.forEach((w) => { if (!seq.some((s) => s.clip === w[0] && Math.hypot(s.at[0] - w[1], s.at[1] - w[2]) < 0.5)) probs.push(`המקבל: חסר שלב ${w[0]} ב־(${w[1]}, ${w[2]})`); });
        rep.push(seq ? `✅ סדר המקבל: ${seq.map((s) => s.clip).join(" → ")}` : "❌ סדר המקבל");
      }
      try { await pg.screenshot({ path: path.join(OUT, `${key}-${String(i + 1).padStart(2, "0")}.png`), timeout: 180000 }); } catch (e) { probs.push(`צילום ${title} לא נשמר`); }
    }
    await pg.evaluate(() => window.__STORY.stop());
    await pg.waitForTimeout(1500);
  }
  const e2 = await pg.evaluate(() => (window.__ERRS || []).slice(0, 5)); errs.push(...e2);
  if (errs.length) probs.push("שגיאות: " + errs.join(" | "));
  rep.push(errs.length ? "❌ שגיאות JavaScript" : "✅ אין שגיאות JavaScript");
  const md = "## הכוהנים בסיורים זזים\n\n" + rep.map((r) => "- " + r).join("\n") + "\n\n" + (probs.length ? "### ❌ תקלות\n" + probs.map((p) => "- " + p).join("\n") : "### ✅ הכול עבר") + "\n";
  fs.writeFileSync(path.join(OUT, "report.md"), md); console.log(md);
  await browser.close(); process.exit(probs.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
