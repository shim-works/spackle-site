#!/usr/bin/env node
/**
 * Copies the slow-things benchmark page (~/Projects/the-slow-things, built
 * first) into public/experimental/slow-things/:
 *
 *   /experimental/slow-things/   Babel, core-js, engine and DOM shapes that are
 *                                slow on old browsers, timed against lean ones
 *
 * Unlisted on purpose, like the rest of /experimental: not linked, not in the
 * sitemap, `noindex` (in the page itself). Not in robots.txt either, which
 * would only advertise it.
 *
 * The page is plain ES5 with classic scripts and no module scripts, so the
 * site's ES5 build check passes it as is.
 *
 *   node scripts/sync-slow-things.mjs            build the page, then copy
 *   node scripts/sync-slow-things.mjs --no-build copy what's already built
 */
import { execSync } from 'node:child_process';
import { cpSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repo = resolve(site, '..', 'the-slow-things');
const out = resolve(site, 'public/experimental/slow-things');

if (!process.argv.includes('--no-build')) {
  execSync('node scripts/build.mjs', { cwd: repo, stdio: 'inherit' });
}
const dist = resolve(repo, 'dist');
if (!existsSync(resolve(dist, 'index.html'))) {
  throw new Error(`${dist} has no index.html: build the-slow-things first.`);
}
if (!readFileSync(resolve(dist, 'index.html'), 'utf8').includes('name="robots" content="noindex')) {
  throw new Error('the page lost its noindex tag; it must stay unlisted.');
}

rmSync(out, { recursive: true, force: true });
cpSync(dist, out, { recursive: true });
console.log(`synced the-slow-things into ${out}`);
