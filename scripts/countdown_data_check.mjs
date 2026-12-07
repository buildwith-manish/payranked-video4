#!/usr/bin/env node
// Countdown-world static + 60 fps pure-function gate (no Chromium): bundles src/redesign/countdown/{data,choreo,layout,materials}
// with esbuild against kit/src/kit (kit gap M7 case fallback inside kit/ only; kit/ is never modified), then checks:
//   1. rent + daycare + tax + left === income/12 for all 10 ranks; shares sum to 1; strictly falling money left
//   2. peel order rent -> daycare -> tax before Left; rolls land before launch; all 10 land in the absolute world (#8 / #2 cross-cut)
//   3. surfacePlan: <=1 liquid core across liquid/card/opaque x none/card/pill/liquid; default 'card' === perf 'card' (matte tag)
//   4. 4K layout: slab/core/hero/callout/rail inside title-safe; hero box inside the kit heroZone; core radius <= 45% height
//   5. every frame at CANVAS.fps: finite springs/velocities/camera, zero peel blur after PEEL_SETTLE_S, exact handoff landing,
//      and the static-schedule quiet-gap estimate between object beats (rendered pixel audit is Phase C)
//   6. Phase B 15-scene world scan: bridges, <=1 live core, exact morph rest before name, continuous camera, no rail spoilers
//   7. downstream restyle-note invariants (twist / home-care-dc / houston-rank stay OWNED until separate approval).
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
        "export {stageLayout, sliceRects, sliceRectsFromShares, mixShares, railRowFor} from './src/redesign/countdown/layout.ts';",
        "export {PEEL_SETTLE_S, smoothSpring, peelPose, remainderHandoff, landingPulse, cameraPlanFor, cameraStateAt, cameraSpeedAt, worldCameraSegmentsFor, worldCameraAt, worldCameraSpeedAt, forwardCameraRect, inverseCameraRect, objectBeatsFor, edgePassesFor, edgePassAt} from './src/redesign/countdown/choreo.ts';",
        "export {surfacePlan} from './src/redesign/countdown/materials.tsx';",
        "export {calloutsFor, deltaTagFor} from './src/redesign/countdown/copy.ts';",
        "export {COUNTDOWN_SCENE_IDS, BRIDGES, FLAG, HANDOFF_BY_SCENE, CITY_ARRIVALS, CITY_MORPH_S, CITY_MORPH_RESPONSE, NEGATIVE_FED, MIAMI_CARE_PCT_OF_RENT, WORLD_START, WORLD_END, stageAt, railViewAt} from './src/redesign/countdown/schedule.ts';",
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

  // 3. Glass budget across every flag combination (Phase B adds first-class 'card' core default = measured `card` tier).
  const surfaceRows = [];
  for (const core of ['liquid', 'card', 'opaque']) {
    for (const perf of [undefined, 'none', 'card', 'pill', 'liquid']) {
      const sp = m.surfacePlan(core, perf);
      surfaceRows.push({core, perf: perf ?? 'default', ...sp});
      if (sp.liquidCount > 1) fail(`surfacePlan(${core}, ${perf}) allows ${sp.liquidCount} liquid surfaces`);
      if (perf === 'none' && [sp.core, sp.rail, sp.pill].some((x) => x !== 'matte' && x !== 'opaque')) fail(`perf=none still uses glass: ${JSON.stringify(sp)}`);
    }
  }
  const defCard = m.surfacePlan('card', undefined);
  const tierCard = m.surfacePlan('card', 'card');
  if (JSON.stringify(defCard) !== JSON.stringify(tierCard)) fail(`default 'card' core should equal perf='card': ${JSON.stringify(defCard)} vs ${JSON.stringify(tierCard)}`);
  const flagsSrc = readFileSync('src/flags.ts', 'utf8');
  if (!/const DEFAULT_COUNTDOWN_CORE:\s*CountdownCore\s*=\s*'card'/.test(flagsSrc)) fail('src/flags.ts DEFAULT_COUNTDOWN_CORE is not the approved quality-first card core');
  const registrySrc = readFileSync('src/redesign/registry.ts', 'utf8');
  if (!/export const WORLD_SCENE_IDS:\s*readonly string\[\]\s*=\s*MAP_SCENE_IDS/.test(registrySrc)) fail('registry WORLD_SCENE_IDS must cover all 15 countdown scenes (MAP_SCENE_IDS) in Phase B');
  if (m.COUNTDOWN_SCENE_IDS.length !== 15) fail(`schedule lists ${m.COUNTDOWN_SCENE_IDS.length} countdown scenes, expected 15`);
  for (const f of ['CityStage.tsx', 'BridgeStage.tsx', 'CountdownWorld.tsx']) {
    const src = readFileSync(`src/redesign/countdown/${f}`, 'utf8');
    if (/driftStyle\(|pushStyle\(/.test(src)) fail(`${f}: world stages must use ONLY worldCameraAt (no driftStyle/pushStyle second camera)`);
  }

  const cities = m.COUNTDOWN_CITIES.map((c) => {
    const q = c.cue;
    const sum = c.rent + c.daycare + c.tax + c.left;
    if (Math.abs(sum - c.incomeMonth) > 0.01) fail(`${c.scene}: four-part sum ${sum} != income/12 ${c.incomeMonth}`);
    const shareSum = c.share.rent + c.share.daycare + c.share.tax + c.share.left;
    if (Math.abs(shareSum - 1) > 1e-6) fail(`${c.scene}: shares sum to ${shareSum}`);
    if (!(q.name < q.rent && q.rent < q.daycare && q.daycare < q.tax && q.tax < q.left)) fail(`${c.scene}: cue order broken`);
    const rawInScene = q.handoff <= c.duration;
    const win = m.HANDOFF_BY_SCENE[c.scene];
    if (rawInScene && !(q.rollEnd <= q.handoff && q.handoffEnd <= c.duration + 1e-6)) {
      fail(`${c.scene}: handoff ${q.handoff}-${q.handoffEnd} overlaps rollEnd ${q.rollEnd} or exceeds ${c.duration}`);
    }
    if (!(win.localStart >= q.rollEnd + 0.29 && win.localEnd > win.localStart)) {
      fail(`${c.scene}: world handoff ${win.localStart}-${win.localEnd} crowds rollEnd ${q.rollEnd}`);
    }
    if (win.crossScene === rawInScene) fail(`${c.scene}: crossScene flag (${win.crossScene}) disagrees with raw in-scene cue (${rawInScene})`);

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
    // Cover cross-scene flights (#8 Miami localEnd 14.80 > 14.40; #2 New York 7.65 > 7.20) through exact landing + 0.1 s.
    const localSpan = Math.max(c.duration, win.localEnd + 0.1);
    for (let f = 0; f <= Math.ceil(localSpan * w.fps); f++) {
      const local = f / w.fps;
      const abs = c.start + local;
      const lpNow = m.landingPulse(c, local);
      const ep = m.edgePassAt(passes, local);
      if (ep && local < firstBeatAt + 0.2) earlyPass++;
      maxPulse = Math.max(maxPulse, lpNow.scale);
      const camNow = m.worldCameraAt(w, lay, abs);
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
    {
      const endH = m.remainderHandoff(w, lay, c, win.end + 1 / w.fps);
      if (!endH.complete || endH.progress !== 1) fail(`${c.scene}: handoff not at exact rest after world handoff end ${win.end}`);
      if (Math.abs(endH.rect.width - row.bar.width) > 1e-6) fail(`${c.scene}: landed rect != rail bar`);
      // C0 across launch on the ACTUAL 60 fps render grid: last pre-launch frame is exact slab; first active frame matches
      // its own screen rect and moves only one spring step (<= peak per-frame travel), never a discontinuous jump.
      const launchAbs = win.start;
      const fFirst = Math.ceil(launchAbs * w.fps - 1e-9);
      const hPrev = m.remainderHandoff(w, lay, c, (fFirst - 1) / w.fps);
      const hFirst = m.remainderHandoff(w, lay, c, fFirst / w.fps);
      const prevErr = boxErr(hPrev.localRect, rects.left);
      const drawnFirst = m.forwardCameraRect(w, hFirst.localRect, hFirst.cam);
      const firstErr = boxErr(drawnFirst, hFirst.rect);
      const launchFrom = m.forwardCameraRect(w, rects.left, m.worldCameraAt(w, lay, launchAbs));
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
    const tail = Math.max(0, c.duration - cursor);
    if (tail > maxGap.seconds) maxGap = {seconds: Number(tail.toFixed(2)), after: `scene tail from ${cursor.toFixed(2)}s`};
    if (maxGap.seconds > 1.25) fail(`${c.scene}: static beat schedule leaves ${maxGap.seconds}s quiet ${maxGap.after}`);

    return {
      rank: c.rank, scene: c.scene, city: c.city, duration: c.duration, move: m.cameraPlanFor(w, lay, c).name,
      money: {rent: c.rent, daycare: c.daycare, tax: c.tax, takeHome: c.takeHome, incomeMonth: c.incomeMonth, left: c.left, identityResidual: Number((sum - c.incomeMonth).toFixed(6))},
      sharePct: {rent: +(c.share.rent * 100).toFixed(1), daycare: +(c.share.daycare * 100).toFixed(1), tax: +(c.share.tax * 100).toFixed(1), left: +(c.share.left * 100).toFixed(1)},
      coreDesignPx: {height: +(rects.left.height / (w.H / 1080)).toFixed(1), radius: +(rad / (w.H / 1080)).toFixed(1)},
      railSharePct: +(c.railShare * 100).toFixed(1),
      deltaPill: m.deltaTagFor(c),
      cue: q, rawInSceneHandoff: rawInScene, worldHandoff: win, edgePasses: passes.length, maxLandingScale: +maxPulse.toFixed(4), voMeasuredShare: c.voMeasuredShare,
      peakCameraPxPerFrame4k: +maxCam4k.toFixed(3),
      peakCameraPxPerFrame1080: +(maxCam4k * (1080 / CANVAS.height)).toFixed(3),
      cameraRectRoundTripMaxPx: +camRoundTripErr.toFixed(9),
      handoffScreenContinuityMaxPx: +landedScreenErr.toFixed(9),
      handoffPeakScreenPxPerFrame4k: +handoffPeakScreen4k.toFixed(2),
      objectBeatQuietEstimate: maxGap,
      slotCaptionClearanceDpx: slotClear,
    };
  });

  // 6. Phase B absolute-world schedule: bridges, cross-cut landings, city arrivals, ONE continuous camera, <=1 live core.
  const bridgeRows = Object.values(m.BRIDGES).map((b) => ({id: b.id, start: b.start, duration: b.duration, end: b.end, cue: b.cue, voMeasuredShare: b.voMeasuredShare}));
  const negNames = m.NEGATIVE_FED.map((n) => n.city.city);
  if (JSON.stringify(negNames) !== JSON.stringify(['Houston', 'Chicago', 'Philadelphia', 'Miami', 'Dallas'])) fail(`negative-fed five mismatch: ${negNames.join(', ')}`);
  if (m.MIAMI_CARE_PCT_OF_RENT !== 84) fail(`Miami care % of rent changed: ${m.MIAMI_CARE_PCT_OF_RENT}`);

  const exactMorphS = m.CITY_MORPH_RESPONSE * 2.2;
  if (Math.abs(m.CITY_MORPH_S - 0.45) > 1e-6) fail(`CITY_MORPH_S doc proxy drifted: ${m.CITY_MORPH_S}`);
  const arrivals = m.CITY_ARRIVALS.map((a) => {
    const nameAbs = +(a.city.start + a.city.cue.name).toFixed(3);
    const restAt = +(a.at + exactMorphS).toFixed(3);
    return {scene: a.city.scene, at: a.at, restAt, nameAbs, restMarginToNameS: +(nameAbs - restAt).toFixed(3), prev: a.prev?.scene ?? null};
  });
  for (const a of m.CITY_ARRIVALS) {
    const nameAbs = a.city.start + a.city.cue.name;
    if (a.at + exactMorphS > nameAbs - 0.1) fail(`${a.city.scene}: exact morph rest ${(a.at + exactMorphS).toFixed(2)} crowds name ${nameAbs.toFixed(2)}`);
    const own = m.HANDOFF_BY_SCENE[a.city.scene];
    if (a.at + exactMorphS >= own.start) fail(`${a.city.scene}: slab morph not at exact rest before handoff launch ${own.start}`);
    if (a.prev && a.at < m.HANDOFF_BY_SCENE[a.prev.scene].end - 1e-6) fail(`${a.city.scene}: switches away from ${a.prev.scene} before its core lands`);
  }
  const miaEnd = m.HANDOFF_BY_SCENE['countdown-8'].end;
  const phx = m.COUNTDOWN_CITIES.find((c) => c.city === 'Phoenix');
  const nyEnd = m.HANDOFF_BY_SCENE['countdown-2'].end;
  const flagFiveAbs = m.FLAG.start + m.FLAG.cue.five;
  if (miaEnd > phx.start + phx.cue.name - 0.4) fail(`Miami cross-cut landing ${miaEnd} too close to Phoenix name`);
  if (nyEnd > flagFiveAbs - 0.3) fail(`New York cross-cut landing ${nyEnd} too close to flag 'in five of these' ${flagFiveAbs}`);

  const segs = m.worldCameraSegmentsFor(w, lay);
  for (let j = 1; j < segs.length; j++) {
    const gap = segs[j].at - segs[j - 1].at;
    if (!(gap > segs[j].response * 2.2 + 0.05)) fail(`camera segment ${segs[j - 1].id} -> ${segs[j].id}: gap ${gap.toFixed(3)}s <= settle ${(segs[j].response * 2.2).toFixed(3)}s`);
  }

  // Whole-world 60 fps scan (67.70 s -> 228.10 s): finite continuous camera, stage ownership, <=1 unlanded core, spoiler-free rail.
  let worldNonFinite = 0;
  let maxWorldCam4k = 0;
  let maxCamJump = 0;
  let maxLiveCores = 0;
  let ownershipViolations = 0;
  let spoilerViolations = 0;
  let prevCam = null;
  const fStart = Math.ceil(m.WORLD_START * w.fps);
  const fEnd = Math.floor(m.WORLD_END * w.fps);
  for (let f = fStart; f <= fEnd; f++) {
    const t = f / w.fps;
    const cam = m.worldCameraAt(w, lay, t);
    const spd = m.worldCameraSpeedAt(w, lay, t);
    if (![cam.x, cam.y, cam.scale, cam.rotate, spd].every(Number.isFinite) || cam.rotate !== 0 || cam.scale < 0.99 || cam.scale > 1.06) worldNonFinite++;
    maxWorldCam4k = Math.max(maxWorldCam4k, spd);
    if (prevCam) maxCamJump = Math.max(maxCamJump, Math.abs(cam.scale - prevCam.scale) * w.W * 0.5 + Math.hypot(cam.x - prevCam.x, cam.y - prevCam.y));
    prevCam = cam;
    const st = m.stageAt(t);
    if (st.kind === 'city') {
      const own = m.HANDOFF_BY_SCENE[st.city.scene];
      // #8 Miami owns the stage through its cross-cut flight and hands over AT landing; never later than landing + 1 frame.
      if (st.city.city === 'Miami' && t > own.end + 1 / w.fps) ownershipViolations++;
    }
    let live = 0;
    for (const arr of m.CITY_ARRIVALS) {
      const c = arr.city;
      const hw = m.HANDOFF_BY_SCENE[c.scene];
      if (t >= arr.at && t < hw.end - 1e-6) {
        live++;
        if (st.kind === 'city' && st.city.scene !== c.scene && t >= arr.at + m.CITY_MORPH_RESPONSE * 2.2) ownershipViolations++;
      }
    }
    maxLiveCores = Math.max(maxLiveCores, live);
    const rv = m.railViewAt(t, m.smoothSpring);
    if (st.kind === 'bridge' && (st.id === 'countdown-intro' || st.id === 'countdown-tease') && rv.spotlightIds.some((id) => id === 'houston' || id === 'los-angeles')) spoilerViolations++;
  }
  if (worldNonFinite) fail(`world camera produced ${worldNonFinite} non-finite / out-of-range frames`);
  if (maxLiveCores > 1) fail(`${maxLiveCores} unlanded remainder cores coexist (rule: ONE remainder object)`);
  if (ownershipViolations) fail(`${ownershipViolations} frames drew a stage whose core belongs to another city`);
  if (spoilerViolations) fail(`${spoilerViolations} interlude frames spotlighted Houston/LA before their rank scenes`);

  // 7. Downstream restyle-note invariants (docs/countdown-world/downstream-restyle-notes.md; scenes stay OWNED until approved).
  const ftRows = JSON.parse(readFileSync('data/final_table.json', 'utf8'));
  const twistItems = JSON.parse(readFileSync('data/twist_ranks.json', 'utf8')).items;
  const todRanks = JSON.parse(readFileSync('data/toddler_ranks.json', 'utf8')).items;
  const todRows = JSON.parse(readFileSync('data/toddler_money_left.json', 'utf8')).rows;
  const byId = new Map(m.COUNTDOWN_CITIES.map((c) => [c.id, c]));
  for (const it of twistItems) {
    const c = byId.get(it.id);
    if (!c || it.ranks[0] !== c.priceRank || it.ranks[1] !== c.rank) fail(`twist ranks drift for ${it.id}: ${JSON.stringify(it.ranks)}`);
  }
  const thDesc = [...ftRows].sort((a, b) => b.takehome_monthly - a.takehome_monthly);
  if (thDesc[0].city !== 'Washington' || thDesc[1].city !== 'Los Angeles' || thDesc[9].city !== 'Houston') fail('take-home order drifted (expect DC > LA > ... > HOU)');
  const hcAsc = [...ftRows].sort((a, b) => a.money_left_home_care_after_tax - b.money_left_home_care_after_tax);
  if (hcAsc[0].city !== 'Washington' || Math.round(hcAsc[0].money_left_home_care_after_tax) !== 895 || hcAsc[9].money_left_home_care_after_tax !== 2305) fail('home-care DC/MAX drifted');
  const laFt = ftRows.find((r) => r.city === 'Los Angeles');
  if (!(laFt.money_left_home_care_after_tax - laFt.money_left_after_tax === -122)) fail('LA home-care -$122 drop drifted (bars must not assume uniform growth)');
  const todRk = new Map(todRanks.map((r) => [r.id, r.ranks]));
  const movers = [];
  for (const r of todRows) {
    const c = byId.get(r.id);
    const rk = todRk.get(r.id);
    if (!c || r.infant !== c.left || !rk || rk[0] !== c.rank) fail(`toddler infant baseline drift for ${r.id}`);
    if (rk[0] !== rk[1]) movers.push(`${r.id}:${rk[0]}->${rk[1]}`);
  }
  movers.sort();
  const expectedMovers = ['chicago:3->5', 'houston:5->3', 'miami:8->7', 'phoenix:7->8'];
  if (JSON.stringify(movers) !== JSON.stringify(expectedMovers)) fail(`toddler movers drifted: ${movers.join(', ')}`);
  const downstream = {
    ownedUntilApproved: ['twist', 'home-care-dc', 'houston-rank'],
    takeHomeTop2Bottom1: [thDesc[0].city, thDesc[1].city, thDesc[9].city],
    homeCareOrderAsc: hcAsc.map((r) => `${r.city}:${r.money_left_home_care_after_tax}`),
    laHomeCareDelta: laFt.money_left_home_care_after_tax - laFt.money_left_after_tax,
    toddlerMovers: movers,
    spreadInfantX: +(1965 / 316).toFixed(2),
    spreadToddlerX: +(2053 / 516).toFixed(2),
  };

  const world = {
    sceneIds: m.COUNTDOWN_SCENE_IDS,
    start: m.WORLD_START,
    end: m.WORLD_END,
    framesScanned: fEnd - fStart + 1,
    defaultCore: 'card',
    bridges: bridgeRows,
    negativeFedFive: m.NEGATIVE_FED.map((n) => ({city: n.city.city, rank: n.city.rank, fedAnnual: n.fedAnnual, ficaAnnual: n.ficaAnnual, netTaxMonth: n.netTaxMonth})),
    crossSceneHandoffs: cities.filter((r) => r.worldHandoff.crossScene).map((r) => ({scene: r.scene, city: r.city, ...r.worldHandoff})),
    arrivals,
    cameraSegments: segs.map((s) => ({id: s.id, at: +s.at.toFixed(3), response: s.response, kind: s.kind})),
    maxLiveCores,
    ownershipViolations,
    spoilerViolations,
    peakWorldCameraPxPerFrame4k: +maxWorldCam4k.toFixed(3),
    peakWorldCameraPxPerFrame1080: +(maxWorldCam4k * (1080 / CANVAS.height)).toFixed(3),
    peakCameraStateStep4k: +maxCamJump.toFixed(3),
  };

  const report = {ok: problems.length === 0, canvas: CANVAS, note: 'objectBeatQuietEstimate is a static schedule ESTIMATE; Phase C rendered motion audit (grade-on AND finish-off) is authoritative', surfaceRows, cities, world, downstream, problems};
  console.log(`countdown-world data check: ${cities.length} ranks / ${world.sceneIds.length} scenes on ${CANVAS.width}x${CANVAS.height} @ ${CANVAS.fps} fps (default core: card)`);
  for (const r of cities) {
    const hw = r.worldHandoff;
    console.log(`  #${String(r.rank).padStart(2)} ${r.city.padEnd(12)} rent+day+tax+left=${r.money.incomeMonth.toFixed(2)} left%=${String(r.sharePct.left).padStart(4)} core=${String(r.coreDesignPx.height).padStart(5)}dpx roll=${r.cue.rollStart.toFixed(2)}-${r.cue.rollEnd.toFixed(2)} handoff=${hw.localStart.toFixed(2)}-${hw.localEnd.toFixed(2)}${hw.crossScene ? '(cross)' : ''} camPeak=${r.peakCameraPxPerFrame1080.toFixed(3)}px/f@1080p schedGap~${r.objectBeatQuietEstimate.seconds.toFixed(2)}s`);
  }
  for (const x of world.crossSceneHandoffs) console.log(`  cross-cut #${x.city === 'Miami' ? 8 : 2} ${x.city}: abs ${x.start.toFixed(2)} -> ${x.end.toFixed(2)}s`);
  console.log(`  world ${world.start.toFixed(2)}-${world.end.toFixed(2)}s: ${world.framesScanned} frames, maxLiveCores=${world.maxLiveCores}, camPeak=${world.peakWorldCameraPxPerFrame1080.toFixed(3)}px/f@1080p, negFedFive=${negNames.join('/')}`);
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
