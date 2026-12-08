import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import i18n from '../i18n.js';

const DIR = path.resolve(import.meta.dirname, '..');
const views = (dir) => fs.readdirSync(path.join(DIR, dir), { recursive: true }).filter((f) => /\.jsx?$/.test(f)).map((f) => path.join(dir, f));

test('every text the views and manifest use is in i18n.js, in both languages', () => {
  const used = new Set();
  for (const file of [...views('panels'), ...views('shared')]) {
    for (const m of fs.readFileSync(path.join(DIR, file), 'utf8').matchAll(/\bt\('([\w.]+)'/g)) used.add(m[1]);
  }
  for (const m of fs.readFileSync(path.join(DIR, 'manifest.json'), 'utf8').matchAll(/%([\w.]+)%/g)) used.add(m[1]);
  for (const key of used) for (const lang of ['nl', 'en']) assert.ok(i18n[lang][key] !== undefined, `${lang}.${key}`);
  assert.deepEqual(Object.keys(i18n.en).sort(), Object.keys(i18n.nl).sort());
});

test('the manifest names a main, mcp, panel and command that exist', () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(DIR, 'manifest.json'), 'utf8'));
  for (const file of [manifest.main, manifest.mcp, manifest.icon]) assert.ok(fs.existsSync(path.join(DIR, file)), file);
  for (const panel of manifest.panels) assert.ok(fs.existsSync(path.join(DIR, 'panels', panel.id, 'index.jsx')), panel.id);
  const main = fs.readFileSync(path.join(DIR, 'main.mjs'), 'utf8');
  for (const command of manifest.commands) assert.ok(main.includes(`'${command.id}'`), command.id);
});
