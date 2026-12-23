// Zkoušky instalace na plochu: manifest, ikony a soubory service workeru existují. node --test, bez knihoven.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const src = new URL('../src/', import.meta.url);
const read = (p) => readFileSync(new URL(p, src), 'utf8');

test('manifest má vše pro instalaci v Chrome a ikony existují', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.ok(m.name && m.short_name);
  assert.equal(m.display, 'standalone');
  assert.equal(m.start_url, './');
  const sizes = m.icons.map((i) => i.sizes);
  assert.ok(sizes.includes('192x192') && sizes.includes('512x512'));
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  for (const i of m.icons) {
    assert.ok(existsSync(new URL(i.src, src)), i.src);
    if (i.type === 'image/png') {
      const buf = readFileSync(new URL(i.src, src));
      const [w, h] = i.sizes.split('x').map(Number);
      assert.equal(buf.toString('latin1', 1, 4), 'PNG', i.src);
      assert.deepEqual([buf.readUInt32BE(16), buf.readUInt32BE(20)], [w, h], i.src);
    }
  }
});

test('service worker ukládá jen existující soubory stránky', () => {
  const sw = read('sw.js');
  const list = JSON.parse(sw.match(/const SHELL = (\[[\s\S]*?\]);/)[1].replace(/'/g, '"').replace(/,\s*\]/, ']'));
  for (const p of list) if (p !== './') assert.ok(existsSync(new URL(p, src)), p);
  for (const f of ['js/app.js', 'js/trial.js', 'js/pkce.js', 'js/engines.js', 'js/icons.js', 'js/catalog.js', 'js/playing.js', 'js/kids.js', 'js/player.js', 'js/parent.js', 'js/parent-ui.js', 'js/github.js', 'js/heard.js', 'js/timer.js', 'js/plan.js', 'catalog.json']) assert.ok(list.includes(f), f);
});

test('Client ID ani tokeny nejsou v žádném souboru stránky, jen klíče localStorage', () => {
  for (const f of ['index.html', 'js/app.js', 'js/pkce.js', 'js/engines.js', 'js/trial.js', 'js/parent.js', 'js/parent-ui.js', 'js/github.js']) {
    const text = read(f);
    assert.doesNotMatch(text, /\b[0-9a-f]{32}\b(?!\.mp3)/i, f);
    assert.doesNotMatch(text, /client_secret/i, f);
    assert.doesNotMatch(text, /sessionStorage|document\.cookie/, f);
    assert.doesNotMatch(text, /github_pat_[A-Za-z0-9_]{20}|gh[pousr]_[A-Za-z0-9]{30}/, `${f}: klíč GitHubu`);
  }
});
