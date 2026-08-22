import { describe, expect, it } from 'vitest';
import { LIVE_CAR_LISTINGS } from '../../data/carListings';
import type { CarListing } from '../../data/carListings';
import { hydrateRemoteListing, mergeCatalog, shouldSkipRemoteListing } from './remoteListing';

const posted: CarListing = {
  ...LIVE_CAR_LISTINGS[0],
  id: 'user-car-1',
  sellerId: 'uid-real',
  title: 'Моё локальное',
};

describe('hydrateRemoteListing', () => {
  it('maps Firestore listing to a catalog card', () => {
    const car = hydrateRemoteListing({
      id: 'user-car-9',
      sellerId: 'uid-real',
      sellerName: 'Борис',
      sellerPhone: '+37529111',
      make: 'BMW',
      model: '5',
      year: 2020,
      priceBYN: 32800,
      mileageKm: 10,
      city: 'Гродно',
      title: 'BMW 5',
      photoURLs: ['https://img/x.jpg'],
      isDemo: false,
    });
    expect(car?.id).toBe('user-car-9');
    expect(car?.sellerId).toBe('uid-real');
    expect(car?.priceUSD).toBe(10000);
    expect(car?.image).toBe('https://img/x.jpg');
    expect(car?.city).toBe('Гродно');
  });

  it('skips ghost sellers but keeps demo cards with a real seller uid', () => {
    expect(hydrateRemoteListing({ id: 'x', sellerId: '' })).toBeNull();
    expect(shouldSkipRemoteListing({ id: 'list-1', sellerId: 'demo-seller-list-1' })).toBe(true);
    const demo = hydrateRemoteListing({
      id: 'list-1',
      sellerId: 'admin-uid',
      isDemo: true,
      make: 'Geely',
      model: 'Monjaro',
      title: 'Geely',
      priceBYN: 3280,
    });
    expect(demo?.isDemo).toBe(true);
    expect(demo?.sellerId).toBe('admin-uid');
  });

  it('falls back to image and keeps https photos', () => {
    const relative = hydrateRemoteListing({
      id: 'list-1',
      sellerId: 'admin-uid',
      image: '/cars/geely_monjaro.jpg',
      isDemo: true,
    });
    expect(relative?.image).toBe('/cars/geely_monjaro.jpg');
    const https = hydrateRemoteListing({
      id: 'list-2',
      sellerId: 'admin-uid',
      photoURLs: ['https://storage.example/car.jpg'],
    });
    expect(https?.image).toBe('https://storage.example/car.jpg');
  });

  it('maps iOS body/fuel/drivetrain aliases', () => {
    const car = hydrateRemoteListing({
      id: 'ios-1',
      sellerId: 'uid-real',
      make: 'BMW',
      model: '5',
      body: 'suv',
      fuel: 'дизель',
      drivetrain: 'полный',
      priceBYN: 32800,
    });
    expect(car?.bodyType).toBe('suv');
    expect(car?.fuelType).toBe('diesel');
    expect(car?.drive).toBe('полный');
  });
});

describe('mergeCatalog', () => {
  it('keeps locally posted first and does not duplicate ids', () => {
    const remoteTwin = { ...posted, title: 'То же из Firestore' };
    const remoteNew = hydrateRemoteListing({
      id: 'user-car-2',
      sellerId: 'uid-other',
      make: 'Audi',
      model: 'A6',
      title: 'Audi A6',
      priceBYN: 3280,
      city: 'Минск',
    });
    const merged = mergeCatalog({
      posted: [posted],
      remote: [remoteTwin, remoteNew!],
      live: LIVE_CAR_LISTINGS,
    });
    expect(merged[0].title).toBe('Моё локальное');
    expect(merged.filter((car) => car.id === 'user-car-1')).toHaveLength(1);
    expect(merged.some((car) => car.id === 'user-car-2')).toBe(true);
    expect(merged.some((car) => car.id === 'list-1')).toBe(false);
  });

  it('falls back to hardcoded live cards only when Firestore is empty', () => {
    const merged = mergeCatalog({ posted: [], remote: [], live: LIVE_CAR_LISTINGS });
    expect(merged.some((car) => car.id === 'list-1')).toBe(true);
  });
});
