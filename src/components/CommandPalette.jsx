import React, { useEffect, useMemo, useRef, useState } from 'react';
import { formatQty, getStockLevel } from '../data/inventory';
import { Icon } from './Icon';

export default function CommandPalette({
  open,
  onClose,
  allItems = [],
  menus = [],
  isOwner,
  isDark,
  onNavigate,
  onOpenReport,
  onOpenScanner,
  onOpenOpname,
  onAutoDraft,
  onToggleTheme,
  onToggleRole,
  onSelectStock,
  onOrderMenu,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const entries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    const actions = [
      {
        id: 'act-draft',
        group: 'Aksi Cepat',
        title: 'Auto-Draft Cash-Aware PO',
        subtitle: 'Buat draf PO sadar kas untuk semua bahan stok rendah',
        icon: 'receipt',
        run: () => {
          onAutoDraft?.();
          onNavigate?.('request');
        },
      },
      {
        id: 'act-scan',
        group: 'Aksi Cepat',
        title: 'Scan Nota / Impor CSV POS',
        subtitle: 'Restock dari nota supplier atau potong BOM dari CSV GoFood',
        icon: 'scan',
        run: () => onOpenScanner?.('receipt'),
      },
      {
        id: 'act-morning',
        group: 'Aksi Cepat',
        title: 'Buka Briefing Pagi',
        subtitle: 'Ringkasan stok kritis, FEFO, & rencana belanja hari ini',
        icon: 'sun',
        run: () => onOpenReport?.('morning'),
      },
      {
        id: 'act-closing',
        group: 'Aksi Cepat',
        title: 'Buka Tutup Hari',
        subtitle: 'Rekap omzet, komisi GoFood, HPP BOM, & laba kotor',
        icon: 'moon',
        run: () => onOpenReport?.('closing'),
      },
      {
        id: 'act-insights',
        group: 'Aksi Cepat',
        title: 'Buka Insights & Simulasi Weekend',
        subtitle: 'What-If Rush Simulator, ranking supplier, & valuasi stok',
        icon: 'chart',
        run: () => onNavigate?.('insights'),
      },
      {
        id: 'act-opname',
        group: 'Aksi Cepat',
        title: 'Mode Stock Opname (Sheets)',
        subtitle: 'Input stok fisik massal & hitung selisih otomatis',
        icon: 'clipboard',
        run: () => onOpenOpname?.(),
      },
      {
        id: 'act-theme',
        group: 'Aksi Cepat',
        title: isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode',
        subtitle: 'Tersinkron ke Firebase & disimpan di browser',
        icon: isDark ? 'sun' : 'moon',
        run: () => onToggleTheme?.(),
      },
      {
        id: 'act-role',
        group: 'Aksi Cepat',
        title: isOwner ? 'Ganti Role ke Karyawan' : 'Ganti Role ke Pemilik',
        subtitle: 'Uji batasan RBAC secara instan',
        icon: 'shield',
        run: () => onToggleRole?.(),
      },
    ];

    for (const a of actions) {
      if (!q || a.title.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q)) {
        list.push(a);
      }
    }

    for (const m of menus) {
      if (!q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q)) {
        list.push({
          id: `menu-gf-${m.id}`,
          group: 'Simulasi Order (Menu)',
          title: `${m.name}`,
          subtitle: `GoFood · ${m.category} · sisa ${m.portions} porsi`,
          icon: 'bag',
          badge: 'GoFood',
          run: () => onOrderMenu?.(m.id, 'gofood'),
        });
        if (q) {
          list.push({
            id: `menu-di-${m.id}`,
            group: 'Simulasi Order (Menu)',
            title: `${m.name}`,
            subtitle: `Dine-in · ${m.category} · sisa ${m.portions} porsi`,
            icon: 'coffee',
            badge: 'Dine-in',
            run: () => onOrderMenu?.(m.id, 'dinein'),
          });
        }
      }
    }

    for (const it of allItems) {
      const clean = it.name.replace('\n', ' ');
      if (
        !q ||
        clean.toLowerCase().includes(q) ||
        (it.brand || '').toLowerCase().includes(q) ||
        (it.supplier || '').toLowerCase().includes(q)
      ) {
        const level = getStockLevel(it);
        list.push({
          id: `stock-${it.id}`,
          group: 'Stok Bahan Baku',
          title: clean,
          subtitle: `${it.brand} · ~${formatQty(it.quantity)} ${it.unit}`,
          icon: 'box',
          level,
          run: () => onSelectStock?.(it.id),
        });
      }
    }

    return list.slice(0, q ? 18 : 14);
  }, [
    query,
    allItems,
    menus,
    isOwner,
    isDark,
    onNavigate,
    onOpenReport,
    onOpenScanner,
    onOpenOpname,
    onAutoDraft,
    onToggleTheme,
    onToggleRole,
    onSelectStock,
    onOrderMenu,
  ]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;
    function onKey(e) {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(entries.length - 1, i + 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'Enter' && entries[activeIndex]) {
        e.preventDefault();
        entries[activeIndex].run();
        onClose();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, entries, activeIndex, onClose]);

  if (!open) return null;

  let lastGroup = '';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[4px] flex items-start justify-center pt-[6vh] sm:pt-[10vh] p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[620px] rounded-[24px] sm:rounded-[28px] bg-white/95 dark:bg-[#1E1612]/95 border border-[#EFE6DE] dark:border-[#3E3129] shadow-2xl overflow-hidden flex flex-col max-h-[82dvh] sm:max-h-[76vh]"
      >
        {/* Search header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#EFE6DE] dark:border-[#3A2E26]">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-[#F96666] shrink-0"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari menu, stok bahan, atau aksi cepat…"
            className="flex-1 bg-transparent text-[16px] text-[#23150C] dark:text-[#FBF1E8] placeholder:text-[#532F0E]/45 dark:placeholder:text-[#F2DEC9]/45 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pencarian"
            className="px-2.5 py-1 rounded-[10px] bg-[#FAF4EE] dark:bg-[#2B211B] border border-[#E5DAD0] dark:border-[#3E3129] text-[11px] font-bold text-[#532F0E]/80 dark:text-[#F2DEC9]/80 cursor-pointer hover:border-[#F96666] inline-flex items-center gap-1 shrink-0"
          >
            <span className="hidden sm:inline">Esc</span>
            <Icon name="close" size={13} className="sm:hidden" />
          </button>
        </div>

        {/* Results */}
        <div className="overflow-y-auto p-2 flex flex-col gap-0.5">
          {entries.length === 0 ? (
            <p className="text-center py-10 text-[14px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
              Tidak ada hasil untuk &ldquo;{query}&rdquo;.
            </p>
          ) : (
            entries.map((item, idx) => {
              const showGroup = item.group !== lastGroup;
              lastGroup = item.group;
              const isSelected = idx === activeIndex;
              return (
                <React.Fragment key={item.id}>
                  {showGroup && (
                    <p className="px-3 pt-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#532F0E]/50 dark:text-[#F2DEC9]/50">
                      {item.group}
                    </p>
                  )}
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-[14px] flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#F96666]/12 dark:bg-[#F96666]/20'
                        : 'hover:bg-[#FAF4EE] dark:hover:bg-[#2A211C]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#F96666] text-white'
                            : 'bg-[#FAF4EE] dark:bg-[#2B211B] text-[#532F0E] dark:text-[#F9AD66]'
                        }`}
                      >
                        <Icon name={item.icon} size={16} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[14px] font-bold text-[#23150C] dark:text-[#FBF1E8] truncate">
                          {item.title}
                        </p>
                        <p className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    {item.badge && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F96666] text-white text-[11px] font-bold shrink-0">
                        {item.badge}
                      </span>
                    )}
                    {item.level && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                          item.level === 'critical'
                            ? 'bg-[#F96666] text-white'
                            : item.level === 'warning'
                            ? 'bg-[#F8C465] text-[#532F0E]'
                            : 'bg-[#FAF4EE] dark:bg-[#2B211B] text-[#532F0E] dark:text-[#FBF1E8]'
                        }`}
                      >
                        {item.level === 'critical' ? 'Low' : item.level === 'warning' ? 'Warn' : 'OK'}
                      </span>
                    )}
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        {/* Footer hints */}
        <div className="px-5 py-2.5 border-t border-[#EFE6DE] dark:border-[#3A2E26] bg-[#FAF4EE]/60 dark:bg-[#16110E]/60 flex items-center justify-between text-[11px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
          <span>↑↓ navigasi · Enter jalankan · Esc tutup</span>
          <span className="font-bold">AdaKok Spotlight</span>
        </div>
      </div>
    </div>
  );
}
