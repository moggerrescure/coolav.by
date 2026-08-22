import { describe, expect, it } from 'vitest';
import { firestorePermissionCopy, firestoreTime, messagesInThread, newChatThreadFields, openingExistingThreadFields, otherParticipant } from './chatDocs';

describe('firestoreTime', () => {
  it('keeps unix seconds', () => {
    expect(firestoreTime(1_700_000_000)).toBe(1_700_000_000);
  });

  it('reads Firestore timestamp seconds', () => {
    expect(firestoreTime({ seconds: 99 })).toBe(99);
    expect(firestoreTime({ _seconds: 42 })).toBe(42);
  });

  it('treats missing as 0', () => {
    expect(firestoreTime(undefined)).toBe(0);
    expect(firestoreTime('nope')).toBe(0);
  });
});

describe('chat thread writes', () => {
  it('create payload includes empty last message', () => {
    const doc = newChatThreadFields({
      threadId: 'chat_list-1_a_b',
      listingId: 'list-1',
      listingTitle: 'Geely',
      participantIds: ['a', 'b'],
      now: 10,
    });
    expect(doc.lastText).toBe('');
    expect(doc.participantIds).toEqual(['a', 'b']);
  });

  it('re-open must not wipe lastText', () => {
    const patch = openingExistingThreadFields({
      listingId: 'list-1',
      listingTitle: 'Geely',
      participantIds: ['a', 'b'],
    });
    expect(patch).not.toHaveProperty('lastText');
    expect(patch).not.toHaveProperty('lastAt');
    expect(patch).not.toHaveProperty('lastSenderId');
  });
});

describe('otherParticipant', () => {
  it('returns the peer, not the viewer', () => {
    expect(otherParticipant(['buyer', 'seller'], 'buyer')).toBe('seller');
    expect(otherParticipant(['buyer'], 'buyer')).toBe(null);
  });
});

describe('firestorePermissionCopy', () => {
  it('rewrites the Firestore permission string from the screenshot', () => {
    expect(firestorePermissionCopy('Missing or insufficient permissions.')).toMatch(/индекс|доступа/i);
  });
});

describe('messagesInThread', () => {
  it('keeps only this chatId and sorts by time', () => {
    const rows = [
      { id: '2', chatId: 'chat-a', senderId: 'a', text: 'later', at: 20, participantIds: ['a'] },
      { id: '1', chatId: 'chat-a', senderId: 'a', text: 'first', at: 10, participantIds: ['a'] },
      { id: '3', chatId: 'chat-b', senderId: 'a', text: 'other', at: 30, participantIds: ['a'] },
    ];
    expect(messagesInThread(rows, 'chat-a').map((item) => item.id)).toEqual(['1', '2']);
  });
});
