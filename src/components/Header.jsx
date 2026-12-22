import React, { useEffect, useRef, useState } from 'react';

const ANDBREW_LOGO = '/andbrew coffee logo.png';

const TABS = [
  { id: 'stocks', label: 'stocks', icon: 'box' },
  { id: 'menus', label: 'menus', icon: 'coffee' },
  { id: 'request', label: 'request', icon: 'clipboard' },
  { id: 'sheets', label: 'sheets', icon: 'sheet' },
  { id: 'insights', label: 'insights', icon: 'chart' },
];

function TabIcon({ name, size = 22 }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };
  if (name === 'box')
    return (
      <svg {...common}>
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
      </svg>
    );
  if (name === 'coffee')
    return (
      <svg {...common}>
        <path d="M10 2v2" />
        <path d="M14 2v2" />
        <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
        <path d="M6 2v2" />
      </svg>
    );
  if (name === 'clipboard')
    return (
      <svg {...common}>
        <rect width="8" height="4" x="8" y="2" rx="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="M9 12h6" />
        <path d="M9 16h6" />
      </svg>
    );
  if (name === 'sheet')
    return (
      <svg {...common}>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <path d="M3 9h18" />
        <path d="M3 15h18" />
        <path d="M9 3v18" />
      </svg>
    );
  return (
    <svg {...common}>
      <path d="M3 3v18h18" />
      <path d="m19 9-5 5-4-4-3 3" />
    </svg>
  );
}

export default function Header({
  activeTab,
  onTabChange,
  requestCount,
  onAddClick,
  isOwner,
  account = null,
  theme = 'light',
  onToggleTheme,
  onOpenPalette,
}) {
  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleOutside);
      document.addEventListener('touchstart', handleOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [menuOpen]);

  const showPencil = activeTab === 'stocks' || activeTab === 'menus';
  const iconBtn =
    'w-10 h-10 md:w-[44px] md:h-[44px] rounded-full border bg-[#F5F5F5] dark:bg-[#2A211C] border-[#D2CCCC] dark:border-[#3E3129] text-[#532F0E] dark:text-[#FBF1E8] hover:border-[#F96666] flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0';

  return (
    <>
      <header className="sticky top-0 z-30 w-full px-4 md:px-9 py-3 md:py-3 md:h-[96px] flex items-center justify-between gap-3 shrink-0 bg-[#FFFAF5]/90 dark:bg-[#120D0A]/90 backdrop-blur-md md:bg-transparent md:dark:bg-transparent md:backdrop-blur-none md:static">
        {/* Left: Wordmark */}
        <div className="md:flex-1 flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => onTabChange('stocks')}
            className="adakok-wordmark font-display text-[30px] md:text-[44px] font-bold leading-none tracking-[-0.01em] cursor-pointer select-none shrink-0"
          >
            AdaKok
          </button>
        </div>

        {/* Center: Pill NavBar (desktop/tablet only) */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center rounded-[120px] bg-[#F9AD66]/50 dark:bg-[#2A211C] border border-[#D2CCCC] dark:border-[#3E3129] p-0 shrink-0"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`relative h-[46px] px-4 lg:px-5 py-2.5 rounded-[120px] flex items-center justify-center text-[16px] lg:text-[19px] leading-none transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-[#F96666] text-white font-bold'
                    : 'text-[#532F0E] dark:text-[#F2DEC9] font-light opacity-85 hover:opacity-100'
                }`}
              >
                {tab.label}
                {tab.id === 'request' && requestCount > 0 && !isActive && (
                  <span className="absolute -top-1 -right-0.5 min-w-[20px] h-[20px] px-1 rounded-full bg-[#F96666] text-white text-[12px] font-bold flex items-center justify-center">
                    {requestCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: actions */}
        <div className="md:flex-1 flex items-center justify-end gap-1.5 md:gap-2">
          {onOpenPalette && (
            <>
              <button
                type="button"
                onClick={onOpenPalette}
                title="AdaKok Spotlight (Ctrl+K)"
                aria-label="Open command palette"
                className="hidden lg:flex h-[44px] px-3.5 rounded-[120px] border bg-[#F5F5F5] dark:bg-[#2A211C] border-[#D2CCCC] dark:border-[#3E3129] text-[#532F0E]/80 dark:text-[#F2DEC9]/80 hover:border-[#F96666] items-center gap-2 cursor-pointer transition-all active:scale-95 text-[12px] font-bold"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <kbd className="text-[11px] font-bold opacity-75">Ctrl K</kbd>
              </button>
              <button
                type="button"
                onClick={onOpenPalette}
                aria-label="Cari"
                className={`${iconBtn} lg:hidden`}
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </button>
            </>
          )}
          {showPencil && (
            <button
              type="button"
              onClick={onAddClick}
              title={
                isOwner
                  ? activeTab === 'stocks'
                    ? 'Add stock item'
                    : 'Add menu item'
                  : 'Admin only (Pemilik)'
              }
              aria-label={activeTab === 'stocks' ? 'Add stock item' : 'Add menu item'}
              className={`${iconBtn} ${isOwner ? '' : 'opacity-40 cursor-not-allowed'}`}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </button>
          )}

          {onToggleTheme && (
            <button
              type="button"
              onClick={onToggleTheme}
              title={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
              aria-label={isDark ? 'Switch to Light mode' : 'Switch to Dark mode'}
              className={iconBtn}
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
          )}

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Profile menu"
              aria-expanded={menuOpen}
              className="profile-btn-bg w-10 h-10 md:w-[44px] md:h-[44px] rounded-full border border-[#F9AD66]/50 dark:border-[#F9AD66]/40 flex items-center justify-center cursor-pointer transition-transform active:scale-95 hover:border-[#F96666]/70"
            >
              <svg width="15" height="19" viewBox="0 0 16 20" fill="none" className="text-black dark:text-[#FBF1E8]">
                <path
                  d="M15 19V17C15 15.9391 14.5786 14.9217 13.8284 14.1716C13.0783 13.4214 12.0609 13 11 13H5C3.93913 13 2.92172 13.4214 2.17157 14.1716C1.42143 14.9217 1 15.9391 1 17V19M12 5C12 7.20914 10.2091 9 8 9C5.79086 9 4 7.20914 4 5C4 2.79086 5.79086 1 8 1C10.2091 1 12 2.79086 12 5Z"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  stroke="currentColor"
                />
              </svg>
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2.5 w-[216px] rounded-[20px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3E3129] shadow-xl p-1.5 z-50">
                {account?.user && (
                  <div className="px-3 py-2 border-b border-[#EFE6DE] dark:border-[#3E3129] mb-1">
                    <p className="text-[13px] font-bold text-[#23150C] dark:text-[#FBF1E8] truncate">
                      {account.profile?.displayName || account.user.displayName || 'AdaKok User'}
                    </p>
                    <p className="text-[11px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60 truncate">
                      {account.user.email}
                    </p>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onTabChange('account');
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-[14px] text-[15px] font-bold cursor-pointer transition-colors flex items-center gap-2.5 ${
                    activeTab === 'account'
                      ? 'bg-[#F96666] text-white'
                      : 'text-[#532F0E] dark:text-[#FBF1E8] hover:bg-[#F5F5F5] dark:hover:bg-[#332721]'
                  }`}
                >
                  <img
                    src={encodeURI(ANDBREW_LOGO)}
                    alt="andbrew logo"
                    className="w-6 h-6 rounded-full object-cover bg-white border border-[#EFE6DE] shrink-0"
                  />
                  Account
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onTabChange('settings');
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-[14px] text-[15px] font-bold cursor-pointer transition-colors mt-0.5 ${
                    activeTab === 'settings'
                      ? 'bg-[#F96666] text-white'
                      : 'text-[#532F0E] dark:text-[#FBF1E8] hover:bg-[#F5F5F5] dark:hover:bg-[#332721]'
                  }`}
                >
                  Settings
                </button>
                {account?.user && (
                  <>
                    <div className="border-t border-[#EFE6DE] dark:border-[#3E3129] my-1" />
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        account.signOut();
                      }}
                      className="w-full text-left px-3 py-2 rounded-[14px] text-[14px] font-bold text-[#F96666] hover:bg-[#F96666]/10 cursor-pointer transition-colors"
                    >
                      Sign out
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#1A1310]/95 backdrop-blur-md border-t border-[#EFE6DE] dark:border-[#3A2E26] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-[64px]">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onTabChange(tab.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors active:scale-95 ${
                  isActive ? 'text-[#F96666]' : 'text-[#532F0E]/60 dark:text-[#F2DEC9]/55'
                }`}
              >
                {isActive && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-b-full bg-[#F96666]" />
                )}
                <span className="relative">
                  <TabIcon name={tab.icon} size={21} />
                  {tab.id === 'request' && requestCount > 0 && (
                    <span className="absolute -top-1.5 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#F96666] text-white text-[10px] font-bold flex items-center justify-center">
                      {requestCount}
                    </span>
                  )}
                </span>
                <span className={`text-[11px] capitalize ${isActive ? 'font-bold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
