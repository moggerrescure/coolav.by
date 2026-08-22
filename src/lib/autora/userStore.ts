import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { getFirebase } from './firebase';

export type FavoriteDoc = { id: string; userId: string; listingId: string };
export type DeferredDoc = {
  id: string;
  userId: string;
  listingId: string;
  note: string;
  targetPriceUSD: number;
};
export type OwnedDoc = {
  id: string;
  userId: string;
  make: string;
  model: string;
  year: number;
  currentValueUSD: number;
  mileageKm: number;
  city: string;
  image: string;
};

export function favoriteDocId(uid: string, listingId: string): string {
  return `${uid}_${listingId}`;
}

export function listenUserDocs<T extends { id: string }>(
  collectionName: string,
  uid: string,
  onNext: (rows: T[]) => void,
  onError: (error: Error) => void,
): () => void {
  const { db } = getFirebase();
  const q = query(collection(db, collectionName), where('userId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      onNext(snap.docs.map((item) => ({ id: item.id, ...(item.data() as object) }) as T));
    },
    (error) => onError(error),
  );
}

export async function upsertFavorite(uid: string, listingId: string): Promise<void> {
  const { db } = getFirebase();
  const id = favoriteDocId(uid, listingId);
  await setDoc(doc(db, 'autora_favorites', id), { userId: uid, listingId });
}

export async function removeFavorite(uid: string, listingId: string): Promise<void> {
  const { db } = getFirebase();
  await deleteDoc(doc(db, 'autora_favorites', favoriteDocId(uid, listingId)));
}

export async function upsertDeferred(row: DeferredDoc): Promise<void> {
  const { db } = getFirebase();
  await setDoc(doc(db, 'autora_deferred', row.id), row);
}

export async function removeDeferred(id: string): Promise<void> {
  const { db } = getFirebase();
  await deleteDoc(doc(db, 'autora_deferred', id));
}

export async function upsertOwned(row: OwnedDoc): Promise<void> {
  const { db } = getFirebase();
  await setDoc(doc(db, 'autora_owned', row.id), row);
}

export async function removeOwned(id: string): Promise<void> {
  const { db } = getFirebase();
  await deleteDoc(doc(db, 'autora_owned', id));
}

export async function writeReport(input: {
  listingId: string;
  reporterId: string;
  reason: string;
}): Promise<void> {
  const { db } = getFirebase();
  const id = `rep_${input.reporterId}_${input.listingId}_${Date.now()}`;
  await setDoc(doc(db, 'autora_reports', id), {
    id,
    listingID: input.listingId,
    reporterId: input.reporterId,
    reason: input.reason,
    at: Date.now() / 1000,
  });
}

export async function upsertBlock(uid: string, sellerId: string): Promise<void> {
  const { db } = getFirebase();
  await setDoc(doc(db, 'autora_blocks', `${uid}_${sellerId}`), { userId: uid, sellerId });
}
