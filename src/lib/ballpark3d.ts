/**
 * Where the 3D models of the ballparks are stored, for example https://stadium.mainindex.fun.
 * Without VITE_BALLPARK_MEDIA_URL the pages show the still picture and no "Show in 3D" button.
 */
export const BALLPARK_MEDIA_BASE = (import.meta.env.VITE_BALLPARK_MEDIA_URL ?? '').trim().replace(/\/$/, '');

export const has3DViews = Boolean(BALLPARK_MEDIA_BASE);

export function getViewerUrl(folder: string): string {
  return `/3d/?park=${folder}`;
}

export function getBallparkPicture(folder: string) {
  return { src: `/ballparks/${folder}.webp`, small: `/ballparks/${folder}-640.webp` };
}
