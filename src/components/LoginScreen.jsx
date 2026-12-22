import React, { useEffect, useState } from 'react';
import { authErrorMessage } from '../hooks/useAuth';
import { Icon } from './Icon';

const richMilkImg = '/stocks/diamond rich-milk.png';
const oatsideImg = '/stocks/oatside oat-milk.png';
const timelessImg = '/stocks/hayati timeless.png';

const FLOATING_CARDS = [
  { img: richMilkImg, name: 'Rich Milk 1L', qty: '1.75 L', status: 'Low', chip: 'bg-[#F96666] text-white', offset: 'mt-0', r: '-2.5deg', delay: '0s' },
  { img: oatsideImg, name: 'Oat Milk 1L', qty: '6 L', status: 'OK', chip: 'bg-[#F5F5F5] text-[#532F0E]', offset: 'mt-5', r: '2deg', delay: '1.2s' },
  { img: timelessImg, name: 'Timeless', qty: '2.1 bag', status: 'Warning', chip: 'bg-[#F8C465] text-[#532F0E]', offset: 'mt-1.5', r: '-1.5deg', delay: '2.4s' },
];

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
    </svg>
  );
}
function EyeIcon({ open }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3l18 18" /><path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.5 7 10 7a10.6 10.6 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  );
}
function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function Field({ icon, right, ...props }) {
  return (
    <div className="group relative">
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#532F0E]/40 dark:text-[#F2DEC9]/45 transition-colors group-focus-within:text-[#F96666]">
        {icon}
      </span>
      <input
        {...props}
        className="w-full h-[52px] pl-11 pr-12 rounded-[16px] bg-[#F5F5F5] dark:bg-[#201813] border border-transparent text-[15px] text-[#532F0E] dark:text-[#FBF1E8] placeholder:text-[#532F0E]/40 dark:placeholder:text-[#F2DEC9]/40 transition-all focus:outline-none focus:bg-white dark:focus:bg-[#261D18] focus:border-[#F96666] focus:shadow-[0_0_0_4px_rgba(249,102,102,0.12)]"
      />
      {right && <span className="absolute right-3 top-1/2 -translate-y-1/2">{right}</span>}
    </div>
  );
}

export default function LoginScreen({ onSignIn, onSignUp, onGoogle }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return false;
    const saved = localStorage.getItem('adakok_theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return document.documentElement.classList.contains('dark');
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  function toggleTheme() {
    const nextDark = !isDark;
    setIsDark(nextDark);
    localStorage.setItem('adakok_theme', nextDark ? 'dark' : 'light');
  }

  const isSignUp = mode === 'signup';

  function switchMode(next) {
    setMode(next);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isSignUp) await onSignUp(name.trim(), email.trim(), password);
      else await onSignIn(email.trim(), password);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError('');
    setBusy(true);
    try {
      await onGoogle();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FFFAF5] dark:bg-[#120D0A] flex p-3 sm:p-4 gap-4 relative">
      <button
        type="button"
        onClick={toggleTheme}
        title={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
        aria-label={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
        className="fixed top-5 right-5 z-20 w-[42px] h-[42px] rounded-full bg-white/90 dark:bg-[#201813] border border-[#E5E0E0] dark:border-[#3A2E26] text-[#532F0E] dark:text-[#FBF1E8] hover:border-[#F96666] flex items-center justify-center shadow-sm cursor-pointer transition-all"
      >
        {isDark ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2" />
            <path d="M12 20v2" />
            <path d="m4.93 4.93 1.41 1.41" />
            <path d="m17.66 17.66 1.41 1.41" />
            <path d="M2 12h2" />
            <path d="M20 12h2" />
            <path d="m6.34 17.66-1.41 1.41" />
            <path d="m19.07 4.93-1.41 1.41" />
          </svg>
        ) : (
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
          </svg>
        )}
      </button>
      {/* ---------- Hero (desktop) ---------- */}
      <aside className="login-hero-bg relative hidden lg:flex flex-col justify-between w-[52%] rounded-[36px] p-12 overflow-hidden text-white">
        <div className="login-blob absolute -top-24 -left-24 w-[340px] h-[340px] rounded-full bg-white/15 blur-2xl" />
        <div className="login-blob absolute -bottom-32 right-[-60px] w-[420px] h-[420px] rounded-full bg-[#532F0E]/10 blur-3xl" style={{ animationDelay: '3s' }} />

        <div className="relative z-10 login-fade-up">
          <span className="font-display text-[44px] font-bold leading-none tracking-[-0.01em]">AdaKok</span>
        </div>

        <div className="relative z-10 my-auto py-6 flex flex-col gap-9">
          <div className="max-w-[460px] login-fade-up" style={{ animationDelay: '0.15s' }}>
            <h2 className="font-display text-[46px] xl:text-[52px] font-bold leading-[1.06]">Stok aman,<br />kas tetap tenang.</h2>
            <p className="mt-4 text-[17px] xl:text-[18px] text-white/85 leading-relaxed">
              Asisten operasional untuk kafe &amp; bakery: pantau bahan baku, lindungi buffer GoFood, dan kirim PO lewat WhatsApp, semuanya otomatis.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3.5 max-w-[500px] pt-2">
            {FLOATING_CARDS.map((c) => (
              <div
                key={c.name}
                className={`login-float login-glass ${c.offset} rounded-[22px] p-3.5 shadow-xl shadow-[#532F0E]/15 text-[#532F0E]`}
                style={{ '--r': c.r, animationDelay: c.delay }}
              >
                <div className="w-full h-[72px] rounded-[14px] bg-[#F5F5F5]/90 p-2 flex items-center justify-center">
                  <img src={c.img} alt={c.name} className="w-full h-full object-contain drop-shadow" draggable={false} />
                </div>
                <div className="mt-2.5 flex items-center justify-between gap-1.5">
                  <span className="text-[13px] text-[#532F0E]/65">~{c.qty}</span>
                  <span className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded-full ${c.chip}`}>{c.status}</span>
                </div>
                <p className="mt-1 text-[14px] font-bold leading-snug text-[#532F0E]">{c.name}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* ---------- Form ---------- */}
      <main className="flex-1 flex items-center justify-center px-2 sm:px-8 pt-12 pb-8 lg:py-10">
        <div className="w-full max-w-[420px] login-fade-up" style={{ animationDelay: '0.1s' }}>
          <div className="lg:hidden login-hero-bg rounded-[26px] p-5 mb-6 text-white shadow-lg shadow-[#F96666]/20">
            <h1 className="font-display text-[36px] font-bold leading-none">AdaKok</h1>
            <p className="mt-2 text-[14px] text-white/90 leading-snug">
              Stok aman, kas tetap tenang — pantau bahan baku, buffer GoFood, &amp; PO WhatsApp dari HP atau laptop.
            </p>
          </div>

          <p className="text-[14px] font-bold uppercase tracking-[0.18em] text-[#F96666]">
            {isSignUp ? 'Buat akun baru' : 'Selamat datang kembali'}
          </p>
          <h2 className="font-display mt-2 text-[40px] font-bold leading-tight text-[#23150C] dark:text-[#FBF1E8]">
            {isSignUp ? 'Daftar ke AdaKok' : 'Masuk ke dapurmu'}
          </h2>
          <p className="mt-2 text-[16px] text-[#532F0E]/65 dark:text-[#F2DEC9]/70">
            {isSignUp ? 'Mulai kelola stok outlet dalam hitungan menit.' : 'Lanjutkan memantau stok & approval PO hari ini.'}
          </p>

          <div className="relative mt-8 grid grid-cols-2 bg-[#F5F5F5] dark:bg-[#201813] p-1 rounded-[16px]">
            <span
              className="absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-[12px] bg-[#F96666] shadow-md shadow-[#F96666]/30 transition-transform duration-300"
              style={{ transform: isSignUp ? 'translateX(100%)' : 'translateX(0)' }}
            />
            {[
              ['login', 'Masuk'],
              ['signup', 'Daftar'],
            ].map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                className={`relative z-10 py-2.5 rounded-[12px] text-[15px] font-bold cursor-pointer transition-colors ${mode === m ? 'text-white' : 'text-[#532F0E]/70 dark:text-[#F2DEC9]/70 hover:text-[#532F0E] dark:hover:text-[#FBF1E8]'}`}
              >
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3.5">
            {isSignUp && (
              <Field icon={<UserIcon />} type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama lengkap" autoComplete="name" />
            )}
            <Field icon={<MailIcon />} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" autoComplete="email" />
            <Field
              icon={<LockIcon />}
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min. 6 karakter)"
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              right={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-[#532F0E]/50 dark:text-[#F2DEC9]/50 hover:text-[#532F0E] dark:hover:text-[#FBF1E8] hover:bg-[#EAEAEA] dark:hover:bg-[#332721] cursor-pointer"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  <EyeIcon open={showPassword} />
                </button>
              }
            />

            {error && (
              <div className="flex items-start gap-2 rounded-[14px] bg-[#F96666]/10 border border-[#F96666]/25 px-4 py-3 text-[14px] text-[#9b1c1c] dark:text-[#FF9E9E]">
                <Icon name="alert" size={16} className="mt-[2px]" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="group mt-2 w-full h-[54px] rounded-[16px] bg-gradient-to-r from-[#F96666] to-[#F98A66] text-white text-[18px] font-bold cursor-pointer shadow-lg shadow-[#F96666]/30 transition-all hover:shadow-xl hover:shadow-[#F96666]/40 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:hover:translate-y-0 flex items-center justify-center gap-2"
            >
              {busy ? (
                <span className="w-5 h-5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
              ) : (
                <>
                  {isSignUp ? 'Buat akun' : 'Masuk'}
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-[#EFECEC] dark:bg-[#2E241E]" />
            <span className="text-[13px] text-[#532F0E]/50 dark:text-[#F2DEC9]/50">atau lanjut dengan</span>
            <div className="flex-1 h-px bg-[#EFECEC] dark:bg-[#2E241E]" />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleGoogle}
            className="w-full h-[52px] rounded-[16px] bg-white dark:bg-[#201813] border border-[#E5E0E0] dark:border-[#3A2E26] text-[#532F0E] dark:text-[#FBF1E8] text-[16px] font-bold cursor-pointer transition-all hover:bg-[#FFF8F2] dark:hover:bg-[#2A211C] hover:border-[#F9AD66] disabled:opacity-60 flex items-center justify-center gap-3"
          >
            <GoogleIcon />
            Google
          </button>

          <p className="mt-8 text-center text-[14px] text-[#532F0E]/65 dark:text-[#F2DEC9]/70">
            {isSignUp ? 'Sudah punya akun? ' : 'Belum punya akun? '}
            <button
              type="button"
              onClick={() => switchMode(isSignUp ? 'login' : 'signup')}
              className="font-bold text-[#F96666] hover:underline cursor-pointer"
            >
              {isSignUp ? 'Masuk di sini' : 'Daftar gratis'}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
