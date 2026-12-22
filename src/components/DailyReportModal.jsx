import React, { useEffect, useMemo, useState } from 'react';
import { formatQty, formatRupiah, getStockLevel } from '../data/inventory';
import { computeMenuMargin, getExpiringItems } from '../utils/poEngine';
import { Icon } from './Icon';

export default function DailyReportModal({
  open,
  initialTab = 'morning',
  onClose,
  brand,
  allItems = [],
  menus = [],
  requests = [],
  auditLog = [],
  cashAvailable = 0,
  dueSoon = 0,
  isOwner = true,
  onConfirmClosing,
  onAutoDraft,
}) {
  const [tab, setTab] = useState(initialTab);

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  const critical = useMemo(
    () => allItems.filter((i) => getStockLevel(i) === 'critical'),
    [allItems]
  );
  const warning = useMemo(
    () => allItems.filter((i) => getStockLevel(i) === 'warning'),
    [allItems]
  );
  const expiring = useMemo(() => getExpiringItems(allItems, 4), [allItems]);
  const poBudget = useMemo(
    () => requests.reduce((sum, r) => sum + (r.unitCost || 0) * r.qty, 0),
    [requests]
  );

  // Estimate today's closing figures from live audit log orders
  const closingStats = useMemo(() => {
    let gofoodCount = 0;
    let dineInCount = 0;
    let grossRevenue = 0;
    let estimatedHpp = 0;

    for (const entry of auditLog) {
      const m = String(entry.text || '').match(/^(GoFood|Dine-in):\s*(\d+)×\s*([^(]+)/);
      if (!m) continue;
      const channel = m[1];
      const qty = Number(m[2]) || 1;
      const menuName = m[3].trim();
      const menu = menus.find((x) => x.name === menuName);
      if (channel === 'GoFood') gofoodCount += qty;
      else dineInCount += qty;
      if (menu) {
        const mg = computeMenuMargin(menu, allItems);
        grossRevenue += mg.price * qty;
        estimatedHpp += mg.hpp * qty;
      }
    }
    const commission = Math.round(
      auditLog.reduce((sum, entry) => {
        const m = String(entry.text || '').match(/^GoFood:\s*(\d+)×\s*([^(]+)/);
        if (!m) return sum;
        const menu = menus.find((x) => x.name === m[2].trim());
        return sum + (menu ? menu.price * (Number(m[1]) || 1) * 0.2 : 0);
      }, 0)
    );
    const grossProfit = grossRevenue - commission - estimatedHpp;
    return { gofoodCount, dineInCount, grossRevenue, commission, estimatedHpp, grossProfit };
  }, [auditLog, menus, allItems]);

  if (!open) return null;

  const briefingWaText = [
    `*Briefing Pagi — ${brand?.brandName || 'AdaKok'}*`,
    `• Stok kritis: ${critical.length} item | Warning: ${warning.length} item`,
    `• Mendekati expired (FEFO ≤4h): ${expiring.length} item`,
    `• Draft PO menunggu approval: ${requests.length} item (${formatRupiah(poBudget)})`,
    isOwner ? `• Kas Tersedia: ${formatRupiah(cashAvailable)} (setelah ${formatRupiah(dueSoon)} H+3)` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] max-h-[88dvh] sm:max-h-[90vh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl flex flex-col gap-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-[28px] font-bold text-[#23150C] dark:text-[#FBF1E8] leading-tight">
              Briefing &amp; Tutup Hari
            </h3>
            <p className="text-[13px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5">
              Ringkasan operasional harian otomatis untuk {brand?.brandName || 'outlet kamu'}.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-full bg-[#FAF4EE] dark:bg-[#332721] text-[#532F0E] dark:text-[#FBF1E8] flex items-center justify-center cursor-pointer"
          >
            <Icon name="close" size={14} />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="grid grid-cols-2 bg-[#F5F5F5] dark:bg-[#16110E] p-1 rounded-[16px]">
          <button
            type="button"
            onClick={() => setTab('morning')}
            className={`py-2 rounded-[12px] text-[14px] font-bold cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5 ${
              tab === 'morning'
                ? 'bg-[#F96666] text-white'
                : 'text-[#532F0E]/75 dark:text-[#F2DEC9]/75'
            }`}
          >
            <Icon name="sun" size={15} />
            <span>Briefing Pagi</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('closing')}
            className={`py-2 rounded-[12px] text-[14px] font-bold cursor-pointer transition-colors inline-flex items-center justify-center gap-1.5 ${
              tab === 'closing'
                ? 'bg-[#F96666] text-white'
                : 'text-[#532F0E]/75 dark:text-[#F2DEC9]/75'
            }`}
          >
            <Icon name="moon" size={15} />
            <span>Tutup Hari</span>
          </button>
        </div>

        {tab === 'morning' ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Kritis" value={critical.length} tone="red" />
              <Stat label="Warning" value={warning.length} tone="amber" />
              <Stat label="FEFO ≤4h" value={expiring.length} tone="neutral" />
            </div>

            {critical.length > 0 && (
              <div className="rounded-[18px] bg-[#F96666]/10 border border-[#F96666]/25 p-4 text-[13px]">
                <p className="font-bold text-[#9b1c1c] dark:text-[#FF9E9E] mb-1.5">
                  Prioritas Restock Hari Ini
                </p>
                <ul className="space-y-1 text-[#532F0E] dark:text-[#FBF1E8]">
                  {critical.slice(0, 5).map((i) => (
                    <li key={i.id}>
                      • <b>{i.name.replace('\n', ' ')}</b> — sisa ~{formatQty(i.quantity)} {i.unit}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {expiring.length > 0 && (
              <div className="rounded-[18px] bg-[#F8C465]/20 border border-[#F8C465]/40 p-4 text-[13px]">
                <p className="font-bold text-[#532F0E] dark:text-[#F9AD66] mb-1.5">
                  Batch FEFO Mendekati Kedaluwarsa
                </p>
                <ul className="space-y-1 text-[#532F0E] dark:text-[#FBF1E8]">
                  {expiring.slice(0, 4).map((i) => (
                    <li key={i.id}>
                      • <b>{i.name.replace('\n', ' ')}</b> — sisa {i.expiryDays} hari (~
                      {formatQty(i.quantity)} {i.unit})
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {isOwner && (
              <div className="rounded-[18px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#EFE6DE] dark:border-[#3A2E26] p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider font-bold text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
                    Rencana PO vs Kas Tersedia
                  </p>
                  <p className="text-[16px] font-bold text-[#23150C] dark:text-[#FBF1E8] tabular-nums">
                    {formatRupiah(poBudget)} / {formatRupiah(cashAvailable)}
                  </p>
                </div>
                <span className="text-[12px] font-bold px-3 py-1 rounded-full bg-white dark:bg-[#261D18] text-[#532F0E] dark:text-[#FBF1E8]">
                  {poBudget <= cashAvailable ? 'Aman' : 'Melebihi kas'}
                </span>
              </div>
            )}

            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(briefingWaText)}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 h-[44px] rounded-[120px] bg-[#1F8A5B] text-white text-[14px] font-bold flex items-center justify-center hover:bg-[#18734B]"
              >
                Kirim Briefing ke WA ↗
              </a>
              <button
                type="button"
                onClick={() => {
                  onAutoDraft?.();
                  onClose();
                }}
                className="h-[44px] px-5 rounded-[120px] bg-[#F9AD66]/35 dark:bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#FBF1E8] text-[14px] font-bold cursor-pointer hover:bg-[#F9AD66]/55"
              >
                + Auto-Draft PO
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {!isOwner ? (
              <div className="rounded-[18px] bg-[#F96666]/10 border border-[#F96666]/25 p-5 text-[14px] text-[#9b1c1c] dark:text-[#FF9E9E] flex items-start gap-2.5">
                <Icon name="lock" size={16} className="mt-0.5" />
                <span>Ringkasan <b>Tutup Hari</b> memuat data omzet, HPP, komisi platform, dan laba bersih yang dibatasi khusus <b>Pemilik</b> (RBAC).</span>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Stat label="Order Dine-in" value={`${closingStats.dineInCount} porsi`} tone="neutral" />
                  <Stat label="Order GoFood" value={`${closingStats.gofoodCount} porsi`} tone="amber" />
                </div>
                <div className="rounded-[18px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#EFE6DE] dark:border-[#3A2E26] p-4 flex flex-col gap-2 text-[14px] tabular-nums">
                  <Row label="Estimasi Omzet Kotor" value={formatRupiah(closingStats.grossRevenue)} />
                  <Row label="Komisi GoFood (20%)" value={`−${formatRupiah(closingStats.commission)}`} />
                  <Row label="Estimasi HPP (BOM)" value={`−${formatRupiah(closingStats.estimatedHpp)}`} />
                  <div className="border-t border-[#E6DCD3] dark:border-[#3A2E26] pt-2 mt-1">
                    <Row label="Estimasi Laba Kotor" value={formatRupiah(closingStats.grossProfit)} bold />
                  </div>
                  <Row label="Kas Tersedia Saat Ini" value={formatRupiah(cashAvailable)} />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onConfirmClosing?.(closingStats);
                    onClose();
                  }}
                  className="h-[46px] rounded-[120px] bg-[#F96666] text-white text-[15px] font-bold cursor-pointer hover:bg-[#f05252]"
                >
                  Konfirmasi Tutup Buku Hari Ini
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, tone }) {
  const cls =
    tone === 'red'
      ? 'bg-[#F96666]/12 text-[#F96666]'
      : tone === 'amber'
      ? 'bg-[#F8C465]/25 text-[#532F0E] dark:text-[#F9AD66]'
      : 'bg-[#FAF4EE] dark:bg-[#16110E] text-[#23150C] dark:text-[#FBF1E8]';
  return (
    <div className={`rounded-[18px] p-3.5 text-center ${cls}`}>
      <p className="text-[11px] uppercase tracking-wider font-bold opacity-75">{label}</p>
      <p className="text-[22px] font-extrabold mt-0.5 tabular-nums">{value}</p>
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex items-center justify-between ${bold ? 'font-extrabold text-[#23150C] dark:text-[#FBF1E8]' : 'text-[#532F0E]/85 dark:text-[#F2DEC9]/80'}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
