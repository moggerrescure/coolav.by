import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { CarListing } from '../../data/carListings';
import { firestoreTime, messagesInThread, newChatThreadFields, openingExistingThreadFields } from './chatDocs';
import { chatThreadId } from './chatStart';
import { getFirebase } from './firebase';
import { listingToWire } from './listingWire';
import { hydrateRemoteListing } from './remoteListing';
import type { AutoraChatMessage, AutoraChatThread, AutoraProfile } from './types';

function asThread(id: string, data: Record<string, unknown>): AutoraChatThread {
  return {
    id,
    listingId: String(data.listingId ?? ''),
    listingTitle: String(data.listingTitle ?? ''),
    participantIds: Array.isArray(data.participantIds) ? data.participantIds.map(String) : [],
    lastText: String(data.lastText ?? ''),
    lastAt: firestoreTime(data.lastAt),
    lastSenderId: String(data.lastSenderId ?? ''),
  };
}

function asMessage(id: string, data: Record<string, unknown>): AutoraChatMessage {
  return {
    id,
    chatId: String(data.chatId ?? ''),
    senderId: String(data.senderId ?? ''),
    text: String(data.text ?? ''),
    at: firestoreTime(data.at),
    participantIds: Array.isArray(data.participantIds) ? data.participantIds.map(String) : [],
  };
}

export async function openListingThread(listing: CarListing, viewer: AutoraProfile): Promise<string> {
  const { db } = getFirebase();
  const threadId = chatThreadId(listing.id, viewer.uid, listing.sellerId);
  const participantIds = [viewer.uid, listing.sellerId];
  const ref = doc(db, 'autora_chats', threadId);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    await setDoc(
      ref,
      openingExistingThreadFields({
        listingId: listing.id,
        listingTitle: listing.title,
        participantIds,
      }),
      { merge: true },
    );
  } else {
    await setDoc(
      ref,
      newChatThreadFields({
        threadId,
        listingId: listing.id,
        listingTitle: listing.title,
        participantIds,
        now: Date.now() / 1000,
      }),
    );
  }
  return threadId;
}

export function listenInbox(
  uid: string,
  onNext: (threads: AutoraChatThread[]) => void,
  onError: (error: Error) => void,
): () => void {
  const { db } = getFirebase();
  const q = query(
    collection(db, 'autora_chats'),
    where('participantIds', 'array-contains', uid),
  );
  return onSnapshot(
    q,
    (snap) => {
      const threads = snap.docs
        .map((item) => asThread(item.id, item.data() as Record<string, unknown>))
        .sort((a, b) => b.lastAt - a.lastAt);
      onNext(threads);
    },
    (error) => onError(error),
  );
}

export function listenMessages(
  threadId: string,
  uid: string,
  onNext: (messages: AutoraChatMessage[]) => void,
  onError: (error: Error) => void,
): () => void {
  const { db } = getFirebase();
  // One equality (array-contains) so rules can prove access without a composite
  // index. chatId is filtered client-side — a missing index here shows up as
  // "Missing or insufficient permissions".
  const q = query(
    collection(db, 'autora_messages'),
    where('participantIds', 'array-contains', uid),
  );
  return onSnapshot(
    q,
    (snap) => {
      const messages = messagesInThread(
        snap.docs.map((item) => asMessage(item.id, item.data() as Record<string, unknown>)),
        threadId,
      );
      onNext(messages);
    },
    (error) => onError(error),
  );
}

export async function sendListingMessage(input: {
  threadId: string;
  listing: Pick<CarListing, 'id' | 'title' | 'sellerId'>;
  viewer: AutoraProfile;
  text: string;
  participantIds?: string[];
}): Promise<void> {
  const body = input.text.trim();
  if (!body) return;
  const { db } = getFirebase();
  const participantIds = input.participantIds?.length
    ? input.participantIds
    : [input.viewer.uid, input.listing.sellerId];
  const at = Date.now() / 1000;
  await addDoc(collection(db, 'autora_messages'), {
    chatId: input.threadId,
    senderId: input.viewer.uid,
    text: body,
    at,
    participantIds,
    createdAt: serverTimestamp(),
  });
  await updateDoc(doc(db, 'autora_chats', input.threadId), {
    lastText: body,
    lastAt: at,
    lastSenderId: input.viewer.uid,
    listingTitle: input.listing.title,
    participantIds,
  });
}

export async function writeUserListing(listing: CarListing): Promise<void> {
  const { db } = getFirebase();
  await setDoc(doc(db, 'autora_listings', listing.id), listingToWire(listing), { merge: true });
}

export async function setListingStatus(
  listingId: string,
  status: 'active' | 'inactive',
  sellerId: string,
): Promise<void> {
  const { db } = getFirebase();
  await updateDoc(doc(db, 'autora_listings', listingId), { status, sellerId });
}

export async function deleteUserListing(listingId: string): Promise<void> {
  const { db } = getFirebase();
  await setDoc(doc(db, 'autora_listings', listingId), { status: 'inactive' }, { merge: true });
}

export function listenRemoteListings(
  onNext: (listings: CarListing[]) => void,
  onError: (error: Error) => void,
): () => void {
  const { db } = getFirebase();
  return onSnapshot(
    collection(db, 'autora_listings'),
    (snap) => {
      const listings = snap.docs
        .map((item) => hydrateRemoteListing({ id: item.id, ...(item.data() as Record<string, unknown>) }))
        .filter((item): item is CarListing => item !== null);
      onNext(listings);
    },
    (error) => onError(error),
  );
}
