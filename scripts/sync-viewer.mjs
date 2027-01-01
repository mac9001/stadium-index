// Copies the ballpark viewer (view.js, rocks.js) from the model workshop folder into viewer/, with the few changes the website needs.
// node scripts/sync-viewer.mjs "<folder that holds view.js>"
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const from = process.argv[2];
if (!from) throw new Error('Give the folder that holds view.js and rocks.js.');

const LIBS = [
  ["'./lib/GLTFLoader.js'", "'three/addons/loaders/GLTFLoader.js'"],
  ["'./lib/OrbitControls.js'", "'three/addons/controls/OrbitControls.js'"],
];
const VIEW = [
  // the frame on the page is small even on a large screen, so the screen decides what counts as a phone
  ['phone = Math.min(innerWidth, innerHeight) < 700', 'phone = Math.min(screen.width, screen.height) < 700'],
  // side files such as the pinwheels lie next to the model
  ['fetch(K.wheels)', 'fetch(P + K.wheels)'],
];

function copy(name, changes) {
  let s = readFileSync(path.join(from, name), 'utf8').replaceAll('\r\n', '\n');
  for (const [a, b] of changes) {
    if (!s.includes(a)) {
      if (a.includes('OrbitControls') && name !== 'view.js') continue;
      throw new Error(`${name}: text to change not found: ${a}`);
    }
    s = s.replaceAll(a, b);
  }
  writeFileSync(new URL(`../viewer/${name}`, import.meta.url), s, 'utf8');
  console.log(`viewer/${name} updated`);
}

copy('view.js', [...LIBS, ...VIEW]);
copy('rocks.js', LIBS);
