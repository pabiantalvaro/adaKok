import { doc, getDoc, onSnapshot, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

const userRef = (uid) => doc(db, 'users', uid);

export async function ensureUserProfile(user, extra = {}) {
  const snap = await getDoc(userRef(user.uid));
  if (!snap.exists()) {
    await setDoc(userRef(user.uid), {
      uid: user.uid,
      email: user.email ?? null,
      displayName: extra.displayName ?? user.displayName ?? null,
      photoURL: user.photoURL ?? null,
      outletId: user.uid,
      role: 'owner', // akun baru otomatis jadi Pemilik tokonya sendiri
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });
  } else {
    await updateDoc(userRef(user.uid), { lastLoginAt: serverTimestamp(), ...extra });
  }
}

export const subscribeUserProfile = (uid, onData, onError) =>
  onSnapshot(userRef(uid), (s) => onData(s.exists() ? s.data() : null), onError);

export const updateUserRole = (uid, role) => updateDoc(userRef(uid), { role });
