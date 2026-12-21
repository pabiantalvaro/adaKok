import React, { useMemo, useState } from 'react';
import { MENU_CATEGORIES, formatRupiah } from '../data/inventory';

export default function QuotaPanel({
  menus,
  brandName,
  onBufferChange,
  onSimulateOrder,
  auditLog,
  kasbon,
  isOwner,
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const categories = useMemo(() => {
    const present = new Set(menus.map((m) => m.category));
    const ordered = MENU_CATEGORIES.filter((c) => present.has(c));
    menus.forEach((m) => {
      if (!ordered.includes(m.category)) ordered.push(m.category);
    });
    return ['All', ...ordered];
  }, [menus]);

  const visibleMenus = useMemo(
    () =>
      selectedCategory === 'All'
        ? menus
        : menus.filter((m) => m.category === selectedCategory),
    [menus, selectedCategory]
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-[48px] font-bold leading-none text-black dark:text-[#FBF1E8]">
            Menus
          </h2>
          <p className="text-[18px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-2 max-w-[680px]">
            Satu stok, dua jalur jual untuk <span className="font-bold">{brandName}</span>. Atur
            porsi yang ditahan untuk dine-in, lalu simulasikan pesanan masuk.
          </p>
        </div>
        <span className="text-[14px] font-bold px-3.5 py-1.5 rounded-full bg-[#F9AD66]/25 dark:bg-[#F9AD66]/15 text-[#532F0E] dark:text-[#F9AD66]">
          {visibleMenus.length} menu items
        </span>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`h-[40px] px-4 rounded-[120px] text-[15px] font-bold cursor-pointer transition-colors ${
              selectedCategory === cat
                ? 'bg-[#F96666] text-white'
                : 'bg-[#F5F5F5] dark:bg-[#261D18] text-[#532F0E]/80 dark:text-[#F2DEC9]/80 hover:bg-[#EAEAEA] dark:hover:bg-[#332721]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Interactive Menu Quota Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {visibleMenus.map((m) => {
          const onlineAvail = Math.max(0, Math.min(m.portions - m.buffer, m.onlineQuota));
          const buf = Math.min(m.buffer, m.portions);
          const midPool = Math.max(0, m.portions - onlineAvail - buf);
          const maxScale = Math.max(24, m.portions);
          const statusLabel =
            m.portions === 0 ? 'Habis' : onlineAvail === 0 ? 'Online habis' : `${onlineAvail} online`;

          return (
            <div
              key={m.id}
              className="rounded-[24px] bg-[#F5F5F5] dark:bg-[#261D18] p-6 flex flex-col gap-4 border border-[#EFECEC] dark:border-[#3E3129]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white dark:bg-[#332721] text-[#532F0E]/75 dark:text-[#F9AD66] mb-1.5">
                    {m.category}
                  </span>
                  <h3 className="text-[25px] font-bold text-[#532F0E] dark:text-[#FBF1E8] leading-tight">
                    {m.name}
                  </h3>
                  <p className="text-[14px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5">
                    {m.price ? `${formatRupiah(m.price)} · ` : ''}
                    {m.ingredient}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[13px] font-bold shrink-0 ${
                    m.portions === 0 || onlineAvail === 0
                      ? 'bg-[#F96666] text-white'
                      : 'bg-[#F9AD66]/35 dark:bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#FBF1E8]'
                  }`}
                >
                  {statusLabel}
                </span>
              </div>

              {/* Visual Stacked Bar */}
              <div className="h-[24px] w-full rounded-[10px] bg-white dark:bg-[#1A1410] overflow-hidden flex border border-[#E7E2E2] dark:border-[#3E3129]">
                <div
                  className="bg-[#F96666] transition-all duration-300"
                  style={{ width: `${(onlineAvail / maxScale) * 100}%` }}
                  title={`Online available: ${onlineAvail}`}
                />
                <div
                  className="bg-[#F9AD66]/55 transition-all duration-300"
                  style={{ width: `${(midPool / maxScale) * 100}%` }}
                  title={`Shared pool: ${midPool}`}
                />
                <div
                  className="buffer-hatch transition-all duration-300"
                  style={{ width: `${(buf / maxScale) * 100}%` }}
                  title={`Dine-in buffer: ${buf}`}
                />
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-[14px] text-[#532F0E]/75 dark:text-[#F2DEC9]/75">
                <span className="flex items-center gap-1.5">
                  <i className="w-3 h-3 rounded-sm bg-[#F96666] inline-block" />
                  Online <b className="text-[#532F0E] dark:text-[#FBF1E8]">{onlineAvail}</b>
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="w-3 h-3 rounded-sm buffer-hatch inline-block" />
                  Buffer dine-in <b className="text-[#532F0E] dark:text-[#FBF1E8]">{buf}</b>
                </span>
                <span>
                  Total porsi <b className="text-[#532F0E] dark:text-[#FBF1E8]">{m.portions}</b>
                </span>
              </div>

              {/* Slider */}
              <label className="text-[14px] text-[#532F0E] dark:text-[#FBF1E8] font-bold flex flex-col gap-1.5">
                <span>Buffer dine-in: {m.buffer} porsi</span>
                <input
                  type="range"
                  min={0}
                  max={15}
                  value={m.buffer}
                  onChange={(e) => onBufferChange(m.id, Number(e.target.value))}
                  className="w-full max-w-[280px] accent-[#F96666] cursor-pointer"
                />
              </label>

              {/* Simulation Actions */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={onlineAvail === 0}
                  onClick={() => onSimulateOrder(m.id, 'gofood')}
                  className="px-4 py-2 rounded-[120px] bg-[#F96666] text-white text-[14px] font-bold cursor-pointer hover:bg-[#f05252] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Simulasi GoFood
                </button>
                <button
                  type="button"
                  disabled={m.portions === 0}
                  onClick={() => onSimulateOrder(m.id, 'dinein')}
                  className="px-4 py-2 rounded-[120px] bg-white dark:bg-[#332721] border border-[#D2CCCC] dark:border-[#4B3B31] text-[#532F0E] dark:text-[#FBF1E8] text-[14px] font-bold cursor-pointer hover:border-[#F96666] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Jual dine-in
                </button>
                <button
                  type="button"
                  onClick={() => onSimulateOrder(m.id, 'release')}
                  className="px-4 py-2 rounded-[120px] bg-[#F9AD66]/30 dark:bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#FBF1E8] text-[14px] font-bold cursor-pointer hover:bg-[#F9AD66]/55 transition-colors"
                >
                  Lepas sisa kuota
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Two-Column: Kasbon Pelanggan & Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {isOwner && (
          <div className="rounded-[24px] bg-[#F5F5F5] dark:bg-[#261D18] p-6 border border-[#EFECEC] dark:border-[#3E3129]">
            <h3 className="text-[26px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
              Kasbon pelanggan
            </h3>
            <p className="text-[14px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5 mb-4">
              Kasbon belum tertagih tidak dihitung sebagai kas tersedia.
            </p>
            <div className="flex flex-col divide-y divide-[#E7E2E2] dark:divide-[#3E3129]">
              {kasbon.map((k) => (
                <div key={k.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[18px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
                      {k.name}
                    </p>
                    <p className="text-[13px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65">{k.due}</p>
                  </div>
                  <span className="text-[18px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
                    {formatRupiah(k.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div
          className={`rounded-[24px] bg-[#F5F5F5] dark:bg-[#261D18] p-6 border border-[#EFECEC] dark:border-[#3E3129] ${
            !isOwner ? 'lg:col-span-2' : ''
          }`}
        >
          <h3 className="text-[26px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
            Jejak setiap aksi
          </h3>
          <p className="text-[14px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5 mb-4">
            Catatan append-only — tidak dapat dihapus.
          </p>
          {auditLog.length === 0 ? (
            <p className="text-[15px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60 py-4">
              Belum ada aktivitas. Coba simulasikan pesanan atau ubah stok.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-[#E7E2E2] dark:divide-[#3E3129] max-h-[260px] overflow-y-auto pr-1">
              {auditLog.map((entry) => (
                <div key={entry.id} className="py-2.5 flex items-center justify-between gap-4">
                  <span className="text-[15px] text-[#532F0E] dark:text-[#FBF1E8]">
                    {entry.text}
                  </span>
                  <span className="text-[13px] text-[#532F0E]/55 dark:text-[#F2DEC9]/55 shrink-0">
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
