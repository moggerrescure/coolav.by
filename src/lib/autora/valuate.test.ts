import { describe, expect, it } from 'vitest';
import { valuateFromComps } from './valuate';

describe('valuateFromComps', () => {
  it('needs at least two live prices', () => {
    expect(valuateFromComps([{ priceBYN: 100 }])).toEqual({ ok: false, reason: 'not_enough_comps' });
  });

  it('returns the median', () => {
    expect(valuateFromComps([{ priceBYN: 10 }, { priceBYN: 20 }, { priceBYN: 30 }])).toEqual({
      ok: true,
      medianBYN: 20,
      count: 3,
    });
  });
});
