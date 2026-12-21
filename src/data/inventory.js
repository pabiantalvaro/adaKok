export const INITIAL_BRAND = {
  brandName: 'andbrew coffee',
  outletName: 'Flagship · Dramaga',
  tagline: 'Small-batch coffee, matcha & basque bakes.',
  city: 'Bogor, Jawa Barat',
  whatsapp: '+62 812-3456-7890',
  gobizId: 'GBZ-AND-014',
  hours: '08:00 – 22:00 WIB',
  quietHours: '22:00 – 06:00 WIB',
  initials: 'ab',
  businessType: 'Kafe & Bakery',
};

export const OUTLET_META = {
  name: 'andbrew coffee',
  cashAvailable: 4850000,
  dueSoon: 1200000,
  todayRevenue: 2340000,
  dineInShare: 62,
  onlineShare: 38,
  trustProgress: 7,
  poLimit: 1500000,
};

export const MENU_CATEGORIES = [
  'Cookies',
  'Cakes',
  'Lattes',
  'Ice Blends',
  'Matcha',
  'Teas',
];

export const INITIAL_MENUS = [
  // Cookies
  {
    id: 'menu-sea-salt-choc-cookie',
    name: 'Sea Salt Choc Chip Cookie',
    category: 'Cookies',
    price: 24000,
    ingredient: 'Tepung Segitiga Biru, Eggs & Dark Couverture',
    portions: 18,
    buffer: 4,
    onlineQuota: 10,
  },
  {
    id: 'menu-brown-butter-walnut',
    name: 'Brown Butter Walnut Cookie',
    category: 'Cookies',
    price: 26000,
    ingredient: 'Tepung Cakra Kembar, Eggs & Roasted Walnut',
    portions: 12,
    buffer: 3,
    onlineQuota: 6,
  },
  // Cakes (Basque Burnt Cheesecakes & similar)
  {
    id: 'menu-classic-basque',
    name: 'Classic Basque Burnt Cheesecake',
    category: 'Cakes',
    price: 42000,
    ingredient: 'Cream Cheese, Eggs & Tepung Kunci Biru',
    portions: 10,
    buffer: 3,
    onlineQuota: 5,
  },
  {
    id: 'menu-matcha-basque',
    name: 'Matcha Basque Cheesecake',
    category: 'Cakes',
    price: 46000,
    ingredient: 'Ceremonial Matcha, Cream Cheese & Eggs',
    portions: 7,
    buffer: 2,
    onlineQuota: 4,
  },
  {
    id: 'menu-tiramisu-slice',
    name: 'Espresso Tiramisu Slice',
    category: 'Cakes',
    price: 44000,
    ingredient: 'Timeless Espresso, Mascarpone & Eggs',
    portions: 9,
    buffer: 2,
    onlineQuota: 5,
  },
  // Lattes
  {
    id: 'menu-es-kopi-susu',
    name: 'Es Kopi Susu andbrew',
    category: 'Lattes',
    price: 28000,
    ingredient: 'Rich Milk 1L & Timeless',
    portions: 24,
    buffer: 5,
    onlineQuota: 12,
  },
  {
    id: 'menu-oat-latte',
    name: 'Oat Latte',
    category: 'Lattes',
    price: 34000,
    ingredient: 'Oat Milk 1L & Watermelon Candy',
    portions: 11,
    buffer: 4,
    onlineQuota: 7,
  },
  {
    id: 'menu-vanilla-bean-latte',
    name: 'Vanilla Bean Latte',
    category: 'Lattes',
    price: 32000,
    ingredient: 'Rich Milk 1L, Timeless & Vanilla Syrup',
    portions: 16,
    buffer: 4,
    onlineQuota: 8,
  },
  // Ice Blends
  {
    id: 'menu-caramel-frappe',
    name: 'Salted Caramel Ice Blend',
    category: 'Ice Blends',
    price: 36000,
    ingredient: 'Rich Milk 1L, Timeless & Caramel Sauce',
    portions: 14,
    buffer: 3,
    onlineQuota: 8,
  },
  {
    id: 'menu-mocha-crunch-blend',
    name: 'Dark Mocha Crunch Blend',
    category: 'Ice Blends',
    price: 38000,
    ingredient: 'Oat Milk 1L, Timeless & Cocoa Powder',
    portions: 13,
    buffer: 3,
    onlineQuota: 7,
  },
  // Matcha
  {
    id: 'menu-dirty-matcha',
    name: 'Dirty Matcha Oat Latte',
    category: 'Matcha',
    price: 39000,
    ingredient: 'Oat Milk 1L, Ceremonial Matcha & Timeless',
    portions: 15,
    buffer: 4,
    onlineQuota: 8,
  },
  {
    id: 'menu-iced-matcha-cloud',
    name: 'Iced Matcha Cloud',
    category: 'Matcha',
    price: 35000,
    ingredient: 'Rich Milk 1L & Ceremonial Matcha',
    portions: 10,
    buffer: 3,
    onlineQuota: 6,
  },
  // Teas
  {
    id: 'menu-peach-earl-grey',
    name: 'Peach Earl Grey Tea',
    category: 'Teas',
    price: 25000,
    ingredient: 'Earl Grey Loose Leaf & Peach Puree',
    portions: 22,
    buffer: 5,
    onlineQuota: 12,
  },
  {
    id: 'menu-yuzu-chamomile',
    name: 'Yuzu Honey Chamomile',
    category: 'Teas',
    price: 27000,
    ingredient: 'Chamomile Tea & Yuzu Marmalade',
    portions: 19,
    buffer: 4,
    onlineQuota: 10,
  },
];

export const INITIAL_KASBON = [
  { id: 'kb-1', name: 'Pak Budi', due: 'Jatuh tempo besok', amount: 15000 },
  { id: 'kb-2', name: 'Bu Rina', due: 'Jatuh tempo Jumat', amount: 42000 },
];

export const INITIAL_AUDIT_LOG = [
  { id: 'init-1', text: 'AdaKok synced andbrew coffee with GoBiz & WhatsApp Cloud API', time: '07:30' },
];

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
