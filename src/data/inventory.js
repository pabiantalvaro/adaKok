export const OUTLET_META = {
  name: 'AdaKok Kitchen',
  cashAvailable: 4850000,
  dueSoon: 1200000,
  todayRevenue: 2340000,
  dineInShare: 62,
  onlineShare: 38,
  trustProgress: 7,
  poLimit: 1500000,
};

export const INITIAL_INVENTORY = [
  {
    id: 'dairy',
    title: 'Dairy',
    subtitle: 'Fresh milk & plant-based staples tracked with FEFO batches.',
    cardWidth: 320,
    items: [
      {
        id: 'dairy-rich-milk',
        name: 'Rich\nMilk 1L',
        brand: 'Diamond',
        quantity: 1.75,
        unit: 'L',
        lowThreshold: 2,
        warnThreshold: 4,
        artwork: 'rich-milk',
        supplier: 'CV Sumber Susu Bogor',
        unitCost: 21500,
        dailyUsage: 1.8,
        onlineBuffer: 2,
      },
      {
        id: 'dairy-oat-milk',
        name: 'Oat\nMilk 1L',
        brand: 'Oatside',
        quantity: 6,
        unit: 'L',
        lowThreshold: 2,
        warnThreshold: 4,
        artwork: 'oatside',
        supplier: 'PT Oatside Distribusi',
        unitCost: 34000,
        dailyUsage: 2.2,
        onlineBuffer: 2,
      },
    ],
  },
  {
    id: 'bakings',
    title: 'Bakings',
    subtitle: 'Core flours & pastry essentials for daily production.',
    cardWidth: 384,
    items: [
      {
        id: 'bakings-segitiga-biru',
        name: 'Tepung\nSegitiga Biru',
        brand: 'Bogasari',
        quantity: 10,
        unit: 'kg',
        lowThreshold: 2,
        warnThreshold: 4,
        artwork: 'segitiga-biru',
        supplier: 'Toko Bahan Kue Jaya',
        unitCost: 13500,
        dailyUsage: 1.5,
        onlineBuffer: 2,
      },
      {
        id: 'bakings-cakra-kembar',
        name: 'Tepung\nCakra Kembar',
        brand: 'Bogasari',
        quantity: 12.7,
        unit: 'kg',
        lowThreshold: 2,
        warnThreshold: 4,
        artwork: 'cakra-kembar',
        supplier: 'Toko Bahan Kue Jaya',
        unitCost: 14500,
        dailyUsage: 1.4,
        onlineBuffer: 2,
      },
      {
        id: 'bakings-kunci-biru',
        name: 'Tepung\nKunci Biru',
        brand: 'Bogasari',
        quantity: 9.8,
        unit: 'kg',
        lowThreshold: 2,
        warnThreshold: 4,
        artwork: 'kunci-biru',
        supplier: 'Toko Bahan Kue Jaya',
        unitCost: 14000,
        dailyUsage: 1.1,
        onlineBuffer: 2,
      },
      {
        id: 'bakings-eggs',
        name: 'Eggs',
        brand: 'Farm Fresh',
        quantity: 12,
        unit: 'tray',
        lowThreshold: 2,
        warnThreshold: 5,
        artwork: 'eggs',
        supplier: 'Peternakan Dramaga',
        unitCost: 54000,
        dailyUsage: 1.6,
        onlineBuffer: 2,
      },
    ],
  },
  {
    id: 'coffee',
    title: 'Coffee',
    subtitle: 'Specialty beans & barista milk for dine-in and GoFood.',
    cardWidth: 320,
    items: [
      {
        id: 'coffee-timeless',
        name: 'Timeless',
        brand: 'Hayati',
        quantity: 6,
        unit: 'bag',
        lowThreshold: 2,
        warnThreshold: 3,
        artwork: 'timeless',
        supplier: 'Hayati Specialty Coffee',
        unitCost: 135000,
        dailyUsage: 0.9,
        onlineBuffer: 1,
      },
      {
        id: 'coffee-watermelon-candy',
        name: 'Watermelon\nCandy',
        brand: 'Hayati',
        quantity: 2.1,
        unit: 'bag',
        lowThreshold: 2,
        warnThreshold: 3,
        artwork: 'watermelon-candy',
        supplier: 'Hayati Specialty Coffee',
        unitCost: 165000,
        dailyUsage: 0.6,
        onlineBuffer: 1,
      },
      {
        id: 'coffee-oat-milk-1',
        name: 'Oat\nMilk 1L',
        brand: 'Oatside',
        quantity: 6,
        unit: 'L',
        lowThreshold: 2,
        warnThreshold: 4,
        artwork: 'oatside',
        supplier: 'PT Oatside Distribusi',
        unitCost: 34000,
        dailyUsage: 2.0,
        onlineBuffer: 2,
      },
      {
        id: 'coffee-oat-milk-2',
        name: 'Oat\nMilk 1L',
        brand: 'Oatside',
        quantity: 6,
        unit: 'L',
        lowThreshold: 2,
        warnThreshold: 4,
        artwork: 'oatside',
        supplier: 'PT Oatside Distribusi',
        unitCost: 34000,
        dailyUsage: 2.0,
        onlineBuffer: 2,
      },
    ],
  },
];

export function getStockLevel(item) {
  if (item.quantity <= item.lowThreshold) return 'critical';
  if (item.quantity <= item.warnThreshold) return 'warning';
  return 'normal';
}

export function formatQty(qty) {
  return Number.isInteger(qty) ? String(qty) : String(Math.round(qty * 100) / 100);
}

export function formatRupiah(amount) {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

export function estimateDaysLeft(item) {
  if (!item.dailyUsage || item.dailyUsage <= 0) return '—';
  const days = item.quantity / item.dailyUsage;
  return days < 1 ? '< 1 day' : `~${days.toFixed(1)}d`;
}
