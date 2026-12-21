import React, { useMemo, useState } from 'react';
import Header from './components/Header';
import StockCard from './components/StockCard';
import StockAdjustModal from './components/StockAdjustModal';
import ProfileModal from './components/ProfileModal';
import QuotaPanel from './components/QuotaPanel';
import {
  INITIAL_INVENTORY,
  OUTLET_META,
  estimateDaysLeft,
  formatQty,
  formatRupiah,
  getStockLevel,
} from './data/inventory';

export default function App() {
  const [activeTab, setActiveTab] = useState('stocks');
  const [categories, setCategories] = useState(INITIAL_INVENTORY);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [requests, setRequests] = useState([]);
  const [toast, setToast] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [role, setRole] = useState('owner');
  const [onlineEnabled, setOnlineEnabled] = useState(true);
  const [trustProgress, setTrustProgress] = useState(OUTLET_META.trustProgress);
  const [sheetFilter, setSheetFilter] = useState('all');
  const [sheetSearch, setSheetSearch] = useState('');
  const [quotaMenus, setQuotaMenus] = useState([
    {
      id: 'es-kopi-susu',
      name: 'Es Kopi Susu',
      ingredient: 'Rich Milk 1L & Timeless',
      portions: 24,
      buffer: 5,
      onlineQuota: 10,
    },
    {
      id: 'oat-latte',
      name: 'Oat Latte',
      ingredient: 'Oat Milk 1L & Watermelon Candy',
      portions: 9,
      buffer: 5,
      onlineQuota: 8,
    },
  ]);
  const [auditLog, setAuditLog] = useState([
    { id: 'init-1', text: 'System synced with GoBiz & WhatsApp Cloud API', time: '07:30' },
  ]);
  const kasbon = useMemo(
    () => [
      { id: 'kb-1', name: 'Pak Budi', due: 'Jatuh tempo besok', amount: 15000 },
      { id: 'kb-2', name: 'Bu Rina', due: 'Jatuh tempo Jumat', amount: 42000 },
    ],
    []
  );

  const isOwner = role === 'owner';

  const allItems = useMemo(
    () => categories.flatMap((cat) => cat.items.map((item) => ({ ...item, category: cat.title }))),
    [categories]
  );

  const selectedItem = useMemo(
    () => allItems.find((i) => i.id === selectedItemId) ?? null,
    [allItems, selectedItemId]
  );

  const criticalCount = useMemo(
    () => allItems.filter((i) => getStockLevel(i) === 'critical').length,
    [allItems]
  );

  const warningCount = useMemo(
    () => allItems.filter((i) => getStockLevel(i) === 'warning').length,
    [allItems]
  );

  const requestTotal = useMemo(
    () => requests.reduce((sum, r) => sum + (r.unitCost || 0) * r.qty, 0),
    [requests]
  );

  const filteredSheetItems = useMemo(() => {
    const q = sheetSearch.trim().toLowerCase();
    return allItems.filter((item) => {
      const level = getStockLevel(item);
      if (sheetFilter !== 'all' && level !== sheetFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        (item.supplier || '').toLowerCase().includes(q)
      );
    });
  }, [allItems, sheetFilter, sheetSearch]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }

  function addLog(text) {
    const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setAuditLog((prev) => [{ id: `${Date.now()}-${Math.random()}`, text, time }, ...prev]);
  }

  function handleBufferChange(menuId, buffer) {
    setQuotaMenus((prev) => prev.map((m) => (m.id === menuId ? { ...m, buffer } : m)));
  }

  function handleSimulateOrder(menuId, action) {
    const target = quotaMenus.find((m) => m.id === menuId);
    if (!target) return;
    let msg = '';
    setQuotaMenus((prev) =>
      prev.map((m) => {
        if (m.id !== menuId) return m;
        if (action === 'gofood') {
          msg = `Pesanan GoFood: 1 ${m.name}`;
          return { ...m, portions: Math.max(0, m.portions - 1), onlineQuota: Math.max(0, m.onlineQuota - 1) };
        }
        if (action === 'dinein') {
          msg = `Penjualan dine-in: 1 ${m.name}`;
          return { ...m, portions: Math.max(0, m.portions - 1) };
        }
        msg = `Sisa kuota ${m.name} dilepas ke online`;
        return { ...m, onlineQuota: 99 };
      })
    );
    if (msg) {
      addLog(msg);
      showToast(msg);
    }
  }

  function handleAdjust(itemId, delta) {
    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        items: cat.items.map((item) =>
          item.id === itemId
            ? { ...item, quantity: Math.max(0, Math.round((item.quantity + delta) * 100) / 100) }
            : item
        ),
      }))
    );
  }

  function handleRequestRestock(item) {
    const cleanName = item.name.replace('\n', ' ');
    setRequests((prev) => {
      if (prev.some((r) => r.id === item.id)) return prev;
      return [
        ...prev,
        {
          id: item.id,
          name: cleanName,
          brand: item.brand,
          supplier: item.supplier || 'Preferred Supplier',
          qty: 4,
          unit: item.unit,
          unitCost: item.unitCost || 25000,
        },
      ];
    });
    showToast(`Drafted restock PO for ${cleanName}`);
  }

  function handleAutoDraftLowStock() {
    const lowItems = allItems.filter((i) => getStockLevel(i) !== 'normal');
    if (lowItems.length === 0) {
      showToast('All stock levels are healthy!');
      return;
    }
    setRequests((prev) => {
      const existingIds = new Set(prev.map((r) => r.id));
      const additions = lowItems
        .filter((i) => !existingIds.has(i.id))
        .map((i) => ({
          id: i.id,
          name: i.name.replace('\n', ' '),
          brand: i.brand,
          supplier: i.supplier || 'Preferred Supplier',
          qty: getStockLevel(i) === 'critical' ? 6 : 4,
          unit: i.unit,
          unitCost: i.unitCost || 25000,
        }));
      return [...prev, ...additions];
    });
    showToast(`Drafted ${lowItems.length} low-stock PO item(s)`);
  }

  function handleApproveRequest(req) {
    if (!isOwner) {
      showToast('Only Pemilik can approve Tier 2 POs (RBAC)');
      return;
    }
    setRequests((p) => p.filter((r) => r.id !== req.id));
    setTrustProgress((t) => Math.min(10, t + 1));
    addLog(`PO approved & sent to ${req.supplier}: ${req.name}`);
    showToast(`PO sent to ${req.supplier} via WhatsApp`);
  }

  return (
    <div className="min-h-screen bg-white flex flex-col max-w-[1440px] mx-auto">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        requestCount={requests.length}
        onProfileClick={() => setProfileOpen(true)}
      />

      <main className="flex-1 px-6 sm:px-12 pb-12 pt-4 flex flex-col gap-[36px]">
        {activeTab === 'stocks' && (
          <>
            {/* Hero Alert Banner (mixed from Asisten Operasional) */}
            {criticalCount > 0 && (
              <section className="rounded-[28px] bg-gradient-to-r from-[#F96666] to-[#F9AD66] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-[28px] sm:text-[34px] font-bold text-white leading-tight">
                    Rich Milk 1L diperkirakan habis dalam ~1 hari.
                  </h2>
                  <p className="text-[16px] text-white/90 mt-1 max-w-[580px]">
                    Keyakinan sedang. Siapkan draf PO sadar kas sebelum stok menyentuh buffer GoFood.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleAutoDraftLowStock();
                    setActiveTab('request');
                  }}
                  className="h-[46px] px-6 rounded-[120px] bg-white text-[#532F0E] text-[16px] font-bold cursor-pointer hover:bg-[#FFF6EF] transition-colors shrink-0"
                >
                  Tinjau draf pesanan
                </button>
              </section>
            )}

            {/* Compact Operational Snapshot */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-[24px] bg-[#F5F5F5] px-5 py-4">
                <p className="text-[13px] uppercase tracking-wider text-[#532F0E]/60 font-bold">
                  Stock Health
                </p>
                <p className="text-[28px] font-bold text-[#532F0E] leading-tight mt-1">
                  {criticalCount} low · {warningCount} warn
                </p>
                <p className="text-[13px] text-[#532F0E]/70 mt-0.5">
                  Across {allItems.length} tracked SKUs
                </p>
              </div>

              <div className="rounded-[24px] bg-[#F9AD66]/20 px-5 py-4">
                <p className="text-[13px] uppercase tracking-wider text-[#532F0E]/60 font-bold">
                  Channel Buffer
                </p>
                <p className="text-[28px] font-bold text-[#532F0E] leading-tight mt-1">
                  {onlineEnabled ? 'Protected' : 'Paused'}
                </p>
                <p className="text-[13px] text-[#532F0E]/70 mt-0.5">
                  Dine-in {OUTLET_META.dineInShare}% · GoFood {OUTLET_META.onlineShare}%
                </p>
              </div>

              {isOwner ? (
                <div className="rounded-[24px] bg-[#F5F5F5] px-5 py-4">
                  <p className="text-[13px] uppercase tracking-wider text-[#532F0E]/60 font-bold">
                    Kas Tersedia
                  </p>
                  <p className="text-[28px] font-bold text-[#532F0E] leading-tight mt-1">
                    {formatRupiah(OUTLET_META.cashAvailable)}
                  </p>
                  <p className="text-[13px] text-[#532F0E]/70 mt-0.5">
                    After {formatRupiah(OUTLET_META.dueSoon)} due ≤ H+3
                  </p>
                </div>
              ) : (
                <div className="rounded-[24px] bg-[#F5F5F5] px-5 py-4">
                  <p className="text-[13px] uppercase tracking-wider text-[#532F0E]/60 font-bold">
                    Role Access
                  </p>
                  <p className="text-[28px] font-bold text-[#532F0E] leading-tight mt-1">
                    Karyawan
                  </p>
                  <p className="text-[13px] text-[#532F0E]/70 mt-0.5">
                    Cash & margin hidden by RBAC
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('request')}
                className="rounded-[24px] bg-[#F96666] px-5 py-4 text-left cursor-pointer hover:bg-[#f05252] transition-colors"
              >
                <p className="text-[13px] uppercase tracking-wider text-white/80 font-bold">
                  Approval Queue
                </p>
                <p className="text-[28px] font-bold text-white leading-tight mt-1">
                  {requests.length} draft PO
                </p>
                <p className="text-[13px] text-white/85 mt-0.5">
                  Tap to review & send via WA →
                </p>
              </button>
            </section>

            {categories.map((cat) => (
              <section key={cat.id} className="flex flex-col">
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <div>
                    <h2 className="text-[48px] font-bold leading-none text-black">{cat.title}</h2>
                    <p className="text-[16px] text-[#532F0E]/65 mt-1">{cat.subtitle}</p>
                  </div>
                  <span className="text-[14px] font-bold text-[#532F0E]/60 shrink-0">
                    {cat.items.length} items
                  </span>
                </div>
                <div className="no-scrollbar flex items-center gap-[36px] overflow-x-auto pb-2 -mr-6 sm:-mr-12 pr-6 sm:pr-12">
                  {cat.items.map((item) => (
                    <StockCard
                      key={item.id}
                      item={item}
                      cardWidth={cat.cardWidth}
                      onSelect={(it) => setSelectedItemId(it.id)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </>
        )}

        {activeTab === 'quota' && (
          <QuotaPanel
            menus={quotaMenus}
            onBufferChange={handleBufferChange}
            onSimulateOrder={handleSimulateOrder}
            auditLog={auditLog}
            kasbon={kasbon}
            isOwner={isOwner}
          />
        )}

        {activeTab === 'request' && (
          <section className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-[48px] font-bold leading-none text-black">Requests</h2>
                <p className="text-[18px] text-[#532F0E]/70 mt-2">
                  Cash-aware Purchase Order drafts waiting for Tier 2 approval before sending via WhatsApp.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAutoDraftLowStock}
                className="h-[46px] px-6 rounded-[120px] bg-[#F9AD66]/35 text-[#532F0E] text-[16px] font-bold cursor-pointer hover:bg-[#F9AD66]/55 transition-colors"
              >
                + Auto-draft low stock
              </button>
            </div>

            {isOwner && requests.length > 0 && (
              <div className="rounded-[24px] bg-[#F9AD66]/20 border border-[#F9AD66]/40 px-6 py-4 flex flex-wrap items-center justify-between gap-4 max-w-[760px]">
                <div>
                  <p className="text-[14px] uppercase tracking-wider text-[#532F0E]/65 font-bold">
                    Estimated PO Impact
                  </p>
                  <p className="text-[24px] font-bold text-[#532F0E]">
                    {formatRupiah(requestTotal)}{' '}
                    <span className="text-[16px] font-normal text-[#532F0E]/70">
                      of {formatRupiah(OUTLET_META.cashAvailable)} available
                    </span>
                  </p>
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-white text-[#532F0E] text-[14px] font-bold">
                  {requestTotal <= OUTLET_META.cashAvailable ? 'Safe within cash' : 'Exceeds cash buffer'}
                </span>
              </div>
            )}

            {requests.length === 0 ? (
              <div className="rounded-[24px] bg-[#F5F5F5] p-8 text-[#532F0E] max-w-[760px]">
                <p className="text-[24px] font-bold">No draft POs in queue.</p>
                <p className="text-[18px] opacity-75 mt-1">
                  Tap any item in <span className="font-bold">stocks</span> or click{' '}
                  <span className="font-bold">Auto-draft low stock</span> to build a cash-aware restock plan.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4 max-w-[760px]">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-[24px] bg-[#F5F5F5] px-6 py-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-[24px] font-bold text-[#532F0E]">{req.name}</h3>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F8C465] text-[#532F0E]">
                          Tier 2
                        </span>
                      </div>
                      <p className="text-[16px] text-[#532F0E]/75">
                        {req.brand} · {req.supplier}
                      </p>
                      <details className="mt-2 text-[14px] text-[#532F0E]/80">
                        <summary className="cursor-pointer font-bold text-[#F96666]">
                          Kenapa?
                        </summary>
                        <p className="mt-1 max-w-[420px] leading-relaxed">
                          Diprioritaskan karena menopang menu utama. {req.supplier} memiliki
                          reliabilitas pengiriman tertinggi dibanding opsi termurah. Memerlukan
                          persetujuan Tier 2 sebelum dikirim via WhatsApp.
                        </p>
                      </details>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right mr-2">
                        <p className="text-[20px] font-bold text-[#532F0E]">
                          +{req.qty} {req.unit}
                        </p>
                        {isOwner && (
                          <p className="text-[13px] text-[#532F0E]/70">
                            {formatRupiah((req.unitCost || 0) * req.qty)}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleApproveRequest(req)}
                        className={`px-5 py-2 rounded-[120px] text-[15px] font-bold cursor-pointer transition-colors ${
                          isOwner
                            ? 'bg-[#F96666] text-white hover:bg-[#f05252]'
                            : 'bg-[#D2CCCC] text-[#532F0E]/70'
                        }`}
                      >
                        Approve & Send
                      </button>
                      <button
                        type="button"
                        onClick={() => setRequests((p) => p.filter((r) => r.id !== req.id))}
                        className="px-3.5 py-2 rounded-[120px] bg-white text-[#532F0E]/70 text-[14px] cursor-pointer hover:bg-[#EAEAEA]"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'sheets' && (
          <section className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-[48px] font-bold leading-none text-black">Sheets</h2>
                <p className="text-[18px] text-[#532F0E]/70 mt-2">
                  Live inventory ledger, forecast runout, supplier mapping, and GoFood safety buffers.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  value={sheetSearch}
                  onChange={(e) => setSheetSearch(e.target.value)}
                  placeholder="Search item or supplier..."
                  className="h-[42px] px-4 rounded-[120px] border border-[#D2CCCC] text-[15px] text-[#532F0E] focus:outline-none focus:border-[#F96666]"
                />
                {['all', 'critical', 'warning', 'normal'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setSheetFilter(f)}
                    className={`h-[42px] px-4 rounded-[120px] text-[14px] font-bold capitalize cursor-pointer transition-colors ${
                      sheetFilter === f
                        ? 'bg-[#F96666] text-white'
                        : 'bg-[#F5F5F5] text-[#532F0E]/80 hover:bg-[#EAEAEA]'
                    }`}
                  >
                    {f === 'critical' ? 'Low' : f === 'normal' ? 'OK' : f}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-[24px] border border-[#EAE6E6] overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[760px]">
                <thead className="bg-[#F9AD66]/35 text-[#532F0E]">
                  <tr>
                    <th className="py-4 px-6 text-[18px] font-bold">Item</th>
                    <th className="py-4 px-6 text-[18px] font-bold">Supplier</th>
                    <th className="py-4 px-6 text-[18px] font-bold">Stock</th>
                    <th className="py-4 px-6 text-[18px] font-bold">Forecast</th>
                    <th className="py-4 px-6 text-[18px] font-bold">Online Buffer</th>
                    <th className="py-4 px-6 text-[18px] font-bold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSheetItems.map((item) => {
                    const level = getStockLevel(item);
                    return (
                      <tr key={item.id} className="border-t border-[#EFECEC]">
                        <td className="py-3.5 px-6">
                          <p className="text-[19px] font-bold text-[#532F0E]">
                            {item.name.replace('\n', ' ')}
                          </p>
                          <p className="text-[13px] text-[#532F0E]/65">
                            {item.brand} · {item.category}
                          </p>
                        </td>
                        <td className="py-3.5 px-6 text-[16px] text-[#532F0E]/85">
                          {item.supplier || '—'}
                        </td>
                        <td className="py-3.5 px-6 text-[17px] font-bold text-[#532F0E]">
                          ~{formatQty(item.quantity)} {item.unit}
                        </td>
                        <td className="py-3.5 px-6 text-[16px] text-[#532F0E]/80">
                          {estimateDaysLeft(item)}
                        </td>
                        <td className="py-3.5 px-6 text-[16px] text-[#532F0E]/80">
                          Hold {item.onlineBuffer ?? 2} {item.unit}
                        </td>
                        <td className="py-3.5 px-6">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-[13px] font-bold ${
                              level === 'critical'
                                ? 'bg-[#F96666] text-white'
                                : level === 'warning'
                                ? 'bg-[#F8C465] text-[#532F0E]'
                                : 'bg-[#F5F5F5] text-[#532F0E]'
                            }`}
                          >
                            {level === 'critical' ? 'Low' : level === 'warning' ? 'Warning' : 'OK'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      <StockAdjustModal
        item={selectedItem}
        onClose={() => setSelectedItemId(null)}
        onAdjust={handleAdjust}
        onRequestRestock={handleRequestRestock}
      />

      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        role={role}
        onRoleChange={setRole}
        onlineEnabled={onlineEnabled}
        onToggleOnline={() => setOnlineEnabled((v) => !v)}
        trustProgress={trustProgress}
        poLimit={OUTLET_META.poLimit}
        onShowToast={showToast}
      />

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-[120px] bg-[#532F0E] text-white text-[16px] shadow-lg z-50">
          {toast}
        </div>
      )}
    </div>
  );
}
