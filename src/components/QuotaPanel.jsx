import React, { useMemo, useState } from 'react';
import {
  CATEGORY_ACCENTS,
  MENU_CATEGORIES,
  computeMaxPortions,
  formatQty,
  formatRupiah,
} from '../data/inventory';
import { computeMenuMargin } from '../utils/poEngine';
import { Icon } from './Icon';
const DEFAULT_MENU_IMAGES = {
  'menu-sea-salt-choc-cookie': '/menus/Sea Salt Choco Chip Cookie.png',
  'menu-brown-butter-walnut': '/menus/Brown Butter Walnut Cookie.png',
  'menu-classic-basque': '/menus/Basque Burnt Cheesecake.png',
  'menu-matcha-basque': '/menus/Matcha Basque Cheesecake.png',
  'menu-tiramisu-slice': '/menus/Espresso Tiramisu Slice.png',
  'menu-es-kopi-susu': '/menus/andbrew-Milky-Coffee.png',
  'menu-oat-latte': '/menus/Oat Latte.png',
  'menu-vanilla-bean-latte': '/menus/Vanilla Bean Latte.png',
  'menu-caramel-frappe': '/menus/Salted Caramel Ice Blend.png',
  'menu-mocha-crunch-blend': '/menus/Dark Mocha Crunch Blend.png',
  'menu-dirty-matcha': '/menus/Dirty Matcha Latte.png',
  'menu-iced-matcha-cloud': '/menus/Iced Matcha Cloud.png',
  'menu-peach-earl-grey': '/menus/Peach Earl Grey Tea.png',
  'menu-yuzu-chamomile': '/menus/Yuzu Honey Chamomile.png',
};

function getMenuImage(m) {
  const src = m.image || DEFAULT_MENU_IMAGES[m.id] || null;
  if (!src) return null;
  return src.startsWith('data:') ? src : encodeURI(src);
}

export default function QuotaPanel({
  menus,
  allItems = [],
  brandName,
  isOwner = true,
  onlineEnabled = true,
  lastOrderSummary = null,
  undoAvailable = false,
  onUndo,
  onClearOrderSummary,
  onGoToTab,
  onAddMenuClick,
  onBufferChange,
  onSimulateOrder,
  onSelectMenu,
}) {
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'list' | 'gallery'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'name' | 'price-asc' | 'price-desc' | 'portions'
  const [failedImages, setFailedImages] = useState({});
  const markImageFailed = (id) =>
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));

  const stockMap = useMemo(
    () => new Map(allItems.map((i) => [i.id, i])),
    [allItems]
  );

  const categories = useMemo(() => {
    const present = new Set(menus.map((m) => m.category));
    const ordered = MENU_CATEGORIES.filter((c) => present.has(c));
    menus.forEach((m) => {
      if (!ordered.includes(m.category)) ordered.push(m.category);
    });
    return ['All', ...ordered];
  }, [menus]);

  const visibleMenus = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = menus.filter((m) => {
      if (selectedCategory !== 'All' && m.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        (m.ingredient || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    }
    if (sortBy === 'portions') {
      return [...list].sort((a, b) => a.portions - b.portions);
    }
    return list;
  }, [menus, selectedCategory, search, sortBy]);

  function getAccent(cat) {
    return (
      CATEGORY_ACCENTS[cat] || {
        pill: 'bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#F9AD66]',
        tint: 'from-[#F9AD66]/18 to-[#F96666]/10',
        dot: 'bg-[#F9AD66]',
      }
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header + 3-View Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[28px] sm:text-[36px] font-bold leading-tight text-[#23150C] dark:text-[#FBF1E8]">
            Menus
          </h2>
          <p className="text-[15px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-1 max-w-[640px]">
            Satu stok, dua jalur jual untuk <span className="font-semibold">{brandName}</span>.
            Switch between Cards, List, and Gallery views to manage quotas or review the menu.
          </p>
        </div>

        {/* 3 View Modes */}
        <div className="inline-flex items-center rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] p-1 card-elevated">
          {[
            { id: 'cards', label: 'Cards' },
            { id: 'list', label: 'List' },
            { id: 'gallery', label: 'Gallery' },
          ].map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setViewMode(v.id)}
              className={`h-[34px] px-4 rounded-[120px] text-[13px] font-bold cursor-pointer transition-colors ${
                viewMode === v.id
                  ? 'bg-[#F96666] text-white'
                  : 'text-[#532F0E]/75 dark:text-[#F2DEC9]/75 hover:text-[#532F0E] dark:hover:text-[#FBF1E8]'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search, Filter & Sort Toolbar */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:flex-1 sm:min-w-[200px] sm:max-w-[320px]">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu or ingredient..."
              className="w-full h-[40px] pl-9 pr-4 rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[14px] text-[#532F0E] dark:text-[#FBF1E8] focus:outline-none focus:border-[#F96666]"
            />
            <svg
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#532F0E]/45 dark:text-[#F2DEC9]/45 pointer-events-none"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort menus"
            className="h-[40px] pl-4 pr-10 rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[13px] font-bold text-[#532F0E] dark:text-[#FBF1E8] cursor-pointer focus:outline-none focus:border-[#F96666]"
          >
            <option value="default">Sort: Featured</option>
            <option value="name">Sort: Name (A–Z)</option>
            <option value="price-asc">Sort: Price (Low → High)</option>
            <option value="price-desc">Sort: Price (High → Low)</option>
            {viewMode !== 'gallery' && <option value="portions">Sort: Lowest Portions</option>}
          </select>

          <span className="text-[12px] font-bold px-3 py-1.5 rounded-full bg-[#F9AD66]/20 dark:bg-[#F9AD66]/15 text-[#532F0E] dark:text-[#F9AD66] ml-auto">
            {visibleMenus.length} item{visibleMenus.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Category Filter Pills */}
        <div className="no-scrollbar flex sm:flex-wrap items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`h-[34px] px-3.5 rounded-[120px] text-[13px] font-bold cursor-pointer transition-colors shrink-0 active:scale-95 ${
                selectedCategory === cat
                  ? 'bg-[#532F0E] dark:bg-[#F9AD66] text-white dark:text-[#16110E]'
                  : 'bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[#532F0E]/80 dark:text-[#F2DEC9]/80 hover:border-[#F96666]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Live BOM Deduction Feedback Strip */}
      {lastOrderSummary && (
        <div className="rounded-[20px] bg-white dark:bg-[#201813] border border-[#F96666]/40 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 card-elevated">
          <div className="flex flex-wrap items-center gap-2.5 text-[13px] text-[#532F0E] dark:text-[#FBF1E8]">
            <span className="px-2.5 py-0.5 rounded-full bg-[#F96666] text-white font-bold text-[11px] uppercase tracking-wider">
              {lastOrderSummary.channelLabel}
            </span>
            <span className="font-bold">1× {lastOrderSummary.menuName}</span>
            {lastOrderSummary.deductions?.length > 0 && (
              <span className="text-[#532F0E]/75 dark:text-[#F2DEC9]/75 tabular-nums">
                {lastOrderSummary.deductions
                  .map((d) => `−${formatQty(d.deducted)} ${d.unit} ${d.name}`)
                  .join(', ')}
              </span>
            )}
            {lastOrderSummary.autoPaused && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#F96666]/15 text-[#F96666] dark:bg-[#F96666]/25 dark:text-[#FF9E9E] font-bold text-[11px]">
                GoFood Auto-Paused!
              </span>
            )}
            {lastOrderSummary.draftedCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-[#F8C465] text-[#532F0E] font-bold text-[11px]">
                +{lastOrderSummary.draftedCount} Draft PO dibuat
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[12px] font-bold shrink-0">
            {undoAvailable && onUndo && (
              <button
                type="button"
                onClick={onUndo}
                className="px-3 py-1 rounded-full bg-[#F9AD66]/30 text-[#532F0E] dark:text-[#FBF1E8] hover:bg-[#F9AD66]/50 cursor-pointer inline-flex items-center gap-1"
              >
                <Icon name="undo" size={13} />
                <span>Undo</span>
              </button>
            )}
            {onGoToTab && (
              <button
                type="button"
                onClick={() => onGoToTab('stocks')}
                className="px-3 py-1 rounded-full bg-[#FAF4EE] dark:bg-[#2B211B] text-[#532F0E] dark:text-[#FBF1E8] hover:border-[#F96666] border border-[#E6DCD3] dark:border-[#3A2E26] cursor-pointer"
              >
                Cek stocks →
              </button>
            )}
            {onGoToTab && lastOrderSummary.draftedCount > 0 && (
              <button
                type="button"
                onClick={() => onGoToTab('request')}
                className="px-3 py-1 rounded-full bg-[#F96666] text-white hover:bg-[#f05252] cursor-pointer"
              >
                Review PO →
              </button>
            )}
            {onClearOrderSummary && (
              <button
                type="button"
                onClick={onClearOrderSummary}
                aria-label="Tutup ringkasan order"
                className="w-7 h-7 rounded-full bg-[#F5F5F5] dark:bg-[#2B211B] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 flex items-center justify-center cursor-pointer hover:bg-[#EAEAEA] dark:hover:bg-[#3E3129]"
              >
                <Icon name="close" size={13} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Empty State (Account started from 0) */}
      {menus.length === 0 && (
        <div className="rounded-[24px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-8 flex flex-wrap items-center justify-between gap-4 card-elevated">
          <div>
            <p className="text-[20px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
              Belum ada menu terdaftar.
            </p>
            <p className="text-[14px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-1">
              Tambahkan menu pertama beserta resep BOM untuk mulai memantau kuota GoFood &amp; margin.
            </p>
          </div>
          {isOwner && onAddMenuClick && (
            <button
              type="button"
              onClick={onAddMenuClick}
              className="h-[44px] px-6 rounded-[120px] bg-[#F96666] text-white text-[14px] font-bold cursor-pointer hover:bg-[#f05252]"
            >
              + Tambah Menu Pertama
            </button>
          )}
        </div>
      )}

      {/* VIEW 1: CARDS (Normal Interactive Quota Cards) */}
      {menus.length > 0 && viewMode === 'cards' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleMenus.map((m) => {
            const accent = getAccent(m.category);
            const onlineAvail = onlineEnabled
              ? Math.max(0, Math.min(m.portions - m.buffer, m.onlineQuota))
              : 0;
            const buf = Math.min(m.buffer, m.portions);
            const midPool = Math.max(0, m.portions - onlineAvail - buf);
            const maxScale = Math.max(24, m.portions);
            const maxFromStock = computeMaxPortions(m, allItems);
            const isAutoPaused = onlineEnabled && m.portions > 0 && onlineAvail === 0;
            const statusLabel =
              m.portions === 0
                ? 'Habis'
                : !onlineEnabled
                ? 'GoFood Paused'
                : isAutoPaused
                ? 'Auto-Paused · Buffer Dine-in'
                : `${onlineAvail} online`;

            return (
              <div
                key={m.id}
                onClick={() => onSelectMenu?.(m)}
                className="rounded-[24px] bg-white dark:bg-[#201813] p-5 flex flex-col gap-3.5 border border-[#EFE6DE] dark:border-[#3A2E26] card-elevated cursor-pointer hover:border-[#F96666]/60 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {getMenuImage(m) && !failedImages[m.id] && (
                      <img
                        src={getMenuImage(m)}
                        alt={m.name}
                        onError={() => markImageFailed(m.id)}
                        className="w-14 h-14 rounded-[14px] object-cover border border-[#EFE6DE] dark:border-[#3A2E26] shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1.5 ${accent.pill}`}>
                        <i className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                        {m.category}
                      </span>
                      <h3 className="text-[20px] font-bold text-[#23150C] dark:text-[#FBF1E8] leading-snug truncate">
                        {m.name}
                      </h3>
                      <p className="text-[13px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5 tabular-nums">
                        {m.price ? `${formatRupiah(m.price)}` : ''}
                        {m.recipe?.length ? ` · Stock allows ~${maxFromStock} porsi` : ''}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[12px] font-bold shrink-0 tabular-nums ${
                      m.portions === 0
                        ? 'bg-[#F96666] text-white'
                        : !onlineEnabled || isAutoPaused
                        ? 'bg-[#F96666]/15 text-[#F96666] dark:bg-[#F96666]/25 dark:text-[#FF9E9E]'
                        : 'bg-[#F9AD66]/30 dark:bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#FBF1E8]'
                    }`}
                  >
                    {statusLabel}
                  </span>
                </div>

                {/* Margin Guard Strip (Owner only) */}
                {isOwner && m.price > 0 && (() => {
                  const mg = computeMenuMargin(m, allItems);
                  return (
                    <div
                      className={`text-[11px] px-3 py-1.5 rounded-[12px] flex flex-wrap items-center justify-between gap-2 tabular-nums ${
                        mg.lowMargin
                          ? 'bg-[#F96666]/10 text-[#9b1c1c] dark:text-[#FF9E9E]'
                          : 'bg-[#FAF4EE] dark:bg-[#16110E] text-[#532F0E]/80 dark:text-[#F2DEC9]/80'
                      }`}
                    >
                      <span>
                        HPP <b>{formatRupiah(mg.hpp)}</b>
                      </span>
                      <span>
                        Dine-in <b>{mg.dineInPct}%</b> · GoFood{' '}
                        <b className={mg.lowMargin ? 'text-[#F96666]' : 'text-[#1F8A5B] dark:text-emerald-400'}>
                          {mg.gofoodPct}%
                        </b>
                        {mg.lowMargin && (
                          <span className="inline-flex items-center gap-1 ml-1.5 font-bold">
                            <Icon name="alert" size={12} />
                            <span>Margin tipis</span>
                          </span>
                        )}
                      </span>
                    </div>
                  );
                })()}

                {/* Recipe Chips */}
                {m.recipe && m.recipe.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.recipe.map((r, idx) => {
                      const s = stockMap.get(r.stockId);
                      return (
                        <span
                          key={idx}
                          className="text-[11px] px-2.5 py-1 rounded-full bg-[#FAF4EE] dark:bg-[#2B211B] text-[#532F0E]/80 dark:text-[#F2DEC9]/80 border border-[#EFE6DE] dark:border-[#3A2E26] tabular-nums"
                        >
                          {s ? s.name.replace('\n', ' ') : r.stockId}: <b>{r.qty}</b> {s?.unit || ''}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Visual Stacked Bar */}
                <div className="h-[20px] w-full rounded-[8px] bg-[#FAF4EE] dark:bg-[#16110E] overflow-hidden flex border border-[#EFE6DE] dark:border-[#3A2E26]">
                  <div
                    className="bg-[#F96666] transition-all duration-300"
                    style={{ width: `${(onlineAvail / maxScale) * 100}%` }}
                  />
                  <div
                    className="bg-[#F9AD66]/55 transition-all duration-300"
                    style={{ width: `${(midPool / maxScale) * 100}%` }}
                  />
                  <div
                    className="buffer-hatch transition-all duration-300"
                    style={{ width: `${(buf / maxScale) * 100}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#532F0E]/75 dark:text-[#F2DEC9]/75 tabular-nums">
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    <span className="flex items-center gap-1.5">
                      <i className="w-2.5 h-2.5 rounded-sm bg-[#F96666] inline-block" />
                      Online <b className="text-[#23150C] dark:text-[#FBF1E8]">{onlineAvail}</b>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <i className="w-2.5 h-2.5 rounded-sm buffer-hatch inline-block" />
                      Buffer <b className="text-[#23150C] dark:text-[#FBF1E8]">{buf}</b>
                    </span>
                    <span>
                      Total <b className="text-[#23150C] dark:text-[#FBF1E8]">{m.portions}</b>
                    </span>
                  </div>
                  <label
                    className="flex items-center gap-2 font-bold"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="range"
                      min={0}
                      max={15}
                      value={m.buffer}
                      onChange={(e) => onBufferChange(m.id, Number(e.target.value))}
                      className="w-[100px] accent-[#F96666] cursor-pointer"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-2 pt-0.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    disabled={onlineAvail === 0}
                    onClick={() => onSimulateOrder(m.id, 'gofood')}
                    className="px-3.5 py-2 sm:py-1.5 rounded-[120px] bg-[#F96666] text-white text-[13px] font-bold cursor-pointer hover:bg-[#f05252] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    Simulasi GoFood
                  </button>
                  <button
                    type="button"
                    disabled={m.portions === 0}
                    onClick={() => onSimulateOrder(m.id, 'dinein')}
                    className="px-3.5 py-2 sm:py-1.5 rounded-[120px] bg-[#FAF4EE] dark:bg-[#2B211B] border border-[#E6DCD3] dark:border-[#3A2E26] text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold cursor-pointer hover:border-[#F96666] active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    Jual dine-in
                  </button>
                  <button
                    type="button"
                    onClick={() => onSimulateOrder(m.id, 'release')}
                    className="px-3.5 py-2 sm:py-1.5 rounded-[120px] bg-[#F9AD66]/25 dark:bg-[#F9AD66]/15 text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold cursor-pointer hover:bg-[#F9AD66]/45 active:scale-95 transition-all"
                  >
                    Lepas kuota
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW 2: LIST (Clean Readable Table) */}
      {menus.length > 0 && viewMode === 'list' && (
        <>
        <div className="md:hidden flex flex-col gap-3">
          {visibleMenus.map((m) => {
            const accent = getAccent(m.category);
            const onlineAvail = onlineEnabled
              ? Math.max(0, Math.min(m.portions - m.buffer, m.onlineQuota))
              : 0;
            const listAutoPaused = onlineEnabled && m.portions > 0 && onlineAvail === 0;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMenu?.(m)}
                className="w-full text-left rounded-[20px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-4 card-elevated flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition-transform"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {getMenuImage(m) && !failedImages[m.id] && (
                    <img
                      src={getMenuImage(m)}
                      alt={m.name}
                      onError={() => markImageFailed(m.id)}
                      className="w-12 h-12 rounded-[12px] object-cover border border-[#EFE6DE] dark:border-[#3A2E26] shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="text-[15px] font-bold text-[#23150C] dark:text-[#FBF1E8] truncate">
                      {m.name}
                    </p>
                    <p className="text-[12px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 tabular-nums">
                      {formatRupiah(m.price || 0)} · {m.portions} porsi (buf {m.buffer})
                    </p>
                    <span className={`inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${accent.pill}`}>
                      {m.category}
                    </span>
                  </div>
                </div>
                <span
                  className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                    m.portions === 0
                      ? 'bg-[#F96666] text-white'
                      : !onlineEnabled || listAutoPaused
                      ? 'bg-[#F96666]/15 text-[#F96666] dark:bg-[#F96666]/25 dark:text-[#FF9E9E]'
                      : 'bg-[#F9AD66]/25 text-[#532F0E] dark:text-[#FBF1E8]'
                  }`}
                >
                  {m.portions === 0 ? 'Habis' : !onlineEnabled ? 'Paused' : listAutoPaused ? 'Buffer' : `${onlineAvail} left`}
                </span>
              </button>
            );
          })}
        </div>
        <div className="hidden md:block rounded-[24px] border border-[#EFE6DE] dark:border-[#3A2E26] overflow-x-auto bg-white dark:bg-[#201813] card-elevated">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead className="bg-[#FAF4EE] dark:bg-[#2A201A] text-[#532F0E] dark:text-[#FBF1E8]">
              <tr>
                <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">Menu</th>
                <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">Price</th>
                <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">Recipe (BOM)</th>
                <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">Portions</th>
                <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">Buffer</th>
                <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">Online</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {visibleMenus.map((m) => {
                const accent = getAccent(m.category);
                const onlineAvail = onlineEnabled
                  ? Math.max(0, Math.min(m.portions - m.buffer, m.onlineQuota))
                  : 0;
                const maxFromStock = computeMaxPortions(m, allItems);
                const listAutoPaused = onlineEnabled && m.portions > 0 && onlineAvail === 0;
                return (
                  <tr
                    key={m.id}
                    onClick={() => onSelectMenu?.(m)}
                    className="border-t border-[#F2EAE2] dark:border-[#2E241E] hover:bg-[#FFFAF5] dark:hover:bg-[#261D18] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        {getMenuImage(m) && !failedImages[m.id] && (
                          <img
                            src={getMenuImage(m)}
                            alt={m.name}
                            onError={() => markImageFailed(m.id)}
                            className="w-10 h-10 rounded-[10px] object-cover border border-[#EFE6DE] dark:border-[#3A2E26] shrink-0"
                          />
                        )}
                        <div>
                          <p className="text-[15px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
                            {m.name}
                          </p>
                          <span className={`inline-block mt-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${accent.pill}`}>
                            {m.category}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-5 text-[14px] font-semibold text-[#532F0E] dark:text-[#FBF1E8]">
                      {formatRupiah(m.price || 0)}
                    </td>
                    <td className="py-3.5 px-5 text-[12px] text-[#532F0E]/75 dark:text-[#F2DEC9]/75 max-w-[260px]">
                      {m.recipe?.length
                        ? m.recipe
                            .map((r) => {
                              const s = stockMap.get(r.stockId);
                              return `${s ? s.name.replace('\n', ' ') : r.stockId} (${r.qty}${s?.unit || ''})`;
                            })
                            .join(', ')
                        : m.ingredient}
                    </td>
                    <td className="py-3.5 px-5 text-[14px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
                      {m.portions}
                      <span className="block text-[11px] font-normal text-[#532F0E]/55 dark:text-[#F2DEC9]/55">
                        max ~{maxFromStock}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-[14px] text-[#532F0E]/80 dark:text-[#F2DEC9]/80">
                      {m.buffer}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[12px] font-bold ${
                          m.portions === 0
                            ? 'bg-[#F96666] text-white'
                            : !onlineEnabled || listAutoPaused
                            ? 'bg-[#F96666]/15 text-[#F96666] dark:bg-[#F96666]/25 dark:text-[#FF9E9E]'
                            : 'bg-[#F9AD66]/25 text-[#532F0E] dark:text-[#FBF1E8]'
                        }`}
                      >
                        {m.portions === 0
                          ? 'Habis'
                          : !onlineEnabled
                          ? 'Paused'
                          : listAutoPaused
                          ? 'Buffer'
                          : `${onlineAvail} left`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}

      {/* VIEW 3: GALLERY (StockCard-style showcase — NO ingredients or portions) */}
      {menus.length > 0 && viewMode === 'gallery' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-5 pt-2">
          {visibleMenus.map((m) => {
            const accent = getAccent(m.category);
            const imgSrc = getMenuImage(m);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMenu?.(m)}
                className="group relative h-[204px] w-full text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F96666] rounded-[24px]"
              >
                {/* Base card anchored at bottom (144px tall) */}
                <div className="absolute bottom-0 left-0 right-0 h-[144px] rounded-[24px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] card-elevated transition-transform duration-200 group-hover:-translate-y-1 group-hover:border-[#F96666]/50" />

                {/* Overlapping product image with bottom alpha fade */}
                <div className="product-mask-fade absolute top-0 right-2 h-[204px] w-[164px] flex items-end justify-end pointer-events-none transition-transform duration-200 group-hover:-translate-y-2">
                  {imgSrc && !failedImages[m.id] ? (
                    <img
                      src={imgSrc}
                      alt={m.name}
                      draggable={false}
                      onError={() => markImageFailed(m.id)}
                      className="w-full h-full object-contain object-bottom drop-shadow-md select-none"
                    />
                  ) : (
                    <div
                      className={`w-[128px] h-[168px] rounded-[20px] bg-gradient-to-br ${accent.tint} border border-[#EFE6DE]/70 dark:border-[#3A2E26]/70 flex items-center justify-center mb-1`}
                    >
                      <span
                        className={`w-10 h-10 rounded-full opacity-45 ${accent.dot}`}
                      />
                    </div>
                  )}
                </div>

                {/* Left text content: Category + Name + Price only */}
                <div className="absolute bottom-0 left-0 h-[144px] px-5 py-4 flex flex-col justify-between z-10 pointer-events-none max-w-[60%]">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${accent.pill}`}
                    >
                      <i className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                      {m.category}
                    </span>
                    <h3 className="mt-2 font-display text-[20px] font-bold leading-[1.12] text-[#23150C] dark:text-[#FBF1E8] line-clamp-2">
                      {m.name}
                    </h3>
                  </div>
                  <p className="text-[16px] font-extrabold text-[#532F0E] dark:text-[#F9AD66] tabular-nums">
                    {formatRupiah(m.price || 0)}
                  </p>
                </div>

                {/* Subtle bottom-right frosted badge */}
                <div className="absolute bottom-0 right-0 h-[38px] px-3.5 rounded-tl-[18px] rounded-br-[24px] bg-[#F9AD66]/18 dark:bg-[#F9AD66]/15 backdrop-blur-[2px] flex items-center justify-center z-10 pointer-events-none">
                  <span className="text-[11px] font-bold text-[#532F0E]/80 dark:text-[#FBF1E8]/80 whitespace-nowrap">
                    Edit
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
