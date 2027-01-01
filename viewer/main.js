// Opens one ballpark in 3D: /3d/?park=<folder>. The stadium pages show this page in a frame after a click on "Show in 3D".
import './viewer.css';

const parks = import.meta.glob('./parks/*.json', { import: 'default' });
const base = (import.meta.env.VITE_BALLPARK_MEDIA_URL ?? '').trim().replace(/\/$/, '');
const status = document.getElementById('s');
const stop = (text) => {
  status.textContent = text;
  status.classList.add('stopped');
};

// a failure while loading shows on the page; later ones do not cover the model
const failed = (e) => {
  if (!window.park?.ready) stop(`Loading stopped: ${e.reason?.message || e.message || 'unknown reason'}`);
};
addEventListener('error', failed);
addEventListener('unhandledrejection', failed);

// pictures inside the model load as plain images, the way every model was checked
window.createImageBitmap = undefined;

const load = parks[`./parks/${new URLSearchParams(location.search).get('park')}.json`];
if (!load || !base) {
  stop('This ballpark has no 3D view yet.');
} else {
  const { folder, version, settings } = await load();
  window.PARK = { ...settings, dir: `${base}/3d/${folder}/${version}/` };
  await import('./view.js');
}
