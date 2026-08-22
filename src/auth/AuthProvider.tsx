import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { isAdminAccount } from '../lib/autora/adminAccess';
import { adminAllowlist, getFirebase, isFirebaseConfigured } from '../lib/autora/firebase';
import type { AutoraProfile } from '../lib/autora/types';

type AuthContextValue = {
  ready: boolean;
  configured: boolean;
  user: AutoraProfile | null;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function upsertProfile(profile: AutoraProfile): Promise<void> {
  const { db } = getFirebase();
  await setDoc(
    doc(db, 'autora_users', profile.uid),
    {
      id: profile.uid,
      name: profile.name,
      phone: profile.phone,
      email: profile.email,
    },
    { merge: true },
  );
}

function authErrorMessage(err: unknown): string {
  const code = typeof err === 'object' && err && 'code' in err ? String(err.code) : '';
  if (code === 'auth/email-already-in-use') {
    return 'Этот email уже есть. Нажми «Войти» и тот же пароль.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Неверный email или пароль.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'В Console не включён Email/Password.';
  }
  if (err instanceof Error && /permission/i.test(err.message)) {
    return 'Аккаунт создан, но профиль в Firestore пока закрыт правилами. Обнови страницу и нажми «Войти».';
  }
  return err instanceof Error ? err.message : 'Не удалось войти';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseConfigured();
  const [ready, setReady] = useState(!configured);
  const [user, setUser] = useState<AutoraProfile | null>(null);

  useEffect(() => {
    if (!configured) return undefined;
    const { auth, db } = getFirebase();
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        setReady(true);
        return;
      }
      let data: Record<string, unknown> = {};
      try {
        const snap = await getDoc(doc(db, 'autora_users', fbUser.uid));
        data = snap.exists() ? snap.data() : {};
      } catch {
        data = {};
      }
      const profile: AutoraProfile = {
        uid: fbUser.uid,
        email: fbUser.email,
        name: String(data.name ?? fbUser.displayName ?? fbUser.email ?? 'Пользователь'),
        phone: String(data.phone ?? ''),
      };
      setUser(profile);
      try {
        await upsertProfile(profile);
      } catch {
        // Auth already succeeded; rules may still be propagating.
      }
      setReady(true);
    });
  }, [configured]);

  const value = useMemo<AuthContextValue>(() => {
    const isAdmin = user
      ? isAdminAccount({ email: user.email, uid: user.uid }, adminAllowlist())
      : false;
    return {
      ready,
      configured,
      user,
      isAdmin,
      async signIn(email, password) {
        const { auth } = getFirebase();
        try {
          await signInWithEmailAndPassword(auth, email.trim(), password);
        } catch (err) {
          throw new Error(authErrorMessage(err));
        }
      },
      async register(email, password, name) {
        const { auth } = getFirebase();
        const displayName = name.trim() || email.trim();
        try {
          const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
          await updateProfile(cred.user, { displayName });
          try {
            await upsertProfile({
              uid: cred.user.uid,
              email: cred.user.email,
              name: displayName,
              phone: '',
            });
          } catch {
            // Stay signed in even if profile write is denied.
          }
        } catch (err) {
          const code = typeof err === 'object' && err && 'code' in err ? String(err.code) : '';
          if (code === 'auth/email-already-in-use') {
            await signInWithEmailAndPassword(auth, email.trim(), password);
            return;
          }
          throw new Error(authErrorMessage(err));
        }
      },
      async signOut() {
        const { auth } = getFirebase();
        await firebaseSignOut(auth);
      },
      async resetPassword(email) {
        const { auth } = getFirebase();
        try {
          await sendPasswordResetEmail(auth, email.trim());
        } catch (err) {
          throw new Error(authErrorMessage(err));
        }
      },
    };
  }, [configured, ready, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
