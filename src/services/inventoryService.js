import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, OUTLET_ID } from '../lib/firebase';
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

const outletRef = (oid = OUTLET_ID) => doc(db, 'outlets', oid);
const col = (oid = OUTLET_ID, name) => collection(db, 'outlets', oid, name);
const docIn = (oid = OUTLET_ID, name, id) => doc(db, 'outlets', oid, name, id);

function nowTime() {
  return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function clean(value) {
  if (Array.isArray(value)) return value.map(clean);
  if (value && typeof value === 'object' && value.constructor === Object) {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (v !== undefined) out[k] = clean(v);
    }
    return out;
  }
  return value;
}

async function commitOps(ops) {
  const CHUNK = 380;
  for (let i = 0; i < ops.length; i += CHUNK) {
    const batch = writeBatch(db);
    for (const op of ops.slice(i, i + CHUNK)) op(batch);
    await batch.commit();
  }
}

const DEFAULT_BLANK_CATEGORIES = [
  { id: 'dairy', title: 'Dairy', subtitle: 'Fresh milk, cheese, butter & plant-based staples.', cardWidth: 320 },
  { id: 'bakings', title: 'Bakings', subtitle: 'Core flours & pastry essentials for daily production.', cardWidth: 384 },
  { id: 'coffee', title: 'Coffee', subtitle: 'Specialty beans & barista milk for dine-in and online.', cardWidth: 320 },
  { id: 'matcha', title: 'Matcha', subtitle: 'Ceremonial matcha & roasted tea powders.', cardWidth: 320 },
  { id: 'beverage-stuff', title: 'Beverage Stuff', subtitle: 'Syrups, palm sugar, sauces & bar prep.', cardWidth: 320 },
];

// ---------- Outlet Initialization / Onboarding ----------

export async function ensureOutletReady(oid = OUTLET_ID) {
  const snap = await getDoc(outletRef(oid));
  if (snap.exists() && snap.data()?.schemaVersion === 2) {
    return { needsOnboarding: false };
  }
  // Legacy shared demo outlet automatically upgrades to andbrew v2
  if (oid === OUTLET_ID) {
    await seedDemoOutlet(oid);
    return { needsOnboarding: false };
  }
  // Brand-new account starts from 0 via OnboardingModal
  return { needsOnboarding: true };
}

export async function initBlankOutlet(oid, info = {}) {
  const [oldCats, oldItems, oldMenus, oldReqs, oldPos] = await Promise.all([
    getDocs(col(oid, 'categories')),
    getDocs(col(oid, 'items')),
    getDocs(col(oid, 'menus')),
    getDocs(col(oid, 'requests')),
    getDocs(col(oid, 'purchaseOrders')),
  ]);

  const ops = [];
  oldCats.forEach((d) => ops.push((b) => b.delete(d.ref)));
  oldItems.forEach((d) => ops.push((b) => b.delete(d.ref)));
  oldMenus.forEach((d) => ops.push((b) => b.delete(d.ref)));
  oldReqs.forEach((d) => ops.push((b) => b.delete(d.ref)));
  oldPos.forEach((d) => ops.push((b) => b.delete(d.ref)));

  const brandName = (info.brandName || '').trim() || 'Usaha Baru';
  const initials =
    brandName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toLowerCase())
      .join('') || 'ub';

  ops.push((b) =>
    b.set(
      outletRef(oid),
      clean({
        schemaVersion: 2,
        onboarded: true,
        theme: info.theme || 'system',
        brand: {
          brandName,
          initials,
          businessType: info.businessType || 'Kafe & Bakery',
          outletName: (info.outletName || '').trim() || 'Outlet Utama',
          city: (info.city || '').trim() || 'Indonesia',
          whatsapp: (info.whatsapp || '').trim() || '+62 812-0000-0000',
          gobizId: (info.gobizId || '').trim() || '—',
          hours: '08:00 – 22:00 WIB',
          quietHours: '22:00 – 06:00 WIB',
          tagline: (info.tagline || '').trim(),
        },
        cashAvailable: Math.max(0, Number(info.cashAvailable) || 0),
        dueSoon: 0,
        todayRevenue: 0,
        dineInShare: 100,
        onlineShare: 0,
        onlineEnabled: true,
        trustProgress: 0,
        poLimit: 1500000,
        kasbon: [],
        updatedAt: serverTimestamp(),
      })
    )
  );

  DEFAULT_BLANK_CATEGORIES.forEach((cat, idx) => {
    ops.push((b) => b.set(docIn(oid, 'categories', cat.id), { ...cat, order: idx }));
  });

  ops.push((b) =>
    b.set(doc(col(oid, 'auditLogs')), {
      text: `Toko baru dimulai dari 0: ${brandName}`,
      time: nowTime(),
      createdAt: serverTimestamp(),
    })
  );

  await commitOps(ops);
}

export async function seedDemoOutlet(oid = OUTLET_ID) {
  const [oldCats, oldItems, oldMenus] = await Promise.all([
    getDocs(col(oid, 'categories')),
    getDocs(col(oid, 'items')),
    getDocs(col(oid, 'menus')),
  ]);

  const categories = seedData.categories ?? INITIAL_INVENTORY;
  const menus = seedData.menus ?? INITIAL_MENUS;

  const ops = [];
  oldCats.forEach((d) => ops.push((b) => b.delete(d.ref)));
  oldItems.forEach((d) => ops.push((b) => b.delete(d.ref)));
  oldMenus.forEach((d) => ops.push((b) => b.delete(d.ref)));

  ops.push((b) =>
    b.set(
      outletRef(oid),
      clean({
        schemaVersion: 2,
        onboarded: true,
        theme: seedData.theme ?? 'dark',
        brand: seedData.brand ?? INITIAL_BRAND,
        cashAvailable: seedData.cashAvailable ?? OUTLET_META.cashAvailable,
        dueSoon: OUTLET_META.dueSoon,
        todayRevenue: OUTLET_META.todayRevenue,
        dineInShare: OUTLET_META.dineInShare,
        onlineShare: OUTLET_META.onlineShare,
        onlineEnabled: seedData.onlineEnabled ?? true,
        trustProgress: seedData.trustProgress ?? OUTLET_META.trustProgress,
        poLimit: OUTLET_META.poLimit,
        kasbon: seedData.kasbon ?? INITIAL_KASBON,
        updatedAt: serverTimestamp(),
      })
    )
  );

  categories.forEach((cat, catIdx) => {
    const { items = [], id: catId, ...catData } = cat;
    ops.push((b) => b.set(docIn(oid, 'categories', catId), clean({ ...catData, order: catIdx })));
    items.forEach((item, itemIdx) => {
      const { id: itemId, ...itemData } = item;
      ops.push((b) =>
        b.set(
          docIn(oid, 'items', itemId),
          clean({ ...itemData, categoryId: catId, order: itemIdx, updatedAt: serverTimestamp() })
        )
      );
    });
  });

  menus.forEach((menu, menuIdx) => {
    const { id: menuId, ...menuData } = menu;
    ops.push((b) =>
      b.set(
        docIn(oid, 'menus', menuId),
        clean({ ...menuData, order: menuIdx, updatedAt: serverTimestamp() })
      )
    );
  });

  const initLog = INITIAL_AUDIT_LOG[0] || {
    id: 'init-1',
    text: 'AdaKok synced andbrew coffee with GoBiz & Firebase Firestore',
    time: '07:30',
  };
  ops.push((b) =>
    b.set(docIn(oid, 'auditLogs', initLog.id || 'init-1'), {
      text: 'AdaKok synced andbrew coffee with GoBiz & Firebase Firestore',
      time: initLog.time || '07:30',
      createdAt: serverTimestamp(),
    })
  );

  await commitOps(ops);
  return true;
}

// ---------- Subscriptions ----------

function subscribeCol(q, onData, onError) {
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError
  );
}

export const subscribeOutlet = (oid, onData, onError) =>
  onSnapshot(outletRef(oid), (s) => onData(s.exists() ? s.data() : null), onError);

export const subscribeCategories = (oid, onData, onError) =>
  subscribeCol(query(col(oid, 'categories'), orderBy('order')), onData, onError);

export const subscribeItems = (oid, onData, onError) =>
  subscribeCol(query(col(oid, 'items'), orderBy('order')), onData, onError);

export const subscribeMenus = (oid, onData, onError) =>
  subscribeCol(query(col(oid, 'menus'), orderBy('order')), onData, onError);

export const subscribeRequests = (oid, onData, onError) =>
  subscribeCol(query(col(oid, 'requests'), orderBy('createdAt')), onData, onError);

export const subscribePurchaseOrders = (oid, onData, onError) =>
  subscribeCol(query(col(oid, 'purchaseOrders'), orderBy('approvedAt', 'desc'), limit(20)), onData, onError);

export const subscribeAuditLogs = (oid, onData, onError) =>
  subscribeCol(query(col(oid, 'auditLogs'), orderBy('createdAt', 'desc'), limit(80)), onData, onError);

// ---------- Mutations ----------

export function updateOutlet(oid, patch) {
  return setDoc(outletRef(oid), clean({ ...patch, updatedAt: serverTimestamp() }), { merge: true });
}

export function addLog(oid, text, extra = {}) {
  return addDoc(
    col(oid, 'auditLogs'),
    clean({ text, time: nowTime(), ...extra, createdAt: serverTimestamp() })
  );
}

export function createCategoryIfMissing(oid, catId, title) {
  return setDoc(
    docIn(oid, 'categories', catId),
    {
      title,
      subtitle: 'Custom stock category.',
      cardWidth: 320,
      order: Date.now(),
    },
    { merge: true }
  );
}

export function setItemQuantity(oid, itemId, quantity) {
  return updateDoc(docIn(oid, 'items', itemId), {
    quantity: Math.max(0, round3(quantity)),
    updatedAt: serverTimestamp(),
  });
}

export async function adjustItemQuantity(oid, itemId, delta) {
  const ref = docIn(oid, 'items', itemId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error('Item tidak ditemukan');
    const before = snap.data().quantity ?? 0;
    const after = Math.max(0, round3(before + delta));
    tx.update(ref, { quantity: after, updatedAt: serverTimestamp() });
  });
}

export function createStockItem(oid, categoryId, newItem) {
  const { id, ...data } = newItem;
  return setDoc(
    docIn(oid, 'items', id),
    clean({ ...data, categoryId, order: Date.now(), updatedAt: serverTimestamp() })
  );
}

export function updateStockItem(oid, itemId, patch) {
  return updateDoc(docIn(oid, 'items', itemId), clean({ ...patch, updatedAt: serverTimestamp() }));
}

export async function deleteStockItem(oid, itemId) {
  const batch = writeBatch(db);
  batch.delete(docIn(oid, 'items', itemId));
  batch.delete(docIn(oid, 'requests', itemId));
  await batch.commit();
}

export function createMenuItem(oid, newMenu) {
  const { id, ...data } = newMenu;
  return setDoc(
    docIn(oid, 'menus', id),
    clean({ ...data, order: -Date.now(), updatedAt: serverTimestamp() })
  );
}

export function saveMenuItem(oid, menu) {
  const { id, ...data } = menu;
  return setDoc(docIn(oid, 'menus', id), clean({ ...data, updatedAt: serverTimestamp() }), {
    merge: true,
  });
}

export function deleteMenuItem(oid, menuId) {
  return deleteDoc(docIn(oid, 'menus', menuId));
}

export async function upsertRequests(oid, requests) {
  if (!requests.length) return;
  const batch = writeBatch(db);
  for (const r of requests) {
    const { id, ...data } = r;
    batch.set(docIn(oid, 'requests', id), clean({ ...data, status: 'draft', createdAt: serverTimestamp() }));
  }
  await batch.commit();
}

export function updateRequest(oid, reqId, patch) {
  return updateDoc(docIn(oid, 'requests', reqId), clean(patch));
}

export function deleteRequest(oid, reqId) {
  return deleteDoc(docIn(oid, 'requests', reqId));
}

export async function commitBomOrder(oid, outcome) {
  const batch = writeBatch(db);

  for (const item of outcome.updatedItemDocs) {
    const { id, category, ...data } = item;
    batch.set(docIn(oid, 'items', id), clean({ ...data, updatedAt: serverTimestamp() }), {
      merge: true,
    });
  }
  for (const menu of outcome.updatedMenuDocs) {
    const { id, ...data } = menu;
    batch.set(docIn(oid, 'menus', id), clean({ ...data, updatedAt: serverTimestamp() }), {
      merge: true,
    });
  }
  for (const req of outcome.newDrafts) {
    const { id, ...data } = req;
    batch.set(
      docIn(oid, 'requests', id),
      clean({ ...data, status: 'draft', createdAt: serverTimestamp() })
    );
  }
  const time = nowTime();
  for (const text of outcome.logs) {
    batch.set(doc(col(oid, 'auditLogs')), {
      text,
      time,
      createdAt: serverTimestamp(),
    });
  }

  await batch.commit();
}

export async function approvePo(oid, { req, nextTrust, logText }) {
  const batch = writeBatch(db);
  const { id, createdAt, ...data } = req;
  batch.set(
    doc(col(oid, 'purchaseOrders')),
    clean({ ...data, itemId: id, status: 'SENT', approvedAt: serverTimestamp() })
  );
  batch.delete(docIn(oid, 'requests', id));
  batch.set(outletRef(oid), { trustProgress: nextTrust, updatedAt: serverTimestamp() }, { merge: true });
  batch.set(doc(col(oid, 'auditLogs')), {
    text: logText,
    time: nowTime(),
    createdAt: serverTimestamp(),
  });
  await batch.commit();
}

export async function confirmPoReceipt(oid, po, currentItem) {
  const batch = writeBatch(db);
  batch.update(docIn(oid, 'purchaseOrders', po.id), {
    status: 'RECEIVED',
    receivedAt: serverTimestamp(),
  });
  if (currentItem) {
    batch.update(docIn(oid, 'items', po.itemId), {
      quantity: round3((currentItem.quantity || 0) + Number(po.qty || 0)),
      expiryDays: currentItem.defaultFreshDays || 7,
      updatedAt: serverTimestamp(),
    });
  }
  batch.set(doc(col(oid, 'auditLogs')), {
    text: `Barang diterima (PO Closed): +${po.qty} ${po.unit} ${po.name} masuk ke stocks`,
    time: nowTime(),
    createdAt: serverTimestamp(),
  });
  await batch.commit();
}

export async function simulateSupplierReply(oid, po) {
  const newUnitCost = Math.round((po.unitCost || 25000) * 1.12);
  const batch = writeBatch(db);
  batch.update(docIn(oid, 'purchaseOrders', po.id), {
    status: 'REPLAN_REQUIRED',
    proposedUnitCost: newUnitCost,
    supplierNote: 'Harga naik +12% minggu ini. [Ignored injection payload]',
  });
  batch.set(doc(col(oid, 'auditLogs')), {
    text: `Replan Required (Guard Active): ${po.supplier} membalas harga ${po.name} naik +12% → butuh izin ulang Pemilik`,
    time: nowTime(),
    createdAt: serverTimestamp(),
  });
  await batch.commit();
}

export async function resolvePoReplan(oid, po, decision) {
  const batch = writeBatch(db);
  if (decision === 'accept') {
    batch.update(docIn(oid, 'purchaseOrders', po.id), {
      status: 'SENT',
      unitCost: po.proposedUnitCost,
      replanned: true,
    });
    batch.set(doc(col(oid, 'auditLogs')), {
      text: `Replan disetujui Pemilik: PO ${po.name} lanjut dengan harga baru`,
      time: nowTime(),
      createdAt: serverTimestamp(),
    });
  } else {
    batch.update(docIn(oid, 'purchaseOrders', po.id), { status: 'CANCELLED' });
    batch.set(doc(col(oid, 'auditLogs')), {
      text: `PO dibatalkan Pemilik saat replan: ${po.name}`,
      time: nowTime(),
      createdAt: serverTimestamp(),
    });
  }
  await batch.commit();
}

export async function restoreUndoSnapshot(oid, snapshot, logText) {
  const batch = writeBatch(db);
  for (const it of snapshot.items || []) {
    batch.update(docIn(oid, 'items', it.id), {
      quantity: it.quantity,
      updatedAt: serverTimestamp(),
    });
  }
  for (const m of snapshot.menus || []) {
    batch.update(docIn(oid, 'menus', m.id), {
      portions: m.portions,
      onlineQuota: m.onlineQuota,
      updatedAt: serverTimestamp(),
    });
  }
  batch.set(doc(col(oid, 'auditLogs')), {
    text: logText,
    time: nowTime(),
    createdAt: serverTimestamp(),
  });
  await batch.commit();
}

export async function batchSetStockQuantities(oid, updates = [], logText) {
  if (!updates.length && !logText) return;
  const batch = writeBatch(db);
  for (const u of updates) {
    batch.update(docIn(oid, 'items', u.id), {
      quantity: Math.max(0, round3(Number(u.quantity) || 0)),
      updatedAt: serverTimestamp(),
    });
  }
  if (logText) {
    batch.set(doc(col(oid, 'auditLogs')), {
      text: logText,
      time: nowTime(),
      createdAt: serverTimestamp(),
    });
  }
  await batch.commit();
}

export async function replaceDataset(oid, payload, logText) {
  const [oldCats, oldItems, oldMenus, oldReqs] = await Promise.all([
    getDocs(col(oid, 'categories')),
    getDocs(col(oid, 'items')),
    getDocs(col(oid, 'menus')),
    getDocs(col(oid, 'requests')),
  ]);

  const ops = [];
  oldCats.forEach((d) => ops.push((b) => b.delete(d.ref)));
  oldItems.forEach((d) => ops.push((b) => b.delete(d.ref)));
  oldMenus.forEach((d) => ops.push((b) => b.delete(d.ref)));
  oldReqs.forEach((d) => ops.push((b) => b.delete(d.ref)));

  ops.push((b) =>
    b.set(
      outletRef(oid),
      clean({
        schemaVersion: 2,
        onboarded: true,
        theme: payload.theme ?? 'dark',
        brand: payload.brand ?? INITIAL_BRAND,
        cashAvailable: payload.cashAvailable ?? OUTLET_META.cashAvailable,
        dueSoon: OUTLET_META.dueSoon,
        todayRevenue: OUTLET_META.todayRevenue,
        dineInShare: OUTLET_META.dineInShare,
        onlineShare: OUTLET_META.onlineShare,
        onlineEnabled: payload.onlineEnabled ?? true,
        trustProgress: payload.trustProgress ?? OUTLET_META.trustProgress,
        poLimit: OUTLET_META.poLimit,
        kasbon: payload.kasbon ?? INITIAL_KASBON,
        updatedAt: serverTimestamp(),
      })
    )
  );

  (payload.categories ?? []).forEach((cat, catIdx) => {
    const { items = [], id: catId, ...catData } = cat;
    ops.push((b) => b.set(docIn(oid, 'categories', catId), clean({ ...catData, order: catIdx })));
    items.forEach((item, itemIdx) => {
      const { id: itemId, category, ...itemData } = item;
      ops.push((b) =>
        b.set(
          docIn(oid, 'items', itemId),
          clean({ ...itemData, categoryId: catId, order: itemIdx, updatedAt: serverTimestamp() })
        )
      );
    });
  });

  (payload.menus ?? []).forEach((menu, menuIdx) => {
    const { id: menuId, ...menuData } = menu;
    ops.push((b) =>
      b.set(
        docIn(oid, 'menus', menuId),
        clean({ ...menuData, order: menuIdx, updatedAt: serverTimestamp() })
      )
    );
  });

  (payload.requests ?? []).forEach((req) => {
    const { id: reqId, ...reqData } = req;
    ops.push((b) =>
      b.set(
        docIn(oid, 'requests', reqId),
        clean({ ...reqData, status: 'draft', createdAt: serverTimestamp() })
      )
    );
  });

  if (logText) {
    ops.push((b) =>
      b.set(doc(col(oid, 'auditLogs')), {
        text: logText,
        time: nowTime(),
        createdAt: serverTimestamp(),
      })
    );
  }

  await commitOps(ops);
}
