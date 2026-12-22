import React, { useEffect, useMemo, useState } from 'react';
import Header from './components/Header';
import StockCard from './components/StockCard';
import StockAdjustModal from './components/StockAdjustModal';
import QuotaPanel from './components/QuotaPanel';
import AccountPage from './components/AccountPage';
import SettingsPage from './components/SettingsPage';
import AddItemModal from './components/AddItemModal';
import MenuEditModal from './components/MenuEditModal';
import OnboardingModal from './components/OnboardingModal';
import WhatsAppCompanion from './components/WhatsAppCompanion';
import DailyReportModal from './components/DailyReportModal';
import CommandPalette from './components/CommandPalette';
import InsightsPage from './components/InsightsPage';
import SmartIngestModal from './components/SmartIngestModal';
import { Icon } from './components/Icon';
import seedData from './data/andbrewSeed.json';
import {
  HOURLY_PULSE,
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
import { useOutletData } from './hooks/useOutletData';
import {
  analyzeItemForPo,
  buildAntiWastePromo,
  buildCashAwareDrafts,
  buildSupplierWhatsAppUrl,
  computeBomOrderOutcome,
  getExpiringItems,
} from './utils/poEngine';

export default function App({ account = null }) {
  const activeOutletId = account ? account.profile?.outletId || account.user.uid : undefined;
  const {
    loading,
    needsOnboarding,
    theme,
    brand,
    categories,
    menus,
    kasbon,
    cashAvailable,
    dueSoon,
    requests,
    purchaseOrders = [],
    onlineEnabled,
    trustProgress,
    poLimit,
    auditLog,
    actions,
  } = useOutletData(activeOutletId);

  const [activeTab, setActiveTab] = useState('stocks');
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [selectedMenuId, setSelectedMenuId] = useState(null);
  const [addMode, setAddMode] = useState(null);
  const [toast, setToast] = useState(null);
  const [localRole, setLocalRole] = useState('owner');
  const [lastOrderSummary, setLastOrderSummary] = useState(null);
  const [undoSnapshot, setUndoSnapshot] = useState(null);
  const [reportModal, setReportModal] = useState({ open: false, tab: 'morning' });
  const [promoPreview, setPromoPreview] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scannerModal, setScannerModal] = useState({ open: false, mode: 'receipt' });
  const [opnameMode, setOpnameMode] = useState(false);
  const [opnameCounts, setOpnameCounts] = useState({});

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const role = account?.profile?.role ?? localRole;
  const setRole = (r) => (account ? run(account.setRole(r)) : setLocalRole(r));

  // Stocks search / filter / sort
  const [stockSearch, setStockSearch] = useState('');
  const [stockStatusFilter, setStockStatusFilter] = useState('all');
  const [stockSort, setStockSort] = useState('default');

  // Sheets search / filter / sort
  const [sheetFilter, setSheetFilter] = useState('all');
  const [sheetSearch, setSheetSearch] = useState('');
  const [sheetSort, setSheetSort] = useState('default');

  const isOwner = role === 'owner';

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

  function run(promise, successMsg) {
    return promise
      .then(() => successMsg && showToast(successMsg))
      .catch((err) => showToast(`Gagal menyimpan: ${err.message}`));
  }

  function addLog(text) {
    run(actions.addLog(text));
  }

  function handleBufferChange(menuId, buffer) {
    const target = menus.find((m) => m.id === menuId);
    if (!target) return;
    run(actions.saveMenu({ ...target, buffer }));
  }

  function handleUpdateMenuField(menuId, field, value) {
    const target = menus.find((m) => m.id === menuId);
    if (!target) return;
    run(actions.saveMenu({ ...target, [field]: value }));
  }

  function captureUndo(label, targetItems, targetMenus) {
    setUndoSnapshot({
      label,
      items: targetItems.map((i) => ({ id: i.id, quantity: i.quantity })),
      menus: targetMenus.map((m) => ({ id: m.id, portions: m.portions, onlineQuota: m.onlineQuota })),
    });
  }

  function handleUndo() {
    if (!undoSnapshot) return;
    const snap = undoSnapshot;
    setUndoSnapshot(null);
    setLastOrderSummary(null);
    run(
      actions.restoreUndoSnapshot(snap, `Undo Tier 1: membatalkan "${snap.label}"`),
      `Berhasil membatalkan: ${snap.label}`
    );
  }

  function handleSimulateOrder(menuId, action, qty = 1) {
    const target = menus.find((m) => m.id === menuId);
    if (!target) return null;
    const outcome = computeBomOrderOutcome({
      menu: target,
      action,
      qty,
      categories,
      menus,
      requests,
      cashAvailable,
      dueSoon,
      onlineEnabled,
    });
    if (outcome.updatedItemDocs.length || outcome.updatedMenuDocs.length) {
      const affectedItemIds = new Set(outcome.updatedItemDocs.map((i) => i.id));
      const affectedMenuIds = new Set(outcome.updatedMenuDocs.map((m) => m.id));
      captureUndo(
        outcome.toastText,
        allItems.filter((i) => affectedItemIds.has(i.id)),
        menus.filter((m) => affectedMenuIds.has(m.id))
      );
    }
    if (outcome.bannerSummary) {
      setLastOrderSummary(outcome.bannerSummary);
    }
    run(actions.commitBomOrder(outcome), outcome.toastText);
    return outcome;
  }

  function handleAdjust(itemId, delta) {
    const target = allItems.find((i) => i.id === itemId);
    if (target) {
      captureUndo(`Adjust ${target.name.replace('\n', ' ')}`, [target], []);
    }
    run(actions.adjustQuantity(itemId, delta));
  }

  function handleSaveStock(itemId, patch) {
    run(actions.updateStock(itemId, patch), 'Detail stok & FEFO diperbarui');
    addLog(`Updated stock details: ${itemId}`);
  }

  function handleDeleteStock(itemId) {
    const target = allItems.find((i) => i.id === itemId);
    run(actions.deleteStock(itemId), target ? `Deleted ${target.name.replace('\n', ' ')}` : undefined);
    if (target) addLog(`Deleted stock item: ${target.name.replace('\n', ' ')}`);
  }

  function handleCreateCategory(catId, title) {
    run(actions.createCategory(catId, title));
    addLog(`Created category: ${title}`);
  }

  function handleSetStockQty(itemId, qty) {
    run(actions.setStockQty(itemId, qty));
  }

  function handleAddStock(categoryId, newItem) {
    run(actions.addStock(categoryId, newItem), `Added ${newItem.name} to stocks`);
    addLog(`Added stock item: ${newItem.name}`);
  }

  function handleAddMenu(newMenu) {
    run(actions.addMenu(newMenu), `Added ${newMenu.name} to menus`);
    addLog(`Added menu item: ${newMenu.name} (${newMenu.category})`);
  }

  function handleSaveMenu(updated) {
    run(actions.saveMenu(updated), `Saved ${updated.name}`);
    addLog(`Updated menu: ${updated.name}`);
  }

  function handleDeleteMenu(menuId) {
    const target = menus.find((m) => m.id === menuId);
    run(actions.deleteMenu(menuId), target ? `Deleted ${target.name}` : undefined);
    if (target) {
      addLog(`Deleted menu: ${target.name}`);
    }
  }

  function handleRequestRestock(item) {
    const cleanName = item.name.replace('\n', ' ');
    if (requests.some((r) => r.id === item.id)) {
      showToast(`${cleanName} already in PO queue`);
      return;
    }
    const drafts = buildCashAwareDrafts([item], requests, menus, cashAvailable, dueSoon);
    if (drafts.length > 0) {
      run(actions.addRequests(drafts), `Drafted restock PO for ${cleanName}`);
      addLog(
        `Drafted cash-aware PO: ${cleanName} (+${drafts[0].qty} ${drafts[0].unit} · ${formatRupiah(
          drafts[0].qty * drafts[0].unitCost
        )})`
      );
    }
  }

  function handleAutoDraftLowStock() {
    const lowItems = allItems.filter((i) => getStockLevel(i) !== 'normal');
    if (lowItems.length === 0) {
      showToast('All stock levels are healthy!');
      return;
    }
    const drafts = buildCashAwareDrafts(lowItems, requests, menus, cashAvailable, dueSoon);
    if (drafts.length === 0) {
      showToast('Semua item stok rendah sudah ada di antrean PO');
      return;
    }
    run(actions.addRequests(drafts), `Drafted ${drafts.length} cash-aware PO item(s)`);
    addLog(`Auto-drafted ${drafts.length} cash-aware low-stock PO item(s)`);
  }

  function handleApproveRequest(req) {
    if (!isOwner) {
      showToast('Only Pemilik can approve Tier 2 POs (RBAC)');
      addLog(`RBAC Blocked: Karyawan mencoba menyetujui PO Tier 2 (${req.name})`);
      return;
    }
    const nextTrust = req.edited ? trustProgress : Math.min(10, trustProgress + 1);
    const logText = `PO approved & sent to ${req.supplier}: ${req.name} (+${req.qty} ${
      req.unit
    } · ${formatRupiah((req.unitCost || 0) * req.qty)})`;
    run(
      actions.approvePo({ req, nextTrust, logText }),
      `PO approved & logged for ${req.supplier}`
    );
  }

  function handleUpdateRequestQty(reqId, nextQty) {
    const safeQty = Math.max(0.5, Math.round(nextQty * 100) / 100);
    run(actions.updateRequest(reqId, { qty: safeQty, edited: true }));
  }

  function handleResetDemo() {
    const payload = {
      theme: seedData.theme ?? 'dark',
      brand: seedData.brand ?? INITIAL_BRAND,
      categories: seedData.categories ?? INITIAL_INVENTORY,
      menus: seedData.menus ?? INITIAL_MENUS,
      kasbon: seedData.kasbon ?? INITIAL_KASBON,
      cashAvailable: seedData.cashAvailable ?? OUTLET_META.cashAvailable,
      requests: seedData.requests ?? [],
      trustProgress: seedData.trustProgress ?? OUTLET_META.trustProgress,
      onlineEnabled: seedData.onlineEnabled ?? true,
    };
    setLastOrderSummary(null);
    run(
      actions.replaceDataset(payload, 'Demo data reset to andbrew defaults'),
      'Demo data reset to andbrew defaults'
    );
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
    const stockCount = Array.isArray(jsonData.categories)
      ? jsonData.categories.reduce((sum, c) => sum + (c.items?.length || 0), 0)
      : allItems.length;
    const menuCount = Array.isArray(jsonData.menus) ? jsonData.menus.length : menus.length;
    if (jsonData.role) setRole(jsonData.role);
    run(
      actions.replaceDataset(jsonData, `Imported JSON: ${stockCount} stocks & ${menuCount} menus`),
      `Imported ${stockCount} stocks & ${menuCount} menus`
    );
    setActiveTab('stocks');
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

  const expiringItems = useMemo(() => getExpiringItems(allItems, 4), [allItems]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFAF5] dark:bg-[#120D0A] flex items-center justify-center text-[#532F0E] dark:text-[#FBF1E8] text-[18px]">
        Memuat data outlet...
      </div>
    );
  }

  if (needsOnboarding) {
    return (
      <OnboardingModal
        displayName={account?.profile?.displayName || account?.user?.displayName || ''}
        onStartBlank={(info) => run(actions.initBlankOutlet(info), 'Toko baru siap dipakai!')}
        onLoadDemo={() => run(actions.loadDemoOutlet(), 'Data demo andbrew coffee dimuat!')}
      />
    );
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
          account={account}
          theme={theme}
          onToggleTheme={() => {
            const isDark = document.documentElement.classList.contains('dark');
            const next = isDark ? 'light' : 'dark';
            localStorage.setItem('adakok_theme', next);
            run(actions.setTheme(next));
          }}
          onOpenPalette={() => setPaletteOpen(true)}
        />

        <main className="flex-1 px-4 sm:px-6 md:px-10 pb-28 md:pb-14 pt-2 md:pt-3 flex flex-col gap-5 md:gap-7">
          {activeTab === 'stocks' && (
            <>
              {/* Compact Operational Snapshot + Hourly Pulse */}
              <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="rounded-[20px] sm:rounded-[22px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] px-3.5 py-3.5 sm:px-5 sm:py-4 card-elevated">
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#532F0E]/60 dark:text-[#F2DEC9]/60 font-bold">
                    Stock Health
                  </p>
                  <p className="text-[18px] sm:text-[22px] font-extrabold text-[#23150C] dark:text-[#FBF1E8] leading-tight mt-1 tabular-nums break-words">
                    {criticalCount} low · {warningCount} warn
                  </p>
                  <p className="text-[11px] sm:text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/60 mt-0.5 tabular-nums">
                    Across {allItems.length} tracked SKUs
                  </p>
                </div>

                {/* Daily Rhythm Pulse Strip */}
                <div className="rounded-[20px] sm:rounded-[22px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] px-3.5 py-3.5 sm:px-5 sm:py-4 card-elevated flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-1.5 sm:gap-2">
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#532F0E]/60 dark:text-[#F9AD66]/80 font-bold truncate">
                      Daily Pulse
                    </p>
                    <span className="text-[10px] sm:text-[11px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60 tabular-nums shrink-0">
                      {onlineEnabled ? 'Protected' : 'Paused'}
                    </span>
                  </div>
                  <div className="flex items-end gap-1 sm:gap-1.5 h-[34px] sm:h-[36px] mt-2">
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
                  <div className="rounded-[20px] sm:rounded-[22px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] px-3.5 py-3.5 sm:px-5 sm:py-4 card-elevated">
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#532F0E]/60 dark:text-[#F2DEC9]/60 font-bold">
                      Kas Tersedia
                    </p>
                    <p className="text-[18px] sm:text-[22px] font-extrabold text-[#23150C] dark:text-[#FBF1E8] leading-tight mt-1 tabular-nums break-words">
                      {formatRupiah(cashAvailable)}
                    </p>
                    <p className="text-[11px] sm:text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/60 mt-0.5 tabular-nums">
                      After {formatRupiah(OUTLET_META.dueSoon)} due ≤ H+3
                    </p>
                  </div>
                ) : (
                  <div className="rounded-[20px] sm:rounded-[22px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] px-3.5 py-3.5 sm:px-5 sm:py-4 card-elevated">
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#532F0E]/60 dark:text-[#F2DEC9]/60 font-bold">
                      Role Access
                    </p>
                    <p className="text-[18px] sm:text-[22px] font-extrabold text-[#23150C] dark:text-[#FBF1E8] leading-tight mt-1">
                      Karyawan
                    </p>
                    <p className="text-[11px] sm:text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/60 mt-0.5">
                      Cash & margin hidden by RBAC
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTab('request')}
                  className="rounded-[20px] sm:rounded-[22px] bg-[#F96666] px-3.5 py-3.5 sm:px-5 sm:py-4 text-left cursor-pointer hover:bg-[#f05252] active:scale-[0.98] transition-all card-elevated"
                >
                  <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-white/80 font-bold">
                    Approval Queue
                  </p>
                  <p className="text-[18px] sm:text-[22px] font-extrabold text-white leading-tight mt-1 tabular-nums">
                    {requests.length} draft PO
                  </p>
                  <p className="text-[11px] sm:text-[12px] text-white/85 mt-0.5">
                    Tap to review & send via WA →
                  </p>
                </button>
              </section>

              {/* Stocks Search, Filter & Sort Toolbar */}
              <section className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
                <div className="relative w-full sm:flex-1 sm:min-w-[200px] sm:max-w-[320px]">
                  <input
                    type="search"
                    value={stockSearch}
                    onChange={(e) => setStockSearch(e.target.value)}
                    placeholder="Search stock, brand, supplier..."
                    className="w-full h-[42px] sm:h-[40px] pl-9 pr-4 rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[15px] sm:text-[14px] text-[#532F0E] dark:text-[#FBF1E8] focus:outline-none focus:border-[#F96666]"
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

                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto max-w-full">
                  {['all', 'critical', 'warning', 'normal'].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setStockStatusFilter(f)}
                      className={`h-[38px] sm:h-[40px] px-3.5 rounded-[120px] text-[13px] font-bold capitalize cursor-pointer transition-colors shrink-0 active:scale-95 ${
                        stockStatusFilter === f
                          ? 'bg-[#F96666] text-white'
                          : 'bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[#532F0E]/80 dark:text-[#F2DEC9]/80 hover:border-[#F96666]'
                      }`}
                    >
                      {f === 'critical' ? 'Low' : f === 'normal' ? 'OK' : f}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto sm:ml-auto">
                  <select
                    value={stockSort}
                    onChange={(e) => setStockSort(e.target.value)}
                    aria-label="Sort stocks"
                    className="h-[38px] sm:h-[40px] pl-4 pr-10 rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[13px] font-bold text-[#532F0E] dark:text-[#FBF1E8] cursor-pointer focus:outline-none focus:border-[#F96666] flex-1 sm:flex-none min-w-0"
                  >
                    <option value="default">Sort: Category order</option>
                    <option value="name">Sort: Name (A–Z)</option>
                    <option value="qty-asc">Sort: Lowest qty</option>
                    <option value="qty-desc">Sort: Highest qty</option>
                  </select>

                  <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setScannerModal({ open: true, mode: 'receipt' })}
                      className="h-[38px] sm:h-[40px] px-3 sm:px-4 rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[#532F0E] dark:text-[#FBF1E8] text-[12px] sm:text-[13px] font-bold cursor-pointer hover:border-[#F96666] active:scale-95 transition-all inline-flex items-center justify-center gap-1.5"
                    >
                      <Icon name="scan" size={14} />
                      <span className="truncate">Scan Nota</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setReportModal({ open: true, tab: 'morning' })}
                      className="h-[38px] sm:h-[40px] px-3 sm:px-4 rounded-[120px] bg-[#F9AD66]/30 dark:bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#FBF1E8] text-[12px] sm:text-[13px] font-bold cursor-pointer hover:bg-[#F9AD66]/50 active:scale-95 transition-all inline-flex items-center justify-center gap-1.5"
                    >
                      <Icon name="sun" size={14} />
                      <span className="truncate">Briefing</span>
                    </button>
                  </div>
                </div>
              </section>

              {/* FEFO Anti-Waste Alert Strip */}
              {expiringItems.length > 0 && (
                <section className="rounded-[20px] bg-[#F8C465]/20 dark:bg-[#2E2216] border border-[#F8C465]/45 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-[13px] text-[#532F0E] dark:text-[#FBF1E8]">
                    <b>Anti-Waste (FEFO):</b> {expiringItems.length} bahan mendekati kedaluwarsa —{' '}
                    {expiringItems
                      .slice(0, 3)
                      .map((i) => `${i.name.replace('\n', ' ')} (${i.expiryDays}h)`)
                      .join(', ')}
                    .
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const promo = buildAntiWastePromo(expiringItems[0], menus, brand);
                      setPromoPreview(promo);
                      addLog(promo.logText);
                    }}
                    className="h-[34px] px-4 rounded-[120px] bg-[#532F0E] dark:bg-[#F9AD66] text-white dark:text-[#16110E] text-[12px] font-bold cursor-pointer hover:opacity-90 shrink-0"
                  >
                    Buat Promo Anti-Waste
                  </button>
                </section>
              )}

              {promoPreview && (
                <section className="rounded-[20px] bg-white dark:bg-[#201813] border border-[#1F8A5B]/40 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 card-elevated">
                  <div className="text-[13px] text-[#532F0E] dark:text-[#FBF1E8] whitespace-pre-line max-w-[680px]">
                    <span className="font-bold text-[#1F8A5B] dark:text-emerald-400">
                      Draf Promo WA Siap Kirim:
                    </span>{' '}
                    {promoPreview.message}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={promoPreview.waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="h-[34px] px-4 rounded-full bg-[#1F8A5B] text-white text-[12px] font-bold flex items-center"
                    >
                      Kirim WA ↗
                    </a>
                    <button
                      type="button"
                      onClick={() => setPromoPreview(null)}
                      className="w-7 h-7 rounded-full bg-[#F5F5F5] dark:bg-[#332721] flex items-center justify-center cursor-pointer"
                      aria-label="Tutup preview promo"
                    >
                      <Icon name="close" size={12} />
                    </button>
                  </div>
                </section>
              )}

              {allItems.length === 0 ? (
                <div className="rounded-[24px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-8 flex flex-wrap items-center justify-between gap-4 card-elevated">
                  <div>
                    <p className="text-[22px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
                      Toko masih kosong (mulai dari 0).
                    </p>
                    <p className="text-[14px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-1">
                      Tambahkan stok bahan baku pertamamu, atau muat data demo <b>andbrew coffee</b>.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => setAddMode('stocks')}
                        className="h-[44px] px-6 rounded-[120px] bg-[#F96666] text-white text-[14px] font-bold cursor-pointer hover:bg-[#f05252]"
                      >
                        + Tambah Stok Pertama
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => run(actions.loadDemoOutlet(), 'Data demo andbrew coffee dimuat!')}
                      className="h-[44px] px-5 rounded-[120px] bg-[#F9AD66]/30 dark:bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#FBF1E8] text-[14px] font-bold cursor-pointer"
                    >
                      Isi Data Demo andbrew
                    </button>
                  </div>
                </div>
              ) : filteredCategories.length === 0 ? (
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
                        <h2 className="font-display text-[28px] sm:text-[36px] font-bold leading-tight text-[#23150C] dark:text-[#FBF1E8]">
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
                    <div className="no-scrollbar flex items-center gap-4 sm:gap-[32px] overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:-mr-6 sm:pr-6 md:-mr-10 md:pr-10 snap-x snap-mandatory">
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
              isOwner={isOwner}
              onlineEnabled={onlineEnabled}
              lastOrderSummary={lastOrderSummary}
              undoAvailable={Boolean(undoSnapshot)}
              onUndo={handleUndo}
              onClearOrderSummary={() => setLastOrderSummary(null)}
              onGoToTab={setActiveTab}
              onAddMenuClick={() => setAddMode('menus')}
              onBufferChange={handleBufferChange}
              onSimulateOrder={handleSimulateOrder}
              onSelectMenu={(m) => setSelectedMenuId(m.id)}
            />
          )}

          {activeTab === 'request' && (
            <section className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-[28px] sm:text-[36px] font-bold leading-tight text-[#23150C] dark:text-[#FBF1E8]">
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
                  {requests.map((req) => {
                    const stockItem = allItems.find((i) => i.id === req.id);
                    const info = stockItem
                      ? analyzeItemForPo(stockItem, menus, cashAvailable, dueSoon)
                      : null;
                    const lineCost = (req.unitCost || 0) * req.qty;
                    const cashPct =
                      cashAvailable > 0 ? Math.min(999, Math.round((lineCost / cashAvailable) * 100)) : 100;
                    const menuNames =
                      info?.dependentMenus?.map((m) => m.name) || req.dependentMenuNames || [];

                    return (
                    <div
                      key={req.id}
                      className="rounded-[22px] sm:rounded-[24px] bg-white dark:bg-[#201813] px-4 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-4 border border-[#EFE6DE] dark:border-[#3A2E26] card-elevated"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-[20px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
                            {req.name}
                          </h3>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F8C465] text-[#532F0E]">
                            Tier 2
                          </span>
                          {req.cashTrimmed && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F9AD66]/30 text-[#532F0E] dark:text-[#F9AD66]">
                              Cash-trimmed
                            </span>
                          )}
                        </div>
                        <p className="text-[14px] text-[#532F0E]/75 dark:text-[#F2DEC9]/70">
                          {req.brand} · {req.supplier}
                        </p>
                        <details className="mt-2 text-[13px] text-[#532F0E]/85 dark:text-[#F2DEC9]/80">
                          <summary className="cursor-pointer font-bold text-[#F96666] select-none">
                            Kenapa?
                          </summary>
                          <div className="mt-2 rounded-[16px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#EFE6DE] dark:border-[#3A2E26] p-3.5 max-w-[460px] flex flex-col gap-1.5 leading-relaxed">
                            {stockItem && (
                              <p>
                                <b>Stok &amp; Forecast:</b> Sisa ~{formatQty(stockItem.quantity)}{' '}
                                {req.unit} (ambang {stockItem.lowThreshold} {req.unit}, estimasi habis{' '}
                                <b>{info?.daysLeft}</b> · pakai {stockItem.dailyUsage || 0}{' '}
                                {req.unit}/hari).
                              </p>
                            )}
                            <p>
                              <b>Proteksi Omzet (BOM):</b> Menopang{' '}
                              <b>{menuNames.length} menu</b> (
                              {menuNames.length > 0
                                ? menuNames.slice(0, 3).join(', ') +
                                  (menuNames.length > 3 ? ` +${menuNames.length - 3}` : '')
                                : 'stok operasional dapur'}
                              ).
                            </p>
                            {isOwner && (
                              <p>
                                <b>Sadar Kas (≤ H+3):</b> Biaya <b>{formatRupiah(lineCost)}</b> (
                                {cashPct}% dari Kas Tersedia {formatRupiah(cashAvailable)} setelah
                                sisihkan {formatRupiah(dueSoon)} tagihan ≤ H+3)
                                {req.cashTrimmed ? ' · Qty disesuaikan agar aman di dalam kas.' : '.'}
                              </p>
                            )}
                            <p>
                              <b>Governance:</b> {req.supplier} · Tier 2 HITL (Trust Ladder{' '}
                              {trustProgress}/10 menuju Auto-PO &lt; {formatRupiah(poLimit)}).
                            </p>
                          </div>
                        </details>
                      </div>
                      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 w-full sm:w-auto">
                        <div className="flex flex-col items-start sm:items-end gap-1 mr-1">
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
                              {formatRupiah(lineCost)}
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
                          Approve &amp; Send
                        </button>
                        {isOwner && (
                          <a
                            href={buildSupplierWhatsAppUrl(req, brand)}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3.5 py-2 rounded-[120px] bg-[#F9AD66]/25 dark:bg-[#F9AD66]/15 text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold hover:bg-[#F9AD66]/45 transition-colors"
                          >
                            WA ↗
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => run(actions.removeRequest(req.id))}
                          className="px-3.5 py-2 rounded-[120px] bg-[#FAF4EE] dark:bg-[#2B211B] text-[#532F0E]/70 dark:text-[#F2DEC9]/80 text-[13px] cursor-pointer hover:bg-[#EAEAEA] dark:hover:bg-[#3E3129]"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  );
                  })}
                </div>
              )}

              {/* Active Purchase Orders (State Machine) */}
              {purchaseOrders.length > 0 && (
                <div className="rounded-[24px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-5 max-w-[760px] card-elevated flex flex-col gap-3">
                  <div>
                    <h3 className="text-[16px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
                      Active Purchase Orders (State Machine)
                    </h3>
                    <p className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
                      Alur PO: SENT → RECEIVED (tambah stok) atau REPLAN_REQUIRED (guard kenaikan harga +12%).
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    {purchaseOrders.slice(0, 6).map((po) => {
                      const st = po.status || 'SENT';
                      const badgeCls =
                        st === 'RECEIVED'
                          ? 'bg-[#1F8A5B]/15 text-[#1F8A5B] dark:text-emerald-400'
                          : st === 'REPLAN_REQUIRED'
                          ? 'bg-[#F96666] text-white'
                          : st === 'CANCELLED'
                          ? 'bg-[#EAEAEA] dark:bg-[#332721] text-[#532F0E]/60 dark:text-[#F2DEC9]/60'
                          : 'bg-[#F8C465] text-[#532F0E]';
                      return (
                        <div
                          key={po.id}
                          className="rounded-[18px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#EFE6DE] dark:border-[#3A2E26] p-4 flex flex-col gap-2.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full mr-2 ${badgeCls}`}>
                                {st}
                              </span>
                              <span className="text-[15px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
                                {po.name} (+{po.qty} {po.unit})
                              </span>
                              <p className="text-[12px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-0.5">
                                {po.supplier}
                                {isOwner ? ` · ${formatRupiah((po.unitCost || 0) * po.qty)}` : ''}
                              </p>
                            </div>
                            {st === 'SENT' && isOwner && (
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const currentItem = allItems.find((i) => i.id === po.itemId);
                                    run(
                                      actions.confirmPoReceipt(po, currentItem),
                                      `+${po.qty} ${po.unit} ${po.name} masuk ke stocks!`
                                    );
                                  }}
                                  className="px-3.5 py-1.5 rounded-full bg-[#1F8A5B] text-white text-[12px] font-bold cursor-pointer hover:bg-[#18734B] inline-flex items-center gap-1.5"
                                >
                                  <Icon name="check" size={13} />
                                  <span>Barang Tiba (+Stok)</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    run(
                                      actions.simulateSupplierReply(po),
                                      `Simulasi balasan supplier (+12%): REPLAN_REQUIRED`
                                    )
                                  }
                                  className="px-3.5 py-1.5 rounded-full bg-[#F9AD66]/30 text-[#532F0E] dark:text-[#FBF1E8] text-[12px] font-bold cursor-pointer hover:bg-[#F9AD66]/50 inline-flex items-center gap-1.5"
                                >
                                  <Icon name="zap" size={13} />
                                  <span>Simulasi Harga +12%</span>
                                </button>
                              </div>
                            )}
                          </div>
                          {st === 'REPLAN_REQUIRED' && (
                            <div className="rounded-[12px] bg-[#F96666]/10 border border-[#F96666]/30 p-3 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                              <span className="text-[#9b1c1c] dark:text-[#FF9E9E] flex items-start gap-1.5">
                                <Icon name="alert" size={14} className="mt-[2px]" />
                                <span>
                                  Supplier naik harga +12% jadi{' '}
                                  <b>{formatRupiah(po.proposedUnitCost || po.unitCost)}</b>/{po.unit}.
                                  Prompt-injection guard aktif — butuh izin ulang Pemilik.
                                </span>
                              </span>
                              {isOwner && (
                                <div className="flex gap-2">
                                  <button
                                    type="button"
                                    onClick={() => run(actions.resolvePoReplan(po, 'accept'), 'Harga baru disetujui')}
                                    className="px-3 py-1 rounded-full bg-[#F96666] text-white font-bold cursor-pointer"
                                  >
                                    Setujui Harga Baru
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => run(actions.resolvePoReplan(po, 'cancel'), 'PO dibatalkan')}
                                    className="px-3 py-1 rounded-full bg-white dark:bg-[#261D18] text-[#532F0E] dark:text-[#FBF1E8] font-bold cursor-pointer"
                                  >
                                    Batalkan PO
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Live Append-Only Audit Trail */}
              <div className="rounded-[24px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-5 max-w-[760px] card-elevated flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-[16px] font-bold text-[#23150C] dark:text-[#FBF1E8]">
                      Append-Only Audit Trail (Live)
                    </h3>
                    <p className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/65">
                      Catatan mutasi stok BOM, auto-pause GoFood, &amp; persetujuan PO di Firestore.
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {undoSnapshot && (
                      <button
                        type="button"
                        onClick={handleUndo}
                        className="px-3 py-1 rounded-full bg-[#F9AD66]/30 text-[#532F0E] dark:text-[#FBF1E8] text-[12px] font-bold cursor-pointer hover:bg-[#F9AD66]/50 inline-flex items-center gap-1.5"
                      >
                        <Icon name="undo" size={13} />
                        <span>Undo aksi terakhir</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      className="text-[12px] font-bold text-[#F96666] hover:underline cursor-pointer"
                    >
                      Lihat semua →
                    </button>
                  </div>
                </div>
                {auditLog.length === 0 ? (
                  <p className="text-[13px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60">
                    Belum ada aktivitas tercatat.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F2EAE2] dark:divide-[#2E241E]">
                    {auditLog.slice(0, 6).map((entry) => (
                      <div
                        key={entry.id}
                        className="py-2 flex items-start justify-between gap-4 text-[13px]"
                      >
                        <span className="text-[#532F0E] dark:text-[#FBF1E8]">{entry.text}</span>
                        <span className="text-[11px] text-[#532F0E]/55 dark:text-[#F2DEC9]/55 shrink-0 tabular-nums">
                          {entry.time}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {activeTab === 'sheets' && (
            <section className="flex flex-col gap-5">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-[28px] sm:text-[36px] font-bold leading-tight text-[#23150C] dark:text-[#FBF1E8]">
                    Sheets
                  </h2>
                  <p className="text-[15px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70 mt-1">
                    Live inventory ledger, forecast runout, supplier mapping, and GoFood safety
                    buffers.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!opnameMode) {
                        const initial = {};
                        allItems.forEach((it) => {
                          initial[it.id] = it.quantity;
                        });
                        setOpnameCounts(initial);
                        setOpnameMode(true);
                      } else {
                        setOpnameMode(false);
                        setOpnameCounts({});
                      }
                    }}
                    className={`h-[40px] px-4 rounded-[120px] text-[13px] font-bold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
                      opnameMode
                        ? 'bg-[#532F0E] dark:bg-[#F9AD66] text-white dark:text-[#16110E]'
                        : 'bg-[#F9AD66]/30 dark:bg-[#F9AD66]/20 text-[#532F0E] dark:text-[#FBF1E8] hover:bg-[#F9AD66]/50'
                    }`}
                  >
                    <Icon name={opnameMode ? 'close' : 'clipboard'} size={14} />
                    <span>{opnameMode ? 'Tutup Opname' : 'Mode Stock Opname'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const header = 'Item,Brand,Category,Supplier,Quantity,Unit,Forecast,Status';
                      const rows = allItems.map((it) => {
                        const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
                        return [
                          esc(it.name.replace('\n', ' ')),
                          esc(it.brand),
                          esc(it.category),
                          esc(it.supplier || ''),
                          it.quantity,
                          esc(it.unit),
                          esc(estimateDaysLeft(it)),
                          esc(getStockLevel(it)),
                        ].join(',');
                      });
                      const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `adakok-ledger-${(brand.brandName || 'outlet').toLowerCase().replace(/\s+/g, '-')}.csv`;
                      a.click();
                      URL.revokeObjectURL(url);
                      showToast('Ledger exported as CSV');
                    }}
                    className="h-[40px] px-4 rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[#532F0E] dark:text-[#FBF1E8] text-[13px] font-bold cursor-pointer hover:border-[#F96666] inline-flex items-center gap-1.5"
                  >
                    <Icon name="download" size={14} />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {opnameMode && (() => {
                const changed = allItems.filter(
                  (it) =>
                    typeof opnameCounts[it.id] === 'number' &&
                    Math.abs(opnameCounts[it.id] - it.quantity) > 0.0001
                );
                return (
                  <div className="rounded-[18px] bg-[#F9AD66]/20 dark:bg-[#2E2216] border border-[#F9AD66]/45 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[13px] text-[#532F0E] dark:text-[#FBF1E8]">
                      <b>Mode Stock Opname aktif:</b> ubah angka stok fisik di tabel.{' '}
                      <b>{changed.length}</b> perubahan belum disimpan.
                    </span>
                    <button
                      type="button"
                      disabled={changed.length === 0}
                      onClick={() => {
                        const updates = changed.map((it) => ({
                          id: it.id,
                          quantity: opnameCounts[it.id],
                        }));
                        const summary = changed
                          .slice(0, 3)
                          .map((it) => {
                            const d = Math.round((opnameCounts[it.id] - it.quantity) * 1000) / 1000;
                            return `${it.name.replace('\n', ' ')} (${d >= 0 ? '+' : ''}${d})`;
                          })
                          .join(', ');
                        run(
                          actions.batchSetStockQuantities(
                            updates,
                            `Stock Opname selesai: ${changed.length} item disesuaikan (${summary}${changed.length > 3 ? '…' : ''})`
                          ),
                          `Stock Opname disimpan (${changed.length} perubahan)`
                        );
                        setOpnameMode(false);
                        setOpnameCounts({});
                      }}
                      className="h-[36px] px-4 rounded-full bg-[#1F8A5B] text-white text-[12px] font-bold cursor-pointer hover:bg-[#18734B] disabled:opacity-45"
                    >
                      Simpan Rekonsiliasi Opname ({changed.length})
                    </button>
                  </div>
                );
              })()}

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
                <div className="relative w-full sm:flex-1 sm:min-w-[200px] sm:max-w-[320px]">
                  <input
                    type="search"
                    value={sheetSearch}
                    onChange={(e) => setSheetSearch(e.target.value)}
                    placeholder="Search item, category, supplier..."
                    className="w-full h-[42px] sm:h-[40px] pl-9 pr-4 rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[15px] sm:text-[14px] text-[#532F0E] dark:text-[#FBF1E8] focus:outline-none focus:border-[#F96666]"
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

                <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto max-w-full">
                  {['all', 'critical', 'warning', 'normal'].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setSheetFilter(f)}
                      className={`h-[38px] sm:h-[40px] px-3.5 rounded-[120px] text-[13px] font-bold capitalize cursor-pointer transition-colors shrink-0 active:scale-95 ${
                        sheetFilter === f
                          ? 'bg-[#F96666] text-white'
                          : 'bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[#532F0E]/80 dark:text-[#F2DEC9]/80 hover:border-[#F96666]'
                      }`}
                    >
                      {f === 'critical' ? 'Low' : f === 'normal' ? 'OK' : f}
                    </button>
                  ))}
                </div>

                <select
                  value={sheetSort}
                  onChange={(e) => setSheetSort(e.target.value)}
                  aria-label="Sort sheets"
                  className="h-[38px] sm:h-[40px] pl-4 pr-10 rounded-[120px] bg-white dark:bg-[#201813] border border-[#E6DCD3] dark:border-[#3A2E26] text-[13px] font-bold text-[#532F0E] dark:text-[#FBF1E8] cursor-pointer focus:outline-none focus:border-[#F96666] w-full sm:w-auto sm:ml-auto"
                >
                  <option value="default">Sort: Default</option>
                  <option value="name">Sort: Name (A–Z)</option>
                  <option value="qty-asc">Sort: Lowest stock</option>
                  <option value="qty-desc">Sort: Highest stock</option>
                  <option value="runout">Sort: Fastest runout</option>
                </select>
              </div>

              {/* Mobile Interactive Card List */}
              <div className="md:hidden flex flex-col gap-3">
                {filteredSheetItems.map((item) => {
                  const level = getStockLevel(item);
                  const val = opnameCounts[item.id] ?? item.quantity;
                  const diff = Math.round((val - item.quantity) * 1000) / 1000;
                  return (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (!opnameMode) setSelectedItemId(item.id);
                      }}
                      className={`rounded-[20px] bg-white dark:bg-[#201813] border border-[#EFE6DE] dark:border-[#3A2E26] p-4 card-elevated flex flex-col gap-2.5 ${
                        !opnameMode ? 'cursor-pointer active:scale-[0.99] transition-transform' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[15px] font-bold text-[#23150C] dark:text-[#FBF1E8] truncate">
                            {item.name.replace('\n', ' ')}
                          </p>
                          <p className="text-[12px] text-[#532F0E]/65 dark:text-[#F2DEC9]/60 truncate">
                            {item.brand} · {item.category}
                          </p>
                        </div>
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                            level === 'critical'
                              ? 'bg-[#F96666] text-white'
                              : level === 'warning'
                              ? 'bg-[#F8C465] text-[#532F0E]'
                              : 'bg-[#FAF4EE] dark:bg-[#2B211B] text-[#532F0E] dark:text-[#FBF1E8]'
                          }`}
                        >
                          {level === 'critical' ? 'Low' : level === 'warning' ? 'Warning' : 'OK'}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F2EAE2] dark:border-[#2E241E] text-[13px] tabular-nums">
                        {opnameMode ? (
                          <div className="flex items-center justify-between gap-2 w-full" onClick={(e) => e.stopPropagation()}>
                            <div className="inline-flex items-center gap-1.5">
                              <input
                                type="number"
                                min="0"
                                step="any"
                                value={opnameCounts[item.id] ?? item.quantity}
                                onChange={(e) =>
                                  setOpnameCounts((prev) => ({
                                    ...prev,
                                    [item.id]: Math.max(0, Number(e.target.value) || 0),
                                  }))
                                }
                                className="w-[82px] h-[36px] px-2.5 rounded-[10px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#F9AD66] text-right text-[15px] font-bold tabular-nums focus:outline-none focus:border-[#F96666]"
                              />
                              <span className="text-[12px] opacity-70">{item.unit}</span>
                            </div>
                            <span
                              className={`text-[12px] font-bold ${
                                Math.abs(diff) < 0.0001
                                  ? 'text-[#1F8A5B] dark:text-emerald-400'
                                  : diff < 0
                                  ? 'text-[#F96666]'
                                  : 'text-[#532F0E] dark:text-[#F9AD66]'
                              }`}
                            >
                              {Math.abs(diff) < 0.0001 ? '0 Sesuai' : `${diff > 0 ? '+' : ''}${diff} ${item.unit}`}
                            </span>
                          </div>
                        ) : (
                          <>
                            <span className="font-extrabold text-[#23150C] dark:text-[#FBF1E8]">
                              ~{formatQty(item.quantity)} {item.unit}
                            </span>
                            <span className="text-[12px] text-[#532F0E]/70 dark:text-[#F2DEC9]/70">
                              {estimateDaysLeft(item)} · Buffer {item.onlineBuffer ?? 2} {item.unit}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-[11px] text-[#532F0E]/60 dark:text-[#F2DEC9]/60 truncate">
                        Supplier: {item.supplier || '—'}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="hidden md:block rounded-[24px] border border-[#EFE6DE] dark:border-[#3A2E26] overflow-x-auto bg-white dark:bg-[#201813] card-elevated">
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
                      {opnameMode && (
                        <th className="py-3.5 px-5 text-[13px] font-bold uppercase tracking-wider">
                          Selisih
                        </th>
                      )}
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
                          onClick={() => !opnameMode && setSelectedItemId(item.id)}
                          className={`border-t border-[#F2EAE2] dark:border-[#2E241E] hover:bg-[#FFFAF5] dark:hover:bg-[#261D18] transition-colors ${
                            !opnameMode ? 'cursor-pointer' : ''
                          }`}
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
                            {opnameMode ? (
                              <div className="inline-flex items-center gap-1.5">
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={opnameCounts[item.id] ?? item.quantity}
                                  onChange={(e) =>
                                    setOpnameCounts((prev) => ({
                                      ...prev,
                                      [item.id]: Math.max(0, Number(e.target.value) || 0),
                                    }))
                                  }
                                  className="w-[78px] h-[34px] px-2 rounded-[10px] bg-[#FAF4EE] dark:bg-[#16110E] border border-[#F9AD66] text-right font-bold tabular-nums focus:outline-none focus:border-[#F96666]"
                                />
                                <span className="text-[12px] font-normal opacity-70">{item.unit}</span>
                              </div>
                            ) : (
                              <>~{formatQty(item.quantity)} {item.unit}</>
                            )}
                          </td>
                          {opnameMode && (() => {
                            const val = opnameCounts[item.id] ?? item.quantity;
                            const diff = Math.round((val - item.quantity) * 1000) / 1000;
                            return (
                              <td className="py-3.5 px-5 text-[13px] font-bold tabular-nums">
                                {Math.abs(diff) < 0.0001 ? (
                                  <span className="text-[#1F8A5B] dark:text-emerald-400">0 Sesuai</span>
                                ) : (
                                  <span className={diff < 0 ? 'text-[#F96666]' : 'text-[#532F0E] dark:text-[#F9AD66]'}>
                                    {diff > 0 ? `+${diff}` : diff} {item.unit}
                                  </span>
                                )}
                              </td>
                            );
                          })()}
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

          {activeTab === 'insights' && (
            <InsightsPage
              allItems={allItems}
              menus={menus}
              cashAvailable={cashAvailable}
              isOwner={isOwner}
              onDraftRushPo={(atRiskItems) => {
                const drafts = buildCashAwareDrafts(
                  atRiskItems,
                  requests,
                  menus,
                  cashAvailable,
                  dueSoon
                );
                if (!drafts.length) {
                  showToast('Semua bahan berisiko sudah ada di antrean PO');
                  setActiveTab('request');
                  return;
                }
                run(
                  actions.addRequests(drafts),
                  `Drafted ${drafts.length} PO antisipasi Weekend Rush`
                );
                addLog(`Weekend Rush Simulator: +${drafts.length} cash-aware PO draft dibuat`);
                setActiveTab('request');
              }}
            />
          )}

          {activeTab === 'account' && (
            <AccountPage
              brand={brand}
              onSaveBrand={(next) => {
                run(actions.saveBrand(next));
                addLog(`Updated brand profile: ${next.brandName}`);
              }}
              role={role}
              onRoleChange={setRole}
              account={account}
              onSignOut={account ? () => run(account.signOut()) : null}
              onShowToast={showToast}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              theme={theme}
              onThemeChange={(v) => {
                localStorage.setItem('adakok_theme', v);
                run(actions.setTheme(v));
              }}
              role={role}
              onRoleChange={setRole}
              onlineEnabled={onlineEnabled}
              onToggleOnline={() => run(actions.setOnlineEnabled(!onlineEnabled))}
              trustProgress={trustProgress}
              poLimit={poLimit}
              cashAvailable={cashAvailable}
              onCashChange={(v) => run(actions.setCashAvailable(v))}
              categories={categories}
              onSetStockQty={handleSetStockQty}
              menus={menus}
              onUpdateMenuField={handleUpdateMenuField}
              auditLog={auditLog}
              onResetDemo={handleResetDemo}
              onResetBlank={() => {
                setLastOrderSummary(null);
                setUndoSnapshot(null);
                run(actions.resetToBlank(), 'Toko dikosongkan ke 0');
              }}
              onOpenReport={(tab) => setReportModal({ open: true, tab })}
              onExportJson={handleExportJson}
              onImportJson={handleImportJson}
              brand={brand}
              onShowToast={showToast}
            />
          )}
        </main>

        <StockAdjustModal
          item={selectedItem}
          isOwner={isOwner}
          onClose={() => setSelectedItemId(null)}
          onAdjust={handleAdjust}
          onRequestRestock={handleRequestRestock}
          onSaveStock={handleSaveStock}
          onDeleteStock={handleDeleteStock}
        />

        <AddItemModal
          mode={addMode}
          onClose={() => setAddMode(null)}
          categories={categories}
          allItems={allItems}
          onAddStock={handleAddStock}
          onAddMenu={handleAddMenu}
          onCreateCategory={handleCreateCategory}
        />

        <MenuEditModal
          menu={selectedMenu}
          allItems={allItems}
          isOwner={isOwner}
          onClose={() => setSelectedMenuId(null)}
          onSave={handleSaveMenu}
          onDelete={handleDeleteMenu}
        />

        <DailyReportModal
          open={reportModal.open}
          initialTab={reportModal.tab}
          onClose={() => setReportModal((r) => ({ ...r, open: false }))}
          brand={brand}
          allItems={allItems}
          menus={menus}
          requests={requests}
          auditLog={auditLog}
          cashAvailable={cashAvailable}
          dueSoon={dueSoon}
          isOwner={isOwner}
          onAutoDraft={handleAutoDraftLowStock}
          onConfirmClosing={(stats) => {
            addLog(
              `Tutup Hari dikonfirmasi: ${stats.dineInCount} dine-in, ${stats.gofoodCount} GoFood · Laba kotor ${formatRupiah(
                stats.grossProfit
              )}`
            );
            showToast('Tutup Hari dicatat di Audit Trail!');
          }}
        />

        <SmartIngestModal
          open={scannerModal.open}
          initialMode={scannerModal.mode}
          onClose={() => setScannerModal((s) => ({ ...s, open: false }))}
          allItems={allItems}
          menus={menus}
          onApplyReceipt={(updates) => {
            const summary = updates
              .slice(0, 3)
              .map((u) => `+${u.added} ${u.unit} ${u.name}`)
              .join(', ');
            run(
              actions.batchSetStockQuantities(
                updates.map(({ id, quantity }) => ({ id, quantity })),
                `Scan Nota Restock: ${summary}${updates.length > 3 ? ` +${updates.length - 3}` : ''}`
              ),
              `${updates.length} stok dari nota berhasil ditambahkan!`
            );
          }}
          onApplyPosOrders={(rows) => {
            let total = 0;
            for (const row of rows) {
              handleSimulateOrder(row.menuId, row.action, row.qty);
              total += row.qty;
            }
            showToast(`Impor CSV selesai: ${total} porsi dipotong dari stok BOM`);
          }}
        />

        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          allItems={allItems}
          menus={menus}
          isOwner={isOwner}
          isDark={
            theme === 'dark' ||
            (theme === 'system' &&
              typeof window !== 'undefined' &&
              window.matchMedia('(prefers-color-scheme: dark)').matches)
          }
          onNavigate={setActiveTab}
          onOpenReport={(tab) => setReportModal({ open: true, tab })}
          onOpenScanner={(mode) => setScannerModal({ open: true, mode })}
          onOpenOpname={() => {
            const initial = {};
            allItems.forEach((it) => {
              initial[it.id] = it.quantity;
            });
            setOpnameCounts(initial);
            setOpnameMode(true);
            setActiveTab('sheets');
          }}
          onAutoDraft={handleAutoDraftLowStock}
          onToggleTheme={() => {
            const isDark = document.documentElement.classList.contains('dark');
            const next = isDark ? 'light' : 'dark';
            localStorage.setItem('adakok_theme', next);
            run(actions.setTheme(next));
          }}
          onToggleRole={() => setRole(isOwner ? 'staff' : 'owner')}
          onSelectStock={(id) => {
            setActiveTab('stocks');
            setSelectedItemId(id);
          }}
          onOrderMenu={(menuId, action) => {
            handleSimulateOrder(menuId, action, 1);
            setActiveTab('menus');
          }}
        />

        <WhatsAppCompanion
          role={role}
          brand={brand}
          allItems={allItems}
          menus={menus}
          requests={requests}
          purchaseOrders={purchaseOrders}
          cashAvailable={cashAvailable}
          dueSoon={dueSoon}
          onlineEnabled={onlineEnabled}
          trustProgress={trustProgress}
          poLimit={poLimit}
          onExecuteOrder={handleSimulateOrder}
          onApproveRequest={handleApproveRequest}
          onUpdateRequestQty={handleUpdateRequestQty}
          onDismissRequest={(reqId) => run(actions.removeRequest(reqId))}
          onRbacBlocked={(logText) => addLog(logText)}
          onOpenReport={(tab) => setReportModal({ open: true, tab })}
        />

        {toast && (
          <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 px-5 py-2.5 rounded-[120px] bg-[#532F0E] dark:bg-[#F9AD66] text-white dark:text-[#120D0A] text-[13px] sm:text-[14px] font-bold shadow-lg z-50 max-w-[calc(100vw-2rem)] text-center">
            {toast}
          </div>
        )}
      </div>
    </div>
  );
}
