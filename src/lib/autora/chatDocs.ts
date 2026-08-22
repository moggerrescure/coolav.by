export function firestoreTime(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value > 1e12 ? value / 1000 : value;
  }
  if (value && typeof value === 'object') {
    const rec = value as { seconds?: unknown; _seconds?: unknown };
    if (typeof rec.seconds === 'number') return rec.seconds;
    if (typeof rec._seconds === 'number') return rec._seconds;
  }
  return 0;
}

export function newChatThreadFields(input: {
  threadId: string;
  listingId: string;
  listingTitle: string;
  participantIds: string[];
  now: number;
}) {
  return {
    id: input.threadId,
    listingId: input.listingId,
    listingTitle: input.listingTitle,
    participantIds: input.participantIds,
    lastText: '',
    lastAt: input.now,
    lastSenderId: '',
  };
}

export function openingExistingThreadFields(input: {
  listingId: string;
  listingTitle: string;
  participantIds: string[];
}) {
  return {
    listingId: input.listingId,
    listingTitle: input.listingTitle,
    participantIds: input.participantIds,
  };
}

export function otherParticipant(participantIds: string[], viewerId: string): string | null {
  return participantIds.find((id) => id && id !== viewerId) ?? null;
}

export function messagesInThread<T extends { id: string; chatId: string; at: number }>(
  messages: T[],
  threadId: string,
): T[] {
  return messages.filter((item) => item.chatId === threadId).sort((a, b) => a.at - b.at);
}

export function firestorePermissionCopy(message: string): string {
  if (/permission|insufficient/i.test(message)) {
    return 'Нет доступа к сообщениям. Обнови страницу. Если снова — составной индекс autora_messages ещё не готов.';
  }
  return message;
}
