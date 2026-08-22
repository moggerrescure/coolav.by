import { useEffect, useState } from 'react';
import { fetchAdminOverview } from '../lib/autora/adminStore';
import { moderateListing, seedCoolavDemo } from '../lib/autora/serverCalls';
import type { AdminOverview } from '../lib/autora/types';

type AdminPanelProps = {
  isOpen: boolean;
  onClose: () => void;
};

function CellList({ rows }: { rows: Array<Record<string, unknown>> }) {
  if (rows.length === 0) {
    return <p className="text-xs text-gray-500">Пусто</p>;
  }
  return (
    <div className="space-y-2 max-h-56 overflow-y-auto">
      {rows.slice(0, 20).map((row, index) => (
        <pre
          key={String(row.id ?? index)}
          className="text-[11px] leading-relaxed bg-[#F4F3F3] rounded-xl px-3 py-2 overflow-x-auto"
        >
          {JSON.stringify(row, null, 2)}
        </pre>
      ))}
    </div>
  );
}

export function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setBusy(true);
    setError(null);
    fetchAdminOverview()
      .then(setData)
      .catch((err: unknown) => {
        setError(
          err instanceof Error
            ? err.message
            : 'Нет доступа. Задеплой autoraAdminOverview и пропиши OWNER_EMAILS.',
        );
      })
      .finally(() => setBusy(false));
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[140] flex items-center justify-center p-3 sm:p-6 bg-black/55 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-100">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-[#191919] text-xl"
          aria-label="Закрыть"
        >
          ✕
        </button>
        <div className="text-[11px] uppercase tracking-[0.2em] text-[#191919]/50 font-medium">
          Только мы с тобой
        </div>
        <h2 className="font-serif text-3xl text-[#191919] mt-1">Админка CoolAV</h2>
        <p className="text-sm text-gray-600 mt-2">
          Юзеры, объявления, чаты и жалобы из Autora Firestore. Чужие чаты читает Cloud Function, rules сестёр не трогаем.
        </p>

        {busy && <p className="mt-4 text-sm text-gray-500">Грузим обзор…</p>}
        {error && (
          <div className="mt-4 text-xs text-red-700 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
            {error}
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="px-3 py-2 text-xs font-semibold rounded-xl bg-[#191919] text-white"
            onClick={() => {
              setBusy(true);
              seedCoolavDemo()
                .then(() => fetchAdminOverview().then(setData))
                .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Сид не прошёл'))
                .finally(() => setBusy(false));
            }}
          >
            Залить демо-каталог
          </button>
          {data?.listings.slice(0, 5).map((row) => (
            <button
              key={String(row.id)}
              type="button"
              className="px-3 py-2 text-xs font-semibold rounded-xl bg-amber-50 text-amber-900"
              onClick={() => {
                void moderateListing({ listingId: String(row.id), status: 'inactive' }).then(() =>
                  fetchAdminOverview().then(setData),
                );
              }}
            >
              Снять {String(row.id)}
            </button>
          ))}
        </div>

        {data?.warning && (
          <div className="mt-4 text-xs text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">
            {data.warning}
          </div>
        )}

        {data && (
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
            {Object.entries(data.counts).map(([key, value]) => (
              <div key={key} className="bg-[#F4F3F3] rounded-2xl py-3">
                <div className="font-serif text-2xl text-[#191919]">{value}</div>
                <div className="text-[10px] uppercase tracking-wider text-gray-500">{key}</div>
              </div>
            ))}
          </div>
        )}

        {data && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <section>
              <h3 className="text-sm font-semibold mb-2">Пользователи</h3>
              <CellList rows={data.users} />
            </section>
            <section>
              <h3 className="text-sm font-semibold mb-2">Чаты</h3>
              <CellList rows={data.chats} />
            </section>
            <section>
              <h3 className="text-sm font-semibold mb-2">Жалобы</h3>
              <CellList rows={data.reports} />
            </section>
            <section>
              <h3 className="text-sm font-semibold mb-2">Объявления</h3>
              <CellList rows={data.listings} />
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
