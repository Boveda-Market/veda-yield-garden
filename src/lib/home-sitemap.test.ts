import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('independent homepage search inclusion', () => {
  for (const prefix of ['', 'en/']) {
    for (const slug of ['bitcoin', 'trump', 'gta6', 'clasica', 'sin-ansiedad', 'doble-o-nada']) {
      it(`includes /${prefix}${slug} in the public sitemap`, () => {
        const source = readFileSync(`src/routes/${prefix}${slug}.tsx`, 'utf8');
        expect(source.match(/staticData:\s*\{\s*sitemap:\s*(true|false)/)?.[1]).toBe('true');
      });
    }
  }

  for (const [es, en] of [['reserva-bitcoin', 'bitcoin-reserve'], ['reserva-privada', 'private-reserve'], ['reserva-accesible', 'accessible-reserve'], ['regala-bitcoin', 'gift-bitcoin']]) {
    it(`includes the new reserve home /${es} and its English twin`, () => {
      for (const path of [`src/routes/${es}.tsx`, `src/routes/en/${en}.tsx`]) {
        const source = readFileSync(path, 'utf8');
        expect(source.match(/staticData:\s*\{\s*sitemap:\s*(true|false)/)?.[1]).toBe('true');
      }
    });
  }
});
