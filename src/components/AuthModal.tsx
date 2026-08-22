import { useState } from 'react';
import { useAuth } from '../auth/AuthProvider';

type AuthModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { configured, signIn, register, resetPassword } = useAuth();
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!configured) {
      setError('Нет Firebase ключей. Скопируй .env.example в .env.local и вставь Web SDK config.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await register(email, password, name);
      }
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось войти');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-gray-100">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-gray-400 hover:text-[#191919] text-xl"
          aria-label="Закрыть"
        >
          ✕
        </button>
        <div className="text-[11px] uppercase tracking-[0.2em] text-[#191919]/50 font-medium">
          CoolAV.by / Autora
        </div>
        <h2 className="font-serif text-3xl text-[#191919] mt-1">
          {mode === 'signin' ? 'Вход' : 'Регистрация'}
        </h2>
        <p className="text-sm text-gray-600 mt-2">
          Один аккаунт для сайта и приложения Autora. После входа можно писать продавцу.
        </p>

        <div className="mt-5 flex bg-[#F4F3F3] rounded-2xl p-1">
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl ${
              mode === 'signin' ? 'bg-[#191919] text-white' : 'text-gray-600'
            }`}
          >
            Войти
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl ${
              mode === 'register' ? 'bg-[#191919] text-white' : 'text-gray-600'
            }`}
          >
            Создать аккаунт
          </button>
        </div>

        <form onSubmit={submit} className="mt-5 space-y-3">
          {mode === 'register' && (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Имя"
              className="w-full px-3.5 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm"
            />
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="email"
            className="w-full px-3.5 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Пароль (от 6 символов)"
            className="w-full px-3.5 py-2.5 bg-[#F4F3F3] border border-gray-200 rounded-xl text-sm"
          />
          {error && (
            <div className="text-xs text-red-700 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
              {error}
            </div>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full py-3 bg-[#191919] text-white text-sm font-semibold rounded-xl disabled:opacity-60"
          >
            {busy ? 'Секунду…' : mode === 'signin' ? 'Войти' : 'Зарегистрироваться'}
          </button>
          {mode === 'signin' && (
            <button
              type="button"
              disabled={busy || !email}
              onClick={async () => {
                setError(null);
                setBusy(true);
                try {
                  await resetPassword(email);
                  setError('Письмо для сброса пароля отправлено.');
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Не отправилось');
                } finally {
                  setBusy(false);
                }
              }}
              className="w-full text-xs text-gray-500 hover:text-[#191919]"
            >
              Забыли пароль?
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
