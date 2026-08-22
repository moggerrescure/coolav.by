import { collection, getDocs, limit, query } from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { getFirebase } from './firebase';
import type { AdminOverview } from './types';

function docsOf(snap: { docs: Array<{ id: string; data: () => Record<string, unknown> }> }) {
  return snap.docs.map((item) => ({ id: item.id, ...item.data() }));
}

async function clientVisibleOverview(): Promise<AdminOverview> {
  const { db } = getFirebase();
  const [users, listings] = await Promise.all([
    getDocs(query(collection(db, 'autora_users'), limit(80))),
    getDocs(query(collection(db, 'autora_listings'), limit(80))),
  ]);
  return {
    ok: true,
    source: 'client',
    warning: 'Cloud Function autoraAdminOverview не ответила. Видны только юзеры и объявления, которые читает клиент.',
    counts: {
      users: users.size,
      listings: listings.size,
      chats: 0,
      messages: 0,
      reports: 0,
    },
    users: docsOf(users),
    listings: docsOf(listings),
    chats: [],
    messages: [],
    reports: [],
  };
}

export async function fetchAdminOverview(): Promise<AdminOverview> {
  try {
    const { functions } = getFirebase();
    const call = httpsCallable<unknown, AdminOverview>(functions, 'autoraAdminOverview');
    const result = await call({});
    return { ...result.data, source: 'callable' };
  } catch {
    return clientVisibleOverview();
  }
}
