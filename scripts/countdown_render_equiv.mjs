#!/usr/bin/env node
// Proves whether a resume_from_run plan's commit can donate already-verified chunks / soundtrack to this plan.
//
// Workflow/merge/docs fixes change GITHUB_SHA without changing a single rendered pixel (e.g. 11856fe -> dc45742 changed only
// scripts/countdown_deliver_* + .github/workflows). Strict `m.sha === plan.sha` would needlessly re-render 32/64 chunks.
//
// Two proofs, both conservative (any doubt -> equivShas: [], normal render):
//   1. 'tree':          git tree/blob/gitlink OIDs of ALL render-determining paths are identical.
//   2. 'comments-only': non-src paths match by OID; every differing path is an existing src/**/*.{ts,tsx,js,jsx} file whose
//                       TypeScript AST print with removeComments:true is byte-identical on both commits (uses real `typescript`
//                       from npm ci in CI; if typescript is unavailable, refuses). Add/delete/non-code/comment changes refuse.
//
//   node scripts/countdown_render_equiv.mjs --plan out/plan/plan.json --resume-plan out/resume-plan/plan.json
// Mutates --plan in place (adds renderTree, renderEquiv, equivShas) BEFORE <output>-plan is uploaded. Always exits 0 on
// non-equivalence; exits 2 only on malformed arguments.
import {createRequire} from 'node:module';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

export const RENDER_PATHS = [
  'src', 'data', 'public', 'kit',
  'package.json', 'package-lock.json', 'remotion.config.ts', 'tsconfig.json',
  'video.project.json', 'data.manifest.json', 'scripts/mix_wav.mjs',
];

const require = createRequire(path.resolve(process.cwd(), 'package.json'));
const git = (args) => spawnSync('git', args, {encoding: 'utf8', maxBuffer: 32 * 1024 * 1024});

export const treeEntries = (sha, paths = RENDER_PATHS) => {
  const r = git(['ls-tree', '-z', sha, '--', ...paths]);
  if (r.status !== 0) return null;
  const out = {};
  for (const rec of r.stdout.split('\0')) {
    if (!rec) continue;
    const tab = rec.indexOf('\t');
    const meta = rec.slice(0, tab).split(/\s+/);
    out[rec.slice(tab + 1)] = `${meta[0]} ${meta[1]} ${meta[2]}`;
  }
  return out;
};

const blobText = (sha, p) => {
  const r = git(['show', `${sha}:${p}`]);
  return r.status === 0 ? r.stdout : null;
};

const stripComments = (file, text) => {
  const ts = require('typescript');
  const kind = /\.[jt]sx$/.test(file) ? ts.ScriptKind.TSX : /\.js$/.test(file) ? ts.ScriptKind.JS : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  return ts.createPrinter({removeComments: true}).printFile(sf);
};

const ensureCommit = (sha) => {
  if (!/^[0-9a-f]{7,40}$/i.test(sha)) return false;
  if (git(['cat-file', '-e', `${sha}^{commit}`]).status === 0) return true;
  return git(['fetch', '--no-tags', '--depth=1', 'origin', sha]).status === 0 && git(['cat-file', '-e', `${sha}^{commit}`]).status === 0;
};

export const compareRenderTrees = (curSha, prevSha) => {
  if (curSha === prevSha) return {kind: 'same-sha', equiv: true, changedPaths: []};
  const cur = treeEntries(curSha);
  const prev = treeEntries(prevSha);
  if (!cur || !prev) return {kind: 'unavailable', equiv: false, changedPaths: ['<missing git object>']};
  const keys = [...new Set([...RENDER_PATHS, ...Object.keys(cur), ...Object.keys(prev)])];
  const changedPaths = keys.filter((k) => (cur[k] ?? '<absent>') !== (prev[k] ?? '<absent>'));
  if (!changedPaths.length) return {kind: 'tree', equiv: true, changedPaths: []};
  const codeOnly = changedPaths.every((p) => p.startsWith('src/') && /\.[jt]sx?$/.test(p) && cur[p]?.startsWith('100644 blob') && prev[p]?.startsWith('100644 blob'));
  if (!codeOnly) return {kind: 'different', equiv: false, changedPaths};
  try {
    require.resolve('typescript');
  } catch {
    return {kind: 'different', equiv: false, changedPaths, reason: 'typescript unavailable to prove comment-only diff'};
  }
  for (const p of changedPaths) {
    const a = blobText(prevSha, p);
    const b = blobText(curSha, p);
    if (a === null || b === null || stripComments(p, a) !== stripComments(p, b)) {
      return {kind: 'different', equiv: false, changedPaths, nonCommentPath: p};
    }
  }
  return {kind: 'comments-only', equiv: true, changedPaths: [], commentOnlyPaths: changedPaths};
};

const arg = (k, d = '') => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const planPath = path.resolve(arg('plan', 'out/plan/plan.json'));
  const prevPath = path.resolve(arg('resume-plan', 'out/resume-plan/plan.json'));
  const plan = JSON.parse(readFileSync(planPath, 'utf8'));
  if (!existsSync(prevPath)) {
    console.log('render-equiv: no resume plan.json — equivShas=[]');
    process.exit(0);
  }
  const prev = JSON.parse(readFileSync(prevPath, 'utf8'));
  const ok = ensureCommit(plan.sha) && ensureCommit(prev.sha);
  const res = ok ? compareRenderTrees(plan.sha, prev.sha) : {kind: 'unavailable', equiv: false, changedPaths: ['<commit not fetchable>']};
  const curTree = treeEntries(plan.sha);
  plan.renderTree = curTree ? RENDER_PATHS.map((p) => `${p}=${curTree[p] ?? 'absent'}`).join(' ') : null;
  plan.renderEquiv = {checkedAgainst: prev.sha, checkedAgainstRun: prev.runId ?? null, ...res};
  plan.equivShas = res.equiv && prev.sha !== plan.sha ? [prev.sha] : [];
  writeFileSync(planPath, `${JSON.stringify(plan, null, 2)}\n`);
  console.log(`render-equiv ${String(prev.sha).slice(0, 9)} -> ${String(plan.sha).slice(0, 9)}: ${res.kind} equiv=${res.equiv}` +
    (res.changedPaths?.length ? ` changed=${res.changedPaths.join(',')}` : '') +
    (res.commentOnlyPaths?.length ? ` commentOnly=${res.commentOnlyPaths.join(',')}` : ''));
}
