import { useEffect, useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import type { CarListing } from '../data/carListings';
import { useAuth } from '../auth/AuthProvider';
import { listenInbox, listenMessages, openListingThread, sendListingMessage } from '../lib/autora/chatStore';
import { firestorePermissionCopy } from '../lib/autora/chatDocs';
import { resolveActiveChatTarget } from '../lib/autora/chatTarget';
import { messageIsMine } from '../lib/autora/chatStart';
import type { AutoraChatMessage, AutoraChatThread } from '../lib/autora/types';

type ChatModalProps = {
  isOpen: boolean;
  listing: CarListing | null;
  listings: CarListing[];
  onClose: () => void;
};

export function ChatModal({ isOpen, listing, listings, onClose }: ChatModalProps) {
  const { user, configured } = useAuth();
  const [threads, setThreads] = useState<AutoraChatThread[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<AutoraChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setActiveId(null);
      setMessages([]);
      setThreads([]);
      setDraft('');
      setError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !user || !configured) return undefined;
    return listenInbox(user.uid, setThreads, (err) => setError(firestorePermissionCopy(err.message)));
  }, [configured, isOpen, user]);

  useEffect(() => {
    if (!isOpen || !user || !listing || !configured) return;
    let cancelled = false;
    openListingThread(listing, user)
      .then((id) => {
        if (!cancelled) setActiveId(id);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Не открыть чат');
      });
    return () => {
      cancelled = true;
    };
  }, [configured, isOpen, listing, user]);

  useEffect(() => {
    if (!isOpen || !activeId || !configured || !user) return undefined;
    setMessages([]);
    return listenMessages(
      activeId,
      user.uid,
      (msgs) => {
        setError(null);
        setMessages(msgs);
      },
      (err) => setError(firestorePermissionCopy(err.message)),
    );
  }, [activeId, configured, isOpen, user]);

  const activeThread = useMemo(
    () => threads.find((thread) => thread.id === activeId) ?? null,
    [activeId, threads],
  );
  const chatTarget = useMemo(() => {
    if (!user) {
      return { id: '', title: '', sellerId: '', participantIds: [] as string[] };
    }
    return resolveActiveChatTarget({
      openedListing: listing,
      activeThread,
      listings,
      viewerId: user.uid,
    });
  }, [activeThread, listing, listings, user]);

  if (!isOpen) return null;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeId) return;
    const listing = {
      id: chatTarget.id,
      title: chatTarget.title,
      sellerId: chatTarget.sellerId,
    };
    const text = draft;
    setDraft('');
    try {
      await sendListingMessage({
        threadId: activeId,
        listing,
        viewer: user,
        text,
        participantIds: chatTarget.participantIds.length ? chatTarget.participantIds : activeThread?.participantIds,
      });
    } catch (err) {
      setDraft(text);
      setError(err instanceof Error ? err.message : 'Не отправилось');
    }
  };

  return (
    <div className="fixed inset-0 z-[125] flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-5xl h-[min(720px,90vh)] bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden grid grid-cols-1 md:grid-cols-[280px_1fr]">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 text-gray-400 hover:text-[#191919] text-xl"
          aria-label="Закрыть"
        >
          ✕
        </button>

        <aside className="border-r border-gray-100 bg-[#F8F8F8] p-4 overflow-y-auto">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#191919]/50 font-medium">
            Сообщения
          </div>
          <h3 className="font-serif text-2xl text-[#191919] mt-1 mb-4">Чаты</h3>
          {threads.length === 0 && (
            <p className="text-xs text-gray-500">Пусто. Напишите с карточки авто.</p>
          )}
          <div className="space-y-2">
            {threads.map((thread) => (
              <button
                key={thread.id}
                type="button"
                onClick={() => setActiveId(thread.id)}
                className={`w-full text-left px-3 py-2.5 rounded-2xl text-xs ${
                  activeId === thread.id ? 'bg-[#191919] text-white' : 'bg-white text-[#191919]'
                }`}
              >
                <div className="font-semibold truncate">{thread.listingTitle}</div>
                <div className={`truncate mt-0.5 ${activeId === thread.id ? 'text-white/70' : 'text-gray-500'}`}>
                  {thread.lastText || 'Напишите первое сообщение'}
                </div>
              </button>
            ))}
          </div>
        </aside>

        <section className="flex flex-col min-h-0">
          <header className="px-5 py-4 border-b border-gray-100">
            <div className="flex items-center gap-2 text-[#191919]">
              <MessageCircle className="w-4 h-4" />
              <span className="font-semibold text-sm truncate">
                {chatTarget.title || activeThread?.listingTitle || 'Выберите чат'}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {chatTarget.sellerId.startsWith('demo-seller-')
                ? 'Это демо-карточка: продавец не в Autora. Подайте своё объявление и напишите с другого аккаунта.'
                : 'Телефон продавца тоже на месте. Здесь — чтобы договориться без мессенджера.'}
            </p>
          </header>

          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2 bg-white">
            {error && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                {error}
              </div>
            )}
            {!configured && (
              <p className="text-sm text-gray-500">Нужен .env.local с Firebase, чтобы чат шёл в Autora.</p>
            )}
            {messages.map((message) => {
              const mine = user ? messageIsMine(message.senderId, user.uid) : false;
              return (
                <div key={message.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] px-3.5 py-2 rounded-2xl text-sm ${
                      mine ? 'bg-[#191919] text-white' : 'bg-[#F4F3F3] text-[#191919]'
                    }`}
                  >
                    {message.text}
                  </div>
                </div>
              );
            })}
          </div>

          <form onSubmit={send} className="p-4 border-t border-gray-100 flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Написать продавцу…"
              className="flex-1 px-3.5 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm"
            />
            <button
              type="submit"
              disabled={!user || !activeId || !draft.trim()}
              className="px-4 py-2.5 bg-[#191919] text-white text-sm font-semibold rounded-xl disabled:opacity-40"
            >
              Отправить
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
