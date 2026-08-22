export type ChatStartError = 'needAuth' | 'cannotMessageSelf' | 'ghostSeller';

export function isGhostSellerId(sellerId: string): boolean {
  return sellerId.startsWith('demo-seller-') || sellerId.startsWith('legacy-') || sellerId.startsWith('local-');
}

export function chatThreadId(listingId: string, uidA: string, uidB: string): string {
  const [left, right] = [uidA, uidB].slice().sort();
  return `chat_${listingId}_${left}_${right}`;
}

export function startChatGate(input: {
  viewerId: string | null;
  sellerId: string;
}): { ok: true } | { ok: false; error: ChatStartError } {
  if (!input.viewerId) {
    return { ok: false, error: 'needAuth' };
  }
  if (input.viewerId === input.sellerId) {
    return { ok: false, error: 'cannotMessageSelf' };
  }
  if (isGhostSellerId(input.sellerId)) {
    return { ok: false, error: 'ghostSeller' };
  }
  return { ok: true };
}

export function messageIsMine(senderId: string, viewerId: string): boolean {
  return senderId === viewerId;
}

export const chatStartCopy: Record<ChatStartError, string> = {
  needAuth: 'Войдите, чтобы писать продавцам',
  cannotMessageSelf: 'Нельзя писать себе',
  ghostSeller: 'У этой карточки нет живого продавца. Напишите на объявление из ленты Firestore.',
};
