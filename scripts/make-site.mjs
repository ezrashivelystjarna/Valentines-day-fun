// Puts the published files in dist/, by name. The private lists, photos and docs are never copied.
// wrangler runs this before it serves or publishes.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const FILES = [
  'index.html', 'css/styles.css', 'js/app.js', 'js/secrets.js',
  'assets/audio/hit1_v2.mp3', 'assets/audio/hit2_v2.mp3', 'assets/audio/song_3.mp3', 'assets/audio/song_4.mp3',
  '_headers', '_redirects',
];
const at = path => fileURLToPath(new URL(`../${path}`, import.meta.url));
for (const file of FILES) {
  mkdirSync(dirname(at('dist/' + file)), { recursive: true });
  copyFileSync(at(file), at('dist/' + file));
}
