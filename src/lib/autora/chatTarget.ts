import type { CarListing } from '../../data/carListings';
import { otherParticipant } from './chatDocs';
import type { AutoraChatThread } from './types';

export type ActiveChatTarget = {
  id: string;
  title: string;
  sellerId: string;
  participantIds: string[];
};

export function resolveActiveChatTarget(input: {
  openedListing: CarListing | null;
  activeThread: AutoraChatThread | null;
  listings: CarListing[];
  viewerId: string;
}): ActiveChatTarget {
  const thread = input.activeThread;
  if (thread) {
    const fromCatalog = input.listings.find((item) => item.id === thread.listingId);
    const sellerId =
      fromCatalog?.sellerId
      || otherParticipant(thread.participantIds, input.viewerId)
      || '';
    return {
      id: thread.listingId,
      title: fromCatalog?.title || thread.listingTitle,
      sellerId,
      participantIds: thread.participantIds,
    };
  }

  const opened = input.openedListing;
  return {
    id: opened?.id ?? '',
    title: opened?.title ?? '',
    sellerId: opened?.sellerId ?? '',
    participantIds: opened ? [input.viewerId, opened.sellerId] : [],
  };
}
