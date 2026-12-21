import { describe, expect, it } from 'vitest';
import { categories, chapters } from '../src/data/product';
import { ui } from '../src/data/ui';
import { CURATED_PHRASES, splitJaPhrases } from '../src/lib/ja-phrase';

describe('splitJaPhrases', () => {
  it('concatenates losslessly for all chapters, categories, and curated guide headings', () => {
    const texts: string[] = [
      ui.guideDesc,
      chapters[0].body,
      ...chapters.map((c) => c.title),
      ...chapters.map((c) => c.label),
      ...categories.map((c) => c.name),
      ...Object.keys(CURATED_PHRASES),
    ];

    for (const text of texts) {
      const chunks = splitJaPhrases(text);
      expect(chunks.join('')).toBe(text);
      expect(chunks.length).toBeGreaterThan(0);
      if (text.length >= 15) {
        expect(chunks.length, `Expected phrase breaks for: ${text}`).toBeGreaterThanOrEqual(2);
      }
      for (const chunk of chunks) {
        expect(chunk.length, `Chunk too long in "${text}": "${chunk}"`).toBeLessThanOrEqual(16);
      }
    }
  });

  it('splits uncurated Japanese strings cleanly at punctuation and brackets', () => {
    expect(splitJaPhrases('写真幕・立体道具（AI対応）')).toEqual(['写真幕・', '立体道具', '（AI対応）']);
  });
});
