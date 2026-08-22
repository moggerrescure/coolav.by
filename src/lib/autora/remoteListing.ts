import type { CarListing } from '../../data/carListings';
import { getUsdToBynRate } from '../../utils/currency';
import { mapBodyType, mapFuelType, shouldSkipGhostListing } from './listingWire';

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function shouldSkipRemoteListing(data: Record<string, unknown>): boolean {
  return shouldSkipGhostListing(data);
}

export function hydrateRemoteListing(data: Record<string, unknown>): CarListing | null {
  if (shouldSkipRemoteListing(data)) return null;
  const priceBYN = asNumber(data.priceBYN);
  const priceUSD = asNumber(data.priceUSD, priceBYN > 0 ? Math.round(priceBYN / getUsdToBynRate()) : 0);
  const photos = Array.isArray(data.photoURLs) ? data.photoURLs.map(String) : [];
  const make = asString(data.make);
  const model = asString(data.model);
  const fuelRaw = data.fuelType ?? data.fuel;
  const bodyRaw = data.bodyType ?? data.body;
  const drive = asString(data.drive, asString(data.drivetrain));
  const transmissionRaw = asString(data.transmission, 'auto');
  return {
    id: asString(data.id),
    make,
    model,
    title: asString(data.title, `${make} ${model}`.trim()),
    priceUSD,
    priceBYN,
    marketAvgUSD: asNumber(data.marketAvgUSD, priceUSD),
    year: asNumber(data.year, 2020),
    mileageKm: asNumber(data.mileageKm),
    engine: asString(data.engine),
    fuelType: mapFuelType(fuelRaw),
    transmission: (['auto', 'manual', 'robot'] as const).includes(
      transmissionRaw as CarListing['transmission'],
    )
      ? (transmissionRaw as CarListing['transmission'])
      : 'auto',
    bodyType: mapBodyType(bodyRaw),
    drive,
    city: asString(data.city, 'Беларусь'),
    image: asString(data.image, photos[0] ?? ''),
    badge: data.isDemo ? 'демо' : undefined,
    badgeStyle: data.isDemo ? 'blue' : 'emerald',
    verified: Boolean(data.verified),
    historyCheck: Boolean(data.historyCheck),
    category: 'all',
    sellerPhone: asString(data.sellerPhone),
    sellerId: asString(data.sellerId),
    sellerName: asString(data.sellerName, 'Продавец'),
    isDemo: Boolean(data.isDemo),
    description: asString(data.description),
  };
}

export function mergeCatalog(input: {
  posted: CarListing[];
  remote: CarListing[];
  live: CarListing[];
}): CarListing[] {
  const live = input.remote.length > 0 ? [] : input.live;
  const seen = new Set<string>();
  const out: CarListing[] = [];
  for (const car of [...input.posted, ...input.remote, ...live]) {
    if (seen.has(car.id)) continue;
    seen.add(car.id);
    out.push(car);
  }
  return out;
}
