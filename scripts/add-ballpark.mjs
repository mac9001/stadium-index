// Adds or updates one ballpark in 3D.
// node scripts/add-ballpark.mjs <page id> "<preview page.html>" "<media output folder>"
//   page id       id of the page on this site: a stadium (db/seed/stadiums.csv) or a small ballpark (db/seed/small_ballparks.csv)
//   preview page  the page whose window.PARK holds the view settings; the model folder lies next to it
//   media output  files to upload are copied there as 3d/<folder>/<version>/…; never put it inside this repo
// Writes viewer/parks/<folder>.json, the one entry the site needs. Run npm run db afterwards.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const [page, html, out] = process.argv.slice(2);
if (!page || !html || !out) throw new Error('Usage: add-ballpark.mjs <page id> <preview page.html> <media output folder>');

const source = readFileSync(html, 'utf8');
const start = source.indexOf('window.PARK');
let settings = {};
if (start >= 0) {
  const sandbox = { window: {} };
  vm.runInNewContext(source.slice(start, source.indexOf('</script>', start)), sandbox, { timeout: 1000 });
  settings = JSON.parse(JSON.stringify(sandbox.window.PARK));
}
const web = path.dirname(html);
const folder = (settings.dir ?? 'wrigley-field/').replace(/\/$/, '');
delete settings.dir;

const files = new Map();
for (const name of ['model.glb', 'spots.json', 'sections.json', 'rocks.glb', 'water.json']) {
  const file = path.join(web, folder, name);
  if (existsSync(file)) files.set(name, file);
  else if (name === 'model.glb' || name === 'spots.json') throw new Error(`Missing ${file}`);
}
if (settings.wheels) {
  files.set('wheels.json', path.join(web, settings.wheels));
  settings.wheels = 'wheels.json';
}
settings.sections = files.has('sections.json') ? 1 : 0;

const hash = createHash('sha256');
let bytes = 0;
for (const [name, file] of files) {
  const data = readFileSync(file);
  hash.update(name).update(data);
  bytes += data.length;
}
const version = hash.digest('hex').slice(0, 10);
const sections = files.has('sections.json') ? JSON.parse(readFileSync(files.get('sections.json'), 'utf8')).length : 0;

const target = path.join(out, '3d', folder, version);
mkdirSync(target, { recursive: true });
for (const [name, file] of files) copyFileSync(file, path.join(target, name));

const entry = { page, folder, version, megabytes: Math.round(bytes / 1e5) / 10, sections, files: [...files.keys()], settings };
writeFileSync(new URL(`../viewer/parks/${folder}.json`, import.meta.url), `${JSON.stringify(entry, null, 1)}\n`, 'utf8');
console.log(`${folder} -> ${page}: version ${version}, ${entry.megabytes} MB, ${sections} sections`);
