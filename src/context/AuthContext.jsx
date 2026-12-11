import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  GoogleAuthProvider, createUserWithEmailAndPassword, onAuthStateChanged, sendEmailVerification,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile,
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../services/firebase.js';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function authMessage(err) {
  const map = {
    'auth/invalid-credential': 'Email or password is not correct.',
    'auth/wrong-password': 'Email or password is not correct.',
    'auth/user-not-found': 'Email or password is not correct.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/email-already-in-use': 'An account with this email already exists. Try logging in.',
    'auth/weak-password': 'Choose a password with at least 6 characters.',
    'auth/too-many-requests': 'Too many tries. Wait a few minutes and try again.',
    'auth/network-request-failed': 'No internet connection. Check your network and try again.',
    'auth/popup-closed-by-user': 'The Google window was closed before finishing.',
    'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for this site and try again.',
    'auth/unauthorized-domain': 'This website address is not approved in Firebase yet. See docs/FIREBASE_SETUP.md.',
    'auth/operation-not-allowed': 'This sign-in method is not turned on in Firebase yet.',
    'app/name': 'Enter your name (at least 2 letters).',
  };
  return map[err?.code] || 'Something went wrong. Please try again.';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = still checking
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!auth) { setUser(null); return undefined; }
    return onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (!u) { setProfile(null); setIsAdmin(false); }
    });
  }, []);

  useEffect(() => {
    if (!user || !db) return undefined;
    let live = true;
    const unsub = onSnapshot(doc(db, 'users', user.uid), (s) => live && setProfile(s.data() || {}), () => live && setProfile({}));
    getDoc(doc(db, 'admins', user.uid)).then((s) => live && setIsAdmin(s.exists())).catch(() => live && setIsAdmin(false));
    return () => { live = false; unsub(); };
  }, [user]);

  const register = useCallback(async ({ name, email, password }) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(db, 'users', cred.user.uid), {
      name, email, phone: '', address: '', favorites: [], createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
    });
    sendEmailVerification(cred.user).catch(() => {});
  }, []);

  const login = useCallback((email, password) => signInWithEmailAndPassword(auth, email.trim(), password), []);

  const loginGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const ref = doc(db, 'users', cred.user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        name: cred.user.displayName || '', email: cred.user.email || '', phone: '', address: '', favorites: [],
        createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
    }
  }, []);

  const reset = useCallback((email) => sendPasswordResetEmail(auth, email), []);
  const logout = useCallback(() => signOut(auth), []);
  const resendVerification = useCallback(() => sendEmailVerification(auth.currentUser), []);

  const saveProfile = useCallback(async ({ name, phone, address }) => {
    if (!user) return;
    if (name && name !== user.displayName) await updateProfile(user, { displayName: name });
    await setDoc(doc(db, 'users', user.uid), { name, phone, address, email: user.email || '', updatedAt: serverTimestamp() }, { merge: true });
  }, [user]);

  const toggleFavorite = useCallback(async (foodId) => {
    if (!user) return;
    const current = profile?.favorites || [];
    const next = current.includes(foodId) ? current.filter((x) => x !== foodId) : [...current, foodId].slice(-100);
    await setDoc(doc(db, 'users', user.uid), { favorites: next, email: user.email || '', updatedAt: serverTimestamp() }, { merge: true });
  }, [user, profile]);

  const value = useMemo(
    () => ({ user, profile, isAdmin, register, login, loginGoogle, reset, logout, resendVerification, saveProfile, toggleFavorite }),
    [user, profile, isAdmin, register, login, loginGoogle, reset, logout, resendVerification, saveProfile, toggleFavorite]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export { GoogleAuthProvider };
