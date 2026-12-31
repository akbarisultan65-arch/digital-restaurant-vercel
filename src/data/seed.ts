import type { MenuItem, Order, Restaurant, Table } from '../types';

const px = (id: string) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=640`;

export const seedRestaurants: Restaurant[] = [
  {
    id: 'rest-kabul-palace',
    slug: 'kabul-palace',
    name: { da: 'کابل پالاس', ps: 'کابل پالاس', en: 'Kabul Palace' },
    slogan: {
      da: 'اصیل‌ترین غذاهای سنتی افغانستان',
      ps: 'د افغانستان اصلي سنتي خواړه',
      en: 'The finest traditional Afghan cuisine',
    },
    logoUrl: px('32986489'),
    phone: '+93 700 123 456',
    address: { da: 'شهرنو، کابل', ps: 'شرنو، کابل', en: 'Shahr-e Naw, Kabul' },
    ownerEmail: 'owner@kabulpalace.af',
    ownerPassword: 'kabul123',
    rating: 4.8,
    status: 'active',
    subscriptionActive: true,
    createdAt: '2026-11-02T09:00:00.000Z',
  },
  {
    id: 'rest-shamama-burgers',
    slug: 'shamama-burgers',
    name: { da: 'شما برگر', ps: 'شما برگر', en: 'Shamama Burgers' },
    slogan: {
      da: 'برگر‌های ویژه با طعم خانگی',
      ps: 'کورني خوند سره ځانګړي برګره',
      en: 'Special burgers with a home-style taste',
    },
    logoUrl: px('20003230'),
    phone: '+93 799 654 321',
    address: { da: 'کارته نو، کابل', ps: 'کارته نو، کابل', en: 'Karte Naw, Kabul' },
    ownerEmail: 'owner@shamama.af',
    ownerPassword: 'shamama123',
    rating: 4.6,
    status: 'active',
    subscriptionActive: true,
    createdAt: '2026-11-18T12:30:00.000Z',
  },
];

export const seedMenuItems: MenuItem[] = [
  // ── Kabul Palace — Kitchen ────────────────────────────────
  {
    id: 'mi-kp-1', restaurantId: 'rest-kabul-palace',
    name: { da: 'کباب چنجه', ps: 'چنجه کباب', en: 'Chenjeh Kebab' },
    description: {
      da: 'گوشت بره آبدار با ادویه سنتی',
      ps: 'د وريو غوښه د سنتي مسرې سره',
      en: 'Juicy lamb skewers with traditional spices',
    },
    price: 450, category: { da: 'کباب‌ها', ps: 'کبابونه', en: 'Kebabs' },
    imageUrl: px('32986475'), available: true, station: 'kitchen',
  },
  {
    id: 'mi-kp-2', restaurantId: 'rest-kabul-palace',
    name: { da: 'قابلی پلو', ps: 'قابلي پلو', en: 'Kabuli Pulao' },
    description: {
      da: 'برنج با گوشت، کشمش و هویج شیرین',
      ps: 'وَريو د غوښې، وروږو او ګازرو سره',
      en: 'Rice with lamb, raisins and sweet carrot',
    },
    price: 380, category: { da: 'پلوها', ps: 'پلوونه', en: 'Pilaf' },
    imageUrl: px('32986470'), available: true, station: 'kitchen',
  },
  {
    id: 'mi-kp-3', restaurantId: 'rest-kabul-palace',
    name: { da: 'شمامی کباب', ps: 'شامي کباب', en: 'Shami Kebab' },
    description: {
      da: 'کباب گوشت و نخود با سس گوجه',
      ps: 'د غوښې او نخود کباب د غوږو سس سره',
      en: 'Minced meat & chickpea patties with tomato sauce',
    },
    price: 220, category: { da: 'کباب‌ها', ps: 'کبابونه', en: 'Kebabs' },
    imageUrl: px('14457194'), available: true, station: 'kitchen',
  },
  {
    id: 'mi-kp-4', restaurantId: 'rest-kabul-palace',
    name: { da: 'کباب ترکی محلی', ps: 'ترکي کباب', en: 'Turkish Mixed Grill' },
    description: {
      da: 'تشکیل از کباب‌های گوناگون گوشتی',
      ps: 'له بېلابېلو غوښيي کبابونو',
      en: 'Assortment of grilled meats and vegetables',
    },
    price: 620, category: { da: 'کباب‌ها', ps: 'کبابونه', en: 'Kebabs' },
    imageUrl: px('36734922'), available: true, station: 'kitchen',
  },
  {
    id: 'mi-kp-5', restaurantId: 'rest-kabul-palace',
    name: { da: 'نان تازه', ps: 'تازه نان', en: 'Fresh Naan' },
    description: {
      da: 'نان تازه تنوری با کنجد',
      ps: 'تازه تنوري نان د کنجده',
      en: 'Freshly baked sesame flatbread from the tandoor',
    },
    price: 30, category: { da: 'نان‌ها', ps: 'نانونه', en: 'Bread' },
    imageUrl: px('32965430'), available: true, station: 'canteen',
  },
  {
    id: 'mi-kp-6', restaurantId: 'rest-kabul-palace',
    name: { da: 'سالاد تازه', ps: 'تازه سلاد', en: 'Fresh Salad' },
    description: {
      da: 'سبزیجات تازه فصل با آبغوره',
      ps: 'د فصل تازه سبزیجات د اوبغورې سره',
      en: 'Seasonal greens with sour-grape dressing',
    },
    price: 90, category: { da: 'سالاد‌ها', ps: 'سلادونه', en: 'Salads' },
    imageUrl: px('28674556'), available: true, station: 'canteen',
  },
  {
    id: 'mi-kp-7', restaurantId: 'rest-kabul-palace',
    name: { da: 'چای زعفرانی', ps: 'زعفراني چای', en: 'Saffron Tea' },
    description: {
      da: 'چای سنتی با زعفران و هل',
      ps: 'سنتي چای د زعفرانو او ورې سره',
      en: 'Traditional tea with saffron and cardamom',
    },
    price: 60, category: { da: 'نوشیدنی‌ها', ps: 'څښاکونه', en: 'Drinks' },
    imageUrl: px('5415799'), available: true, station: 'canteen',
  },
  {
    id: 'mi-kp-8', restaurantId: 'rest-kabul-palace',
    name: { da: 'باقلوا', ps: 'باقلوا', en: 'Baklava' },
    description: {
      da: 'دسر ایرانی با پسته و عسل',
      ps: 'د پستې او شاتو سره خواږه',
      en: 'Pistachio and honey layered dessert',
    },
    price: 150, category: { da: 'دسرها', ps: 'خواږه', en: 'Desserts' },
    imageUrl: px('5323489'), available: true, station: 'canteen',
  },
  {
    id: 'mi-kp-9', restaurantId: 'rest-kabul-palace',
    name: { da: 'شاه‌پلو گوشت', ps: 'شاه پلو د غوښې', en: 'Lamb Shank Rice' },
    description: {
      da: 'ران بره روی برنج زعفرانی',
      ps: 'د وريو پښه پر زعفراني وريجو',
      en: 'Slow-roasted lamb shank over saffron rice',
    },
    price: 540, category: { da: 'پلوها', ps: 'پلوونه', en: 'Pilaf' },
    imageUrl: px('36984986'), available: true, station: 'kitchen',
  },
  // ── Shamama Burgers — Kitchen ─────────────────────────────
  {
    id: 'mi-sb-1', restaurantId: 'rest-shamama-burgers',
    name: { da: 'برگر ویژه شما', ps: 'شما ځانګړی برګر', en: 'Shamama Special Burger' },
    description: {
      da: 'دو لایه گوشت با پنیر و سس مخصوص',
      ps: 'دوه پرتې غوښه د پنیر او ځانګړي سس سره',
      en: 'Double beef patty with cheese and house sauce',
    },
    price: 320, category: { da: 'برگرها', ps: 'برګرونه', en: 'Burgers' },
    imageUrl: px('11441814'), available: true, station: 'kitchen',
  },
  {
    id: 'mi-sb-2', restaurantId: 'rest-shamama-burgers',
    name: { da: 'برگر مرغ تند', ps: 'تند مرغي برګر', en: 'Spicy Chicken Burger' },
    description: {
      da: 'فیله مرغ کریسپی با فلفل تند',
      ps: 'کرسپي مرغه د تند مراکه سره',
      en: 'Crispy chicken fillet with hot chili glaze',
    },
    price: 260, category: { da: 'برگرها', ps: 'برګرونه', en: 'Burgers' },
    imageUrl: px('17121731'), available: true, station: 'kitchen',
  },
  {
    id: 'mi-sb-3', restaurantId: 'rest-shamama-burgers',
    name: { da: 'ساندویچ مرغ کریسپی', ps: 'کرسپي مرغي سانډویچ', en: 'Crispy Chicken Sandwich' },
    description: {
      da: 'مرغ سوخاری با سس سیر و نان تازه',
      ps: 'سوځېدلې مرغه د ورې سس او تازه نان سره',
      en: 'Fried chicken with garlic aioli in a toasted bun',
    },
    price: 240, category: { da: 'ساندویچ‌ها', ps: 'سانډویچونه', en: 'Sandwiches' },
    imageUrl: px('16962440'), available: true, station: 'kitchen',
  },
  {
    id: 'mi-sb-4', restaurantId: 'rest-shamama-burgers',
    name: { da: 'سیب‌زمینی سرخ‌شده', ps: 'فرنچ فرایز', en: 'French Fries' },
    description: {
      da: 'سیب‌زمینی طلایی با نمک و ادویه',
      ps: 'طلایي کټل شوي آلو',
      en: 'Golden fries with house seasoning',
    },
    price: 120, category: { da: 'پیش‌غذا', ps: 'مخکېني خواړه', en: 'Sides' },
    imageUrl: px('20003237'), available: true, station: 'kitchen',
  },
  // ── Shamama Burgers — Canteen / Bar ───────────────────────
  {
    id: 'mi-sb-5', restaurantId: 'rest-shamama-burgers',
    name: { da: 'آب‌میوه طبیعی', ps: 'طبیعي جوس', en: 'Fresh Juice' },
    description: {
      da: 'آب‌پرتقال یا انار تازه',
      ps: 'تازه کاجو یا انار جوس',
      en: 'Freshly squeezed orange or pomegranate',
    },
    price: 110, category: { da: 'نوشیدنی‌ها', ps: 'څښاکونه', en: 'Drinks' },
    imageUrl: px('1028424'), available: true, station: 'canteen',
  },
  {
    id: 'mi-sb-6', restaurantId: 'rest-shamama-burgers',
    name: { da: 'شیک شاتوت', ps: 'شاتوټي شېک', en: 'Berry Shake' },
    description: {
      da: 'شیک توت‌فرنگی با بستنی وانیلی',
      ps: 'د وانیلي آیس کریم سره',
      en: 'Strawberry shake with vanilla ice cream',
    },
    price: 160, category: { da: 'نوشیدنی‌ها', ps: 'څښاکونه', en: 'Drinks' },
    imageUrl: px('5668182'), available: true, station: 'canteen',
  },
  {
    id: 'mi-sb-7', restaurantId: 'rest-shamama-burgers',
    name: { da: 'چای سرد لیمویی', ps: 'لمو آیسي چای', en: 'Lemon Iced Tea' },
    description: {
      da: 'چای سرد با لیموی تازه و یخ',
      ps: 'سړه چای د تازه لمو او یخ سره',
      en: 'Cold-brew tea with fresh lemon over ice',
    },
    price: 90, category: { da: 'نوشیدنی‌ها', ps: 'څښاکونه', en: 'Drinks' },
    imageUrl: px('5415799'), available: true, station: 'canteen',
  },
  {
    id: 'mi-sb-8', restaurantId: 'rest-shamama-burgers',
    name: { da: 'برگر گوشت آبی', ps: 'آبي برګر', en: 'BBQ Bacon Burger' },
    description: {
      da: 'گوشت گریل با سس باربیکیو و پیاز سوخته',
      ps: 'وروستل شوی غوښه د باربیکیو سس او سوځل شوی پیاز سره',
      en: 'Grilled beef with BBQ sauce and crispy onions',
    },
    price: 340, category: { da: 'برگرها', ps: 'برګرونه', en: 'Burgers' },
    imageUrl: px('17121395'), available: false, station: 'kitchen',
  },
];

export const seedTables: Table[] = [
  { id: 'tbl-kp-1', restaurantId: 'rest-kabul-palace', number: 1, seats: 4 },
  { id: 'tbl-kp-2', restaurantId: 'rest-kabul-palace', number: 2, seats: 4 },
  { id: 'tbl-kp-3', restaurantId: 'rest-kabul-palace', number: 3, seats: 6 },
  { id: 'tbl-kp-4', restaurantId: 'rest-kabul-palace', number: 4, seats: 2 },
  { id: 'tbl-sb-1', restaurantId: 'rest-shamama-burgers', number: 1, seats: 4 },
  { id: 'tbl-sb-2', restaurantId: 'rest-shamama-burgers', number: 2, seats: 2 },
  { id: 'tbl-sb-3', restaurantId: 'rest-shamama-burgers', number: 3, seats: 4 },
];

const now = Date.now();
const hrs = (h: number) => new Date(now - h * 3600_000).toISOString();

export const seedOrders: Order[] = [
  {
    id: 'ord-kp-1', restaurantId: 'rest-kabul-palace', tableNumber: 2, status: 'preparing',
    createdAt: hrs(1),
    lines: [
      { itemId: 'mi-kp-1', name: { da: 'کباب چنجه', ps: 'چنجه کباب', en: 'Chenjeh Kebab' }, price: 450, quantity: 2, station: 'kitchen', imageUrl: px('32986475') },
      { itemId: 'mi-kp-5', name: { da: 'نان تازه', ps: 'تازه نان', en: 'Fresh Naan' }, price: 30, quantity: 3, station: 'canteen', imageUrl: px('32965430') },
    ],
    note: 'کم‌نمک / لږ مالګه / Less salty, please',
  },
  {
    id: 'ord-kp-2', restaurantId: 'rest-kabul-palace', tableNumber: 4, status: 'ready',
    createdAt: hrs(0.5),
    lines: [
      { itemId: 'mi-kp-2', name: { da: 'قابلی پلو', ps: 'قابلي پلو', en: 'Kabuli Pulao' }, price: 380, quantity: 1, station: 'kitchen', imageUrl: px('32986470') },
      { itemId: 'mi-kp-7', name: { da: 'چای زعفرانی', ps: 'زعفراني چای', en: 'Saffron Tea' }, price: 60, quantity: 2, station: 'canteen', imageUrl: px('5415799') },
    ],
  },
  {
    id: 'ord-kp-3', restaurantId: 'rest-kabul-palace', tableNumber: 1, status: 'delivered',
    createdAt: hrs(4), deliveredAt: hrs(3.7),
    lines: [
      { itemId: 'mi-kp-4', name: { da: 'کباب ترکی محلی', ps: 'ترکي کباب', en: 'Turkish Mixed Grill' }, price: 620, quantity: 1, station: 'kitchen', imageUrl: px('36734922') },
    ],
  },
  {
    id: 'ord-sb-1', restaurantId: 'rest-shamama-burgers', tableNumber: 1, status: 'new',
    createdAt: hrs(0.2),
    lines: [
      { itemId: 'mi-sb-1', name: { da: 'برگر ویژه شما', ps: 'شما ځانګړی برګر', en: 'Shamama Special Burger' }, price: 320, quantity: 2, station: 'kitchen', imageUrl: px('11441814') },
      { itemId: 'mi-sb-5', name: { da: 'آب‌میوه طبیعی', ps: 'طبیعي جوس', en: 'Fresh Juice' }, price: 110, quantity: 2, station: 'canteen', imageUrl: px('1028424') },
    ],
  },
  {
    id: 'ord-sb-2', restaurantId: 'rest-shamama-burgers', tableNumber: 3, status: 'ready',
    createdAt: hrs(0.8),
    lines: [
      { itemId: 'mi-sb-3', name: { da: 'ساندویچ مرغ کریسپی', ps: 'کرسپي مرغي سانډویچ', en: 'Crispy Chicken Sandwich' }, price: 240, quantity: 1, station: 'kitchen', imageUrl: px('16962440') },
      { itemId: 'mi-sb-7', name: { da: 'چای سرد لیمویی', ps: 'لمو آیسي چای', en: 'Lemon Iced Tea' }, price: 90, quantity: 1, station: 'canteen', imageUrl: px('5415799') },
    ],
  },
  {
    id: 'ord-sb-3', restaurantId: 'rest-shamama-burgers', tableNumber: 2, status: 'delivered',
    createdAt: hrs(3), deliveredAt: hrs(2.7),
    lines: [
      { itemId: 'mi-sb-2', name: { da: 'برگر مرغ تند', ps: 'تند مرغي برګر', en: 'Spicy Chicken Burger' }, price: 260, quantity: 2, station: 'kitchen', imageUrl: px('17121731') },
      { itemId: 'mi-sb-4', name: { da: 'سیب‌زمینی سرخ‌شده', ps: 'فرنچ فرایز', en: 'French Fries' }, price: 120, quantity: 1, station: 'kitchen', imageUrl: px('20003237') },
    ],
  },
];
