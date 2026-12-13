// @vitest-environment jsdom
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// The SECC brand files (brand v1, 2026-12-12; ADR-005 amendment) are the same bytes on
// secc.dev, the Portfolio, StarLedger and AI Arena. Each repository carries its own copy —
// no runtime fetch from another site, no package, no CDN — pinned here to the shared
// digests. A new version is a new file name (`secc-mark.v2.svg`), carried to every
// repository in the same change.
const publicDir = resolve(import.meta.dirname, '../../../public');
const bytes = (file: string) => readFileSync(resolve(publicDir, file));
const sha256 = (file: string) => createHash('sha256').update(bytes(file)).digest('hex');

describe('SECC brand v1 — the shared files, byte for byte', () => {
  it('public/brand/secc-mark.v1.svg is the shared header mark (402 B)', () => {
    expect(bytes('brand/secc-mark.v1.svg').length).toBe(402);
    expect(sha256('brand/secc-mark.v1.svg')).toBe(
      '45dc58a289162926c99b64970d100f37c2a4dde4add5ef1098744f1927c84720',
    );
  });

  it('public/favicon.svg is the shared icon (349 B)', () => {
    expect(bytes('favicon.svg').length).toBe(349);
    expect(sha256('favicon.svg')).toBe(
      '2b9c9617c91d5e74948d1408d4851c9146d5edb88ec90f9de17f37a7cbb81b96',
    );
  });

  it('the mark is a plain 30 x 27 drawing — svg/rect/path, its three colours, nothing that runs, loads or records', () => {
    const src = bytes('brand/secc-mark.v1.svg').toString('utf8');
    const doc = new DOMParser().parseFromString(src, 'image/svg+xml');
    expect(doc.querySelector('parsererror')).toBeNull();
    const root = doc.documentElement;
    expect([
      root.getAttribute('viewBox'),
      root.getAttribute('width'),
      root.getAttribute('height'),
    ]).toEqual(['0 0 30 27', '30', '27']);
    expect([...doc.querySelectorAll('*')].map((el) => el.tagName.toLowerCase())).toEqual([
      'svg',
      'rect',
      'path',
    ]);
    // the tile and its border (the Portfolio's border colour laid on the tile), and the glyphs
    expect([
      doc.querySelector('rect')!.getAttribute('fill'),
      doc.querySelector('rect')!.getAttribute('stroke'),
    ]).toEqual(['#0a0d0c', '#242c28']);
    expect(doc.querySelector('path')!.getAttribute('fill')).toBe('#27a97c');
    expect(src).not.toMatch(/<script|<style|<image|<metadata|<foreignObject|href|url\(/i);
  });
});
