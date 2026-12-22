import React, { useRef, useState } from 'react';
import { formatQty, formatRupiah } from '../data/inventory';

export default function SettingsPage({
  theme,
  onThemeChange,
  role,
  onRoleChange,
  onlineEnabled,
  onToggleOnline,
  trustProgress,
  poLimit,
  cashAvailable,
  onCashChange,
  categories,
  onSetStockQty,
  menus,
  onUpdateMenuField,
  auditLog = [],
  onResetDemo,
  onResetBlank,
  onOpenReport,
  onExportJson,
  onImportJson,
  brand,
  onShowToast,
}) {
  const [dataTab, setDataTab] = useState('stocks');
  const fileInputRef = useRef(null);
  const isOwner = role === 'owner';

  function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        onImportJson?.(parsed);
      } catch {
        onShowToast('Could not parse JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <section className="flex flex-col gap-8 w-full">
      <div>
        <h2 className="text-[32px] sm:text-[48px] font-bold leading-none text-black dark:text-[#FBF1E8]">
          Settings
        </h2>
        <p className="text-[15px] sm:text-[18px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-2">
          Appearance, RBAC policies, integrations, and interactive demo controls for AdaKok.
        </p>
      </div>

      {/* Appearances */}
      <div className="rounded-[24px] sm:rounded-[28px] bg-[#F5F5F5] dark:bg-[#261D18] border border-[#EFECEC] dark:border-[#3E3129] p-5 sm:p-7 flex flex-col gap-4">
        <div>
          <h3 className="text-[20px] sm:text-[24px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">Appearances</h3>
          <p className="text-[15px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5">
            Choose how AdaKok looks. Dark mode is tuned for warm espresso contrast.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2.5 bg-white dark:bg-[#1A1410] p-1.5 rounded-[18px] border border-[#E7E2E2] dark:border-[#3E3129] max-w-[420px]">
          {[
            { id: 'light', label: 'Light' },
            { id: 'dark', label: 'Dark' },
            { id: 'system', label: 'System' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                onThemeChange(opt.id);
                onShowToast(`Theme set to ${opt.label}`);
              }}
              className={`h-[40px] rounded-[13px] text-[15px] font-bold cursor-pointer transition-colors ${
                theme === opt.id
                  ? 'bg-[#F96666] text-white'
                  : 'text-[#532F0E]/80 dark:text-[#F2DEC9]/80 hover:bg-[#F5F5F5] dark:hover:bg-[#2A211C]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Policy, RBAC & Integrations */}
      <div className="rounded-[24px] sm:rounded-[28px] bg-[#F5F5F5] dark:bg-[#261D18] border border-[#EFECEC] dark:border-[#3E3129] p-5 sm:p-7 flex flex-col gap-5 sm:gap-6">
        <div>
          <h3 className="text-[24px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
            Policy & Access (RBAC)
          </h3>
          <p className="text-[15px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5">
            Switch roles to preview permission boundaries defined in the PRD.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-white dark:bg-[#1A1410] p-1.5 rounded-[18px] border border-[#E7E2E2] dark:border-[#3E3129] max-w-[360px]">
          <button
            type="button"
            onClick={() => {
              onRoleChange('owner');
              onShowToast('Switched to Pemilik (full access)');
            }}
            className={`h-[40px] rounded-[13px] text-[15px] font-bold cursor-pointer transition-colors ${
              isOwner
                ? 'bg-[#F96666] text-white'
                : 'text-[#532F0E]/80 dark:text-[#F2DEC9]/80 hover:bg-[#F5F5F5] dark:hover:bg-[#2A211C]'
            }`}
          >
            Pemilik
          </button>
          <button
            type="button"
            onClick={() => {
              onRoleChange('staff');
              onShowToast('Switched to Karyawan (operational only)');
            }}
            className={`h-[40px] rounded-[13px] text-[15px] font-bold cursor-pointer transition-colors ${
              !isOwner
                ? 'bg-[#F96666] text-white'
                : 'text-[#532F0E]/80 dark:text-[#F2DEC9]/80 hover:bg-[#F5F5F5] dark:hover:bg-[#2A211C]'
            }`}
          >
            Karyawan
          </button>
        </div>

        {/* GoFood Auto-Buffer */}
        <div className="pt-4 border-t border-[#E7E2E2] dark:border-[#3E3129] flex items-center justify-between gap-4">
          <div>
            <p className="text-[17px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
              GoFood Auto-Buffer
            </p>
            <p className="text-[14px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
              Automatically mark online menu out-of-stock when portions reach dine-in buffer.
            </p>
          </div>
          <button
            type="button"
            disabled={!isOwner}
            onClick={() => {
              onToggleOnline();
              onShowToast(onlineEnabled ? 'GoFood auto-buffer paused' : 'GoFood auto-buffer active');
            }}
            aria-label="Toggle GoFood auto-buffer"
            className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
              !isOwner ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
            } ${onlineEnabled ? 'bg-[#F96666]' : 'bg-[#D2CCCC] dark:bg-[#4B3B31]'}`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                onlineEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Trust Ladder */}
        {isOwner && (
          <div className="pt-4 border-t border-[#E7E2E2] dark:border-[#3E3129]">
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-[16px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
                Trust Ladder · Level 1
              </p>
              <span className="text-[14px] font-bold text-[#F96666]">{trustProgress}/10</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-white dark:bg-[#1A1410] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F96666] to-[#F9AD66] transition-all duration-300"
                style={{ width: `${Math.min(100, trustProgress * 10)}%` }}
              />
            </div>
            <p className="text-[13px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-2">
              {Math.max(0, 10 - trustProgress)} more unedited approvals to unlock routine auto-PO
              under <span className="font-bold">{formatRupiah(poLimit)}</span>.
            </p>
          </div>
        )}

        {/* Quick Briefing & Integrations */}
        <div className="pt-4 border-t border-[#E7E2E2] dark:border-[#3E3129] flex flex-wrap items-center justify-between gap-4">
          <div className="text-[14px] text-[#532F0E]/75 dark:text-[#F2DEC9]/75">
            <span className="font-bold text-[#532F0E] dark:text-[#FBF1E8]">Quiet hours:</span>{' '}
            {brand.quietHours} · <span className="font-bold text-[#532F0E] dark:text-[#FBF1E8]">WA:</span>{' '}
            {brand.whatsapp}
          </div>
          <button
            type="button"
            onClick={() => (onOpenReport ? onOpenReport('morning') : onShowToast('Briefing Pagi sent to WhatsApp'))}
            className="h-[40px] px-5 rounded-[120px] bg-[#F9AD66]/35 dark:bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#FBF1E8] text-[14px] font-bold cursor-pointer hover:bg-[#F9AD66]/55 transition-colors"
          >
            Briefing Pagi &amp; Tutup Hari
          </button>
        </div>
      </div>

      {/* Demo Settings */}
      <div className="rounded-[24px] sm:rounded-[28px] bg-[#F5F5F5] dark:bg-[#261D18] border border-[#EFECEC] dark:border-[#3E3129] p-5 sm:p-7 flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="text-[24px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
              Demo Settings
            </h3>
            <p className="text-[15px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5">
              Reset the sandbox or manually edit stocks, menu portions, cash, and kasbon data.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onExportJson}
              className="h-[40px] px-4 rounded-[120px] bg-white dark:bg-[#1A1410] border border-[#DFD8D8] dark:border-[#3E3129] text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold cursor-pointer hover:border-[#F96666] transition-colors"
            >
              Export JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="h-[40px] px-4 rounded-[120px] bg-white dark:bg-[#1A1410] border border-[#DFD8D8] dark:border-[#3E3129] text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold cursor-pointer hover:border-[#F96666] transition-colors"
            >
              Import JSON
            </button>
            {onResetBlank && (
              <button
                type="button"
                onClick={onResetBlank}
                className="h-[40px] px-4 rounded-[120px] bg-white dark:bg-[#1A1410] border border-[#DFD8D8] dark:border-[#3E3129] text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold cursor-pointer hover:border-[#F96666] transition-colors shrink-0"
              >
                Kosongkan ke 0
              </button>
            )}
            <button
              type="button"
              onClick={onResetDemo}
              className="h-[40px] px-4 rounded-[120px] bg-[#F96666] text-white text-[13px] font-bold cursor-pointer hover:bg-[#f05252] transition-colors shrink-0"
            >
              Isi Demo andbrew
            </button>
          </div>
        </div>

        {/* Manual Cash Override */}
        {isOwner && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-white dark:bg-[#1A1410] border border-[#E7E2E2] dark:border-[#3E3129] px-4 py-3">
            <span className="text-[15px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
              Kas Tersedia (Rp)
            </span>
            <input
              type="number"
              min={0}
              step={50000}
              value={cashAvailable}
              onChange={(e) => onCashChange(Math.max(0, Number(e.target.value) || 0))}
              className="w-[180px] h-[38px] px-3 rounded-[10px] bg-[#F5F5F5] dark:bg-[#261D18] border border-[#DFD8D8] dark:border-[#3E3129] text-right font-bold text-[#532F0E] dark:text-[#FBF1E8] focus:outline-none focus:border-[#F96666]"
            />
          </div>
        )}

        {/* Data Sub-tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'stocks', label: 'Stocks' },
            { id: 'menus', label: 'Menus' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setDataTab(t.id)}
              className={`h-[36px] px-4 rounded-[120px] text-[14px] font-bold cursor-pointer transition-colors ${
                dataTab === t.id
                  ? 'bg-[#532F0E] dark:bg-[#F9AD66] text-white dark:text-[#1A1410]'
                  : 'bg-white dark:bg-[#1A1410] text-[#532F0E]/80 dark:text-[#F2DEC9]/80'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Manual Editors */}
        {dataTab === 'stocks' && (
          <div className="rounded-[18px] bg-white dark:bg-[#1A1410] border border-[#E7E2E2] dark:border-[#3E3129] divide-y divide-[#EFECEC] dark:divide-[#2E241E] max-h-[340px] overflow-y-auto">
            {categories.flatMap((cat) =>
              cat.items.map((item) => (
                <div
                  key={item.id}
                  className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-[16px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
                      {item.name.replace('\n', ' ')}
                    </p>
                    <p className="text-[12px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
                      {cat.title} · {item.brand}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      step={0.5}
                      value={formatQty(item.quantity)}
                      onChange={(e) =>
                        onSetStockQty(item.id, Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-[90px] h-[36px] px-3 rounded-[10px] bg-[#F5F5F5] dark:bg-[#261D18] border border-[#DFD8D8] dark:border-[#3E3129] text-right font-bold text-[#532F0E] dark:text-[#FBF1E8] focus:outline-none focus:border-[#F96666]"
                    />
                    <span className="text-[13px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 w-[38px]">
                      {item.unit}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {dataTab === 'menus' && (
          <div className="rounded-[18px] bg-white dark:bg-[#1A1410] border border-[#E7E2E2] dark:border-[#3E3129] divide-y divide-[#EFECEC] dark:divide-[#2E241E] max-h-[340px] overflow-y-auto">
            {menus.map((m) => (
              <div
                key={m.id}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="text-[16px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
                    {m.name}
                  </p>
                  <p className="text-[12px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
                    {m.category}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70">
                  <label className="flex items-center gap-1">
                    Porsi
                    <input
                      type="number"
                      min={0}
                      value={m.portions}
                      onChange={(e) =>
                        onUpdateMenuField(m.id, 'portions', Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-[62px] h-[34px] px-2 rounded-[8px] bg-[#F5F5F5] dark:bg-[#261D18] border border-[#DFD8D8] dark:border-[#3E3129] text-right font-bold text-[#532F0E] dark:text-[#FBF1E8]"
                    />
                  </label>
                  <label className="flex items-center gap-1">
                    Buf
                    <input
                      type="number"
                      min={0}
                      value={m.buffer}
                      onChange={(e) =>
                        onUpdateMenuField(m.id, 'buffer', Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-[54px] h-[34px] px-2 rounded-[8px] bg-[#F5F5F5] dark:bg-[#261D18] border border-[#DFD8D8] dark:border-[#3E3129] text-right font-bold text-[#532F0E] dark:text-[#FBF1E8]"
                    />
                  </label>
                  <label className="flex items-center gap-1">
                    Rp
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={m.price || 0}
                      onChange={(e) =>
                        onUpdateMenuField(m.id, 'price', Math.max(0, Number(e.target.value) || 0))
                      }
                      className="w-[88px] h-[34px] px-2 rounded-[8px] bg-[#F5F5F5] dark:bg-[#261D18] border border-[#DFD8D8] dark:border-[#3E3129] text-right font-bold text-[#532F0E] dark:text-[#FBF1E8]"
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Activity History (moved from Menus) */}
      <div className="rounded-[24px] sm:rounded-[28px] bg-[#F5F5F5] dark:bg-[#261D18] border border-[#EFECEC] dark:border-[#3E3129] p-5 sm:p-7 flex flex-col gap-4">
        <div>
          <h3 className="text-[20px] sm:text-[24px] font-bold text-[#532F0E] dark:text-[#FBF1E8]">
            Activity History
          </h3>
          <p className="text-[14px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5">
            Catatan append-only untuk setiap perubahan stok, menu, dan persetujuan PO.
          </p>
        </div>
        {auditLog.length === 0 ? (
          <p className="text-[14px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60 py-2">
            Belum ada aktivitas tercatat.
          </p>
        ) : (
          <div className="rounded-[18px] bg-white dark:bg-[#1A1410] border border-[#E7E2E2] dark:border-[#3E3129] divide-y divide-[#EFECEC] dark:divide-[#2E241E] max-h-[300px] overflow-y-auto">
            {auditLog.map((entry) => (
              <div key={entry.id} className="px-4 py-3 flex items-center justify-between gap-4">
                <span className="text-[14px] text-[#532F0E] dark:text-[#FBF1E8]">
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
    </section>
  );
}
