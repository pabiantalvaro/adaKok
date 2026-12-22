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

export const CATEGORY_ACCENTS = {
  Cookies: {
    pill: 'bg-[#8B5A2B]/12 text-[#6F431B] dark:bg-[#C69362]/20 dark:text-[#F0C9A0]',
    tint: 'from-[#8B5A2B]/15 to-[#F9AD66]/10',
    dot: 'bg-[#8B5A2B]',
  },
  Cakes: {
    pill: 'bg-[#D49A2A]/15 text-[#7A5508] dark:bg-[#E6B85C]/20 dark:text-[#F7D78E]',
    tint: 'from-[#D49A2A]/18 to-[#F9AD66]/12',
    dot: 'bg-[#D49A2A]',
  },
  Lattes: {
    pill: 'bg-[#A66E43]/15 text-[#5E3A1F] dark:bg-[#D19B70]/20 dark:text-[#F3CEB0]',
    tint: 'from-[#A66E43]/18 to-[#F9AD66]/12',
    dot: 'bg-[#A66E43]',
  },
  'Ice Blends': {
    pill: 'bg-[#2C7DA0]/12 text-[#1B5770] dark:bg-[#5FA8C9]/20 dark:text-[#A9DDF2]',
    tint: 'from-[#2C7DA0]/15 to-[#76C8E8]/10',
    dot: 'bg-[#2C7DA0]',
  },
  Matcha: {
    pill: 'bg-[#4E7A44]/15 text-[#2E4D27] dark:bg-[#77AB6B]/20 dark:text-[#BCE0B2]',
    tint: 'from-[#4E7A44]/18 to-[#8BBF7E]/12',
    dot: 'bg-[#4E7A44]',
  },
  Teas: {
    pill: 'bg-[#C45E6E]/15 text-[#7D2B38] dark:bg-[#E08A98]/20 dark:text-[#F5C0C9]',
    tint: 'from-[#C45E6E]/16 to-[#F9AD66]/10',
    dot: 'bg-[#C45E6E]',
  },
};

export const HOURLY_PULSE = [
  { hour: '08', dineIn: 8, online: 3 },
  { hour: '09', dineIn: 14, online: 6 },
  { hour: '10', dineIn: 11, online: 9 },
  { hour: '11', dineIn: 16, online: 12 },
  { hour: '12', dineIn: 22, online: 15 },
  { hour: '13', dineIn: 19, online: 11 },
  { hour: '14', dineIn: 13, online: 8 },
  { hour: '15', dineIn: 17, online: 14 },
  { hour: '16', dineIn: 15, online: 10 },
];

export const INITIAL_MENUS = [
  // Cookies
  {
    id: 'menu-sea-salt-choc-cookie',
    name: 'Sea Salt Choc Chip Cookie',
    category: 'Cookies',
    price: 24000,
    ingredient: 'Tepung Segitiga Biru, Eggs & Cocoa',
    portions: 18,
    buffer: 4,
    onlineQuota: 10,
    recipe: [
      { stockId: 'bakings-segitiga-biru', qty: 0.08 },
      { stockId: 'bakings-eggs', qty: 0.04 },
      { stockId: 'bev-cocoa-powder', qty: 0.02 },
    ],
  },
  {
    id: 'menu-brown-butter-walnut',
    name: 'Brown Butter Walnut Cookie',
    category: 'Cookies',
    price: 26000,
    ingredient: 'Tepung Cakra Kembar, Eggs & Brown Sugar',
    portions: 12,
    buffer: 3,
    onlineQuota: 6,
    recipe: [
      { stockId: 'bakings-cakra-kembar', qty: 0.09 },
      { stockId: 'bakings-eggs', qty: 0.04 },
      { stockId: 'bev-palm-sugar', qty: 0.03 },
    ],
  },
  // Cakes (Basque Burnt Cheesecakes & similar)
  {
    id: 'menu-classic-basque',
    name: 'Classic Basque Burnt Cheesecake',
    category: 'Cakes',
    price: 42000,
    ingredient: 'Rich Milk, Eggs & Tepung Kunci Biru',
    portions: 10,
    buffer: 3,
    onlineQuota: 5,
    recipe: [
      { stockId: 'bakings-kunci-biru', qty: 0.06 },
      { stockId: 'bakings-eggs', qty: 0.08 },
      { stockId: 'dairy-rich-milk', qty: 0.12 },
    ],
  },
  {
    id: 'menu-matcha-basque',
    name: 'Matcha Basque Cheesecake',
    category: 'Cakes',
    price: 46000,
    ingredient: 'Ceremonial Matcha, Eggs & Kunci Biru',
    portions: 7,
    buffer: 2,
    onlineQuota: 4,
    recipe: [
      { stockId: 'matcha-ceremonial', qty: 0.02 },
      { stockId: 'bakings-eggs', qty: 0.08 },
      { stockId: 'bakings-kunci-biru', qty: 0.06 },
    ],
  },
  {
    id: 'menu-tiramisu-slice',
    name: 'Espresso Tiramisu Slice',
    category: 'Cakes',
    price: 44000,
    ingredient: 'Timeless Espresso, Eggs & Cocoa',
    portions: 9,
    buffer: 2,
    onlineQuota: 5,
    recipe: [
      { stockId: 'coffee-timeless', qty: 0.02 },
      { stockId: 'bakings-eggs', qty: 0.06 },
      { stockId: 'bev-cocoa-powder', qty: 0.015 },
    ],
  },
  // Lattes
  {
    id: 'menu-es-kopi-susu',
    name: 'Es Kopi Susu andbrew',
    category: 'Lattes',
    price: 28000,
    ingredient: 'Rich Milk 1L, Timeless & Palm Sugar',
    portions: 24,
    buffer: 5,
    onlineQuota: 12,
    recipe: [
      { stockId: 'dairy-rich-milk', qty: 0.15 },
      { stockId: 'coffee-timeless', qty: 0.02 },
      { stockId: 'bev-palm-sugar', qty: 0.03 },
    ],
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
    recipe: [
      { stockId: 'dairy-oat-milk', qty: 0.18 },
      { stockId: 'coffee-watermelon-candy', qty: 0.02 },
    ],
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
    recipe: [
      { stockId: 'dairy-rich-milk', qty: 0.16 },
      { stockId: 'coffee-timeless', qty: 0.02 },
      { stockId: 'bev-vanilla-syrup', qty: 0.025 },
    ],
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
    recipe: [
      { stockId: 'dairy-rich-milk', qty: 0.14 },
      { stockId: 'coffee-timeless', qty: 0.02 },
      { stockId: 'bev-caramel-sauce', qty: 0.035 },
    ],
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
    recipe: [
      { stockId: 'dairy-oat-milk', qty: 0.14 },
      { stockId: 'coffee-timeless', qty: 0.02 },
      { stockId: 'bev-cocoa-powder', qty: 0.02 },
    ],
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
    recipe: [
      { stockId: 'matcha-ceremonial', qty: 0.015 },
      { stockId: 'dairy-oat-milk', qty: 0.18 },
      { stockId: 'coffee-timeless', qty: 0.015 },
    ],
  },
  {
    id: 'menu-iced-matcha-cloud',
    name: 'Iced Matcha Cloud',
    category: 'Matcha',
    price: 35000,
    ingredient: 'Rich Milk 1L, Matcha & Simple Syrup',
    portions: 10,
    buffer: 3,
    onlineQuota: 6,
    recipe: [
      { stockId: 'matcha-ceremonial', qty: 0.015 },
      { stockId: 'dairy-rich-milk', qty: 0.16 },
      { stockId: 'bev-simple-syrup', qty: 0.02 },
    ],
  },
  // Teas
  {
    id: 'menu-peach-earl-grey',
    name: 'Peach Earl Grey Tea',
    category: 'Teas',
    price: 25000,
    ingredient: 'Hojicha/Tea Base & Simple Syrup',
    portions: 22,
    buffer: 5,
    onlineQuota: 12,
    recipe: [
      { stockId: 'matcha-hojicha', qty: 0.01 },
      { stockId: 'bev-simple-syrup', qty: 0.025 },
    ],
  },
  {
    id: 'menu-yuzu-chamomile',
    name: 'Yuzu Honey Chamomile',
    category: 'Teas',
    price: 27000,
    ingredient: 'Simple Syrup & Palm Sugar',
    portions: 19,
    buffer: 4,
    onlineQuota: 10,
    recipe: [
      { stockId: 'bev-simple-syrup', qty: 0.025 },
      { stockId: 'bev-palm-sugar', qty: 0.015 },
    ],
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
  {
    id: 'matcha',
    title: 'Matcha',
    subtitle: 'Uji ceremonial matcha & roasted hojicha powders.',
    cardWidth: 320,
    items: [
      {
        id: 'matcha-ceremonial',
        name: 'Ceremonial\nMatcha',
        brand: 'Uji House',
        quantity: 0.45,
        unit: 'kg',
        lowThreshold: 0.25,
        warnThreshold: 0.5,
        artwork: 'matcha',
        supplier: 'PT Uji Tea Indonesia',
        unitCost: 620000,
        dailyUsage: 0.08,
        onlineBuffer: 0.1,
      },
      {
        id: 'matcha-hojicha',
        name: 'Roasted\nHojicha',
        brand: 'Uji House',
        quantity: 0.8,
        unit: 'kg',
        lowThreshold: 0.2,
        warnThreshold: 0.4,
        artwork: 'hojicha',
        supplier: 'PT Uji Tea Indonesia',
        unitCost: 420000,
        dailyUsage: 0.05,
        onlineBuffer: 0.1,
      },
    ],
  },
  {
    id: 'beverage-stuff',
    title: 'Beverage Stuff',
    subtitle: 'Syrups, palm sugar, sauces & dutched cocoa for bar prep.',
    cardWidth: 320,
    items: [
      {
        id: 'bev-simple-syrup',
        name: 'Simple\nSyrup',
        brand: 'House Prep',
        quantity: 3.2,
        unit: 'L',
        lowThreshold: 1,
        warnThreshold: 2,
        artwork: 'syrup',
        supplier: 'Toko Barista Bogor',
        unitCost: 28000,
        dailyUsage: 0.6,
        onlineBuffer: 0.5,
      },
      {
        id: 'bev-vanilla-syrup',
        name: 'Vanilla\nSyrup',
        brand: 'Monin',
        quantity: 1.5,
        unit: 'L',
        lowThreshold: 0.8,
        warnThreshold: 1.6,
        artwork: 'syrup',
        supplier: 'Toko Barista Bogor',
        unitCost: 135000,
        dailyUsage: 0.2,
        onlineBuffer: 0.3,
      },
      {
        id: 'bev-caramel-sauce',
        name: 'Caramel\nSauce',
        brand: 'Davinci',
        quantity: 2.0,
        unit: 'kg',
        lowThreshold: 0.5,
        warnThreshold: 1.0,
        artwork: 'syrup',
        supplier: 'Toko Barista Bogor',
        unitCost: 110000,
        dailyUsage: 0.25,
        onlineBuffer: 0.3,
      },
      {
        id: 'bev-palm-sugar',
        name: 'Palm Sugar\n(Gula Aren)',
        brand: 'Lokal Organik',
        quantity: 2.4,
        unit: 'kg',
        lowThreshold: 1,
        warnThreshold: 2,
        artwork: 'sugar',
        supplier: 'Koperasi Aren Sunda',
        unitCost: 38000,
        dailyUsage: 0.45,
        onlineBuffer: 0.4,
      },
      {
        id: 'bev-cocoa-powder',
        name: 'Dutched\nCocoa',
        brand: 'Van Houten',
        quantity: 1.8,
        unit: 'kg',
        lowThreshold: 0.5,
        warnThreshold: 1,
        artwork: 'cocoa',
        supplier: 'Toko Bahan Kue Jaya',
        unitCost: 145000,
        dailyUsage: 0.18,
        onlineBuffer: 0.2,
      },
    ],
  },
];

export function computeMaxPortions(menu, allItems) {
  if (!menu.recipe || menu.recipe.length === 0) return menu.portions;
  const itemMap = new Map(allItems.map((i) => [i.id, i]));
  let minPossible = Infinity;
  for (const ing of menu.recipe) {
    const stock = itemMap.get(ing.stockId);
    if (!stock || !ing.qty || ing.qty <= 0) continue;
    const canMake = Math.floor(stock.quantity / ing.qty);
    if (canMake < minPossible) minPossible = canMake;
  }
  return minPossible === Infinity ? menu.portions : minPossible;
}

export function getStockLevel(item) {
  if (item.quantity <= item.lowThreshold) return 'critical';
  if (item.quantity <= item.warnThreshold) return 'warning';
  return 'normal';
}

export function formatQty(qty) {
  return Number.isInteger(qty) ? String(qty) : String(Math.round(qty * 1000) / 1000);
}

export function formatRupiah(amount) {
  return `Rp ${Math.round(amount).toLocaleString('id-ID')}`;
}

export function estimateDaysLeft(item) {
  if (!item.dailyUsage || item.dailyUsage <= 0) return '—';
  const days = item.quantity / item.dailyUsage;
  return days < 1 ? '< 1 day' : `~${days.toFixed(1)}d`;
}
