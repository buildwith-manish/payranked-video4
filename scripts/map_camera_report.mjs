#!/usr/bin/env node
// Pure camera motion report (no Chromium): compiles src/redesign/map/path.ts with esbuild against the fetched baked
// outline.json, then samples the path at the composition's 60 fps clock over the countdown and reports:
//   - every move's kind, start, end and duration (seconds)
//   - peak frame-to-frame apparent camera delta (canvas px/frame at 4K and equivalent px/frame at 1080p), both
//     excluding and including the two intentional 1-frame hard cuts (141.80 s, 173.70 s).
//   node scripts/map_camera_report.mjs [--json out/map/camera-report.json]
import {build} from 'esbuild';
import {existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

if (!existsSync('public/kit/map/regions/outline.json')) {
  console.error('map_camera_report: public/kit/map/regions/outline.json missing (run kit_fetch_data first)');
  process.exit(2);
}
// Inside node_modules/.cache so Node resolves external 'react' / 'remotion' from the repo's node_modules.
const cacheRoot = path.join(process.cwd(), 'node_modules', '.cache');
mkdirSync(cacheRoot, {recursive: true});
const dir = mkdtempSync(path.join(cacheRoot, 'map-cam-'));
const outfile = path.join(dir, 'path.mjs');
try {
  // Kit gap M7: kit barrels import PascalCase .tsx files with lowercase specifiers (./thumbLab -> ThumbLab.tsx, etc.).
  // On case-sensitive Linux, esbuild fails those; resolve case-insensitively inside kit/ without modifying any kit file.
  const caseFallback = {
    name: 'kit-case-fallback',
    setup(b) {
      b.onResolve({filter: /^\./}, (args) => {
        if (!args.importer.includes(`${path.sep}kit${path.sep}`)) return undefined;
        if (/\\.(json|css|svg|png|jpg|woff2?)$/.test(args.path)) return undefined;
        const base = path.resolve(path.dirname(args.importer), args.path);
        const dir = path.dirname(base);
        const want = path.basename(base).toLowerCase();
        if (!existsSync(dir)) return undefined;
        const names = readdirSync(dir);
        // Exact case first (.ts then .tsx, same as tsc/webpack — `callout.ts` beside `Callout.tsx` is a logic+view pair);
        // case-insensitive only as a last resort. Returning the path directly avoids esbuild's .tsx-first probe failing
        // on macOS-authored sibling pairs.
        const baseName = path.basename(base);
        const hit =
          names.find((n) => n === `${baseName}.ts`) ??
          names.find((n) => n === `${baseName}.tsx`) ??
          names.find((n) => n === `${baseName}.js`) ??
          names.find((n) => n.toLowerCase() === `${want}.ts`) ??
          names.find((n) => n.toLowerCase() === `${want}.tsx`);
        if (hit) return {path: path.join(dir, hit)};
        if (existsSync(base) && statSync(base).isDirectory()) return undefined;
        return undefined;
      });
    },
  };
  await build({
    stdin: {
      contents: `export {fitUsOutline} from './kit/src/kit/map/projection.ts';\nexport {cameraMotionDelta} from './kit/src/kit/camera/sample.ts';\nexport {getMapPath} from './src/redesign/map/path.ts';`,
      resolveDir: process.cwd(),
      loader: 'ts',
    },
    bundle: true, platform: 'node', format: 'esm', outfile, logLevel: 'error',
    alias: {'ios-motion-kit': path.resolve('kit/src/kit/index.ts')},
    plugins: [caseFallback],
    external: ['react', 'react-dom', 'remotion'],
  });
  const mod = await import(pathToFileURL(outfile).href);
  const canvasSrc = readFileSync('src/canvas.ts', 'utf8');
  const canvas = {
    fps: Number(/fps:\s*(\d+)/.exec(canvasSrc)[1]),
    width: Number(/width:\s*(\d+)/.exec(canvasSrc)[1]),
    height: Number(/height:\s*(\d+)/.exec(canvasSrc)[1]),
  };
  const outline = JSON.parse(readFileSync('public/kit/map/regions/outline.json', 'utf8'));
  const projection = mod.fitUsOutline(outline);
  const pathPlan = mod.getMapPath(projection, canvas);
  const t0 = 67.7, t1 = 228.1;
  let peakSmooth = {speed: 0, t: 0};
  let peakAny = {speed: 0, t: 0};
  const cutTimes = new Set(pathPlan.moves.filter((m) => m.kind === 'cut').map((m) => Math.round(m.to * canvas.fps)));
  const samples = [];
  for (let f = Math.ceil(t0 * canvas.fps) + 1; f <= Math.floor(t1 * canvas.fps); f++) {
    const prev = pathPlan.at((f - 1) / canvas.fps).pose;
    const cur = pathPlan.at(f / canvas.fps).pose;
    const d = mod.cameraMotionDelta(prev, cur, canvas);
    const speed = Math.hypot(d.dx, d.dy);
    const isCut = cutTimes.has(f);
    if (!isCut && speed > peakSmooth.speed) peakSmooth = {speed, t: f / canvas.fps};
    if (speed > peakAny.speed) peakAny = {speed, t: f / canvas.fps, cut: isCut};
    if (speed > 1e-4) samples.push({f, t: Number((f / canvas.fps).toFixed(4)), px4k: speed, cut: isCut});
  }
  const scale1080 = 1080 / canvas.height;
  const moves = pathPlan.moves.map((m) => {
    const inside = samples.filter((s) => s.t > m.from && s.t <= m.to + 1e-6);
    const best = inside.reduce((a, s) => (s.px4k > a.px4k ? s : a), {px4k: 0, t: (m.from + m.to) / 2});
    return {...m, from: Number(m.from.toFixed(3)), to: Number(m.to.toFixed(3)), duration: Number(m.duration.toFixed(3)), peakT: Number(best.t.toFixed(4)), peakPx4k: Number(best.px4k.toFixed(2)), peakPx1080: Number((best.px4k * scale1080).toFixed(2))};
  });
  const report = {
    canvas,
    moveCount: moves.length,
    totalMoveSeconds: Number(moves.filter((m) => m.kind !== 'cut').reduce((a, m) => a + m.duration, 0).toFixed(2)),
    peakExcludingHardCuts: {t: peakSmooth.t, px4kPerFrame: Number(peakSmooth.speed.toFixed(2)), px1080PerFrame: Number((peakSmooth.speed * scale1080).toFixed(2))},
    peakIncludingHardCuts: {t: peakAny.t, px4kPerFrame: Number(peakAny.speed.toFixed(2)), px1080PerFrame: Number((peakAny.speed * scale1080).toFixed(2)), hardCut: Boolean(peakAny.cut)},
    moves,
  };
  console.log(`moves: ${moves.length} (${moves.filter((m) => m.kind === 'fly').length} fly, ${moves.filter((m) => m.kind === 'spring').length} spring, ${moves.filter((m) => m.kind === 'cut').length} hard cut)`);
  console.log(`peak camera delta (no hard cuts): ${report.peakExcludingHardCuts.px4kPerFrame} px/frame @4K = ${report.peakExcludingHardCuts.px1080PerFrame} px/frame @1080p (t=${peakSmooth.t.toFixed(3)}s)`);
  console.log(`peak camera delta (incl. 1-frame hard cuts): ${report.peakIncludingHardCuts.px4kPerFrame} px/frame @4K = ${report.peakIncludingHardCuts.px1080PerFrame} px/frame @1080p (t=${peakAny.t.toFixed(3)}s)`);
  for (const m of moves) {
    console.log(`  ${m.kind.padEnd(6)} ${m.from.toFixed(2).padStart(6)} -> ${m.to.toFixed(2).padStart(6)} (${m.duration.toFixed(2)}s) peak ${String(m.peakPx1080).padStart(7)} px/f@1080p  ${m.label}`);
  }
  const ji = process.argv.indexOf('--json');
  if (ji > 0) {
    mkdirSync(path.dirname(process.argv[ji + 1]), {recursive: true});
    writeFileSync(process.argv[ji + 1], JSON.stringify(report, null, 1));
  }
} finally {
  rmSync(dir, {recursive: true, force: true});
}
