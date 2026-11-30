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
});
