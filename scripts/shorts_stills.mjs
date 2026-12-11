// Renders stills of the shorts at chosen frames in ONE bundle (the CLI re-bundles per still).
//   node scripts/shorts_stills.mjs <outDir> <comp>:<frame>,<frame>,... [<comp>:...]   (frames are composition frames; "-1" = last frame, "m" = middle)
// Uses the repo's own webpack alias for the kit (same as remotion.config.ts). Set BROWSER=/path/to/chrome to use a system Chrome.
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition, openBrowser} from '@remotion/renderer';
import {mkdirSync} from 'node:fs';
import path from 'node:path';

const [outDir, ...specs] = process.argv.slice(2);
if (!outDir || !specs.length) { console.error('usage: shorts_stills.mjs <outDir> <comp>:<f>,<f> ...'); process.exit(2); }
mkdirSync(outDir, {recursive: true});
const entry = path.resolve('src/index.ts');
const serveUrl = await bundle({
  entryPoint: entry,
  webpackOverride: (c) => ({...c, resolve: {...c.resolve, alias: {...(c.resolve?.alias ?? {}), 'ios-motion-kit': path.resolve('kit/src/kit')}}}),
});
const browserExecutable = process.env.BROWSER || null;
const puppeteerInstance = await openBrowser('chrome', {browserExecutable, chromiumOptions: {gl: 'swangle'}});
for (const spec of specs) {
  const [id, list] = spec.split(':');
  const comp = await selectComposition({serveUrl, id, puppeteerInstance});
  for (const raw of list.split(',')) {
    const frame = raw === 'm' ? Math.floor(comp.durationInFrames / 2) : Number(raw) < 0 ? comp.durationInFrames + Number(raw) : Number(raw);
    const output = path.join(outDir, `${id}-f${String(frame).padStart(5, '0')}.png`);
    await renderStill({composition: comp, serveUrl, output, frame, puppeteerInstance, scale: Number(process.env.SCALE || 1), imageFormat: 'png'});
    console.log(`${id} frame ${frame}/${comp.durationInFrames} -> ${output}`);
  }
}
await puppeteerInstance.close(false, console);
