import React from 'react';
import { isFirebaseConfigured } from './lib/firebase';
import { useAuth } from './hooks/useAuth';
import LoginScreen from './components/LoginScreen';
import App from './App.jsx';

export default function AuthGate() {
  const a = useAuth();
  if (!isFirebaseConfigured) return <App account={null} />;
  if (a.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[#532F0E] text-[18px]">
        Memuat...
      </div>
    );
  }
  if (!a.user) {
    return <LoginScreen onSignIn={a.signIn} onSignUp={a.signUp} onGoogle={a.signInWithGoogle} />;
  }
  return <App account={{ user: a.user, profile: a.profile, setRole: a.setRole, signOut: a.signOut }} />;
}
