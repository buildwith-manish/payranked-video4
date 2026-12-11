// Checks the native Shorts' voice cuts and beats without rendering: bundles src/shorts/native/s*.tsx with esbuild (kit, Remotion and
// the film's React pieces stubbed out), then prints every piece, the length of each Short and every beat, and fails if a cut, a beat or a
// caption word cannot be found in the heard words (scripts/vo-words.json). Usage: node scripts/shorts_native_check.mjs [--tokens]
import {build} from 'esbuild';
import {readdirSync} from 'node:fs';
import {createRequire} from 'node:module';

const dir = 'src/shorts/native';
const files = readdirSync(dir).filter((f) => /^s\d+\.tsx$/.test(f)).sort();
const stub = {
  name: 'stub',
  setup(b) {
    b.onResolve({filter: /^(ios-motion-kit|remotion)$|redesign\/|endcard\/|\/ui$|\/Shell$|\/audio$/}, (a) => ({path: a.path, namespace: 'stub'}));
    b.onLoad({filter: /.*/, namespace: 'stub'}, () => ({contents: 'const p = new Proxy(function(){}, {get: (_, k) => k === "__esModule" ? false : p, apply: () => p}); module.exports = p;', loader: 'js'}));
  },
};
const out = await build({stdin: {contents: files.map((f, i) => `export * as m${i} from './${dir}/${f}';`).join('\n'), resolveDir: '.', loader: 'ts'}, bundle: true, platform: 'node', format: 'cjs', write: false, jsx: 'automatic', plugins: [stub], logLevel: 'error', external: ['react', 'react/jsx-runtime']});
const require = createRequire(import.meta.url);
const mod = {exports: {}};
new Function('module', 'exports', 'require', out.outputFiles[0].text)(mod, mod.exports, require);
let bad = 0;
files.forEach((f, i) => {
  const m = mod.exports[`m${i}`];
  const def = Object.values(m).find((v) => v && typeof v === 'object' && 'comp' in v && 'cut' in v);
  if (!def) { console.log(`${f}: no ShortDef export`); bad++; return; }
  const {cut, tokens, hold} = def;
  const total = cut.total + hold - 0.5 + 4;
  console.log(`\n== ${def.comp}  voice ${cut.total.toFixed(2)} s, + hold ${hold} s, + end card = ${total.toFixed(2)} s${total > 55 ? '  (OVER 55 s)' : ''}`);
  for (const p of cut.placed) console.log(`  ${p.start.toFixed(2).padStart(6)}-${p.end.toFixed(2).padEnd(6)} ${p.line} ${p.from}-${p.to}  ${p.says}`);
  if (m.T) console.log('  beats: ' + Object.entries(m.T).map(([k, v]) => `${k} ${Number(v).toFixed(2)}`).join(', '));
  const nonMono = tokens.filter((x, j) => j && x.at < tokens[j - 1].at);
  if (nonMono.length) { console.log('  captions out of order'); bad++; }
  if (process.argv.includes('--tokens')) console.log('  captions: ' + tokens.map((x) => `${x.text}@${x.at.toFixed(2)}${x.brk ? ' /' : ''}`).join(' '));
});
if (bad) process.exit(1);
