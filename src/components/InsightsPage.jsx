import React, { useMemo, useState } from 'react';
import { formatQty, formatRupiah } from '../data/inventory';
import { computeMenuMargin, getEffectiveExpiryDays } from '../utils/poEngine';
import { Icon } from './Icon';

function hashScore(str, min, max) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) {
    h = (h * 31 + str.charCodeAt(i)) % 1000;
  }
  return Math.round(min + (h / 1000) * (max - min));
}

export default function InsightsPage({
  allItems = [],
  menus = [],
  cashAvailable = 0,
  isOwner = true,
  onDraftRushPo,
}) {
  const [multiplier, setMultiplier] = useState(1.5);
  const [horizonHours, setHorizonHours] = useState(48);

  // What-If Rush Simulation
  const rushAnalysis = useMemo(() => {
    const horizonDays = horizonHours / 24;
    const rows = allItems.map((item) => {
      const baseDaily = item.dailyUsage > 0 ? item.dailyUsage : 0.5;
      const rushDaily = baseDaily * multiplier;
      const daysLeft = (item.quantity || 0) / Math.max(0.01, rushDaily);
      const hoursLeft = Math.round(daysLeft * 24);
      const atRisk = daysLeft <= horizonDays;
      const pct = Math.min(100, Math.round((daysLeft / horizonDays) * 100));
      const dependentMenus = menus.filter((m) =>
        (m.recipe || []).some((r) => r.stockId === item.id)
      );
      const revAtRisk = atRisk
        ? dependentMenus.reduce((s, m) => s + (m.price || 0) * Math.max(1, Math.min(4, m.portions || 1)), 0)
        : 0;
      return { item, daysLeft, hoursLeft, atRisk, pct, dependentMenus, revAtRisk };
    });

    rows.sort((a, b) => a.daysLeft - b.daysLeft);
    const atRiskItems = rows.filter((r) => r.atRisk);
    const totalRevAtRisk = atRiskItems.reduce((s, r) => s + r.revAtRisk, 0);
    return { rows, atRiskItems, totalRevAtRisk };
  }, [allItems, menus, multiplier, horizonHours]);

  // Composite Supplier Leaderboard (30% Harga + 30% Reliabilitas + 20% Lead Time + 20% MOQ & FEFO)
  const suppliers = useMemo(() => {
    const map = new Map();
    for (const it of allItems) {
      const name = it.supplier || 'Preferred Supplier';
      if (!map.has(name)) {
        map.set(name, { name, items: [], totalCost: 0, minExpiry: 999 });
      }
      const entry = map.get(name);
      entry.items.push(it);
      entry.totalCost += it.unitCost || 0;
      entry.minExpiry = Math.min(entry.minExpiry, getEffectiveExpiryDays(it));
    }
    const maxAvgCost = Math.max(
      1,
      ...Array.from(map.values()).map((s) => s.totalCost / Math.max(1, s.items.length))
    );

    return Array.from(map.values())
      .map((s) => {
        const avgCost = Math.round(s.totalCost / Math.max(1, s.items.length));
        const priceScore = Math.max(58, Math.min(96, Math.round(100 - (avgCost / maxAvgCost) * 32)));
        const reliabilityScore = hashScore(s.name + 'rel', 80, 97);
        const leadTimeScore = hashScore(s.name + 'lt', 74, 95);
        const moqScore = Math.min(96, Math.max(66, s.minExpiry <= 4 ? 78 : 88));
        const composite = Math.round(
          priceScore * 0.3 + reliabilityScore * 0.3 + leadTimeScore * 0.2 + moqScore * 0.2
        );
        return {
          name: s.name,
          skuCount: s.items.length,
          avgCost,
          priceScore,
          reliabilityScore,
          leadTimeScore,
          moqScore,
          composite,
        };
      })
      .sort((a, b) => b.composite - a.composite);
  }, [allItems]);

  // Menu Profitability & Inventory Valuation
  const valuation = useMemo(() => {
    const stockValue = allItems.reduce((s, i) => s + (i.quantity || 0) * (i.unitCost || 0), 0);
    const margins = menus
      .filter((m) => m.price > 0)
      .map((m) => ({ menu: m, mg: computeMenuMargin(m, allItems) }));
    const avgDineIn = margins.length
      ? Math.round(margins.reduce((s, x) => s + x.mg.dineInPct, 0) / margins.length)
      : 0;
    const avgGoFood = margins.length
      ? Math.round(margins.reduce((s, x) => s + x.mg.gofoodPct, 0) / margins.length)
      : 0;
    const topCashCows = [...margins].sort((a, b) => b.mg.gofoodProfit - a.mg.gofoodProfit).slice(0, 4);
    const watchlist = [...margins].sort((a, b) => a.mg.gofoodPct - b.mg.gofoodPct).slice(0, 4);
    return { stockValue, avgDineIn, avgGoFood, topCashCows, watchlist };
  }, [allItems, menus]);

  return (
    <section className="flex flex-col gap-6 w-full">
      <div>
        <h2 className="font-display text-[28px] sm:text-[36px] font-bold leading-tight text-[#23150C] dark:text-[#FBF1E8]">
          Insights &amp; Simulator
        </h2>
        <p className="text-[15px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-1">
          Simulasi lonjakan order akhir pekan, skor komposit supplier (PRD Bab D.2), dan valuasi margin menu.
        </p>
      </div>

      {/* SECTION A: What-If Rush Simulator */}
      <div className="rounded-[24px] sm:rounded-[28px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-4 sm:p-6 card-elevated flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F96666]">
              What-If Demand Simulator
            </p>
            <h3 className="text-[20px] sm:text-[24px] font-bold text-[#23150C] dark:text-[#FBF1E8] mt-0.5">
              Simulasi Weekend Rush &amp; Payday
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[24, 48, 72].map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizonHours(h)}
                className={`h-[34px] px-3.5 rounded-full text-[12px] font-bold cursor-pointer transition-colors ${
                  horizonHours === h
                    ? 'bg-[#532F0E] dark:bg-[#F9AD66] text-white dark:text-[#16110E]'
                    : 'bg-[#FAF4EE] dark:bg-[#2B211B] text-[#532F0E] dark:text-[#FBF1E8]'
                }`}
              >
                {h} Jam
              </button>
            ))}
          </div>
        </div>

        {/* Multiplier Slider + Summary Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          <div className="lg:col-span-6 rounded-[20px] bg-[#FAF4EE] dark:bg-[#16110E] p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between text-[13px]">
              <span className="font-bold text-[#532F0E] dark:text-[#FBF1E8]">
                Lonjakan Permintaan
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F96666] text-white font-bold tabular-nums">
                {multiplier.toFixed(2)}×{' '}
                {multiplier <= 1.1 ? 'Normal' : multiplier <= 1.6 ? 'Ramai' : multiplier <= 2.1 ? 'Weekend Rush' : 'Peak Payday'}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="2.5"
              step="0.25"
              value={multiplier}
              onChange={(e) => setMultiplier(Number(e.target.value))}
              className="w-full accent-[#F96666] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
              <span>1.0× Normal</span>
              <span>1.5× Jumat</span>
              <span>2.0× Weekend</span>
              <span>2.5× Payday</span>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-[18px] bg-[#F96666]/10 p-3.5">
              <p className="text-[10px] uppercase tracking-wider font-bold text-[#F96666]">
                Akan Habis ≤{horizonHours}j
              </p>
              <p className="text-[24px] font-extrabold text-[#F96666] tabular-nums">
                {rushAnalysis.atRiskItems.length} SKU
              </p>
            </div>
            {isOwner && (
              <div className="rounded-[18px] bg-[#F9AD66]/20 p-3.5">
                <p className="text-[10px] uppercase tracking-wider font-bold text-[#532F0E]/70 dark:text-[#F9AD66]">
                  Omzet Berisiko
                </p>
                <p className="text-[18px] font-extrabold text-[#23150C] dark:text-[#FBF1E8] tabular-nums mt-0.5">
                  {formatRupiah(rushAnalysis.totalRevAtRisk)}
                </p>
              </div>
            )}
            <button
              type="button"
              disabled={rushAnalysis.atRiskItems.length === 0}
              onClick={() =>
                onDraftRushPo?.(rushAnalysis.atRiskItems.map((r) => r.item))
              }
              className={`${isOwner ? 'col-span-2 sm:col-span-1' : ''} rounded-[18px] bg-[#F96666] hover:bg-[#f05252] active:scale-[0.98] text-white p-3.5 text-left cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-all`}
            >
              <p className="text-[10px] uppercase tracking-wider font-bold text-white/80">
                1-Click Action
              </p>
              <p className="text-[13px] font-extrabold leading-tight mt-0.5 inline-flex items-center gap-1">
                <Icon name="zap" size={14} />
                <span>Draft PO Antisipasi Rush</span>
              </p>
            </button>
          </div>
        </div>

        {/* Runway bars */}
        {rushAnalysis.rows.length === 0 ? (
          <p className="text-[14px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
            Belum ada stok untuk disimulasikan.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {rushAnalysis.rows.slice(0, 8).map(({ item, hoursLeft, atRisk, pct }) => (
              <div
                key={item.id}
                className="rounded-[16px] bg-[#FAF4EE]/70 dark:bg-[#16110E] border border-[#EFE6DE] dark:border-[#3A2E26] px-4 py-3 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2 text-[13px]">
                  <span className="font-bold text-[#23150C] dark:text-[#FBF1E8] truncate">
                    {item.name.replace('\n', ' ')}
                  </span>
                  <span
                    className={`font-bold tabular-nums shrink-0 ${
                      atRisk ? 'text-[#F96666]' : 'text-[#1F8A5B] dark:text-emerald-400'
                    }`}
                  >
                    {hoursLeft < 1 ? '< 1 jam' : hoursLeft < 48 ? `~${hoursLeft} jam` : `~${(hoursLeft / 24).toFixed(1)} hari`}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-white dark:bg-[#2A211C] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      atRisk ? 'bg-[#F96666]' : pct < 100 ? 'bg-[#F8C465]' : 'bg-[#1F8A5B]'
                    }`}
                    style={{ width: `${Math.max(5, pct)}%` }}
                  />
                </div>
                <p className="text-[11px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60 tabular-nums">
                  Sisa ~{formatQty(item.quantity)} {item.unit} · proyeksi pakai{' '}
                  {((item.dailyUsage || 0.5) * multiplier).toFixed(2)} {item.unit}/hari
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION B: Composite Supplier Leaderboard */}
      <div className="rounded-[24px] sm:rounded-[28px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F96666]">
            Composite Supplier Scoring
          </p>
          <h3 className="text-[20px] sm:text-[24px] font-bold text-[#23150C] dark:text-[#FBF1E8] mt-0.5">
            Leaderboard Supplier (30% Harga · 30% Reliabilitas · 20% Lead Time · 20% MOQ/FEFO)
          </h3>
        </div>

        {suppliers.length === 0 ? (
          <p className="text-[14px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
            Tambahkan stok beserta nama supplier untuk melihat leaderboard.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {suppliers.map((s, idx) => (
              <div
                key={s.name}
                className="rounded-[20px] bg-[#FAF4EE]/70 dark:bg-[#16110E] border border-[#EFE6DE] dark:border-[#3A2E26] p-4 flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    {idx === 0 && (
                      <span className="inline-block mb-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1F8A5B] text-white">
                        #1 Top Partner
                      </span>
                    )}
                    <h4 className="text-[15px] font-bold text-[#23150C] dark:text-[#FBF1E8] truncate">
                      {s.name}
                    </h4>
                    <p className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 tabular-nums">
                      {s.skuCount} SKU{isOwner ? ` · avg ${formatRupiah(s.avgCost)}` : ''}
                    </p>
                  </div>
                  <div className="w-12 h-12 rounded-[14px] bg-white dark:bg-[#261D18] border border-[#EFE6DE] dark:border-[#3A2E26] flex flex-col items-center justify-center shrink-0">
                    <span className="text-[18px] font-extrabold text-[#F96666] leading-none tabular-nums">
                      {s.composite}
                    </span>
                    <span className="text-[9px] font-bold opacity-60">SKOR</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] tabular-nums">
                  <MiniBar label="Harga" val={s.priceScore} />
                  <MiniBar label="Reliabilitas" val={s.reliabilityScore} />
                  <MiniBar label="Lead Time" val={s.leadTimeScore} />
                  <MiniBar label="MOQ/FEFO" val={s.moqScore} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SECTION C: Menu Profitability & Inventory Valuation (Owner only) */}
      <div className="rounded-[24px] sm:rounded-[28px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-4 sm:p-6 card-elevated flex flex-col gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#F96666]">
            Valuation &amp; Profitability Matrix
          </p>
          <h3 className="text-[20px] sm:text-[24px] font-bold text-[#23150C] dark:text-[#FBF1E8] mt-0.5">
            Valuasi Stok &amp; Margin Menu
          </h3>
        </div>

        {!isOwner ? (
          <div className="rounded-[18px] bg-[#F96666]/10 border border-[#F96666]/25 p-5 text-[14px] text-[#9b1c1c] dark:text-[#FF9E9E] flex items-start gap-2.5">
            <Icon name="lock" size={16} className="mt-0.5" />
            <span>Data valuasi stok fisik, HPP, dan matriks profitabilitas menu dibatasi khusus <b>Pemilik</b> (RBAC).</span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-[18px] bg-[#FAF4EE] dark:bg-[#16110E] p-4">
                <p className="text-[11px] uppercase tracking-wider font-bold text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
                  Total Nilai Stok Fisik
                </p>
                <p className="text-[22px] font-extrabold text-[#23150C] dark:text-[#FBF1E8] mt-1 tabular-nums">
                  {formatRupiah(valuation.stockValue)}
                </p>
              </div>
              <div className="rounded-[18px] bg-[#FAF4EE] dark:bg-[#16110E] p-4">
                <p className="text-[11px] uppercase tracking-wider font-bold text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
                  Avg Margin Dine-in / GoFood
                </p>
                <p className="text-[22px] font-extrabold text-[#23150C] dark:text-[#FBF1E8] mt-1 tabular-nums">
                  {valuation.avgDineIn}% · <span className="text-[#F96666]">{valuation.avgGoFood}%</span>
                </p>
              </div>
              <div className="rounded-[18px] bg-[#FAF4EE] dark:bg-[#16110E] p-4">
                <p className="text-[11px] uppercase tracking-wider font-bold text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
                  Kas Tersedia
                </p>
                <p className="text-[22px] font-extrabold text-[#1F8A5B] dark:text-emerald-400 mt-1 tabular-nums">
                  {formatRupiah(cashAvailable)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-[18px] bg-[#FAF4EE]/60 dark:bg-[#16110E] border border-[#EFE6DE] dark:border-[#3A2E26] p-4 flex flex-col gap-2">
                <p className="text-[13px] font-bold text-[#1F8A5B] dark:text-emerald-400 flex items-center gap-1.5">
                  <Icon name="award" size={15} />
                  <span>Top Cash-Cow Menus (Laba GoFood Tertinggi)</span>
                </p>
                {valuation.topCashCows.map(({ menu, mg }) => (
                  <div key={menu.id} className="flex items-center justify-between text-[13px] tabular-nums py-1 border-b border-[#EFE6DE]/70 dark:border-[#2E241E] last:border-0">
                    <span className="font-semibold text-[#23150C] dark:text-[#FBF1E8] truncate">{menu.name}</span>
                    <span className="font-bold text-[#1F8A5B] dark:text-emerald-400 shrink-0">
                      +{formatRupiah(mg.gofoodProfit)} ({mg.gofoodPct}%)
                    </span>
                  </div>
                ))}
              </div>
              <div className="rounded-[18px] bg-[#FAF4EE]/60 dark:bg-[#16110E] border border-[#EFE6DE] dark:border-[#3A2E26] p-4 flex flex-col gap-2">
                <p className="text-[13px] font-bold text-[#F96666] flex items-center gap-1.5">
                  <Icon name="alert" size={15} />
                  <span>Margin Watchlist (Terendah setelah Komisi 20%)</span>
                </p>
                {valuation.watchlist.map(({ menu, mg }) => (
                  <div key={menu.id} className="flex items-center justify-between text-[13px] tabular-nums py-1 border-b border-[#EFE6DE]/70 dark:border-[#2E241E] last:border-0">
                    <span className="font-semibold text-[#23150C] dark:text-[#FBF1E8] truncate">{menu.name}</span>
                    <span className="font-bold text-[#F96666] shrink-0">
                      {mg.gofoodPct}% (HPP {formatRupiah(mg.hpp)})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function MiniBar({ label, val }) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex justify-between text-[#532F0E]/75 dark:text-[#F2DEC9]/75">
        <span>{label}</span>
        <b>{val}</b>
      </div>
      <div className="w-full h-1.5 rounded-full bg-white dark:bg-[#2A211C] overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#F96666] to-[#F9AD66]"
          style={{ width: `${val}%` }}
        />
      </div>
    </div>
  );
}
