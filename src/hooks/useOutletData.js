import { useCallback, useEffect, useMemo, useState } from 'react';
import { isFirebaseConfigured, OUTLET_ID } from '../lib/firebase';
import * as svc from '../services/inventoryService';
import seedData from '../data/andbrewSeed.json';
import {
  INITIAL_AUDIT_LOG,
  INITIAL_BRAND,
  INITIAL_INVENTORY,
  INITIAL_KASBON,
  INITIAL_MENUS,
  OUTLET_META,
} from '../data/inventory';
import { round3 } from '../utils/poEngine';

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

function nowTime() {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export function useOutletData(outletId = OUTLET_ID) {
  const local = useLocalOutletData();
  const remote = isFirebaseConfigured ? useFirestoreOutletData(outletId || OUTLET_ID) : null;
  if (!remote) return local;
  if (remote.error && remote.categories.length === 0 && !remote.needsOnboarding) {
    return { ...local, source: 'local', error: remote.error };
  }
  return remote;
}

// ---------------------------------------------------------------------------
// Firestore (multi-tenant by outletId)
// ---------------------------------------------------------------------------
function useFirestoreOutletData(outletId) {
  const [outlet, setOutlet] = useState(null);
  const [rawCategories, setRawCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [menus, setMenus] = useState([]);
  const [requests, setRequests] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [checking, setChecking] = useState(true);
  const [ready, setReady] = useState({
    outlet: false,
    categories: false,
    items: false,
    menus: false,
    requests: false,
    purchaseOrders: false,
    auditLog: false,
  });
  const [error, setError] = useState(null);

  const startSubscriptions = useCallback(
    (oid, onError, cancelledRef) => {
      const mark = (key) => setReady((r) => (r[key] ? r : { ...r, [key]: true }));
      if (cancelledRef.current) return [];
      return [
        svc.subscribeOutlet(oid, (d) => (setOutlet(d), mark('outlet')), onError),
        svc.subscribeCategories(oid, (d) => (setRawCategories(d), mark('categories')), onError),
        svc.subscribeItems(oid, (d) => (setItems(d), mark('items')), onError),
        svc.subscribeMenus(oid, (d) => (setMenus(d), mark('menus')), onError),
        svc.subscribeRequests(oid, (d) => (setRequests(d), mark('requests')), onError),
        svc.subscribePurchaseOrders(oid, (d) => (setPurchaseOrders(d), mark('purchaseOrders')), onError),
        svc.subscribeAuditLogs(oid, (d) => (setAuditLog(d), mark('auditLog')), onError),
      ];
    },
    []
  );

  useEffect(() => {
    const cancelledRef = { current: false };
    let unsubs = [];
    const onError = (err) => {
      console.error('[Firestore]', err);
      setError(err);
    };

    setChecking(true);
    setError(null);
    setNeedsOnboarding(false);
    setReady({
      outlet: false,
      categories: false,
      items: false,
      menus: false,
      requests: false,
      purchaseOrders: false,
      auditLog: false,
    });

    svc
      .ensureOutletReady(outletId)
      .then((res) => {
        if (cancelledRef.current) return;
        if (res.needsOnboarding) {
          setNeedsOnboarding(true);
          setChecking(false);
          return;
        }
        setChecking(false);
        unsubs = startSubscriptions(outletId, onError, cancelledRef);
      })
      .catch((err) => {
        if (cancelledRef.current) return;
        onError(err);
        setChecking(false);
      });

    return () => {
      cancelledRef.current = true;
      unsubs.forEach((u) => u());
    };
  }, [outletId, startSubscriptions]);

  const categories = useMemo(
    () =>
      rawCategories.map((cat) => ({
        ...cat,
        items: items.filter((i) => i.categoryId === cat.id),
      })),
    [rawCategories, items]
  );

  const wrap = useCallback(
    (fn) =>
      async (...args) => {
        try {
          return await fn(outletId, ...args);
        } catch (err) {
          console.error('[Firestore]', err);
          setError(err);
          throw err;
        }
      },
    [outletId]
  );

  const attachAfterOnboarding = useCallback(() => {
    setNeedsOnboarding(false);
    const cancelledRef = { current: false };
    const onError = (err) => {
      console.error('[Firestore]', err);
      setError(err);
    };
    startSubscriptions(outletId, onError, cancelledRef);
  }, [outletId, startSubscriptions]);

  const actions = useMemo(
    () => ({
      initBlankOutlet: async (info) => {
        await svc.initBlankOutlet(outletId, info);
        attachAfterOnboarding();
      },
      loadDemoOutlet: async () => {
        await svc.seedDemoOutlet(outletId);
        attachAfterOnboarding();
      },
      resetToBlank: async () => {
        await svc.initBlankOutlet(outletId, {
          brandName: outlet?.brand?.brandName || 'Usaha Baru',
          businessType: outlet?.brand?.businessType,
          outletName: outlet?.brand?.outletName,
          city: outlet?.brand?.city,
          whatsapp: outlet?.brand?.whatsapp,
          cashAvailable: 0,
        });
      },
      setTheme: wrap((oid, theme) => svc.updateOutlet(oid, { theme })),
      saveBrand: wrap((oid, brand) => svc.updateOutlet(oid, { brand })),
      setCashAvailable: wrap((oid, cashAvailable) => svc.updateOutlet(oid, { cashAvailable })),
      setOnlineEnabled: wrap((oid, onlineEnabled) => svc.updateOutlet(oid, { onlineEnabled })),
      setKasbon: wrap((oid, kasbon) => svc.updateOutlet(oid, { kasbon })),
      addLog: wrap(svc.addLog),
      createCategory: wrap(svc.createCategoryIfMissing),
      adjustQuantity: wrap(svc.adjustItemQuantity),
      setStockQty: wrap(svc.setItemQuantity),
      addStock: wrap(svc.createStockItem),
      updateStock: wrap(svc.updateStockItem),
      deleteStock: wrap(svc.deleteStockItem),
      addMenu: wrap(svc.createMenuItem),
      saveMenu: wrap(svc.saveMenuItem),
      deleteMenu: wrap(svc.deleteMenuItem),
      addRequests: wrap(svc.upsertRequests),
      updateRequest: wrap(svc.updateRequest),
      removeRequest: wrap(svc.deleteRequest),
      commitBomOrder: wrap(svc.commitBomOrder),
      approvePo: wrap(svc.approvePo),
      confirmPoReceipt: wrap(svc.confirmPoReceipt),
      simulateSupplierReply: wrap(svc.simulateSupplierReply),
      resolvePoReplan: wrap(svc.resolvePoReplan),
      restoreUndoSnapshot: wrap(svc.restoreUndoSnapshot),
      batchSetStockQuantities: wrap(svc.batchSetStockQuantities),
      replaceDataset: wrap(svc.replaceDataset),
    }),
    [wrap, outletId, outlet, attachAfterOnboarding]
  );

  const loading = checking || (!needsOnboarding && !Object.values(ready).every(Boolean) && !error);

  return {
    source: 'firebase',
    loading,
    needsOnboarding,
    error,
    theme: outlet?.theme ?? 'system',
    brand: outlet?.brand ?? seedData.brand ?? INITIAL_BRAND,
    categories,
    menus,
    kasbon: outlet?.kasbon ?? [],
    cashAvailable: outlet?.cashAvailable ?? 0,
    dueSoon: outlet?.dueSoon ?? 0,
    requests,
    purchaseOrders,
    onlineEnabled: outlet?.onlineEnabled ?? true,
    trustProgress: outlet?.trustProgress ?? 0,
    poLimit: outlet?.poLimit ?? OUTLET_META.poLimit,
    auditLog,
    actions,
  };
}

// ---------------------------------------------------------------------------
// Local fallback (localStorage)
// ---------------------------------------------------------------------------
function useLocalOutletData() {
  const [saved] = useState(() => loadSavedDb());
  const [theme, setTheme] = useState(() => saved?.theme ?? 'system');
  const [brand, setBrand] = useState(() => saved?.brand ?? deepClone(seedData.brand ?? INITIAL_BRAND));
  const [categories, setCategories] = useState(
    () => saved?.categories ?? deepClone(seedData.categories ?? INITIAL_INVENTORY)
  );
  const [menus, setMenus] = useState(() => saved?.menus ?? deepClone(seedData.menus ?? INITIAL_MENUS));
  const [kasbon, setKasbon] = useState(() => saved?.kasbon ?? deepClone(seedData.kasbon ?? INITIAL_KASBON));
  const [cashAvailable, setCashAvailable] = useState(
    () => saved?.cashAvailable ?? seedData.cashAvailable ?? OUTLET_META.cashAvailable
  );
  const [requests, setRequests] = useState(() => saved?.requests ?? []);
  const [purchaseOrders, setPurchaseOrders] = useState(() => saved?.purchaseOrders ?? []);
  const [onlineEnabled, setOnlineEnabled] = useState(() => saved?.onlineEnabled ?? true);
  const [trustProgress, setTrustProgress] = useState(
    () => saved?.trustProgress ?? OUTLET_META.trustProgress
  );
  const [auditLog, setAuditLog] = useState(() => saved?.auditLog ?? deepClone(INITIAL_AUDIT_LOG));

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme,
          brand,
          categories,
          menus,
          kasbon,
          cashAvailable,
          requests,
          purchaseOrders,
          onlineEnabled,
          trustProgress,
          auditLog,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [theme, brand, categories, menus, kasbon, cashAvailable, requests, purchaseOrders, onlineEnabled, trustProgress, auditLog]);

  const appendLogs = useCallback((texts) => {
    const time = nowTime();
    const entries = texts.map((text, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random()}`,
      text,
      time,
    }));
    setAuditLog((prev) => [...entries.reverse(), ...prev]);
  }, []);

  const actions = useMemo(
    () => ({
      initBlankOutlet: async (info) => {
        setBrand({ ...INITIAL_BRAND, brandName: info.brandName || 'Usaha Baru', tagline: '' });
        setCategories((p) => p.map((c) => ({ ...c, items: [] })));
        setMenus([]);
        setRequests([]);
        setPurchaseOrders([]);
        setCashAvailable(Number(info.cashAvailable) || 0);
        appendLogs([`Toko baru dimulai dari 0: ${info.brandName || 'Usaha Baru'}`]);
      },
      loadDemoOutlet: async () => {
        setBrand(deepClone(seedData.brand ?? INITIAL_BRAND));
        setCategories(deepClone(seedData.categories ?? INITIAL_INVENTORY));
        setMenus(deepClone(seedData.menus ?? INITIAL_MENUS));
        setCashAvailable(seedData.cashAvailable ?? OUTLET_META.cashAvailable);
        setRequests([]);
        setPurchaseOrders([]);
        appendLogs(['Demo data andbrew coffee loaded']);
      },
      resetToBlank: async () => {
        setCategories((p) => p.map((c) => ({ ...c, items: [] })));
        setMenus([]);
        setRequests([]);
        setPurchaseOrders([]);
        setCashAvailable(0);
        appendLogs(['Toko dikosongkan ke 0']);
      },
      setTheme: async (v) => setTheme(v),
      saveBrand: async (v) => setBrand(v),
      setCashAvailable: async (v) => setCashAvailable(v),
      setOnlineEnabled: async (v) => setOnlineEnabled(v),
      setKasbon: async (v) => setKasbon(v),
      addLog: async (text) => appendLogs([text]),
      createCategory: async (id, title) =>
        setCategories((p) =>
          p.some((c) => c.id === id)
            ? p
            : [...p, { id, title, subtitle: 'Custom stock category.', cardWidth: 320, items: [] }]
        ),
      adjustQuantity: async (itemId, delta) =>
        setCategories((prev) =>
          prev.map((cat) => ({
            ...cat,
            items: cat.items.map((it) =>
              it.id === itemId ? { ...it, quantity: Math.max(0, round3(it.quantity + delta)) } : it
            ),
          }))
        ),
      setStockQty: async (itemId, qty) =>
        setCategories((prev) =>
          prev.map((cat) => ({
            ...cat,
            items: cat.items.map((it) =>
              it.id === itemId ? { ...it, quantity: Math.max(0, round3(qty)) } : it
            ),
          }))
        ),
      addStock: async (categoryId, newItem) =>
        setCategories((prev) =>
          prev.map((cat) => (cat.id === categoryId ? { ...cat, items: [...cat.items, newItem] } : cat))
        ),
      updateStock: async (itemId, patch) =>
        setCategories((prev) =>
          prev.map((cat) => ({
            ...cat,
            items: cat.items.map((it) => (it.id === itemId ? { ...it, ...patch } : it)),
          }))
        ),
      deleteStock: async (itemId) => {
        setCategories((prev) =>
          prev.map((cat) => ({ ...cat, items: cat.items.filter((it) => it.id !== itemId) }))
        );
        setRequests((prev) => prev.filter((r) => r.id !== itemId));
      },
      addMenu: async (newMenu) => setMenus((prev) => [newMenu, ...prev]),
      saveMenu: async (updated) =>
        setMenus((prev) => prev.map((m) => (m.id === updated.id ? updated : m))),
      deleteMenu: async (menuId) => setMenus((prev) => prev.filter((m) => m.id !== menuId)),
      addRequests: async (reqs) =>
        setRequests((prev) => {
          const ids = new Set(prev.map((r) => r.id));
          return [...prev, ...reqs.filter((r) => !ids.has(r.id))];
        }),
      updateRequest: async (reqId, patch) =>
        setRequests((prev) => prev.map((r) => (r.id === reqId ? { ...r, ...patch } : r))),
      removeRequest: async (reqId) => setRequests((prev) => prev.filter((r) => r.id !== reqId)),
      commitBomOrder: async (outcome) => {
        if (outcome.updatedItemDocs.length) {
          const itemMap = new Map(outcome.updatedItemDocs.map((i) => [i.id, i.quantity]));
          setCategories((prev) =>
            prev.map((cat) => ({
              ...cat,
              items: cat.items.map((it) =>
                itemMap.has(it.id) ? { ...it, quantity: itemMap.get(it.id) } : it
              ),
            }))
          );
        }
        if (outcome.updatedMenuDocs.length) {
          const menuMap = new Map(outcome.updatedMenuDocs.map((m) => [m.id, m]));
          setMenus((prev) => prev.map((m) => (menuMap.has(m.id) ? menuMap.get(m.id) : m)));
        }
        if (outcome.newDrafts.length) {
          setRequests((prev) => {
            const ids = new Set(prev.map((r) => r.id));
            return [...prev, ...outcome.newDrafts.filter((r) => !ids.has(r.id))];
          });
        }
        if (outcome.logs.length) appendLogs(outcome.logs);
      },
      approvePo: async ({ req, nextTrust, logText }) => {
        setRequests((prev) => prev.filter((r) => r.id !== req.id));
        setPurchaseOrders((prev) => [
          { ...req, id: `po-${Date.now()}`, itemId: req.id, status: 'SENT' },
          ...prev,
        ]);
        setTrustProgress(nextTrust);
        appendLogs([logText]);
      },
      confirmPoReceipt: async (po, currentItem) => {
        setPurchaseOrders((prev) =>
          prev.map((p) => (p.id === po.id ? { ...p, status: 'RECEIVED' } : p))
        );
        if (currentItem) {
          setCategories((prev) =>
            prev.map((cat) => ({
              ...cat,
              items: cat.items.map((it) =>
                it.id === po.itemId
                  ? { ...it, quantity: round3((it.quantity || 0) + Number(po.qty || 0)), expiryDays: 7 }
                  : it
              ),
            }))
          );
        }
        appendLogs([`Barang diterima (PO Closed): +${po.qty} ${po.unit} ${po.name} masuk ke stocks`]);
      },
      simulateSupplierReply: async (po) => {
        const newUnitCost = Math.round((po.unitCost || 25000) * 1.12);
        setPurchaseOrders((prev) =>
          prev.map((p) =>
            p.id === po.id
              ? {
                  ...p,
                  status: 'REPLAN_REQUIRED',
                  proposedUnitCost: newUnitCost,
                  supplierNote: 'Harga naik +12% minggu ini. [Ignored injection payload]',
                }
              : p
          )
        );
        appendLogs([
          `Replan Required (Guard Active): ${po.supplier} membalas harga ${po.name} naik +12% → butuh izin ulang Pemilik`,
        ]);
      },
      resolvePoReplan: async (po, decision) => {
        if (decision === 'accept') {
          setPurchaseOrders((prev) =>
            prev.map((p) =>
              p.id === po.id ? { ...p, status: 'SENT', unitCost: po.proposedUnitCost, replanned: true } : p
            )
          );
          appendLogs([`Replan disetujui Pemilik: PO ${po.name} lanjut dengan harga baru`]);
        } else {
          setPurchaseOrders((prev) =>
            prev.map((p) => (p.id === po.id ? { ...p, status: 'CANCELLED' } : p))
          );
          appendLogs([`PO dibatalkan Pemilik saat replan: ${po.name}`]);
        }
      },
      restoreUndoSnapshot: async (snapshot, logText) => {
        const itemMap = new Map((snapshot.items || []).map((i) => [i.id, i.quantity]));
        const menuMap = new Map((snapshot.menus || []).map((m) => [m.id, m]));
        setCategories((prev) =>
          prev.map((cat) => ({
            ...cat,
            items: cat.items.map((it) =>
              itemMap.has(it.id) ? { ...it, quantity: itemMap.get(it.id) } : it
            ),
          }))
        );
        setMenus((prev) =>
          prev.map((m) =>
            menuMap.has(m.id)
              ? { ...m, portions: menuMap.get(m.id).portions, onlineQuota: menuMap.get(m.id).onlineQuota }
              : m
          )
        );
        appendLogs([logText]);
      },
      batchSetStockQuantities: async (updates = [], logText) => {
        const map = new Map(updates.map((u) => [u.id, Math.max(0, round3(Number(u.quantity) || 0))]));
        setCategories((prev) =>
          prev.map((cat) => ({
            ...cat,
            items: cat.items.map((it) => (map.has(it.id) ? { ...it, quantity: map.get(it.id) } : it)),
          }))
        );
        if (logText) appendLogs([logText]);
      },
      replaceDataset: async (payload, logText) => {
        if (payload.theme) setTheme(payload.theme);
        if (payload.brand) setBrand(payload.brand);
        if (Array.isArray(payload.categories)) setCategories(payload.categories);
        if (Array.isArray(payload.menus)) setMenus(payload.menus);
        if (Array.isArray(payload.kasbon)) setKasbon(payload.kasbon);
        if (typeof payload.cashAvailable === 'number') setCashAvailable(payload.cashAvailable);
        if (Array.isArray(payload.requests)) setRequests(payload.requests);
        if (typeof payload.onlineEnabled === 'boolean') setOnlineEnabled(payload.onlineEnabled);
        if (typeof payload.trustProgress === 'number') setTrustProgress(payload.trustProgress);
        if (logText) appendLogs([logText]);
      },
    }),
    [appendLogs]
  );

  return {
    source: 'local',
    loading: false,
    needsOnboarding: false,
    error: null,
    theme,
    brand,
    categories,
    menus,
    kasbon,
    cashAvailable,
    dueSoon: OUTLET_META.dueSoon,
    requests,
    purchaseOrders,
    onlineEnabled,
    trustProgress,
    poLimit: OUTLET_META.poLimit,
    auditLog,
    actions,
  };
}
