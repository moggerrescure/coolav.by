import type { CarListing } from '../../data/carListings';
import { isGhostSellerId } from './chatStart';

const FUEL_ALIASES: Record<string, CarListing['fuelType']> = {
  gasoline: 'gasoline',
  petrol: 'gasoline',
  бензин: 'gasoline',
  diesel: 'diesel',
  дизель: 'diesel',
  hybrid: 'hybrid',
  гибрид: 'hybrid',
  ev: 'ev',
  electro: 'ev',
  электро: 'ev',
};

const BODY_ALIASES: Record<string, CarListing['bodyType']> = {
  sedan: 'sedan',
  седан: 'sedan',
  suv: 'suv',
  wagon: 'wagon',
  универсал: 'wagon',
  coupe: 'coupe',
  купе: 'coupe',
  hatchback: 'hatchback',
  хэтчбек: 'hatchback',
  liftback: 'liftback',
};

export function mapFuelType(raw: unknown): CarListing['fuelType'] {
  const key = String(raw ?? '').trim().toLowerCase();
  return FUEL_ALIASES[key] ?? 'gasoline';
}

export function mapBodyType(raw: unknown): CarListing['bodyType'] {
  const key = String(raw ?? '').trim().toLowerCase();
  return BODY_ALIASES[key] ?? 'sedan';
}

export function listingToWire(listing: CarListing, now = Date.now() / 1000) {
  return {
    id: listing.id,
    sellerId: listing.sellerId,
    sellerName: listing.sellerName ?? 'Продавец',
    sellerPhone: listing.sellerPhone,
    make: listing.make,
    model: listing.model,
    year: listing.year,
    priceBYN: listing.priceBYN,
    priceUSD: listing.priceUSD,
    mileageKm: listing.mileageKm,
    city: listing.city,
    engine: listing.engine,
    fuelType: listing.fuelType,
    transmission: listing.transmission,
    bodyType: listing.bodyType,
    drive: listing.drive,
    status: 'active',
    isDemo: Boolean(listing.isDemo),
    title: listing.title,
    description: listing.description ?? listing.title,
    image: listing.image,
    photoURLs: listing.image ? [listing.image] : [],
    createdAt: now,
    bumpedAt: now,
    verified: false,
    historyCheck: false,
  };
}

export function shouldSkipGhostListing(data: {
  id?: unknown;
  sellerId?: unknown;
  status?: unknown;
}): boolean {
  const id = String(data.id ?? '');
  const sellerId = String(data.sellerId ?? '');
  if (!id || !sellerId) return true;
  if (data.status === 'inactive' || data.status === 'sold') return true;
  return isGhostSellerId(sellerId);
}
