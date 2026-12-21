import React, { useMemo, useState } from 'react';
import {
  CATEGORY_ACCENTS,
  MENU_CATEGORIES,
  computeMaxPortions,
  formatRupiah,
} from '../data/inventory';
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
  return m.image || DEFAULT_MENU_IMAGES[m.id] || null;
}

export default function QuotaPanel({
  menus,
  allItems = [],
  brandName,
  onBufferChange,
  onSimulateOrder,
  onSelectMenu,
  auditLog,
  kasbon,
  isOwner,
}) {
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'list' | 'gallery'
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'name' | 'price-asc' | 'price-desc' | 'portions'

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
          <h2 className="font-display text-[36px] font-bold leading-tight text-[#23150C] dark:text-[#FBF1E8]">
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
          <div className="relative flex-1 min-w-[200px] max-w-[320px]">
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
            className="h-[40px] px-4 rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[13px] font-bold text-[#532F0E] dark:text-[#FBF1E8] cursor-pointer focus:outline-none focus:border-[#F96666]"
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
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`h-[34px] px-3.5 rounded-[120px] text-[13px] font-bold cursor-pointer transition-colors ${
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

      {/* VIEW 1: CARDS (Normal Interactive Quota Cards) */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleMenus.map((m) => {
            const accent = getAccent(m.category);
            const onlineAvail = Math.max(0, Math.min(m.portions - m.buffer, m.onlineQuota));
            const buf = Math.min(m.buffer, m.portions);
            const midPool = Math.max(0, m.portions - onlineAvail - buf);
            const maxScale = Math.max(24, m.portions);
            const maxFromStock = computeMaxPortions(m, allItems);
            const statusLabel =
              m.portions === 0 ? 'Habis' : onlineAvail === 0 ? 'Online habis' : `${onlineAvail} online`;

            return (
              <div
                key={m.id}
                onClick={() => onSelectMenu?.(m)}
                className="rounded-[24px] bg-white dark:bg-[#201813] p-5 flex flex-col gap-3.5 border border-[#EFE6DE] dark:border-[#3A2E26] card-elevated cursor-pointer hover:border-[#F96666]/60 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    {getMenuImage(m) && (
                      <img
                        src={getMenuImage(m)}
                        alt={m.name}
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
                      m.portions === 0 || onlineAvail === 0
                        ? 'bg-[#F96666] text-white'
                        : 'bg-[#F9AD66]/30 dark:bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#FBF1E8]'
                    }`}
                  >
                    {statusLabel}
                  </span>
                </div>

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
                    className="px-3.5 py-1.5 rounded-[120px] bg-[#F96666] text-white text-[13px] font-bold cursor-pointer hover:bg-[#f05252] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Simulasi GoFood
                  </button>
                  <button
                    type="button"
                    disabled={m.portions === 0}
                    onClick={() => onSimulateOrder(m.id, 'dinein')}
                    className="px-3.5 py-1.5 rounded-[120px] bg-[#FAF4EE] dark:bg-[#2B211B] border border-[#E6DCD3] dark:border-[#3A2E26] text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold cursor-pointer hover:border-[#F96666] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Jual dine-in
                  </button>
                  <button
                    type="button"
                    onClick={() => onSimulateOrder(m.id, 'release')}
                    className="px-3.5 py-1.5 rounded-[120px] bg-[#F9AD66]/25 dark:bg-[#F9AD66]/15 text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold cursor-pointer hover:bg-[#F9AD66]/45 transition-colors"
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
      {viewMode === 'list' && (
        <div className="rounded-[24px] border border-[#EFE6DE] dark:border-[#3A2E26] overflow-x-auto bg-white dark:bg-[#201813] card-elevated">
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
                const onlineAvail = Math.max(0, Math.min(m.portions - m.buffer, m.onlineQuota));
                const maxFromStock = computeMaxPortions(m, allItems);
                return (
                  <tr
                    key={m.id}
                    onClick={() => onSelectMenu?.(m)}
                    className="border-t border-[#F2EAE2] dark:border-[#2E241E] hover:bg-[#FFFAF5] dark:hover:bg-[#261D18] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        {getMenuImage(m) && (
                          <img
                            src={getMenuImage(m)}
                            alt={m.name}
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
                          onlineAvail === 0
                            ? 'bg-[#F96666] text-white'
                            : 'bg-[#F9AD66]/25 text-[#532F0E] dark:text-[#FBF1E8]'
                        }`}
                      >
                        {onlineAvail === 0 ? 'Habis' : `${onlineAvail} left`}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* VIEW 3: GALLERY (StockCard-style showcase — NO ingredients or portions) */}
      {viewMode === 'gallery' && (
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
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={m.name}
                      draggable={false}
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

      {/* Bottom Two-Column: Kasbon Pelanggan & Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
        {isOwner && (
          <div className="rounded-[24px] bg-white dark:bg-[#201813] p-6 border border-[#EFE6DE] dark:border-[#3A2E26] card-elevated">
            <h3 className="font-display text-[24px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
              Kasbon pelanggan
            </h3>
            <p className="text-[13px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5 mb-4">
              Kasbon belum tertagih tidak dihitung sebagai kas tersedia.
            </p>
            <div className="flex flex-col divide-y divide-[#F2EAE2] dark:divide-[#2E241E]">
              {kasbon.map((k) => (
                <div key={k.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[16px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
                      {k.name}
                    </p>
                    <p className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65">{k.due}</p>
                  </div>
                  <span className="text-[16px] font-bold text-[#532F0E] dark:text-[#FBF1E8] tabular-nums">
                    {formatRupiah(k.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div
          className={`rounded-[24px] bg-white dark:bg-[#201813] p-6 border border-[#EFE6DE] dark:border-[#3A2E26] card-elevated ${
            !isOwner ? 'lg:col-span-2' : ''
          }`}
        >
          <h3 className="font-display text-[24px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
            Jejak setiap aksi
          </h3>
          <p className="text-[13px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5 mb-4">
            Catatan append-only — tidak dapat dihapus.
          </p>
          {auditLog.length === 0 ? (
            <p className="text-[14px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60 py-4">
              Belum ada aktivitas. Coba simulasikan pesanan atau ubah stok.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-[#F2EAE2] dark:divide-[#2E241E] max-h-[260px] overflow-y-auto pr-1">
              {auditLog.map((entry) => (
                <div key={entry.id} className="py-2.5 flex items-center justify-between gap-4">
                  <span className="text-[14px] text-[#23150C] dark:text-[#FBF1E8]">
                    {entry.text}
                  </span>
                  <span className="text-[12px] text-[#532F0E]/55 dark:text-[#F2DEC9]/55 shrink-0 tabular-nums">
                    {entry.time}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
