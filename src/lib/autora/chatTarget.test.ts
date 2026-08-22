import { describe, expect, it } from 'vitest';
import type { CarListing } from '../../data/carListings';
import { resolveActiveChatTarget } from './chatTarget';
import type { AutoraChatThread } from './types';

function listing(id: string, sellerId: string, title: string): CarListing {
  return {
    id,
    make: 'Geely',
    model: 'Monjaro',
    title,
    priceUSD: 1,
    priceBYN: 3,
    marketAvgUSD: 1,
    year: 2023,
    mileageKm: 1,
    engine: '',
    fuelType: 'gasoline',
    transmission: 'auto',
    bodyType: 'suv',
    drive: '',
    city: 'Минск',
    image: '',
    badgeStyle: 'emerald',
    verified: false,
    historyCheck: false,
    category: 'all',
    sellerPhone: '',
    sellerId,
  };
}

const threadA: AutoraChatThread = {
  id: 'chat_list-a_buyer_seller-a',
  listingId: 'list-a',
  listingTitle: 'A из inbox',
  participantIds: ['buyer', 'seller-a'],
  lastText: 'hi',
  lastAt: 1,
  lastSenderId: 'buyer',
};

describe('resolveActiveChatTarget', () => {
  it('uses the opened listing when no inbox thread is selected', () => {
    const opened = listing('list-a', 'seller-a', 'A карточка');
    const target = resolveActiveChatTarget({
      openedListing: opened,
      activeThread: null,
      listings: [opened],
      viewerId: 'buyer',
    });
    expect(target).toEqual({
      id: 'list-a',
      title: 'A карточка',
      sellerId: 'seller-a',
      participantIds: ['buyer', 'seller-a'],
    });
  });

  it('must not keep the opened listing after switching inbox thread', () => {
    const opened = listing('list-a', 'seller-a', 'A карточка');
    const other = listing('list-b', 'seller-b', 'B карточка');
    const threadB: AutoraChatThread = {
      ...threadA,
      id: 'chat_list-b_buyer_seller-b',
      listingId: 'list-b',
      listingTitle: 'B из inbox',
      participantIds: ['buyer', 'seller-b'],
    };
    const target = resolveActiveChatTarget({
      openedListing: opened,
      activeThread: threadB,
      listings: [opened, other],
      viewerId: 'buyer',
    });
    expect(target.id).toBe('list-b');
    expect(target.title).toBe('B карточка');
    expect(target.sellerId).toBe('seller-b');
    expect(target.participantIds).toEqual(['buyer', 'seller-b']);
  });

  it('reads seller from participantIds when the listing is not in the local catalog', () => {
    const target = resolveActiveChatTarget({
      openedListing: null,
      activeThread: threadA,
      listings: [],
      viewerId: 'buyer',
    });
    expect(target.sellerId).toBe('seller-a');
    expect(target.title).toBe('A из inbox');
  });
});
