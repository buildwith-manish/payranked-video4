#!/usr/bin/env node
// Countdown-world static + 60 fps pure-function gate (no Chromium): bundles src/redesign/countdown/{data,choreo,layout,materials}
// with esbuild against kit/src/kit (kit gap M7 case fallback inside kit/ only; kit/ is never modified), then checks:
//   1. rent + daycare + tax + left === income/12 for all 10 ranks; shares sum to 1; strictly falling money left
//   2. peel order rent -> daycare -> tax before Left; rolls land before any in-scene handoff; handoffs finish inside the scene
//   3. surfacePlan: <=1 liquid core in every flag/perf combination; perf='none' has zero backdrop-filter surfaces
//   4. 4K layout: slab/core/hero/callout/rail inside title-safe; hero box inside the kit heroZone; core radius <= 45% height
//   5. every frame at CANVAS.fps: finite springs/velocities/camera, zero peel blur after PEEL_SETTLE_S, exact handoff landing,
//      and the static-schedule quiet-gap estimate between object beats (rendered pixel audit is Phase C).
//   node scripts/countdown_data_check.mjs [--json out/countdown/data-check.json]
import {build} from 'esbuild';
import {existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const ji = process.argv.indexOf('--json');
const jsonOut = ji > 0 ? path.resolve(process.argv[ji + 1]) : null;
const problems = [];
const fail = (m) => problems.push(m);

// Kit gap M7: exact-case first (.ts -> .tsx -> .js), case-insensitive fallback only inside kit/.
const caseFallback = {
  name: 'kit-case-fallback',
  setup(b) {
    b.onResolve({filter: /^\./}, (args) => {
      if (!args.importer.includes(`${path.sep}kit${path.sep}`)) return undefined;
      if (/\.(json|css|svg|png|jpg|woff2?)$/.test(args.path)) return undefined;
      const base = path.resolve(path.dirname(args.importer), args.path);
      const dir = path.dirname(base);
      const want = path.basename(base).toLowerCase();
      if (!existsSync(dir)) return undefined;
      const names = readdirSync(dir);
      const baseName = path.basename(base);
      const hit =
        names.find((n) => n === `${baseName}.ts`) ??
        names.find((n) => n === `${baseName}.tsx`) ??
        names.find((n) => n === `${baseName}.js`) ??
        names.find((n) => n.toLowerCase() === `${want}.ts`) ??
        names.find((n) => n.toLowerCase() === `${want}.tsx`);
      if (hit) return {path: path.join(dir, hit)};
      return undefined;
    });
  },
};

const canvasSrc = readFileSync('src/canvas.ts', 'utf8');
const CANVAS = {
  fps: Number(/fps:\s*(\d+)/.exec(canvasSrc)[1]),
  width: Number(/width:\s*(\d+)/.exec(canvasSrc)[1]),
  height: Number(/height:\s*(\d+)/.exec(canvasSrc)[1]),
};
const lintCfg = JSON.parse(readFileSync('kit/scripts/kit_layout_lint.config.json', 'utf8'));
const kDesign = CANVAS.width / lintCfg.designWidth.landscape;
const hz = Object.fromEntries(Object.entries(lintCfg.heroZone).map(([k, v]) => [k, v * kDesign]));

const cacheRoot = path.join(process.cwd(), 'node_modules', '.cache');
mkdirSync(cacheRoot, {recursive: true});
const dir = mkdtempSync(path.join(cacheRoot, 'countdown-data-'));
const outfile = path.join(dir, 'check.mjs');

try {
  await build({
    stdin: {
      contents: [
        "export {createTheme} from './kit/src/kit/tokens/createTheme.ts';",
        "export {makeWorld} from './src/redesign/tokens.ts';",
        "export {COUNTDOWN_CITIES} from './src/redesign/countdown/data.ts';",
        "export {stageLayout, sliceRects, railRowFor} from './src/redesign/countdown/layout.ts';",
        "export {PEEL_SETTLE_S, peelPose, remainderHandoff, landingPulse, cameraPlanFor, cameraStateAt, cameraSpeedAt, forwardCameraRect, inverseCameraRect, objectBeatsFor, edgePassesFor, edgePassAt} from './src/redesign/countdown/choreo.ts';",
        "export {surfacePlan} from './src/redesign/countdown/materials.tsx';",
        "export {calloutsFor, deltaTagFor} from './src/redesign/countdown/copy.ts';",
        "export {scaleStyle, weightOf} from './kit/src/kit/tokens/typeScale.ts';",
        "export {measureText, metricsForTheme} from './kit/src/kit/text/metrics.ts';",
      ].join('\n'),
      resolveDir: process.cwd(),
      loader: 'ts',
    },
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile,
    logLevel: 'error',
    alias: {'ios-motion-kit': path.resolve('kit/src/kit/index.ts')},
    plugins: [caseFallback],
    external: ['react', 'react-dom', 'react/jsx-runtime', 'remotion'],
  });
  const m = await import(pathToFileURL(outfile).href);
  const theme = m.createTheme({canvas: CANVAS});
  const w = m.makeWorld(theme, 'landscape');
  const lay = m.stageLayout(w, m.COUNTDOWN_CITIES);
  const safe = {left: w.safe.left, top: w.safe.top, right: w.safe.left + w.safe.width, bottom: w.safe.top + w.safe.height};
  const inside = (r, box, tol = 2) =>
    r.x >= box.left - tol && r.y >= box.top - tol && r.x + r.width <= box.right + tol && r.y + r.height <= box.bottom + tol;

  // 3. Glass budget across every flag combination.
  const surfaceRows = [];
  for (const core of ['liquid', 'opaque']) {
    for (const perf of [undefined, 'none', 'card', 'pill', 'liquid']) {
      const sp = m.surfacePlan(core, perf);
      surfaceRows.push({core, perf: perf ?? 'default', ...sp});
      if (sp.liquidCount > 1) fail(`surfacePlan(${core}, ${perf}) allows ${sp.liquidCount} liquid surfaces`);
      if (perf === 'none' && [sp.core, sp.rail, sp.pill].some((x) => x !== 'matte' && x !== 'opaque')) fail(`perf=none still uses glass: ${JSON.stringify(sp)}`);
    }
  }

  const cities = m.COUNTDOWN_CITIES.map((c) => {
    const q = c.cue;
    const sum = c.rent + c.daycare + c.tax + c.left;
    if (Math.abs(sum - c.incomeMonth) > 0.01) fail(`${c.scene}: four-part sum ${sum} != income/12 ${c.incomeMonth}`);
    const shareSum = c.share.rent + c.share.daycare + c.share.tax + c.share.left;
    if (Math.abs(shareSum - 1) > 1e-6) fail(`${c.scene}: shares sum to ${shareSum}`);
    if (!(q.name < q.rent && q.rent < q.daycare && q.daycare < q.tax && q.tax < q.left)) fail(`${c.scene}: cue order broken`);
    const inScene = q.handoff <= c.duration;
    if (inScene && !(q.rollEnd <= q.handoff && q.handoffEnd <= c.duration + 1e-6)) {
      fail(`${c.scene}: handoff ${q.handoff}-${q.handoffEnd} overlaps rollEnd ${q.rollEnd} or exceeds ${c.duration}`);
    }

    const rects = m.sliceRects(w, lay, c);
    const stacked = rects.rent.height + rects.daycare.height + rects.tax.height + rects.left.height;
    if (Math.abs(stacked - lay.slab.height) > w.px(1)) fail(`${c.scene}: slice heights ${stacked} != slab ${lay.slab.height}`);
    if (!inside(rects.left, safe, w.px(12))) fail(`${c.scene}: remainder core leaves title-safe`);
    const rad = Math.min(rects.left.radius, rects.left.height * 0.45);
    if (!(rad >= w.px(4) && rad <= rects.left.height * 0.45 + 1e-6)) fail(`${c.scene}: core radius ${rad} invalid for sliver height ${rects.left.height}`);

    const heroBox = {x: lay.figure.x, y: lay.figure.y - lay.figure.heroSize * 0.56, width: lay.figure.heroSize * 3.1, height: lay.figure.heroSize * 1.12};
    if (!inside(heroBox, hz, w.px(2))) fail(`${c.scene}: hero box leaves heroZone`);
    const rail = lay.rail.panel;
    if (!inside(rail, safe, w.px(2))) fail(`${c.scene}: rail panel leaves title-safe`);
    const row = m.railRowFor(lay, c.scene);
    if (row.bar.width > row.track.width + 1e-6 || row.bar.width < row.bar.height) fail(`${c.scene}: rail bar outside track`);

    // In-slot direct captions (all in design px): HOU 'take-home line' bottom = tax.y - 28 dpx vs centred '70%'/'86%' and
    // '50%' boxes; ruler hairlines stop >=6 dpx left of the measured '%' label advance (run 47845794025 HOU 14.8s touch).
    const capSt = m.scaleStyle(theme, 'caption', {weight: 'medium', tabular: true});
    const capFs = Number(capSt.fontSize);
    const capLhD = (capFs * 1.1) / kDesign;
    const capTrack = parseFloat(capSt.letterSpacing) || 0;
    const capM = m.metricsForTheme(theme, m.weightOf(theme, 'medium'), 'body');
    const advD = (s) => (m.measureText(s, capFs, capM, capTrack) + capFs * capTrack) / kDesign; // +1 trailing tracking (conservative)
    const slabWD = lay.slab.width / kDesign;
    const costShare = (c.rent + c.daycare) / c.incomeMonth;
    const slotClear = {takeHomeToCostShare: null, takeHomeToHalfPay: null, halfPayLineToLabel: null, costShareLineToLabel: null};
    if (q.needed !== null) {
      const labelRight = slabWD - 12;
      slotClear.halfPayLineToLabel = +((labelRight - advD('50%')) - (slabWD - 90)).toFixed(2);
      slotClear.costShareLineToLabel = +((labelRight - advD(`${Math.round(costShare * 100)}%`)) - (slabWD - 92)).toFixed(2);
      if (slotClear.halfPayLineToLabel < 6) fail(`${c.scene}: 50% hairline within ${slotClear.halfPayLineToLabel} dpx of '50%' (<6 dpx)`);
      if (slotClear.costShareLineToLabel < 6) fail(`${c.scene}: cost-share hairline within ${slotClear.costShareLineToLabel} dpx of its % label (<6 dpx)`);
      if (c.city === 'Houston') {
        const thBottom = (rects.tax.y - w.px(28)) / kDesign;
        const thTop = thBottom - capLhD;
        const costTop = (lay.slab.top + lay.slab.height * costShare) / kDesign - capLhD / 2;
        const halfBottom = (lay.slab.top + lay.slab.height * 0.5) / kDesign + (capLhD * 1.06) / 2;
        slotClear.takeHomeToCostShare = +(costTop - thBottom).toFixed(2);
        slotClear.takeHomeToHalfPay = +(thTop - halfBottom).toFixed(2);
        if (slotClear.takeHomeToCostShare < 4) fail(`${c.scene}: 'take-home line' vs cost-share % vertical box gap ${slotClear.takeHomeToCostShare} dpx (<4 dpx)`);
        if (slotClear.takeHomeToHalfPay < 4) fail(`${c.scene}: 'take-home line' vs 50% vertical box gap ${slotClear.takeHomeToHalfPay} dpx (<4 dpx)`);
      }
    }

    // 60 fps finite / rest checks + static schedule of object beats (ESTIMATE until Phase C pixel audit).
    const calloutAts = m.calloutsFor(c).map((x) => x.at);
    const passes = m.edgePassesFor(c, calloutAts);
    let nonFinite = 0;
    let lateBlur = 0;
    let maxCam4k = 0;
    let maxPulse = 1;
    let camRoundTripErr = 0;
    let landedScreenErr = 0;
    let handoffPeakScreen4k = 0;
    let headerIntrusion = 0;
    let prevScreen = null;
    const boxErr = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y), Math.abs(a.width - b.width), Math.abs(a.height - b.height));
    const firstBeatAt = m.objectBeatsFor(c, calloutAts)[0]?.at ?? 0;
    let earlyPass = 0;
    for (let f = 0; f <= Math.ceil(c.duration * w.fps); f++) {
      const local = f / w.fps;
      const abs = c.start + local;
      const lpNow = m.landingPulse(c, local);
      const ep = m.edgePassAt(passes, local);
      if (ep && local < firstBeatAt + 0.2) earlyPass++;
      maxPulse = Math.max(maxPulse, lpNow.scale);
      const camNow = m.cameraStateAt(w, lay, c, local);
      const rt = m.inverseCameraRect(w, m.forwardCameraRect(w, rects.left, camNow), camNow);
      camRoundTripErr = Math.max(camRoundTripErr, boxErr(rt, rects.left));
      const vals = [m.cameraSpeedAt(w, lay, c, local), lpNow.scale, ep ? ep.x : 0, ep ? ep.opacity : 0];
      for (const k of ['rent', 'daycare', 'tax']) {
        const p = m.peelPose(w, c, k, local);
        vals.push(p.progress, p.vx, p.vy, p.x, p.y, p.opacity);
        if (local >= p.at + m.PEEL_SETTLE_S + 1 / w.fps && (p.vx !== 0 || p.vy !== 0 || p.progress !== 1)) lateBlur++;
        // Negative peel rotation (-5..-8 deg about bottom-left) lowers both top corners, so rect.y + p.y is the highest point.
        if (p.opacity > 0.01 && rects[k].y + p.y < lay.location.y + w.px(24)) headerIntrusion++;
      }
      const h = m.remainderHandoff(w, lay, c, abs);
      const drawnScreen = m.forwardCameraRect(w, h.localRect, h.cam);
      vals.push(h.progress, h.rect.x, h.rect.y, h.rect.width, h.rect.height, h.localRect.x, h.localRect.y, h.localRect.width, h.localRect.height);
      if (h.progress <= 0) {
        landedScreenErr = Math.max(landedScreenErr, boxErr(h.localRect, rects.left));
      } else {
        // During flight AND after landing: what the camera wrapper actually puts on screen IS h.rect (rail bar at p=1).
        landedScreenErr = Math.max(landedScreenErr, boxErr(drawnScreen, h.rect));
        if (h.complete) landedScreenErr = Math.max(landedScreenErr, boxErr(drawnScreen, row.bar));
        if (prevScreen) handoffPeakScreen4k = Math.max(handoffPeakScreen4k, Math.hypot(drawnScreen.x - prevScreen.x, drawnScreen.y - prevScreen.y));
      }
      prevScreen = drawnScreen;
      if (!vals.every(Number.isFinite)) nonFinite++;
      maxCam4k = Math.max(maxCam4k, vals[0]);
    }
    if (nonFinite) fail(`${c.scene}: ${nonFinite} frames produced non-finite motion values`);
    if (lateBlur) fail(`${c.scene}: ${lateBlur} frames kept peel velocity after PEEL_SETTLE_S`);
    if (earlyPass) fail(`${c.scene}: ${earlyPass} edge-pass frames fired before slab entrance`);
    if (headerIntrusion) fail(`${c.scene}: ${headerIntrusion} peel frames intrude into the title/location header zone`);
    if (camRoundTripErr > 1e-6) fail(`${c.scene}: camera forward/inverse round-trip drifted ${camRoundTripErr} px`);
    if (landedScreenErr > 1e-6) fail(`${c.scene}: core screen box diverges from slab/flight/rail by ${landedScreenErr} px`);
    if (maxPulse > 1.0351) fail(`${c.scene}: landing pulse exceeded +3.5% (${maxPulse})`);
    if (m.edgePassAt(passes, c.duration) !== null) fail(`${c.scene}: edge pass still active at scene end`);
    if (inScene) {
      const endH = m.remainderHandoff(w, lay, c, c.start + q.handoffEnd + 1 / w.fps);
      if (!endH.complete || endH.progress !== 1) fail(`${c.scene}: handoff not at exact rest after handoffEnd`);
      if (Math.abs(endH.rect.width - row.bar.width) > 1e-6) fail(`${c.scene}: landed rect != rail bar`);
      // C0 across launch on the ACTUAL 60 fps render grid: last pre-launch frame is exact slab; first active frame matches
      // its own screen rect and moves only one spring step (<= peak per-frame travel), never a discontinuous jump.
      const launchAbs = c.start + q.handoff;
      const fFirst = Math.ceil(launchAbs * w.fps - 1e-9);
      const hPrev = m.remainderHandoff(w, lay, c, (fFirst - 1) / w.fps);
      const hFirst = m.remainderHandoff(w, lay, c, fFirst / w.fps);
      const prevErr = boxErr(hPrev.localRect, rects.left);
      const drawnFirst = m.forwardCameraRect(w, hFirst.localRect, hFirst.cam);
      const firstErr = boxErr(drawnFirst, hFirst.rect);
      const launchFrom = m.forwardCameraRect(w, rects.left, m.cameraStateAt(w, lay, c, q.handoff));
      const firstStep = boxErr(hFirst.rect, launchFrom);
      if (hPrev.progress !== 0 || prevErr > 1e-6 || firstErr > 1e-6 || firstStep > Math.max(1, handoffPeakScreen4k + 1e-6) || hFirst.progress > 0.08) {
        fail(`${c.scene}: launch-grid discontinuity (prev ${prevErr}px, drawn ${firstErr}px, first step ${firstStep.toFixed(3)}px vs peak ${handoffPeakScreen4k.toFixed(3)}px, p=${hFirst.progress})`);
      }
    }
    const lp = m.landingPulse(c, q.rollStart + q.rollDuration + 1.05);
    if (!lp.settled || lp.scale !== 1 || lp.sweep !== 1) fail(`${c.scene}: numeral not settled 1.05s after roll`);

    // Exact same windows the scheduler bridges: objectBeatsFor + inserted edge passes.
    const beats = [
      ...m.objectBeatsFor(c, calloutAts).map((b) => ({t: b.at, end: b.end, label: b.label})),
      ...passes.map((p) => ({t: p.at, end: p.at + p.duration, label: 'edge light pass'})),
    ].sort((a, b) => a.t - b.t);
    let cursor = Math.min(0.4, firstBeatAt);
    let maxGap = {seconds: Number(cursor.toFixed(2)), after: 'scene start'};
    for (const b of beats) {
      const gap = b.t - cursor;
      if (gap > maxGap.seconds) maxGap = {seconds: Number(gap.toFixed(2)), after: `before ${b.label} @${b.t.toFixed(2)}s`};
      cursor = Math.max(cursor, b.end);
    }
    const tail = c.duration - cursor;
    if (tail > maxGap.seconds) maxGap = {seconds: Number(tail.toFixed(2)), after: `scene tail from ${cursor.toFixed(2)}s`};
    if (maxGap.seconds > 1.25) fail(`${c.scene}: static beat schedule leaves ${maxGap.seconds}s quiet ${maxGap.after}`);

    return {
      rank: c.rank, scene: c.scene, city: c.city, duration: c.duration, move: m.cameraPlanFor(w, lay, c).name,
      money: {rent: c.rent, daycare: c.daycare, tax: c.tax, takeHome: c.takeHome, incomeMonth: c.incomeMonth, left: c.left, identityResidual: Number((sum - c.incomeMonth).toFixed(6))},
      sharePct: {rent: +(c.share.rent * 100).toFixed(1), daycare: +(c.share.daycare * 100).toFixed(1), tax: +(c.share.tax * 100).toFixed(1), left: +(c.share.left * 100).toFixed(1)},
      coreDesignPx: {height: +(rects.left.height / (w.H / 1080)).toFixed(1), radius: +(rad / (w.H / 1080)).toFixed(1)},
      railSharePct: +(c.railShare * 100).toFixed(1),
      deltaPill: m.deltaTagFor(c),
      cue: q, inSceneHandoff: inScene, edgePasses: passes.length, maxLandingScale: +maxPulse.toFixed(4), voMeasuredShare: c.voMeasuredShare,
      peakCameraPxPerFrame4k: +maxCam4k.toFixed(3),
      peakCameraPxPerFrame1080: +(maxCam4k * (1080 / CANVAS.height)).toFixed(3),
      cameraRectRoundTripMaxPx: +camRoundTripErr.toFixed(9),
      handoffScreenContinuityMaxPx: +landedScreenErr.toFixed(9),
      handoffPeakScreenPxPerFrame4k: +handoffPeakScreen4k.toFixed(2),
      objectBeatQuietEstimate: maxGap,
      slotCaptionClearanceDpx: slotClear,
    };
  });

  const report = {ok: problems.length === 0, canvas: CANVAS, note: 'objectBeatQuietEstimate is a static schedule ESTIMATE; Phase C rendered motion audit (grade-on AND finish-off) is authoritative', surfaceRows, cities, problems};
  console.log(`countdown-world data check: ${cities.length} ranks on ${CANVAS.width}x${CANVAS.height} @ ${CANVAS.fps} fps`);
  for (const r of cities) {
    console.log(`  #${String(r.rank).padStart(2)} ${r.city.padEnd(12)} rent+day+tax+left=${r.money.incomeMonth.toFixed(2)} left%=${String(r.sharePct.left).padStart(4)} core=${String(r.coreDesignPx.height).padStart(5)}dpx roll=${r.cue.rollStart.toFixed(2)}-${r.cue.rollEnd.toFixed(2)} handoff=${r.inSceneHandoff ? `${r.cue.handoff.toFixed(2)}-${r.cue.handoffEnd.toFixed(2)}` : 'next scene'} camPeak=${r.peakCameraPxPerFrame1080.toFixed(3)}px/f@1080p schedGap~${r.objectBeatQuietEstimate.seconds.toFixed(2)}s`);
  }
  for (const p of problems) console.error(`FAIL ${p}`);
  console.log(problems.length ? `FAILED: ${problems.length} problem(s)` : 'OK: accounting, cues, glass budget, safe geometry and 60 fps rest checks pass');
  if (jsonOut) {
    mkdirSync(path.dirname(jsonOut), {recursive: true});
    writeFileSync(jsonOut, JSON.stringify(report, null, 2));
  }
  process.exitCode = problems.length ? 1 : 0;
} finally {
  rmSync(dir, {recursive: true, force: true});
}
