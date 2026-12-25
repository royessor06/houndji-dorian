import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isAllowlistedAdminEmail } from '../lib/firebase';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authError: string | null;
  popupBlocked: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithGoogleRedirect: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function formatAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  switch (code) {
    case 'auth/unauthorized-domain':
      return `Domaine non autorisé par Firebase Auth (${window.location.hostname}). Ajoutez ce domaine dans Firebase Console → Authentication → Settings → Authorized domains. (${code})`;
    case 'auth/popup-blocked':
      return `La fenêtre de connexion Google a été bloquée par le navigateur. Autorisez les pop-ups pour ce site puis réessayez. (${code})`;
    case 'auth/popup-closed-by-user':
      return `La fenêtre de connexion Google a été fermée avant la fin de l’authentification. (${code})`;
    case 'auth/cancelled-popup-request':
      return `Une autre demande de connexion est déjà en cours. Patientez un instant puis réessayez. (${code})`;
    case 'auth/operation-not-allowed':
      return `La connexion Google n’est pas activée dans Firebase Console → Authentication → Sign-in method. (${code})`;
    case 'auth/network-request-failed':
      return `Erreur réseau pendant la connexion Google. Vérifiez votre connexion Internet et réessayez. (${code})`;
    case 'auth/user-disabled':
      return `Ce compte Google a été désactivé dans Firebase Authentication. (${code})`;
    default: {
      const raw = err instanceof Error ? err.message : 'Erreur lors de la connexion Google.';
      return code ? `${raw} (${code})` : raw;
    }
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);

  useEffect(() => {
    void getRedirectResult(auth).catch((err) => {
      setAuthError(formatAuthError(err));
    });

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      setPopupBlocked(false);

      if (!nextUser.emailVerified) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }

      if (isAllowlistedAdminEmail(nextUser.email)) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminDoc.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    setAuthError(null);
    setPopupBlocked(false);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      if (code === 'auth/popup-blocked') {
        setPopupBlocked(true);
      }
      setAuthError(formatAuthError(err));
    }
  };

  const signInWithGoogleRedirect = async () => {
    setAuthError(null);
    try {
      await signInWithRedirect(auth, googleProvider);
    } catch (err) {
      setAuthError(formatAuthError(err));
    }
  };

  const logout = async () => {
    setAuthError(null);
    setPopupBlocked(false);
    await signOut(auth);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        authError,
        popupBlocked,
        signInWithGoogle,
        signInWithGoogleRedirect,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
