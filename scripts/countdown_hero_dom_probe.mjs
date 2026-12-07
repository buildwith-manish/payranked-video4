#!/usr/bin/env node
// On-canvas numeral box gate + diagnostic dump (CI only: needs Chromium). Opens the REAL PayRanked-Video4 bundle at the
// loss figure, mid-roll hero and settled heroes (#10 / #5 / #1) and checks that every shown figure's glyph box is actually
// ON the canvas with a sane line box, then dumps element rects, text-node Range rects and computed paint styles.
// Why both this AND countdown_hero_ink_check.py: run 47839422708 showed React's unitless `lineHeight: 340.48` (= 340.48 x
// 304px = 103,506px) can keep DOM boxes non-zero while laying glyphs out at y=52,653px; safe-area sees no in-frame ink for
// off-canvas text, so safe-area reports 0 findings. This gate catches the box/line-height blowup; the pixel gate catches ink.
//   node scripts/countdown_hero_dom_probe.mjs --out=out/countdown/hero-dom --json=out/countdown/checks/hero_dom.json
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {ensureDir, getBundle, launchPlaywright, openRemotionBrowser, pickCompositions, resolveBrowser} from '../kit/scripts/kit_qa_common.mjs';
import {openCompositionPage, serveDir} from '../kit/scripts/kit_qa_page.mjs';

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=').slice(1).join('=');
const OUT = ensureDir(path.resolve(arg('out', 'out/countdown/hero-dom')));
const JSON_OUT = path.resolve(arg('json', 'out/countdown/checks/hero_dom.json'));
mkdirSync(path.dirname(JSON_OUT), {recursive: true});

// Default (Phase A): ATL loss (82.7), ATL mid-roll (89.8), ATL settled (90.9), HOU settled (156.6), DC settled (221.6).
// With --plan=<stills.json> (Phase B): probe `lossProbeAbs` + EVERY rank's settled heroStills frame from the plan.
const planPath = arg('plan', '');
let defaultTimes = [82.7, 89.8, 90.9, 156.6, 221.6];
let settledKeys = new Set(['90.90', '156.60', '221.60']);
if (planPath) {
  const plan = JSON.parse(readFileSync(path.resolve(planPath), 'utf8'));
  const project = JSON.parse(readFileSync('video.project.json', 'utf8'));
  const TR = 0.5;
  const starts = {};
  project.scenes.forEach((s, i) => { starts[s.id] = project.scenes.slice(0, i).reduce((a, x) => a + x.duration, 0) - TR * i; });
  const settled = Object.entries(plan.heroStills ?? {}).flatMap(([id, locals]) => locals.map((l) => Number((starts[id] + Number(l)).toFixed(3))));
  const probes = [...(Number.isFinite(plan.lossProbeAbs) ? [Number(plan.lossProbeAbs)] : [82.7]), ...settled];
  defaultTimes = [...new Set(probes)].sort((a, b) => a - b);
  settledKeys = new Set(settled.map((x) => x.toFixed(2)));
}
const TIMES = (arg('times', defaultTimes.join(','))).split(',').map(Number);
const SETTLED_HERO_TIMES = new Set([...settledKeys].map(Number));
const hasSettled = (t) => SETTLED_HERO_TIMES.has(Number(t.toFixed(2)));
const inputProps = {countdownWorld: true, mapCountdown: false, countdownCore: arg('variant', 'card')};

const serveUrl = await getBundle({entry: 'src/index.ts'});
console.log(`browser: ${(await resolveBrowser()).source}`);
const remotionBrowser = await openRemotionBrowser();
const [comp] = await pickCompositions({serveUrl, comp: 'PayRanked-Video4', inputProps, puppeteerInstance: remotionBrowser});
await remotionBrowser.close({silent: true});
const server = await serveDir(serveUrl);
const browser = await launchPlaywright();
const report = {comp: comp.id, variant: inputProps.countdownCore, canvas: {width: comp.width, height: comp.height, fps: comp.fps}, frames: [], problems: []};
const problems = report.problems;

const dumpInPage = () => {
  const roots = ['hero-left', 'hero-caption', 'loss-figure', 'title'];
  const out = {};
  const r2 = (n) => Math.round(n * 100) / 100;
  const boxOf = (r) => ({x: r2(r.x), y: r2(r.y), w: r2(r.width), h: r2(r.height)});
  const textRectsOf = (node) => [...node.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim()).flatMap((n) => {
    const range = document.createRange();
    range.selectNodeContents(n);
    return [...range.getClientRects()].map(boxOf);
  });
  for (const name of roots) {
    const el = document.querySelector(`[data-safe="${name}"]`);
    if (!el) { out[name] = null; continue; }
    let chainOpacity = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) chainOpacity *= Number(getComputedStyle(n).opacity);
    const rootCs = getComputedStyle(el);
    const fsPx = parseFloat(rootCs.fontSize) || 0;
    const lhPx = parseFloat(rootCs.lineHeight) || 0;
    const lit = el.querySelector('[data-lit-number]');
    const numEl = lit ?? el.querySelector('[data-kit-role="number"]');
    const baseEl = lit
      ? (lit.matches('[data-kit-role="number"]') ? lit : lit.querySelector(':scope > span:not([aria-hidden]):not([data-qa-ignore]) [data-kit-role="number"]'))
      : numEl;
    const baseTextRects = baseEl ? [...baseEl.querySelectorAll('span'), baseEl].flatMap(textRectsOf) : [];
    const inFrameTextRects = baseTextRects.filter((b) => b.w > 0 && b.h > 0 && b.y >= -2 && b.y + b.h <= innerHeight + 2 && b.x >= -2 && b.x + b.w <= innerWidth + 2);
    const walk = [el, ...el.querySelectorAll('*')].slice(0, 48).map((node) => {
      const cs = getComputedStyle(node);
      const ownText = [...node.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent ?? '').join('');
      return {
        tag: node.tagName.toLowerCase(),
        role: node.getAttribute('data-kit-role') ?? node.getAttribute('data-lit-number') ?? undefined,
        ariaHidden: node.getAttribute('aria-hidden') ?? undefined,
        qaIgnore: node.hasAttribute('data-qa-ignore') || undefined,
        ownText: ownText.slice(0, 24),
        rect: boxOf(node.getBoundingClientRect()),
        textRects: textRectsOf(node).slice(0, 4),
        display: cs.display, position: cs.position, visibility: cs.visibility, opacity: cs.opacity,
        color: cs.color, fontSize: cs.fontSize, fontWeight: cs.fontWeight, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing,
        overflow: cs.overflow, transform: cs.transform, filter: cs.filter,
        maskImage: cs.maskImage === 'none' ? 'none' : cs.maskImage.slice(0, 140),
        webkitMaskImage: cs.webkitMaskImage === 'none' ? 'none' : cs.webkitMaskImage.slice(0, 140),
        backgroundClip: cs.backgroundClip, webkitTextFillColor: cs.webkitTextFillColor,
        style: (node.getAttribute('style') ?? '').slice(0, 420),
      };
    });
    out[name] = {
      rect: boxOf(el.getBoundingClientRect()),
      chainOpacity: Math.round(chainOpacity * 1000) / 1000,
      fontSizePx: r2(fsPx),
      lineHeightPx: r2(lhPx),
      lineHeightRatio: fsPx > 0 ? Math.round((lhPx / fsPx) * 1000) / 1000 : null,
      numRect: numEl ? boxOf(numEl.getBoundingClientRect()) : null,
      baseColor: baseEl ? getComputedStyle(baseEl).color : null,
      baseTextRectCount: baseTextRects.length,
      inFrameTextRectCount: inFrameTextRects.length,
      nodeCount: el.querySelectorAll('*').length,
      nodes: walk,
    };
  }
  return out;
};

const checkFigure = (t, name, block) => {
  if (!block || block.chainOpacity < 0.5) return null;
  const where = `t=${t.toFixed(2)}s [data-safe="${name}"]`;
  const b = block.numRect;
  if (block.lineHeightRatio !== null && block.lineHeightRatio > 2) {
    problems.push(`${where}: computed line-height ${block.lineHeightPx}px / font-size ${block.fontSizePx}px = ${block.lineHeightRatio}x (>2x; unitless React lineHeight?)`);
  }
  if (!b) { problems.push(`${where}: shown (opacity ${block.chainOpacity}) but no [data-lit-number] / number box`); return null; }
  if (!(b.w > 40 && b.h > 20)) problems.push(`${where}: degenerate numeral box ${JSON.stringify(b)}`);
  if (b.h > comp.height * 0.25 || b.w > comp.width * 0.6) problems.push(`${where}: numeral box too large ${JSON.stringify(b)} (>25% canvas height or >60% width)`);
  if (b.x < -2 || b.y < -2 || b.x + b.w > comp.width + 2 || b.y + b.h > comp.height + 2) {
    problems.push(`${where}: numeral box off-canvas ${JSON.stringify(b)} vs ${comp.width}x${comp.height}`);
  }
  if (block.baseTextRectCount > 0 && block.inFrameTextRectCount === 0) {
    problems.push(`${where}: ${block.baseTextRectCount} base glyph text rects, 0 inside the viewport (color ${block.baseColor})`);
  }
  return b;
};

try {
  const view = await openCompositionPage({browser, url: server.url, composition: comp, inputProps});
  for (const t of TIMES) {
    const frame = Math.round(t * comp.fps);
    await view.seek(frame);
    const dom = await view.page.evaluate(dumpInPage);
    const clip = {x: 840, y: 980, width: 1480, height: 560};
    const shot = path.join(OUT, `probe_${String(t).replace('.', 'p')}s.png`);
    await view.page.screenshot({path: shot, clip});
    report.frames.push({t, frame: frame / comp.fps, shot: path.basename(shot), dom});
    const hero = dom['hero-left'];
    const loss = dom['loss-figure'];
    if (hasSettled(t) && !hero) problems.push(`t=${t.toFixed(2)}s: expected settled [data-safe="hero-left"], absent`);
    const before = problems.length;
    const hb = checkFigure(t, 'hero-left', hero);
    const lb = checkFigure(t, 'loss-figure', loss);
    const summary = (block, b) => (block ? `op=${block.chainOpacity} lh=${block.lineHeightRatio}x box=${b ? `${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}x${Math.round(b.h)}` : 'none'} inkRects=${block.inFrameTextRectCount}/${block.baseTextRectCount} color=${block.baseColor}` : 'absent');
    console.log(`t=${t.toFixed(2)}s (frame ${frame}) ${problems.length > before ? 'FAIL' : 'OK'} | hero: ${summary(hero, hb)} | loss: ${summary(loss, lb)}`);
  }
  await view.close();
} finally {
  await browser.close();
  await server.close();
}
report.ok = problems.length === 0;
writeFileSync(JSON_OUT, JSON.stringify(report, null, 1));
for (const p of problems) console.error(`FAIL ${p}`);
console.log(`hero box gate: ${problems.length ? `FAILED (${problems.length})` : 'PASS'} -> ${JSON_OUT}`);
process.exit(problems.length ? 1 : 0);
