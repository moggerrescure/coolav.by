import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { getFirebase } from './firebase';
import type { ValuationResult } from './valuate';

export type FxRate = { usdBYN: number; at: number; source: string };

export function listenFxRate(
  onNext: (rate: FxRate | null) => void,
  onError: (error: Error) => void,
): () => void {
  const { db } = getFirebase();
  return onSnapshot(
    doc(db, 'autora_fx', 'nbrb'),
    (snap) => {
      if (!snap.exists()) {
        onNext(null);
        return;
      }
      const data = snap.data();
      onNext({
        usdBYN: Number(data.usdBYN) || 0,
        at: Number(data.at) || 0,
        source: String(data.source ?? 'nbrb'),
      });
    },
    (error) => onError(error),
  );
}

export async function fetchFxRate(): Promise<FxRate | null> {
  const { db } = getFirebase();
  const snap = await getDoc(doc(db, 'autora_fx', 'nbrb'));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    usdBYN: Number(data.usdBYN) || 0,
    at: Number(data.at) || 0,
    source: String(data.source ?? 'nbrb'),
  };
}

export type VinCheckResult = { ok: false; reason: 'unavailable' | string };

export async function checkVin(vin: string): Promise<VinCheckResult> {
  const { functions } = getFirebase();
  const call = httpsCallable<{ vin: string }, VinCheckResult>(functions, 'autoraVinCheck');
  const result = await call({ vin });
  return result.data;
}

export async function valuateListing(input: {
  make: string;
  model: string;
  year: number;
  mileageKm: number;
}): Promise<ValuationResult> {
  const { functions } = getFirebase();
  const call = httpsCallable<typeof input, ValuationResult>(functions, 'autoraValuate');
  const result = await call(input);
  return result.data;
}

export async function moderateListing(input: {
  listingId: string;
  status: 'active' | 'inactive';
}): Promise<{ ok: boolean }> {
  const { functions } = getFirebase();
  const call = httpsCallable<typeof input, { ok: boolean }>(functions, 'autoraModerateListing');
  const result = await call(input);
  return result.data;
}

export async function seedCoolavDemo(): Promise<{ ok: boolean; listings?: number }> {
  const { functions } = getFirebase();
  const call = httpsCallable<unknown, { ok: boolean; listings?: number }>(functions, 'autoraSeedDemo');
  const result = await call({});
  return result.data;
}
