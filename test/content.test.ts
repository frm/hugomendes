// index.html points at texts and files by name, which TypeScript can't check. These tests do.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { media } from '../src/media.ts';
import { translations } from '../src/translations.ts';

const html = readFileSync('index.html', 'utf8');
const all = (pattern: RegExp) => [...html.matchAll(pattern)].map(m => m[1]);

test('every text in the page exists in both languages', () => {
  const keys = all(/data-(?:t|label)="([^"]+)"/g);
  assert.ok(keys.length > 0);
  for (const [lang, texts] of Object.entries(translations))
    assert.deepEqual(keys.filter(k => !(texts as Record<string, string>)[k]), [], lang);
});

test('every photo slot in the page has a file listed', () => {
  assert.deepEqual(all(/data-m="([^"]+)"/g).filter(id => !(id in media)), []);
});

test('every media file exists, and every video has a cover', () => {
  const files = [...Object.values(media), ...all(/(?:src|poster)="\/(media\/[^"]+)"/g)];
  const covers = files.filter(f => f.endsWith('.mp4')).map(f => f.replace('.mp4', '.jpg'));
  assert.deepEqual([...files, ...covers].filter(f => !existsSync(`public/${f}`)), []);
});
