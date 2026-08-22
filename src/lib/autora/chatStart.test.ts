import { describe, expect, it } from 'vitest';
import { chatThreadId, messageIsMine, startChatGate } from './chatStart';

describe('chatThreadId', () => {
  it('is stable regardless of uid order', () => {
    expect(chatThreadId('list-1', 'uid-b', 'uid-a')).toBe('chat_list-1_uid-a_uid-b');
    expect(chatThreadId('list-1', 'uid-a', 'uid-b')).toBe('chat_list-1_uid-a_uid-b');
  });
});

describe('startChatGate', () => {
  it('requires sign-in', () => {
    expect(startChatGate({ viewerId: null, sellerId: 's1' })).toEqual({
      ok: false,
      error: 'needAuth',
    });
  });

  it('rejects messaging yourself', () => {
    expect(startChatGate({ viewerId: 's1', sellerId: 's1' })).toEqual({
      ok: false,
      error: 'cannotMessageSelf',
    });
  });

  it('allows a buyer to write a seller', () => {
    expect(startChatGate({ viewerId: 'buyer', sellerId: 's1' })).toEqual({ ok: true });
  });

  it('rejects ghost demo and legacy seller ids', () => {
    expect(startChatGate({ viewerId: 'buyer', sellerId: 'demo-seller-list-2' })).toEqual({
      ok: false,
      error: 'ghostSeller',
    });
    expect(startChatGate({ viewerId: 'buyer', sellerId: 'legacy-list-1' })).toEqual({
      ok: false,
      error: 'ghostSeller',
    });
  });
});

describe('messageIsMine', () => {
  it('compares senderId to the viewer, not a fromMe flag', () => {
    expect(messageIsMine('buyer', 'buyer')).toBe(true);
    expect(messageIsMine('seller', 'buyer')).toBe(false);
  });
});
