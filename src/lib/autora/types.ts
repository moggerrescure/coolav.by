export type AutoraProfile = {
  uid: string;
  email: string | null;
  name: string;
  phone: string;
};

export type AutoraChatThread = {
  id: string;
  listingId: string;
  listingTitle: string;
  participantIds: string[];
  lastText: string;
  lastAt: number;
  lastSenderId: string;
};

export type AutoraChatMessage = {
  id: string;
  chatId: string;
  senderId: string;
  text: string;
  at: number;
  participantIds: string[];
};

export type AdminOverview = {
  ok: boolean;
  source?: 'callable' | 'client';
  warning?: string;
  counts: Record<string, number>;
  users: Array<Record<string, unknown>>;
  listings: Array<Record<string, unknown>>;
  chats: Array<Record<string, unknown>>;
  messages: Array<Record<string, unknown>>;
  reports: Array<Record<string, unknown>>;
};
