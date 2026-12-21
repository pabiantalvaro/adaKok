import React, { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import StockCard from './components/StockCard';
import StockAdjustModal from './components/StockAdjustModal';
import QuotaPanel from './components/QuotaPanel';
import AccountPage from './components/AccountPage';
import SettingsPage from './components/SettingsPage';
import AddItemModal from './components/AddItemModal';
import MenuEditModal from './components/MenuEditModal';
import seedData from './data/andbrewSeed.json';
import {
  HOURLY_PULSE,
  INITIAL_AUDIT_LOG,
  INITIAL_BRAND,
  INITIAL_INVENTORY,
  INITIAL_KASBON,
  INITIAL_MENUS,
  OUTLET_META,
  estimateDaysLeft,
  formatQty,
  formatRupiah,
  getStockLevel,
} from './data/inventory';

const STORAGE_KEY = 'adakok_db_v2';

function deepClone(data) {
  return JSON.parse(JSON.stringify(data));
}

function loadSavedDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function App() {
  const [saved] = useState(() => loadSavedDb());
  const [activeTab, setActiveTab] = useState('stocks');
  const [theme, setTheme] = useState(() => saved?.theme ?? 'system');
  const [brand, setBrand] = useState(() => saved?.brand ?? deepClone(seedData.brand ?? INITIAL_BRAND));
  const [categories, setCategories] = useState(() => saved?.categories ?? deepClone(seedData.categories ?? INITIAL_INVENTORY));
  const [menus, setMenus] = useState(() => saved?.menus ?? deepClone(seedData.menus ?? INITIAL_MENUS));
  const [kasbon, setKasbon] = useState(() => saved?.kasbon ?? deepClone(seedData.kasbon ?? INITIAL_KASBON));
  const [cashAvailable, setCashAvailable] = useState(() => saved?.cashAvailable ?? seedData.cashAvailable ?? OUTLET_META.cashAvailable);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [selectedMenuId, setSelectedMenuId] = useState(null);
  const [addMode, setAddMode] = useState(null);
  const [requests, setRequests] = useState(() => saved?.requests ?? []);
  const [toast, setToast] = useState(null);
  const [role, setRole] = useState(() => saved?.role ?? 'owner');
  const [onlineEnabled, setOnlineEnabled] = useState(() => saved?.onlineEnabled ?? true);
  const [trustProgress, setTrustProgress] = useState(() => saved?.trustProgress ?? OUTLET_META.trustProgress);

  // Stocks search / filter / sort
  const [stockSearch, setStockSearch] = useState('');
  const [stockStatusFilter, setStockStatusFilter] = useState('all');
  const [stockSort, setStockSort] = useState('default');

  // Sheets search / filter / sort
  const [sheetFilter, setSheetFilter] = useState('all');
  const [sheetSearch, setSheetSearch] = useState('');
  const [sheetSort, setSheetSort] = useState('default');

  const [auditLog, setAuditLog] = useState(() => saved?.auditLog ?? deepClone(INITIAL_AUDIT_LOG));

  const isOwner = role === 'owner';

  // Auto-save entire state as JSON in localStorage
  useEffect(() => {
    try {
      const payload = {
        theme,
        brand,
        categories,
        menus,
        kasbon,
        cashAvailable,
        requests,
        role,
        onlineEnabled,
        trustProgress,
        auditLog,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota errors (e.g. very large uploaded base64 images)
    }
  }, [
    theme,
    brand,
    categories,
    menus,
    kasbon,
    cashAvailable,
    requests,
    role,
    onlineEnabled,
    trustProgress,
    auditLog,
  ]);

  // Apply light/dark/system theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    function apply() {
      const shouldDark = theme === 'dark' || (theme === 'system' && mq.matches);
      root.classList.toggle('dark', shouldDark);
    }

    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  const allItems = useMemo(
    () => categories.flatMap((cat) => cat.items.map((item) => ({ ...item, category: cat.title }))),
    [categories]
  );

  const selectedItem = useMemo(
    () => allItems.find((i) => i.id === selectedItemId) ?? null,
    [allItems, selectedItemId]
  );

  const selectedMenu = useMemo(
    () => menus.find((m) => m.id === selectedMenuId) ?? null,
    [menus, selectedMenuId]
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

  const filteredCategories = useMemo(() => {
    const q = stockSearch.trim().toLowerCase();
    return categories
      .map((cat) => {
        let items = cat.items.filter((item) => {
          const level = getStockLevel(item);
          if (stockStatusFilter !== 'all' && level !== stockStatusFilter) return false;
          if (!q) return true;
          return (
            item.name.toLowerCase().includes(q) ||
            item.brand.toLowerCase().includes(q) ||
            (item.supplier || '').toLowerCase().includes(q) ||
            cat.title.toLowerCase().includes(q)
          );
        });
        if (stockSort === 'name') {
          items = [...items].sort((a, b) => a.name.localeCompare(b.name));
        } else if (stockSort === 'qty-asc') {
          items = [...items].sort((a, b) => a.quantity - b.quantity);
        } else if (stockSort === 'qty-desc') {
          items = [...items].sort((a, b) => b.quantity - a.quantity);
        }
        return { ...cat, items };
      })
      .filter((cat) => cat.items.length > 0);
  }, [categories, stockSearch, stockStatusFilter, stockSort]);

  const filteredSheetItems = useMemo(() => {
    const q = sheetSearch.trim().toLowerCase();
    const list = allItems.filter((item) => {
      const level = getStockLevel(item);
      if (sheetFilter !== 'all' && level !== sheetFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        (item.supplier || '').toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
    if (sheetSort === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sheetSort === 'qty-asc') {
      return [...list].sort((a, b) => a.quantity - b.quantity);
    }
    if (sheetSort === 'qty-desc') {
      return [...list].sort((a, b) => b.quantity - a.quantity);
    }
    if (sheetSort === 'runout') {
      return [...list].sort(
        (a, b) => a.quantity / (a.dailyUsage || 1) - b.quantity / (b.dailyUsage || 1)
      );
    }
    return list;
  }, [allItems, sheetFilter, sheetSearch, sheetSort]);

  const maxPulse = useMemo(
    () => Math.max(...HOURLY_PULSE.map((p) => p.dineIn + p.online)),
    []
  );

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }

  function addLog(text) {
    const time = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setAuditLog((prev) => [{ id: `${Date.now()}-${Math.random()}`, text, time }, ...prev]);
  }

  function handleBufferChange(menuId, buffer) {
    setMenus((prev) => prev.map((m) => (m.id === menuId ? { ...m, buffer } : m)));
  }

  function handleUpdateMenuField(menuId, field, value) {
    setMenus((prev) => prev.map((m) => (m.id === menuId ? { ...m, [field]: value } : m)));
  }

  function handleSimulateOrder(menuId, action) {
    const target = menus.find((m) => m.id === menuId);
    if (!target) return;
    let msg = '';
    setMenus((prev) =>
      prev.map((m) => {
        if (m.id !== menuId) return m;
        if (action === 'gofood') {
          msg = `Pesanan GoFood: 1 ${m.name}`;
          return {
            ...m,
            portions: Math.max(0, m.portions - 1),
            onlineQuota: Math.max(0, m.onlineQuota - 1),
          };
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

  function handleSetStockQty(itemId, qty) {
    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        items: cat.items.map((item) => (item.id === itemId ? { ...item, quantity: qty } : item)),
      }))
    );
  }

  function handleAddStock(categoryId, newItem) {
    setCategories((prev) =>
      prev.map((cat) =>
        cat.id === categoryId ? { ...cat, items: [...cat.items, newItem] } : cat
      )
    );
    addLog(`Added stock item: ${newItem.name}`);
    showToast(`Added ${newItem.name} to stocks`);
  }

  function handleAddMenu(newMenu) {
    setMenus((prev) => [newMenu, ...prev]);
    addLog(`Added menu item: ${newMenu.name} (${newMenu.category})`);
    showToast(`Added ${newMenu.name} to menus`);
  }

  function handleSaveMenu(updated) {
    setMenus((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    addLog(`Updated menu: ${updated.name}`);
    showToast(`Saved ${updated.name}`);
  }

  function handleDeleteMenu(menuId) {
    const target = menus.find((m) => m.id === menuId);
    setMenus((prev) => prev.filter((m) => m.id !== menuId));
    if (target) {
      addLog(`Deleted menu: ${target.name}`);
      showToast(`Deleted ${target.name}`);
    }
  }

  function handleUpdateKasbon(id, amount) {
    setKasbon((prev) => prev.map((k) => (k.id === id ? { ...k, amount } : k)));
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
    addLog(`PO approved & sent to ${req.supplier}: ${req.name} (+${req.qty} ${req.unit})`);
    showToast(`PO sent to ${req.supplier} via WhatsApp`);
  }

  function handleUpdateRequestQty(reqId, nextQty) {
    const safeQty = Math.max(0.5, Math.round(nextQty * 100) / 100);
    setRequests((prev) =>
      prev.map((r) => (r.id === reqId ? { ...r, qty: safeQty } : r))
    );
  }

  function handleResetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    setBrand(deepClone(seedData.brand ?? INITIAL_BRAND));
    setCategories(deepClone(seedData.categories ?? INITIAL_INVENTORY));
    setMenus(deepClone(seedData.menus ?? INITIAL_MENUS));
    setKasbon(deepClone(seedData.kasbon ?? INITIAL_KASBON));
    setCashAvailable(seedData.cashAvailable ?? OUTLET_META.cashAvailable);
    setRequests(deepClone(seedData.requests ?? []));
    setTrustProgress(seedData.trustProgress ?? OUTLET_META.trustProgress);
    setOnlineEnabled(seedData.onlineEnabled ?? true);
    setAuditLog(deepClone(seedData.auditLog ?? INITIAL_AUDIT_LOG));
    setRole(seedData.role ?? 'owner');
    showToast('Demo data reset to andbrew defaults');
  }

  function handleExportJson() {
    const payload = {
      theme,
      brand,
      categories,
      menus,
      kasbon,
      cashAvailable,
      requests,
      role,
      onlineEnabled,
      trustProgress,
      auditLog,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `adakok-${(brand.brandName || 'data').toLowerCase().replace(/\s+/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported database as JSON');
  }

  function handleImportJson(jsonData) {
    if (!jsonData || typeof jsonData !== 'object') {
      showToast('Invalid JSON file');
      return;
    }
    if (jsonData.theme) setTheme(jsonData.theme);
    if (jsonData.brand) setBrand(jsonData.brand);
    if (Array.isArray(jsonData.categories)) setCategories(jsonData.categories);
    if (Array.isArray(jsonData.menus)) setMenus(jsonData.menus);
    if (Array.isArray(jsonData.kasbon)) setKasbon(jsonData.kasbon);
    if (typeof jsonData.cashAvailable === 'number') setCashAvailable(jsonData.cashAvailable);
    if (Array.isArray(jsonData.requests)) setRequests(jsonData.requests);
    if (jsonData.role) setRole(jsonData.role);
    if (typeof jsonData.onlineEnabled === 'boolean') setOnlineEnabled(jsonData.onlineEnabled);
    if (typeof jsonData.trustProgress === 'number') setTrustProgress(jsonData.trustProgress);
    if (Array.isArray(jsonData.auditLog)) setAuditLog(jsonData.auditLog);
    const stockCount = Array.isArray(jsonData.categories)
      ? jsonData.categories.reduce((sum, c) => sum + (c.items?.length || 0), 0)
      : allItems.length;
    const menuCount = Array.isArray(jsonData.menus) ? jsonData.menus.length : menus.length;
    addLog(`Imported JSON: ${stockCount} stocks & ${menuCount} menus`);
    setActiveTab('stocks');
    showToast(`Imported ${stockCount} stocks & ${menuCount} menus`);
  }

  function handleHeaderAdd() {
    if (!isOwner) {
      showToast('Only Pemilik can add stocks or menus');
      return;
    }
    if (activeTab === 'stocks' || activeTab === 'menus') {
      setAddMode(activeTab);
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#FFFAF5] dark:bg-[#120D0A] text-[#23150C] dark:text-[#FBF1E8] transition-colors duration-200">
      <div className="min-h-screen flex flex-col max-w-[1440px] mx-auto">
        <Header
          activeTab={activeTab}
          onTabChange={setActiveTab}
          requestCount={requests.length}
          onAddClick={handleHeaderAdd}
          isOwner={isOwner}
        />

        <main className="flex-1 px-6 sm:px-10 pb-14 pt-3 flex flex-col gap-7">
          {activeTab === 'stocks' && (
            <>
              {/* Compact Operational Snapshot + Hourly Pulse */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-[22px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] px-5 py-4 card-elevated">
                  <p className="text-[11px] uppercase tracking-wider text-[#532F0E]/60 dark:text-[#F2DEC9]/60 font-bold">
                    Stock Health
                  </p>
                  <p className="text-[22px] font-extrabold text-[#23150C] dark:text-[#FBF1E8] leading-tight mt-1 tabular-nums">
                    {criticalCount} low · {warningCount} warn
                  </p>
                  <p className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/60 mt-0.5 tabular-nums">
                    Across {allItems.length} tracked SKUs
                  </p>
                </div>

                {/* Daily Rhythm Pulse Strip */}
                <div className="rounded-[22px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] px-5 py-4 card-elevated flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] uppercase tracking-wider text-[#532F0E]/60 dark:text-[#F9AD66]/80 font-bold">
                      Daily Pulse
                    </p>
                    <span className="text-[11px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60 tabular-nums">
                      {onlineEnabled ? 'Protected' : 'Paused'}
                    </span>
                  </div>
                  <div className="flex items-end gap-1.5 h-[36px] mt-2">
                    {HOURLY_PULSE.map((p) => {
                      const totalH = ((p.dineIn + p.online) / maxPulse) * 100;
                      const onlinePct = (p.online / (p.dineIn + p.online)) * 100;
                      return (
                        <div
                          key={p.hour}
                          title={`${p.hour}:00 — Dine-in ${p.dineIn}, GoFood ${p.online}`}
                          className="flex-1 flex flex-col justify-end rounded-sm overflow-hidden bg-[#FAF4EE] dark:bg-[#2B211B] h-full"
                        >
                          <div
                            className="w-full flex flex-col justify-end rounded-sm overflow-hidden"
                            style={{ height: `${totalH}%` }}
                          >
                            <div
                              className="w-full bg-[#F96666]"
                              style={{ height: `${onlinePct}%` }}
                            />
                            <div
                              className="w-full bg-[#F9AD66]"
                              style={{ height: `${100 - onlinePct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60 mt-1 tabular-nums">
                    Dine-in {OUTLET_META.dineInShare}% · GoFood {OUTLET_META.onlineShare}%
                  </p>
                </div>

                {isOwner ? (
                  <div className="rounded-[22px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] px-5 py-4 card-elevated">
                    <p className="text-[11px] uppercase tracking-wider text-[#532F0E]/60 dark:text-[#F2DEC9]/60 font-bold">
                      Kas Tersedia
                    </p>
                    <p className="text-[22px] font-extrabold text-[#23150C] dark:text-[#FBF1E8] leading-tight mt-1 tabular-nums">
                      {formatRupiah(cashAvailable)}
                    </p>
                    <p className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/60 mt-0.5 tabular-nums">
                      After {formatRupiah(OUTLET_META.dueSoon)} due ≤ H+3
                    </p>
                  </div>
                ) : (
                  <div className="rounded-[22px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] px-5 py-4 card-elevated">
                    <p className="text-[11px] uppercase tracking-wider text-[#532F0E]/60 dark:text-[#F2DEC9]/60 font-bold">
                      Role Access
                    </p>
                    <p className="text-[22px] font-extrabold text-[#23150C] dark:text-[#FBF1E8] leading-tight mt-1">
                      Karyawan
                    </p>
                    <p className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/60 mt-0.5">
                      Cash & margin hidden by RBAC
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTab('request')}
                  className="rounded-[22px] bg-[#F96666] px-5 py-4 text-left cursor-pointer hover:bg-[#f05252] transition-colors card-elevated"
                >
                  <p className="text-[11px] uppercase tracking-wider text-white/80 font-bold">
                    Approval Queue
                  </p>
                  <p className="text-[22px] font-extrabold text-white leading-tight mt-1 tabular-nums">
                    {requests.length} draft PO
                  </p>
                  <p className="text-[12px] text-white/85 mt-0.5">
                    Tap to review & send via WA →
                  </p>
                </button>
              </section>

              {/* Stocks Search, Filter & Sort Toolbar */}
              <section className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px] max-w-[320px]">
                  <input
                    type="search"
                    value={stockSearch}
                    onChange={(e) => setStockSearch(e.target.value)}
                    placeholder="Search stock, brand, supplier..."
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

                {['all', 'critical', 'warning', 'normal'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setStockStatusFilter(f)}
                    className={`h-[40px] px-3.5 rounded-[120px] text-[13px] font-bold capitalize cursor-pointer transition-colors ${
                      stockStatusFilter === f
                        ? 'bg-[#F96666] text-white'
                        : 'bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[#532F0E]/80 dark:text-[#F2DEC9]/80 hover:border-[#F96666]'
                    }`}
                  >
                    {f === 'critical' ? 'Low' : f === 'normal' ? 'OK' : f}
                  </button>
                ))}

                <select
                  value={stockSort}
                  onChange={(e) => setStockSort(e.target.value)}
                  aria-label="Sort stocks"
                  className="h-[40px] px-4 rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[13px] font-bold text-[#532F0E] dark:text-[#FBF1E8] cursor-pointer focus:outline-none focus:border-[#F96666] ml-auto"
                >
                  <option value="default">Sort: Category order</option>
                  <option value="name">Sort: Name (A–Z)</option>
                  <option value="qty-asc">Sort: Lowest qty</option>
                  <option value="qty-desc">Sort: Highest qty</option>
                </select>
              </section>

              {filteredCategories.length === 0 ? (
                <div className="rounded-[24px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-8 text-[#532F0E] dark:text-[#FBF1E8]">
                  <p className="text-[18px] font-bold">No matching stock items.</p>
                  <p className="text-[14px] opacity-70 mt-1">
                    Try clearing your search or status filter.
                  </p>
                </div>
              ) : (
                filteredCategories.map((cat) => (
                  <section key={cat.id} className="flex flex-col">
                    <div className="flex items-baseline justify-between gap-4 mb-1.5">
                      <div>
                        <h2 className="font-display text-[36px] font-bold leading-tight text-[#23150C] dark:text-[#FBF1E8]">
                          {cat.title}
                        </h2>
                        <p className="text-[14px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65 mt-0.5">
                          {cat.subtitle}
                        </p>
                      </div>
                      <span className="text-[13px] font-bold text-[#532F0E]/55 dark:text-[#F2DEC9]/55 shrink-0 tabular-nums">
                        {cat.items.length} items
                      </span>
                    </div>
                    <div className="no-scrollbar flex items-center gap-[32px] overflow-x-auto pb-2 -mr-6 sm:-mr-10 pr-6 sm:pr-10">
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
                ))
              )}
            </>
          )}

          {activeTab === 'menus' && (
            <QuotaPanel
              menus={menus}
              allItems={allItems}
              brandName={brand.brandName}
              onBufferChange={handleBufferChange}
              onSimulateOrder={handleSimulateOrder}
              onSelectMenu={(m) => setSelectedMenuId(m.id)}
              auditLog={auditLog}
              kasbon={kasbon}
              isOwner={isOwner}
            />
          )}

          {activeTab === 'request' && (
            <section className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-[36px] font-bold leading-tight text-[#23150C] dark:text-[#FBF1E8]">
                    Requests
                  </h2>
                  <p className="text-[15px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-1">
                    Cash-aware Purchase Order drafts waiting for Tier 2 approval before sending via
                    WhatsApp.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAutoDraftLowStock}
                  className="h-[42px] px-5 rounded-[120px] bg-[#F9AD66]/35 dark:bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#FBF1E8] text-[14px] font-bold cursor-pointer hover:bg-[#F9AD66]/55 transition-colors"
                >
                  + Auto-draft low stock
                </button>
              </div>

              {isOwner && requests.length > 0 && (
                <div className="rounded-[22px] bg-[#F9AD66]/20 dark:bg-[#31241B] border border-[#F9AD66]/40 px-6 py-4 flex flex-wrap items-center justify-between gap-4 max-w-[760px]">
                  <div>
                    <p className="text-[12px] uppercase tracking-wider text-[#532F0E]/65 dark:text-[#F9AD66]/80 font-bold">
                      Estimated PO Impact
                    </p>
                    <p className="text-[22px] font-extrabold text-[#23150C] dark:text-[#FBF1E8] tabular-nums">
                      {formatRupiah(requestTotal)}{' '}
                      <span className="text-[14px] font-normal text-[#532F0E]/70 dark:text-[#F2DEC9]/70">
                        of {formatRupiah(cashAvailable)} available
                      </span>
                    </p>
                  </div>
                  <span className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#16110E] text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold">
                    {requestTotal <= cashAvailable ? 'Safe within cash' : 'Exceeds cash buffer'}
                  </span>
                </div>
              )}

              {requests.length === 0 ? (
                <div className="rounded-[24px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-8 text-[#532F0E] dark:text-[#FBF1E8] max-w-[760px] card-elevated">
                  <p className="text-[20px] font-bold">No draft POs in queue.</p>
                  <p className="text-[15px] opacity-75 mt-1">
                    Tap any item in <span className="font-bold">stocks</span> or click{' '}
                    <span className="font-bold">Auto-draft low stock</span> to build a cash-aware
                    restock plan.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4 max-w-[760px]">
                  {requests.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-[24px] bg-white dark:bg-[#201813] px-6 py-5 flex flex-wrap items-center justify-between gap-4 border border-[#EFE6DE] dark:border-[#3A2E26] card-elevated"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-[20px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
                            {req.name}
                          </h3>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F8C465] text-[#532F0E]">
                            Tier 2
                          </span>
                        </div>
                        <p className="text-[14px] text-[#532F0E]/75 dark:text-[#F2DEC9]/70">
                          {req.brand} · {req.supplier}
                        </p>
                        <details className="mt-2 text-[13px] text-[#532F0E]/80 dark:text-[#F2DEC9]/75">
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
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex flex-col items-end gap-1 mr-1">
                          <div className="inline-flex items-center gap-1 rounded-[120px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#E5DAD0] dark:border-[#3E3129] p-1">
                            <button
                              type="button"
                              onClick={() => handleUpdateRequestQty(req.id, req.qty - 1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 rounded-full bg-white dark:bg-[#2B211B] text-[#532F0E] dark:text-[#FBF1E8] text-[16px] font-bold flex items-center justify-center cursor-pointer hover:bg-[#F9AD66]/30"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              min="0.5"
                              step="0.5"
                              value={req.qty}
                              onChange={(e) =>
                                handleUpdateRequestQty(req.id, Number(e.target.value) || 0.5)
                              }
                              aria-label={`Quantity for ${req.name}`}
                              className="w-[52px] text-center text-[15px] font-bold tabular-nums bg-transparent text-[#23150C] dark:text-[#FBF1E8] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleUpdateRequestQty(req.id, req.qty + 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 rounded-full bg-white dark:bg-[#2B211B] text-[#532F0E] dark:text-[#FBF1E8] text-[16px] font-bold flex items-center justify-center cursor-pointer hover:bg-[#F9AD66]/30"
                            >
                              +
                            </button>
                            <span className="text-[12px] font-semibold text-[#532F0E]/70 dark:text-[#F2DEC9]/70 pr-2">
                              {req.unit}
                            </span>
                          </div>
                          {isOwner && (
                            <p className="text-[12px] text-[#532F0E]/70 dark:text-[#F2DEC9]/65 tabular-nums pr-1">
                              {formatRupiah((req.unitCost || 0) * req.qty)}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApproveRequest(req)}
                          className={`px-4 py-2 rounded-[120px] text-[13px] font-bold cursor-pointer transition-colors ${
                            isOwner
                              ? 'bg-[#F96666] text-white hover:bg-[#f05252]'
                              : 'bg-[#D2CCCC] dark:bg-[#3E3129] text-[#532F0E]/70 dark:text-[#F2DEC9]/60'
                          }`}
                        >
                          Approve & Send
                        </button>
                        <button
                          type="button"
                          onClick={() => setRequests((p) => p.filter((r) => r.id !== req.id))}
                          className="px-3.5 py-2 rounded-[120px] bg-[#FAF4EE] dark:bg-[#2B211B] text-[#532F0E]/70 dark:text-[#F2DEC9]/80 text-[13px] cursor-pointer hover:bg-[#EAEAEA] dark:hover:bg-[#3E3129]"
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
            <section className="flex flex-col gap-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-[36px] font-bold leading-tight text-[#23150C] dark:text-[#FBF1E8]">
                    Sheets
                  </h2>
                  <p className="text-[15px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-1">
                    Live inventory ledger, forecast runout, supplier mapping, and GoFood safety
                    buffers.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px] max-w-[320px]">
                  <input
                    type="search"
                    value={sheetSearch}
                    onChange={(e) => setSheetSearch(e.target.value)}
                    placeholder="Search item, category, supplier..."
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

                {['all', 'critical', 'warning', 'normal'].map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setSheetFilter(f)}
                    className={`h-[40px] px-3.5 rounded-[120px] text-[13px] font-bold capitalize cursor-pointer transition-colors ${
                      sheetFilter === f
                        ? 'bg-[#F96666] text-white'
                        : 'bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[#532F0E]/80 dark:text-[#F2DEC9]/80 hover:border-[#F96666]'
                    }`}
                  >
                    {f === 'critical' ? 'Low' : f === 'normal' ? 'OK' : f}
                  </button>
                ))}

                <select
                  value={sheetSort}
                  onChange={(e) => setSheetSort(e.target.value)}
                  aria-label="Sort sheets"
                  className="h-[40px] px-4 rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[13px] font-bold text-[#532F0E] dark:text-[#FBF1E8] cursor-pointer focus:outline-none focus:border-[#F96666] ml-auto"
                >
                  <option value="default">Sort: Default</option>
                  <option value="name">Sort: Name (A–Z)</option>
                  <option value="qty-asc">Sort: Lowest stock</option>
                  <option value="qty-desc">Sort: Highest stock</option>
                  <option value="runout">Sort: Fastest runout</option>
                </select>
              </div>

              <div className="rounded-[24px] border border-[#EFE6DE] dark:border-[#3A2E26] overflow-x-auto bg-white dark:bg-[#201813] card-elevated">
                <table className="w-full text-left border-collapse min-w-[760px]">
                  <thead className="bg-[#FAF4EE] dark:bg-[#2A201A] text-[#532F0E] dark:text-[#FBF1E8]">
                    <tr>
                      <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">
                        Item
                      </th>
                      <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">
                        Supplier
                      </th>
                      <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">
                        Stock
                      </th>
                      <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">
                        Forecast
                      </th>
                      <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">
                        Online Buffer
                      </th>
                      <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {filteredSheetItems.map((item) => {
                      const level = getStockLevel(item);
                      return (
                        <tr
                          key={item.id}
                          className="border-t border-[#F2EAE2] dark:border-[#2E241E] hover:bg-[#FFFAF5] dark:hover:bg-[#261D18] transition-colors"
                        >
                          <td className="py-3.5 px-5">
                            <p className="text-[15px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
                              {item.name.replace('\n', ' ')}
                            </p>
                            <p className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/60">
                              {item.brand} · {item.category}
                            </p>
                          </td>
                          <td className="py-3.5 px-5 text-[14px] text-[#532F0E]/85 dark:text-[#F2DEC9]/80">
                            {item.supplier || '—'}
                          </td>
                          <td className="py-3.5 px-5 text-[14px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
                            ~{formatQty(item.quantity)} {item.unit}
                          </td>
                          <td className="py-3.5 px-5 text-[14px] text-[#532F0E]/80 dark:text-[#F2DEC9]/75">
                            {estimateDaysLeft(item)}
                          </td>
                          <td className="py-3.5 px-5 text-[14px] text-[#532F0E]/80 dark:text-[#F2DEC9]/75">
                            Hold {item.onlineBuffer ?? 2} {item.unit}
                          </td>
                          <td className="py-3.5 px-5">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-[12px] font-bold ${
                                level === 'critical'
                                  ? 'bg-[#F96666] text-white'
                                  : level === 'warning'
                                  ? 'bg-[#F8C465] text-[#532F0E]'
                                  : 'bg-[#FAF4EE] dark:bg-[#2B211B] text-[#532F0E] dark:text-[#FBF1E8]'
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

          {activeTab === 'account' && (
            <AccountPage
              brand={brand}
              onSaveBrand={(next) => {
                setBrand(next);
                addLog(`Updated brand profile: ${next.brandName}`);
              }}
              role={role}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              theme={theme}
              onThemeChange={setTheme}
              role={role}
              onRoleChange={setRole}
              onlineEnabled={onlineEnabled}
              onToggleOnline={() => setOnlineEnabled((v) => !v)}
              trustProgress={trustProgress}
              poLimit={OUTLET_META.poLimit}
              cashAvailable={cashAvailable}
              onCashChange={setCashAvailable}
              categories={categories}
              onSetStockQty={handleSetStockQty}
              menus={menus}
              onUpdateMenuField={handleUpdateMenuField}
              kasbon={kasbon}
              onUpdateKasbon={handleUpdateKasbon}
              onResetDemo={handleResetDemo}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              brand={brand}
              onShowToast={showToast}
            />
          )}
        </main>

        <StockAdjustModal
          item={selectedItem}
          onClose={() => setSelectedItemId(null)}
          onAdjust={handleAdjust}
          onRequestRestock={handleRequestRestock}
        />

        <AddItemModal
          mode={addMode}
          onClose={() => setAddMode(null)}
          categories={categories}
          allItems={allItems}
          onAddStock={handleAddStock}
          onAddMenu={handleAddMenu}
        />

        <MenuEditModal
          menu={selectedMenu}
          allItems={allItems}
          isOwner={isOwner}
          onClose={() => setSelectedMenuId(null)}
          onSave={handleSaveMenu}
          onDelete={handleDeleteMenu}
        />

        {toast && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-[120px] bg-[#532F0E] dark:bg-[#F9AD66] text-white dark:text-[#120D0A] text-[14px] font-bold shadow-lg z-50">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
