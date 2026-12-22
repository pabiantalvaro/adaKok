import {
  computeMaxPortions,
  estimateDaysLeft,
  formatQty,
  formatRupiah,
  getStockLevel,
} from '../data/inventory';
import { computeMenuMargin, getExpiringItems } from './poEngine';

const SLANG_ALIASES = [
  { pattern: /\b(kopsu|kopi\s*susu|milky)\b/i, keywords: ['kopi susu', 'milky'] },
  { pattern: /\boat\b/i, keywords: ['oat latte', 'oat'] },
  { pattern: /\bmatcha\s*(basque|cake|cheesecake)\b/i, keywords: ['matcha basque'] },
  { pattern: /\bmatcha\s*cloud\b/i, keywords: ['matcha cloud'] },
  { pattern: /\bdirty\s*matcha\b/i, keywords: ['dirty matcha'] },
  { pattern: /\bmatcha\b/i, keywords: ['matcha'] },
  { pattern: /\bbasque|cheesecake\b/i, keywords: ['basque'] },
  { pattern: /\btiramisu\b/i, keywords: ['tiramisu'] },
  { pattern: /\bvanilla\b/i, keywords: ['vanilla'] },
  { pattern: /\bcaramel|frappe\b/i, keywords: ['caramel'] },
  { pattern: /\bmocha\b/i, keywords: ['mocha'] },
  { pattern: /\bwalnut\b/i, keywords: ['walnut'] },
  { pattern: /\bcookie\b/i, keywords: ['cookie'] },
  { pattern: /\bpeach|earl\s*grey\b/i, keywords: ['peach'] },
  { pattern: /\byuzu|chamomile\b/i, keywords: ['yuzu'] },
];

function findMenuInText(text, menus = []) {
  const lower = text.toLowerCase();
  const exact = menus.find((m) => lower.includes(m.name.toLowerCase()));
  if (exact) return exact;

  for (const alias of SLANG_ALIASES) {
    if (alias.pattern.test(lower)) {
      const hit = menus.find((m) =>
        alias.keywords.some((kw) => m.name.toLowerCase().includes(kw))
      );
      if (hit) return hit;
    }
  }

  let best = null;
  let bestScore = 0;
  for (const m of menus) {
    const tokens = m.name.toLowerCase().split(/\s+/).filter((t) => t.length >= 4);
    const score = tokens.filter((t) => lower.includes(t)).length;
    if (score > bestScore) {
      bestScore = score;
      best = m;
    }
  }
  return bestScore > 0 ? best : null;
}

export function processWhatsAppMessage({
  text,
  role = 'owner',
  brand,
  allItems = [],
  menus = [],
  requests = [],
  purchaseOrders = [],
  cashAvailable = 0,
  dueSoon = 0,
  onlineEnabled = true,
  trustProgress = 0,
  poLimit = 1500000,
}) {
  const raw = String(text || '').trim();
  const q = raw.toLowerCase();
  const isOwner = role === 'owner';

  // 1) Order / Slang / Reservation / GoFood commands
  const isOrderIntent =
    /\b(laku|jual|order|pesan|gofood|ojol|online|takeaway|bungkus|reservasi|booking)\b/i.test(q);
  if (isOrderIntent) {
    const matchedMenu = findMenuInText(raw, menus);
    if (!matchedMenu) {
      return {
        reply:
          menus.length === 0
            ? 'Belum ada menu terdaftar. Tambahkan menu dulu di tab *menus* ya!'
            : `Menu belum dikenali dari "${raw}".\nContoh: *"laku 2 kopi susu"*, *"gofood 1 oat latte"*, atau *"takeaway 2 matcha cloud"*.`,
      };
    }
    const qtyMatch = raw.match(/\b(\d{1,2})\b/);
    const count = qtyMatch ? Math.max(1, Math.min(10, Number(qtyMatch[1]))) : 1;
    const action = /\b(gofood|ojol|online)\b/i.test(q) ? 'gofood' : 'dinein';
    return {
      orderActions: [{ menu: matchedMenu, action, count }],
    };
  }

  // 2) Briefing Pagi / Tutup Hari
  if (/\b(tutup\s*hari|closing|rekap\s*malam)\b/i.test(q)) {
    if (!isOwner) {
      return {
        reply:
          '[RBAC Ditolak] *Akses Ditolak (RBAC)*\nLaporan *Tutup Hari* memuat angka omzet, HPP, & laba yang khusus untuk *Pemilik*.',
        rbacBlockedLog: `RBAC Blocked (WA Companion): Karyawan meminta "${raw}"`,
      };
    }
    return {
      reply: `Membuka laporan *Tutup Hari* ${brand?.brandName || 'AdaKok'}…`,
      openReportTab: 'closing',
    };
  }

  if (/\b(briefing|pagi)\b/i.test(q)) {
    const critical = allItems.filter((i) => getStockLevel(i) === 'critical');
    const expiring = getExpiringItems(allItems, 4);
    const lines = [
      `*Briefing Pagi — ${brand?.brandName || 'AdaKok'}*`,
      `• Stok kritis: *${critical.length}* item${
        critical.length ? ` (${critical.slice(0, 3).map((i) => i.name.replace('\n', ' ')).join(', ')})` : ''
      }`,
      `• Mendekati expired (FEFO ≤4h): *${expiring.length}* item`,
      `• Antrean PO Tier 2: *${requests.length}* draf`,
    ];
    if (isOwner) {
      lines.push(`• Kas Tersedia: *${formatRupiah(cashAvailable)}*`);
    }
    return { reply: lines.join('\n'), openReportTab: 'morning' };
  }

  // 3) RBAC-Protected Financial / Owner Queries
  if (/\b(kas|saldo|uang|omzet|margin|hpp|untung|laba|trust|status\s*po|kasbon)\b/i.test(q)) {
    if (!isOwner) {
      return {
        reply:
          '[RBAC Ditolak] *Akses Ditolak (RBAC)*\nAkun *Karyawan* hanya diizinkan mengakses data operasional (stok, resep/BOM, menu habis, & batch FEFO). Data kas, omzet, margin, & PO dibatasi khusus *Pemilik*.',
        rbacBlockedLog: `RBAC Blocked (WA Companion): Karyawan menanyakan "${raw}"`,
      };
    }

    if (/\b(margin|hpp|untung|laba)\b/i.test(q)) {
      if (menus.length === 0) {
        return { reply: 'Belum ada menu untuk dihitung marginnya.' };
      }
      const ranked = menus
        .map((m) => ({ m, mg: computeMenuMargin(m, allItems) }))
        .sort((a, b) => b.mg.gofoodPct - a.mg.gofoodPct);
      const top = ranked.slice(0, 3);
      const low = ranked.filter((x) => x.mg.lowMargin);
      const lines = [
        '*Margin Guard (Komisi GoFood 20%)*',
        ...top.map(
          ({ m, mg }) =>
            `• ${m.name}: HPP ${formatRupiah(mg.hpp)} · Dine-in *${mg.dineInPct}%* · GoFood *${mg.gofoodPct}%*`
        ),
      ];
      if (low.length > 0) {
        lines.push(`[Warning] *Margin tipis (<35% GoFood):* ${low.map((x) => x.m.name).join(', ')}`);
      }
      return { reply: lines.join('\n') };
    }

    if (/\btrust\b/i.test(q)) {
      return {
        reply: `*Trust Ladder:* Level 1 · *${trustProgress}/10* persetujuan tanpa edit menuju Auto-PO rutin di bawah *${formatRupiah(poLimit)}*.`,
      };
    }

    if (/\bstatus\s*po\b/i.test(q)) {
      const replan = purchaseOrders.filter((p) => p.status === 'REPLAN_REQUIRED').length;
      const sent = purchaseOrders.filter((p) => p.status === 'SENT').length;
      const received = purchaseOrders.filter((p) => p.status === 'RECEIVED').length;
      return {
        reply: [
          '*Status Purchase Order*',
          `• Draft menunggu approval: *${requests.length}*`,
          `• Dikirim (SENT): *${sent}*`,
          `• Perlu izin ulang (REPLAN): *${replan}*`,
          `• Selesai diterima (RECEIVED): *${received}*`,
        ].join('\n'),
      };
    }

    return {
      reply: [
        `*Posisi Kas — ${brand?.brandName || 'AdaKok'}*`,
        `• Kas Tersedia: *${formatRupiah(cashAvailable)}*`,
        `• Tagihan jatuh tempo ≤ H+3 disisihkan: ${formatRupiah(dueSoon)}`,
        `• Draft PO menunggu approval: *${requests.length}* item (${formatRupiah(
          requests.reduce((s, r) => s + (r.unitCost || 0) * r.qty, 0)
        )})`,
      ].join('\n'),
    };
  }

  // 4) Operational Queries (allowed for both Owner & Staff)
  if (/\b(kritis|habis|rendah|low|alert)\b/i.test(q)) {
    const critical = allItems.filter((i) => getStockLevel(i) === 'critical');
    const warning = allItems.filter((i) => getStockLevel(i) === 'warning');
    const pausedMenus = menus.filter((m) => {
      const onlineAvail = onlineEnabled
        ? Math.max(0, Math.min(m.portions - m.buffer, m.onlineQuota))
        : 0;
      return m.portions > 0 && onlineAvail === 0;
    });
    const lines = [
      '[Kritis] *Laporan Stok Kritis & Buffer*',
      critical.length
        ? critical
            .slice(0, 5)
            .map(
              (i) =>
                `• [LOW] *${i.name.replace('\n', ' ')}*: ~${formatQty(i.quantity)} ${i.unit} (${estimateDaysLeft(i)})`
            )
            .join('\n')
        : '• Tidak ada stok kritis saat ini.',
    ];
    if (warning.length) {
      lines.push(`• [WARN] Warning: ${warning.length} bahan mulai menipis.`);
    }
    if (pausedMenus.length) {
      lines.push(`• [Auto-Paused] GoFood Auto-Paused: ${pausedMenus.map((m) => m.name).join(', ')}`);
    }
    return { reply: lines.join('\n') };
  }

  if (/\b(expired|fefo|basi|waste|kedaluwarsa)\b/i.test(q)) {
    const expiring = getExpiringItems(allItems, 5);
    if (expiring.length === 0) {
      return { reply: '[OK] Semua batch bahan masih segar (tidak ada yang mendekati expired ≤ 5 hari).' };
    }
    return {
      reply: [
        '[FEFO] *Peringatan FEFO / Anti-Waste (≤5 hari)*',
        ...expiring.map(
          (i) =>
            `• *${i.name.replace('\n', ' ')}* (~${formatQty(i.quantity)} ${i.unit}) — exp *${i.expiryDays} hari*`
        ),
        '\nTips: pakai tombol *Buat Promo Anti-Waste* di tab *stocks*!',
      ].join('\n'),
    };
  }

  if (/\b(resep|bom)\b/i.test(q)) {
    const m = findMenuInText(raw, menus);
    if (!m) {
      return { reply: 'Sebutkan nama menunya ya. Contoh: *"resep oat latte"*.' };
    }
    const stockMap = new Map(allItems.map((i) => [i.id, i]));
    const rows = (m.recipe || []).map((r) => {
      const s = stockMap.get(r.stockId);
      return `• ${s ? s.name.replace('\n', ' ') : r.stockId}: ${r.qty} ${s?.unit || ''}`;
    });
    return {
      reply: [
        `*Resep BOM — ${m.name}*`,
        rows.length ? rows.join('\n') : '• Belum ada resep tertaut.',
        `Sisa estimasi dari stok: *~${computeMaxPortions(m, allItems)} porsi*`,
      ].join('\n'),
    };
  }

  // Ingredient lookup
  const matchedStock = allItems.find((i) => {
    const clean = i.name.replace('\n', ' ').toLowerCase();
    return q.includes(clean) || clean.split(' ').some((w) => w.length >= 4 && q.includes(w));
  });
  if (matchedStock) {
    return {
      reply: `*${matchedStock.name.replace('\n', ' ')}* (${matchedStock.brand})\n• Sisa stok: *~${formatQty(
        matchedStock.quantity
      )} ${matchedStock.unit}*\n• Forecast habis: *${estimateDaysLeft(matchedStock)}*\n• Status: *${getStockLevel(
        matchedStock
      ).toUpperCase()}*`,
    };
  }

  return {
    reply: [
      `Halo! Aku *AdaKok WA Companion* untuk *${brand?.brandName || 'toko kamu'}* (${
        isOwner ? 'Pemilik' : 'Karyawan'
      }).`,
      'Coba ketik perintah ini:',
      '• *"laku 2 kopi susu"* — catat order & potong BOM',
      '• *"gofood 2 oat latte"* — tes GoFood & auto-pause',
      '• *"stok kritis?"* — cek bahan menipis',
      '• *"expired?"* — cek batch FEFO',
      '• *"resep oat latte"* — cek takaran BOM',
      '• *"kas berapa?"* / *"margin menu?"* — tes RBAC',
      '• *"briefing pagi"* / *"tutup hari"*',
    ].join('\n'),
  };
}
