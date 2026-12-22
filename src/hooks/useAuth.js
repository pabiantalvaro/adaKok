import { useCallback, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { ensureUserProfile, subscribeUserProfile, updateUserRole } from '../services/userService';

export function authErrorMessage(err) {
  switch (err?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email atau password salah';
    case 'auth/email-already-in-use':
      return 'Email sudah terdaftar';
    case 'auth/weak-password':
      return 'Password minimal 6 karakter';
    case 'auth/invalid-email':
      return 'Format email tidak valid';
    case 'auth/operation-not-allowed':
      return 'Metode login ini belum diaktifkan di Firebase Console (Authentication → Sign-in method)';
    case 'auth/popup-closed-by-user':
      return 'Login Google dibatalkan';
    default:
      return err?.message || 'Terjadi kesalahan saat login';
  }
}

export function useAuth() {
  const [state, setState] = useState(() => ({
    loading: Boolean(auth),
    user: null,
    profile: null,
  }));

  useEffect(() => {
    if (!auth) return undefined;
    let unsubProfile = () => {};

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      unsubProfile();
      unsubProfile = () => {};
      if (!user) {
        setState({ loading: false, user: null, profile: null });
        return;
      }
      try {
        await ensureUserProfile(user);
      } catch (e) {
        console.error('[Auth]', e);
      }
      unsubProfile = subscribeUserProfile(
        user.uid,
        (p) => setState({ loading: false, user, profile: p }),
        (e) => {
          console.error('[Auth]', e);
          setState({ loading: false, user, profile: null });
        }
      );
    });

    return () => {
      unsubProfile();
      unsubAuth();
    };
  }, []);

  const signIn = useCallback(
    (email, password) => signInWithEmailAndPassword(auth, email, password),
    []
  );

  const signUp = useCallback(async (name, email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name) {
      await updateProfile(cred.user, { displayName: name });
    }
    await ensureUserProfile(cred.user, { displayName: name });
    return cred;
  }, []);

  const signInWithGoogle = useCallback(() => signInWithPopup(auth, new GoogleAuthProvider()), []);

  const signOut = useCallback(() => firebaseSignOut(auth), []);

  const setRole = useCallback(
    (role) => (state.user ? updateUserRole(state.user.uid, role) : Promise.resolve()),
    [state.user]
  );

  return {
    loading: state.loading,
    user: state.user,
    profile: state.profile,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    setRole,
  };
}
