import React from 'react';

const TABS = [
  { id: 'stocks', label: 'stocks' },
  { id: 'quota', label: 'quota' },
  { id: 'request', label: 'request' },
  { id: 'sheets', label: 'sheets' },
];

export default function Header({ activeTab, onTabChange, requestCount, onProfileClick }) {
  return (
    <header className="w-full h-[96px] px-9 py-3 flex items-center justify-between gap-4 shrink-0">
      {/* Left: Brand Wordmark */}
      <div className="flex-1 flex items-center">
        <button
          type="button"
          onClick={() => onTabChange('stocks')}
          className="adakok-wordmark text-[48px] font-bold leading-none tracking-[-0.01em] cursor-pointer select-none"
        >
          AdaKok
        </button>
      </div>

      {/* Center: Pill Segmented NavBar */}
      <nav
        aria-label="Primary navigation"
        className="flex items-center rounded-[120px] bg-[#F9AD66]/50 border border-[#D2CCCC] p-0 shrink-0"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`relative h-[48px] px-6 py-3 rounded-[120px] flex items-center justify-center text-[24px] leading-none transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-[#F96666] text-white font-bold'
                  : 'text-[#532F0E] font-light opacity-85 hover:opacity-100'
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

      {/* Right: Profile Avatar Button */}
      <div className="flex-1 flex items-center justify-end">
        <button
          type="button"
          onClick={onProfileClick}
          aria-label="Profile"
          className="profile-btn-bg w-[44px] h-[44px] rounded-[120px] border border-[#F9AD66]/50 flex items-center justify-center cursor-pointer transition-transform active:scale-95 hover:border-[#F96666]/60"
        >
          <svg
            width="16"
            height="20"
            viewBox="0 0 16 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M15 19V17C15 15.9391 14.5786 14.9217 13.8284 14.1716C13.0783 13.4214 12.0609 13 11 13H5C3.93913 13 2.92172 13.4214 2.17157 14.1716C1.42143 14.9217 1 15.9391 1 17V19M12 5C12 7.20914 10.2091 9 8 9C5.79086 9 4 7.20914 4 5C4 2.79086 5.79086 1 8 1C10.2091 1 12 2.79086 12 5Z"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              stroke="black"
            />
          </svg>
        </button>
      </div>
    </header>
  );
}
