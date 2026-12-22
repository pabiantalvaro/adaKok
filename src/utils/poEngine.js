import { computeMaxPortions, estimateDaysLeft, formatQty, formatRupiah, getStockLevel } from '../data/inventory';

export function round3(n) {
  return Math.round(n * 1000) / 1000;
}

export function getEffectiveExpiryDays(item) {
  if (typeof item?.expiryDays === 'number' && !Number.isNaN(item.expiryDays)) {
    return item.expiryDays;
  }
  if (item?.id === 'dairy-rich-milk') return 2;
  if (item?.id === 'bakings-eggs') return 3;
  if (item?.id === 'dairy-oat-milk') return 4;
  if (item?.id === 'bev-simple-syrup') return 4;
  if (item?.id === 'matcha-ceremonial') return 14;
  if (item?.categoryId === 'dairy' || item?.artwork === 'rich-milk') return 3;
  return 30;
}

export function getExpiringItems(allItems = [], maxDays = 4) {
  return allItems
    .filter((item) => (item.quantity || 0) > 0 && getEffectiveExpiryDays(item) <= maxDays)
    .map((item) => ({ ...item, expiryDays: getEffectiveExpiryDays(item) }))
    .sort((a, b) => a.expiryDays - b.expiryDays);
}

export function buildAntiWastePromo(expiringItem, menus = [], brand) {
  const linked = menus.filter((m) =>
    (m.recipe || []).some((r) => r.stockId === expiringItem.id)
  );
  const chosen = (linked.length > 0 ? linked : menus.slice(0, 2)).slice(0, 3);
  const menuList = chosen.length > 0 ? chosen.map((m) => m.name).join(', ') : 'menu favorit kami';
  const cleanName = expiringItem.name.replace('\n', ' ');
  const message = [
    `Promo Flash Hari Ini di *${brand?.brandName || 'andbrew coffee'}*!`,
    `Diskon spesial *15%* untuk *${menuList}* khusus hari ini (persediaan batch segar terbatas).`,
    `Yuk mampir ke ${brand?.outletName || 'outlet kami'} atau pesan lewat GoFood sebelum kehabisan!`,
  ].join('\n');

  return {
    menuList,
    message,
    waUrl: `https://wa.me/?text=${encodeURIComponent(message)}`,
    logText: `Anti-Waste Promo dibuat untuk ${cleanName} (exp ${expiringItem.expiryDays}h): diskon 15% ${menuList}`,
  };
}

export function computeMenuMargin(menu, allItems = [], commissionPct = 20) {
  const itemMap = new Map(allItems.map((i) => [i.id, i]));
  let hpp = 0;
  for (const r of menu?.recipe || []) {
    const stock = itemMap.get(r.stockId);
    if (!stock || !r.qty) continue;
    hpp += Number(r.qty) * Number(stock.unitCost || 0);
  }
  hpp = Math.round(hpp);
  const price = Number(menu?.price) || 0;
  const dineInProfit = price - hpp;
  const dineInPct = price > 0 ? Math.round((dineInProfit / price) * 100) : 0;
  const netGoFoodRevenue = Math.round(price * (1 - commissionPct / 100));
  const gofoodProfit = netGoFoodRevenue - hpp;
  const gofoodPct = price > 0 ? Math.round((gofoodProfit / price) * 100) : 0;
  const lowMargin = price > 0 && (menu?.recipe?.length || 0) > 0 && gofoodPct < 35;

  return {
    hpp,
    price,
    dineInProfit,
    dineInPct,
    netGoFoodRevenue,
    gofoodProfit,
    gofoodPct,
    commissionPct,
    lowMargin,
  };
}

export function analyzeItemForPo(item, menus = [], cashAvailable = 4850000, dueSoon = 1200000) {
  const dependentMenus = menus.filter((m) =>
    (m.recipe || []).some((r) => r.stockId === item.id)
  );
  const unitCost = item.unitCost || 25000;
  const dailyMenuRevenue =
    dependentMenus.length > 0
      ? dependentMenus.reduce((sum, m) => sum + (m.price || 0), 0)
      : unitCost * 2;
  const level = getStockLevel(item);
  const defaultQty =
    item.dailyUsage > 0
      ? Math.max(level === 'critical' ? 4 : 2, Math.ceil(item.dailyUsage * (level === 'critical' ? 3.5 : 2.5)))
      : level === 'critical'
      ? 6
      : 4;
  const revenuePerRupiah = dailyMenuRevenue / Math.max(1, unitCost);

  return {
    dependentMenus,
    dailyMenuRevenue,
    revenuePerRupiah,
    defaultQty,
    unitCost,
    level,
    daysLeft: estimateDaysLeft(item),
    dueSoon,
    cashAvailable,
  };
}

export function buildCashAwareDrafts(
  lowItems,
  existingRequests = [],
  menus = [],
  cashAvailable = 4850000,
  dueSoon = 1200000
) {
  const existingIds = new Set(existingRequests.map((r) => r.id));
  const candidates = lowItems
    .filter((item) => !existingIds.has(item.id))
    .map((item) => ({
      item,
      info: analyzeItemForPo(item, menus, cashAvailable, dueSoon),
    }))
    .sort((a, b) => {
      const critA = a.info.level === 'critical' ? 1 : 0;
      const critB = b.info.level === 'critical' ? 1 : 0;
      if (critA !== critB) return critB - critA;
      return b.info.revenuePerRupiah - a.info.revenuePerRupiah;
    });

  let remainingCash = Math.max(
    0,
    cashAvailable - existingRequests.reduce((sum, r) => sum + (r.unitCost || 0) * r.qty, 0)
  );

  return candidates.map(({ item, info }) => {
    let qty = info.defaultQty;
    let cashTrimmed = false;
    if (qty * info.unitCost > remainingCash && remainingCash >= info.unitCost) {
      qty = Math.max(1, Math.floor(remainingCash / info.unitCost));
      cashTrimmed = true;
    }
    remainingCash = Math.max(0, remainingCash - qty * info.unitCost);

    return {
      id: item.id,
      name: item.name.replace('\n', ' '),
      brand: item.brand,
      supplier: item.supplier || 'Preferred Supplier',
      qty,
      suggestedQty: info.defaultQty,
      edited: false,
      cashTrimmed,
      dependentMenuNames: info.dependentMenus.map((m) => m.name),
      revenuePerRupiah: Math.round(info.revenuePerRupiah * 100) / 100,
      unit: item.unit,
      unitCost: info.unitCost,
    };
  });
}

export function computeBomOrderOutcome({
  menu,
  action,
  qty = 1,
  categories,
  menus,
  requests,
  cashAvailable,
  dueSoon = 1200000,
  onlineEnabled = true,
}) {
  const orderCount = Math.max(1, Math.min(20, Math.round(Number(qty) || 1)));

  if (action === 'release') {
    const updatedMenu = { ...menu, onlineQuota: 99 };
    const text = `Sisa kuota ${menu.name} dilepas ke online`;
    return {
      deductions: [],
      updatedItemDocs: [],
      updatedMenuDocs: [updatedMenu],
      newDrafts: [],
      autoPaused: false,
      nextPortions: menu.portions,
      nextOnlineAvail: onlineEnabled ? Math.max(0, menu.portions - menu.buffer) : 0,
      logs: [text],
      toastText: text,
      bannerSummary: null,
    };
  }

  const deductionMap = new Map();
  for (const ing of menu.recipe || []) {
    if (!ing.stockId || !ing.qty || ing.qty <= 0) continue;
    deductionMap.set(
      ing.stockId,
      round3((deductionMap.get(ing.stockId) || 0) + ing.qty * orderCount)
    );
  }

  const deductions = [];
  const updatedItemDocs = [];
  const updatedAllItems = [];

  for (const cat of categories) {
    for (const item of cat.items) {
      const amount = deductionMap.get(item.id);
      if (amount) {
        const beforeQty = item.quantity;
        const afterQty = Math.max(0, round3(beforeQty - amount));
        const beforeLevel = getStockLevel(item);
        const itemAfter = { ...item, categoryId: cat.id, quantity: afterQty };
        const afterLevel = getStockLevel(itemAfter);
        deductions.push({
          id: item.id,
          name: item.name.replace('\n', ' '),
          unit: item.unit,
          deducted: amount,
          beforeQty,
          afterQty,
          beforeLevel,
          afterLevel,
          itemAfter,
        });
        updatedItemDocs.push(itemAfter);
        updatedAllItems.push(itemAfter);
      } else {
        updatedAllItems.push({ ...item, categoryId: cat.id });
      }
    }
  }

  const prevOnlineAvail = onlineEnabled
    ? Math.max(0, Math.min(menu.portions - menu.buffer, menu.onlineQuota))
    : 0;

  const maxFromBom = computeMaxPortions(menu, updatedAllItems);
  const nextPortions = Math.max(0, Math.min(menu.portions - orderCount, maxFromBom));
  const nextOnlineQuota =
    action === 'gofood' ? Math.max(0, menu.onlineQuota - orderCount) : menu.onlineQuota;

  const updatedMenuDocs = [{ ...menu, portions: nextPortions, onlineQuota: nextOnlineQuota }];

  for (const other of menus) {
    if (other.id === menu.id) continue;
    const sharesIngredient = (other.recipe || []).some((r) => deductionMap.has(r.stockId));
    if (!sharesIngredient) continue;
    const otherMax = computeMaxPortions(other, updatedAllItems);
    const otherNextPortions = Math.min(other.portions, otherMax);
    if (otherNextPortions !== other.portions) {
      updatedMenuDocs.push({ ...other, portions: otherNextPortions });
    }
  }

  const nextOnlineAvail = onlineEnabled
    ? Math.max(0, Math.min(nextPortions - menu.buffer, nextOnlineQuota))
    : 0;
  const autoPaused =
    onlineEnabled && prevOnlineAvail > 0 && nextOnlineAvail === 0 && nextPortions > 0;

  const existingIds = new Set(requests.map((r) => r.id));
  const triggeredItems = deductions
    .filter(
      (d) =>
        (d.afterLevel === 'critical' || (d.beforeLevel === 'normal' && d.afterLevel === 'warning')) &&
        !existingIds.has(d.id)
    )
    .map((d) => d.itemAfter);

  const newDrafts =
    triggeredItems.length > 0
      ? buildCashAwareDrafts(triggeredItems, requests, menus, cashAvailable, dueSoon)
      : [];

  const bomParts = deductions
    .map((d) => `−${formatQty(d.deducted)} ${d.unit} ${d.name}`)
    .join(', ');
  const channelLabel = action === 'gofood' ? 'GoFood' : 'Dine-in';

  const logs = [
    `${channelLabel}: ${orderCount}× ${menu.name}${bomParts ? ` (${bomParts})` : ''}`,
  ];
  if (autoPaused) {
    logs.push(
      `Auto-Pause GoFood: ${menu.name} dihentikan di GoFood (sisa ${nextPortions} porsi diamankan untuk buffer Dine-in)`
    );
  }
  for (const draft of newDrafts) {
    logs.push(
      `Auto-drafted cash-aware PO: ${draft.name} (+${draft.qty} ${draft.unit} · ${formatRupiah(
        draft.qty * draft.unitCost
      )})`
    );
  }

  let toastText = `${channelLabel}: ${orderCount}× ${menu.name}`;
  if (autoPaused) toastText += ' · GoFood auto-paused!';
  else if (newDrafts.length > 0) toastText += ` · +${newDrafts.length} draft PO`;

  const bannerSummary = {
    channelLabel,
    menuName: menu.name,
    orderCount,
    deductions: deductions.map(({ id, name, unit, deducted, afterQty, afterLevel }) => ({
      id,
      name,
      unit,
      deducted,
      afterQty,
      afterLevel,
    })),
    autoPaused,
    nextPortions,
    draftedCount: newDrafts.length,
    time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
  };

  return {
    deductions,
    updatedItemDocs,
    updatedMenuDocs,
    newDrafts,
    autoPaused,
    nextPortions,
    nextOnlineAvail,
    logs,
    toastText,
    bannerSummary,
  };
}

export function buildSupplierWhatsAppUrl(req, brand) {
  const total = (req.unitCost || 0) * req.qty;
  const text = [
    `Halo ${req.supplier},`,
    `Kami dari *${brand?.brandName || 'andbrew coffee'}*${
      brand?.outletName ? ` (${brand.outletName})` : ''
    } ingin memesan:`,
    `• *${req.name}* (${req.brand}): *${req.qty} ${req.unit}*`,
    `• Estimasi total: *${formatRupiah(total)}*`,
    '',
    'Mohon konfirmasi stok & estimasi pengiriman. Terima kasih!',
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}
