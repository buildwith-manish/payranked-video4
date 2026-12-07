#!/usr/bin/env node
// Diagnostic (informational, CI only): opens the REAL PayRanked-Video4 bundle at the loss figure vs the settled hero figure
// and dumps element boxes, text-node Range rects and computed paint styles for every descendant. Written to explain why a
// figure can have a non-zero DOM box yet paint zero glyph pixels under software GL (runs 47833073234 / 47835562625).
//   node scripts/countdown_hero_dom_probe.mjs --out=out/countdown/hero-dom --json=out/countdown/checks/hero_dom.json
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {ensureDir, getBundle, launchPlaywright, openRemotionBrowser, pickCompositions, resolveBrowser} from '../kit/scripts/kit_qa_common.mjs';
import {openCompositionPage, serveDir} from '../kit/scripts/kit_qa_page.mjs';

const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) ?? `--${k}=${d}`).split('=').slice(1).join('=');
const OUT = ensureDir(path.resolve(arg('out', 'out/countdown/hero-dom')));
const JSON_OUT = path.resolve(arg('json', 'out/countdown/checks/hero_dom.json'));
mkdirSync(path.dirname(JSON_OUT), {recursive: true});

// Absolute film seconds: ATL loss (82.7), ATL mid-roll (89.8), ATL settled (90.9), HOU settled (156.6), DC settled (221.6).
const TIMES = (arg('times', '82.7,89.8,90.9,156.6,221.6')).split(',').map(Number);
const inputProps = {countdownWorld: true, mapCountdown: false, countdownCore: arg('variant', 'liquid')};

const serveUrl = await getBundle({entry: 'src/index.ts'});
console.log(`browser: ${(await resolveBrowser()).source}`);
const remotionBrowser = await openRemotionBrowser();
const [comp] = await pickCompositions({serveUrl, comp: 'PayRanked-Video4', inputProps, puppeteerInstance: remotionBrowser});
await remotionBrowser.close({silent: true});
const server = await serveDir(serveUrl);
const browser = await launchPlaywright();
const report = {comp: comp.id, variant: inputProps.countdownCore, frames: []};

const dumpInPage = () => {
  const roots = ['hero-left', 'hero-caption', 'loss-figure', 'title'];
  const out = {};
  const r2 = (n) => Math.round(n * 100) / 100;
  const boxOf = (r) => ({x: r2(r.x), y: r2(r.y), w: r2(r.width), h: r2(r.height)});
  for (const name of roots) {
    const el = document.querySelector(`[data-safe="${name}"]`);
    if (!el) { out[name] = null; continue; }
    const walk = [el, ...el.querySelectorAll('*')].slice(0, 48).map((node) => {
      const cs = getComputedStyle(node);
      const ownText = [...node.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE).map((n) => n.textContent ?? '').join('');
      const textRects = [...node.childNodes].filter((n) => n.nodeType === Node.TEXT_NODE && (n.textContent ?? '').trim()).flatMap((n) => {
        const range = document.createRange();
        range.selectNodeContents(n);
        return [...range.getClientRects()].map(boxOf);
      });
      return {
        tag: node.tagName.toLowerCase(),
        role: node.getAttribute('data-kit-role') ?? node.getAttribute('data-lit-number') ?? undefined,
        ariaHidden: node.getAttribute('aria-hidden') ?? undefined,
        ownText: ownText.slice(0, 24),
        rect: boxOf(node.getBoundingClientRect()),
        textRects: textRects.slice(0, 4),
        display: cs.display, position: cs.position, visibility: cs.visibility, opacity: cs.opacity,
        color: cs.color, fontSize: cs.fontSize, fontWeight: cs.fontWeight, lineHeight: cs.lineHeight, letterSpacing: cs.letterSpacing,
        overflow: cs.overflow, transform: cs.transform, filter: cs.filter,
        maskImage: cs.maskImage === 'none' ? 'none' : cs.maskImage.slice(0, 140),
        webkitMaskImage: cs.webkitMaskImage === 'none' ? 'none' : cs.webkitMaskImage.slice(0, 140),
        backgroundClip: cs.backgroundClip, webkitTextFillColor: cs.webkitTextFillColor,
        style: (node.getAttribute('style') ?? '').slice(0, 420),
      };
    });
    out[name] = {rect: boxOf(el.getBoundingClientRect()), nodeCount: el.querySelectorAll('*').length, nodes: walk};
  }
  return out;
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
    const summary = (b) => (b ? `rect=${JSON.stringify(b.rect)} nodes=${b.nodeCount}` : 'absent');
    console.log(`t=${t.toFixed(2)}s (frame ${frame}) hero: ${summary(hero)} | loss: ${summary(loss)}`);
    for (const [label, block] of [['hero', hero], ['loss', loss]]) {
      if (!block) continue;
      block.nodes.filter((n) => n.ownText.trim() || n.role).slice(0, 14).forEach((n, i) => {
        console.log(`  [${label}#${i}] <${n.tag}${n.role ? ` role=${n.role}` : ''}${n.ariaHidden ? ' aria-hidden' : ''}> text=${JSON.stringify(n.ownText)} rect=${JSON.stringify(n.rect)} textRects=${JSON.stringify(n.textRects)} vis=${n.visibility} op=${n.opacity} color=${n.color} fill=${n.webkitTextFillColor} fs=${n.fontSize} lh=${n.lineHeight} ov=${n.overflow} mask=${n.maskImage === 'none' ? 'none' : 'grad'} tf=${n.transform}`);
      });
    }
    if (hero) {
      console.log(`  [hero style dump] ${hero.nodes.slice(0, 8).map((n) => `<${n.tag}> ${n.style}`).join('\n    ')}`);
    }
  }
  await view.close();
} finally {
  await browser.close();
  await server.close();
}
writeFileSync(JSON_OUT, JSON.stringify(report, null, 1));
console.log(`wrote ${JSON_OUT}`);
