import { describe, expect, it } from 'vitest';
import { ballparks3dMap, CHICAGO_BALLPARKS, getBallparkCard, smallBallparksMap, WHITE_SOX_SYSTEM } from './ballparks';
import { dataset, stadiumsMap } from './db';
import { has3DViews } from '../lib/ballpark3d';

const parkFiles = Object.keys(import.meta.glob('/viewer/parks/*.json'));
const pictures = Object.keys(import.meta.glob('/public/ballparks/*.webp'));
const models = Object.keys(import.meta.glob(['/public/**/*.glb', '/viewer/**/*.glb', '/src/**/*.glb']));

describe('ballparks in 3D', () => {
  it('has one entry per park file, and a page and two pictures for each', () => {
    expect(parkFiles.length).toBeGreaterThan(0);
    expect(dataset.ballparks3d).toHaveLength(parkFiles.length);
    expect(ballparks3dMap.size).toBe(parkFiles.length);
    for (const b of dataset.ballparks3d) {
      expect(stadiumsMap.has(b.page) || smallBallparksMap.has(b.page)).toBe(true);
      expect(b.version).toMatch(/^[0-9a-f]{10}$/);
      expect(pictures).toContain(`/public/ballparks/${b.folder}.webp`);
      expect(pictures).toContain(`/public/ballparks/${b.folder}-640.webp`);
    }
  });

  it('shows no 3D button while the media address is not set', () => {
    expect(has3DViews).toBe(false);
  });

  it('keeps models out of the repository', () => {
    expect(models).toEqual([]);
  });
});

describe('small ballparks', () => {
  it('stay out of the ranked stadiums', () => {
    expect(smallBallparksMap.size).toBe(11);
    for (const id of smallBallparksMap.keys()) expect(stadiumsMap.has(id)).toBe(false);
  });

  it('have sources', () => {
    for (const b of smallBallparksMap.values()) {
      expect(b.sources.length).toBeGreaterThan(0);
      for (const s of b.sources) expect(s).toMatch(/^https:\/\//);
    }
  });
});

describe('ballpark groups', () => {
  it('lists the White Sox system from the top down without independent teams', () => {
    expect(WHITE_SOX_SYSTEM.map((s) => s.park)).toEqual([
      'rate-field',
      'truist-field',
      'regions-field',
      'truist-stadium',
      'atrium-health-ballpark',
      'camelback-ranch',
      null,
    ]);
    for (const step of WHITE_SOX_SYSTEM.slice(1)) {
      if (!step.park) continue;
      expect(smallBallparksMap.get(step.park)?.team).toBe(step.team);
      expect(smallBallparksMap.get(step.park)?.level).not.toBe('Independent');
    }
  });

  it('finds every ballpark around Chicago', () => {
    expect(CHICAGO_BALLPARKS.map((id) => getBallparkCard(id).name)).toEqual([
      'Wrigley Field',
      'Rate Field',
      'Wintrust Field',
      'Impact Field',
      'Northwestern Medicine Field',
      'Slammers Stadium',
      'Steel Yard',
      'Ozinga Field',
    ]);
  });
});
