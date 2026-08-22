import { describe, expect, it } from 'vitest';
import { LIVE_CAR_LISTINGS } from '../../data/carListings';
import { listingToWire, mapBodyType, mapFuelType, shouldSkipGhostListing } from './listingWire';

describe('listing wire', () => {
  it('maps iOS fuel and body aliases', () => {
    expect(mapFuelType('дизель')).toBe('diesel');
    expect(mapFuelType('бензин')).toBe('gasoline');
    expect(mapBodyType('универсал')).toBe('wagon');
    expect(mapBodyType('suv')).toBe('suv');
  });

  it('writes the canonical listing fields and never marks verified', () => {
    const wire = listingToWire({ ...LIVE_CAR_LISTINGS[0], verified: true, historyCheck: true }, 10);
    expect(wire.fuelType).toBe('gasoline');
    expect(wire.bodyType).toBe('suv');
    expect(wire.verified).toBe(false);
    expect(wire.historyCheck).toBe(false);
    expect(wire.createdAt).toBe(10);
  });

  it('skips ghost seller ids only', () => {
    expect(shouldSkipGhostListing({ id: 'x', sellerId: 'demo-seller-list-1' })).toBe(true);
    expect(shouldSkipGhostListing({ id: 'x', sellerId: 'admin-uid' })).toBe(false);
  });
});
