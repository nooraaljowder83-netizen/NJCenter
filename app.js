'use strict';

import { isFirebaseConfigured, WHATSAPP_SENDER_NUMBER, WHATSAPP_CODES_ENABLED } from './firebase-config.js';
import { t, getLang, setLang, pick, monthLabel, authErrorKey } from './i18n.js';

const $ = (id) => document.getElementById(id);
const money = (n) => `${Number(n).toFixed(3)} ${getLang() === 'ar' ? 'د.ب' : 'BHD'}`;
const moneyBoth = (n) => `${Number(n).toFixed(3)} BHD`;
const round3 = (n) => Math.round(n * 1000) / 1000;
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* =========================================================
   Stores (doors)
   ========================================================= */

const DEFAULT_STORES = [
  {
    id: 'fashion',
    name: 'NJ Fashion',
    nameAr: 'NJ فاشن',
    tag: 'Abayas · Kaftans · Scarves',
    tagAr: 'عبايات · قفاطين · شيل',
    line: 'Modest silhouettes cut for the Gulf — abayas, kaftans and scarves in quiet, expensive colours.',
    lineAr: 'قصّات محتشمة مصممة للخليج — عبايات وقفاطين وشيل بألوان هادئة وفاخرة.',
    hero: 'assets/nj-fashion-hero.jpg',
    accent: '#f0c979',
    salePercent: 0,
  },
  {
    id: 'baby',
    name: 'NJ Baby',
    nameAr: 'NJ بيبي',
    tag: 'Onesies · Blankets · Keepsakes',
    tagAr: 'أفرولات · بطاطين · تذكارات',
    line: 'Soft cotton and warm light for the smallest ones in the family.',
    lineAr: 'قطن ناعم وضوء دافئ لأصغر أفراد العائلة.',
    hero: 'assets/nj-baby-hero.jpg',
    accent: '#a9c7ae',
    salePercent: 0,
  },
  {
    id: 'bites',
    name: 'NJ Bites',
    nameAr: 'NJ بايتس',
    tag: 'Dates · Sweets · Coffee',
    tagAr: 'تمر · حلويات · قهوة',
    line: 'Medjool dates, homemade sweets and Bahraini coffee sets — the taste of the majlis.',
    lineAr: 'تمر مجدول وحلويات منزلية وأطقم قهوة بحرينية — طعم المجلس.',
    hero: 'assets/nj-bites-hero.jpg',
    accent: '#e08a55',
    salePercent: 0,
  },
  {
    id: 'home',
    name: 'NJ Home',
    nameAr: 'NJ هوم',
    tag: 'Candles · Decor · Gifts',
    tagAr: 'شموع · ديكور · هدايا',
    line: 'Hand-poured candles, warm scents and little touches for every room.',
    lineAr: 'شموع مصبوبة يدويًا وروائح دافئة ولمسات صغيرة لكل غرفة.',
    hero: '',
    accent: '#b48ead',
    salePercent: 0,
  },
  {
    id: 'scents',
    name: 'NJ Scents',
    nameAr: 'NJ سينتس',
    tag: 'Perfumes · Oud · Bukhoor',
    tagAr: 'عطور · عود · بخور',
    line: 'Fine fragrances, oud oils and bukhoor blended for everyday and for guests.',
    lineAr: 'عطور فاخرة وزيوت عود وبخور مخلوطة لكل يوم وللضيوف.',
    hero: '',
    accent: '#6fa8dc',
    salePercent: 0,
  },
];

const ICONS = [
  ['bag', 'Bag'],
  ['abaya', 'Abaya'],
  ['kaftan', 'Kaftan'],
  ['scarf', 'Scarf'],
  ['onesie', 'Onesie'],
  ['blanket', 'Blanket'],
  ['rattle', 'Rattle'],
  ['bassinet', 'Bassinet'],
  ['dates', 'Dates box'],
  ['sweet', 'Sweet'],
  ['coffee', 'Coffee set'],
  ['honey', 'Honey jar'],
  ['gift', 'Gift'],
  ['box', 'Box'],
  ['gem', 'Gem'],
  ['tag', 'Tag'],
];
const ICON_IDS = new Set(ICONS.map(([id]) => id));

const DEFAULT_SETTINGS = {
  whatsapp: '',
  phones: [],
  email: '',
  instagram: '',
  address: 'Manama · Bahrain',
  addressAr: 'المنامة · البحرين',
  hours: 'Daily · 10:00 – 22:00',
  hoursAr: 'يوميًا · 10:00 – 22:00',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Manama%2C+Bahrain',
  deliveryFee: 0,
  allSalePercent: 0,
};

const DEMO_MODE = new URLSearchParams(location.search).has('demo');
const DEMO_ADMIN = { email: 'demo@njcenter.bh', hash: 'sha256:5d48d083c3f1f62cea7f2efaa2484a4590b60c07cca3f77ed6d086407d1c7985' };
const DEMO_SETTINGS = {
  whatsapp: '+973 36002014',
  phones: ['+973 36002014', '+973 1712 3456'],
  email: 'hello@njcenter.bh',
  instagram: '@njcenter.bh',
  address: 'Manama · Bahrain',
  addressAr: 'المنامة · البحرين',
  hours: 'Daily · 10:00 – 22:00',
  hoursAr: 'يوميًا · 10:00 – 22:00',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Manama%2C+Bahrain',
  deliveryFee: 1.5,
  allSalePercent: 0,
};
const DEMO_PRODUCTS = [
  { id: 'demo-abaya', name: 'Noor Open Abaya', nameAr: 'عباية نور المفتوحة', brand: 'fashion', price: 28.5, salePrice: 0, tag: 'Best seller', tagAr: 'الأكثر مبيعًا', desc: 'Flowing crepe abaya with a soft satin trim — light enough for every day.', descAr: 'عباية كريب انسيابية بحواف ساتان ناعمة — خفيفة لكل يوم.', icon: 'abaya', image: '', featured: true },
  { id: 'demo-scarf', name: 'Silk Hijab — Sand', nameAr: 'شيلة حرير — رملي', brand: 'fashion', price: 6.75, salePrice: 5.4, tag: 'New', tagAr: 'جديد', desc: 'Hand-rolled silk scarf in a warm sand tone that matches everything.', descAr: 'شيلة حرير بحواف ملفوفة يدويًا بلون رملي دافئ يناسب كل شيء.', icon: 'scarf', image: '', featured: false },
  { id: 'demo-onesie', name: 'Cotton Onesie Set (3 pcs)', nameAr: 'طقم أفرول قطني (3 قطع)', brand: 'baby', price: 9.2, salePrice: 0, tag: '', tagAr: '', desc: 'Soft breathable cotton bodysuits for newborns — pack of three.', descAr: 'أفرولات قطنية ناعمة تسمح بالتهوية للمواليد — عبوة من ثلاث قطع.', icon: 'onesie', image: '', featured: true },
  { id: 'demo-blanket', name: 'Muslin Swaddle Blanket', nameAr: 'بطانية سوادل موسلين', brand: 'baby', price: 5.5, salePrice: 0, tag: '', tagAr: '', desc: 'Large, light muslin wrap that gets softer with every wash.', descAr: 'لفافة موسلين كبيرة وخفيفة تزداد نعومة مع كل غسلة.', icon: 'blanket', image: '', featured: false },
  { id: 'demo-dates', name: 'Medjool Dates Box — 1 kg', nameAr: 'علبة تمر مجدول — 1 كجم', brand: 'bites', price: 4.25, salePrice: 0, tag: 'Gift ready', tagAr: 'جاهزة للإهداء', desc: 'Large, soft Medjool dates packed in a gold-lined gift box.', descAr: 'تمر مجدول كبير وطري معبأ في علبة هدايا مبطنة بالذهب.', icon: 'dates', image: '', featured: true },
  { id: 'demo-coffee', name: 'Bahraini Coffee Set', nameAr: 'طقم قهوة بحريني', brand: 'bites', price: 12, salePrice: 0, tag: '', tagAr: '', desc: 'Dallah and six finjan cups with a bag of cardamom coffee.', descAr: 'دلة وست فناجين مع كيس قهوة بالهيل.', icon: 'coffee', image: '', featured: false },
  { id: 'demo-candle', name: 'Amber Oud Candle', nameAr: 'شمعة عنبر وعود', brand: 'home', price: 7.5, salePrice: 6, tag: 'New', tagAr: 'جديد', desc: 'Hand-poured amber and oud candle in a reusable glass jar.', descAr: 'شمعة عنبر وعود مصبوبة يدويًا في برطمان زجاجي قابل لإعادة الاستخدام.', icon: 'gift', image: '', featured: true },
  { id: 'demo-bukhoor', name: 'Oud Bukhoor — 50 g', nameAr: 'عود بخور — 50 جم', brand: 'scents', price: 15, salePrice: 0, tag: '', tagAr: '', desc: 'Slow-burning bukhoor blended with oud oil and a hint of rose.', descAr: 'بخور بطيء الاحتراق ممزوج بزيت العود ولمسة ورد.', icon: 'honey', image: '', featured: false },
  { id: 'demo-perfume', name: 'Musk Al Noor Eau de Parfum', nameAr: 'مسك النور عطر شرقي', brand: 'scents', price: 18.5, salePrice: 0, tag: 'Best seller', tagAr: 'الأكثر مبيعًا', desc: 'Soft white musk with warm amber — long-lasting and unisex.', descAr: 'مسك أبيض ناعم مع عنبر دافئ — يدوم طويلًا وللجنسين.', icon: 'gem', image: '', featured: true },
];
function demoOrders() {
  const now = Date.now();
  const min = 60000;
  const hour = 3600000;
  const day = 86400000;
  return [
    {
      id: 'NJC-100121', at: new Date(now - 25 * min).toISOString(), status: 'pending',
      name: 'Fatima Al Ali', phone: '+973 3912 4455', email: 'fatima@example.com',
      area: 'Seef — building 12', note: 'Call before delivery',
      items: [
        { id: 'demo-abaya', name: 'Noor Open Abaya', nameAr: 'عباية نور المفتوحة', brand: 'fashion', brandName: 'NJ Fashion', brandNameAr: 'NJ فاشن', price: 28.5, originalPrice: 28.5, saleLabel: '', saleLabelAr: '', qty: 1 },
        { id: 'demo-scarf', name: 'Silk Hijab — Sand', nameAr: 'شيلة حرير — رملي', brand: 'fashion', brandName: 'NJ Fashion', brandNameAr: 'NJ فاشن', price: 5.4, originalPrice: 6.75, saleLabel: 'Product sale', saleLabelAr: 'عرض على المنتج', qty: 2 },
      ],
      subtotal: 39.3,
      delivery: 1.5,
      total: 40.8,
    },
    {
      id: 'NJC-100118', at: new Date(now - 1 * day - 3 * hour).toISOString(), status: 'paid',
      name: 'Mariam Hassan', phone: '+973 3555 0198', email: '',
      area: 'Riffa — Block 902', note: '',
      items: [
        { id: 'demo-candle', name: 'Amber Oud Candle', nameAr: 'شمعة عنبر وعود', brand: 'home', brandName: 'NJ Home', brandNameAr: 'NJ هوم', price: 6, originalPrice: 7.5, saleLabel: 'Product sale', saleLabelAr: 'عرض على المنتج', qty: 1 },
        { id: 'demo-dates', name: 'Medjool Dates Box — 1 kg', nameAr: 'علبة تمر مجدول — 1 كجم', brand: 'bites', brandName: 'NJ Bites', brandNameAr: 'NJ بايتس', price: 4.25, originalPrice: 4.25, saleLabel: '', saleLabelAr: '', qty: 2 },
      ],
      subtotal: 14.5,
      delivery: 1.5,
      total: 16,
    },
    {
      id: 'NJC-100109', at: new Date(now - 3 * day - 5 * hour).toISOString(), status: 'delivered',
      name: 'Aisha Mohamed', phone: '+973 6677 2310', email: 'aisha.m@example.com',
      area: 'Muharraq — pickup', note: 'Gift wrap please',
      items: [
        { id: 'demo-onesie', name: 'Cotton Onesie Set (3 pcs)', nameAr: 'طقم أفرول قطني (3 قطع)', brand: 'baby', brandName: 'NJ Baby', brandNameAr: 'NJ بيبي', price: 9.2, originalPrice: 9.2, saleLabel: '', saleLabelAr: '', qty: 1 },
        { id: 'demo-blanket', name: 'Muslin Swaddle Blanket', nameAr: 'بطانية سوادل موسلين', brand: 'baby', brandName: 'NJ Baby', brandNameAr: 'NJ بيبي', price: 5.5, originalPrice: 5.5, saleLabel: '', saleLabelAr: '', qty: 1 },
      ],
      subtotal: 14.7,
      delivery: 1.5,
      total: 16.2,
    },
  ];
}

const LS = {
  stores: 'njc_stores_v1',
  products: 'njc_products_v2',
  orders: 'njc_orders_v1',
  settings: 'njc_settings_v1',
  cart: 'njc_cart_v2',
  admin: 'njc_admin_v2',
};
const SESSION_KEY = 'njc_admin_v1';
const SEEN_KEY = 'njc_orders_seen_v1';
const DEFAULT_ACCENT = '#e7c66d';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (DEMO_MODE && localStorage.getItem('njc_demo_v2') !== '1') {
  writeJSON(LS.stores, DEFAULT_STORES.map((s) => ({ ...s, salePercent: s.id === 'scents' ? 10 : s.salePercent })));
  writeJSON(LS.products, DEMO_PRODUCTS);
  writeJSON(LS.orders, demoOrders());
  writeJSON(LS.settings, DEMO_SETTINGS);
  writeJSON(LS.admin, DEMO_ADMIN);
  writeJSON(LS.cart, {});
  try { localStorage.setItem('njc_demo_v2', '1'); } catch { /* ignore */ }
}

/* =========================================================
   Colour helpers
   ========================================================= */

function normalizeHex(hex) {
  const v = String(hex || '').trim();
  return /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : DEFAULT_ACCENT;
}

function hexToRgb(hex) {
  const h = normalizeHex(hex).slice(1);
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

function mixHex(a, b, tVal) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * tVal).toString(16).padStart(2, '0')).join('')}`;
}

function artGradient(accent) {
  const a = normalizeHex(accent);
  return `linear-gradient(160deg, ${mixHex(a, '#0b0805', 0.68)}, ${mixHex(a, '#0b0805', 0.86)} 55%, ${mixHex(a, '#0b0805', 0.95)})`;
}

function heroGradient(accent) {
  const a = normalizeHex(accent);
  return `radial-gradient(90% 70% at 50% 20%, ${mixHex(a, '#0b0805', 0.45)}, transparent 70%), linear-gradient(170deg, ${mixHex(a, '#0b0805', 0.72)}, #0e0b07 70%)`;
}

/* =========================================================
   Storage
   ========================================================= */

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — keep working in memory */
  }
}

function clampPercent(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(90, Math.round(n));
}

function normalizeStores(raw) {
  return (Array.isArray(raw) ? raw : [])
    .filter((s) => s && typeof s.id === 'string' && typeof s.name === 'string' && s.name.trim())
    .map((s) => ({
      id: s.id,
      name: s.name.trim().slice(0, 40),
      nameAr: typeof s.nameAr === 'string' ? s.nameAr.trim().slice(0, 40) : '',
      tag: typeof s.tag === 'string' ? s.tag : '',
      tagAr: typeof s.tagAr === 'string' ? s.tagAr : '',
      line: typeof s.line === 'string' ? s.line : '',
      lineAr: typeof s.lineAr === 'string' ? s.lineAr : '',
      hero: typeof s.hero === 'string' ? s.hero : '',
      accent: normalizeHex(s.accent),
      salePercent: clampPercent(s.salePercent),
    }));
}

function normalizeProducts(raw) {
  return (Array.isArray(raw) ? raw : [])
    .filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string' && p.name.trim() && typeof p.brand === 'string')
    .map((p) => {
      const price = Number.isFinite(Number(p.price)) ? round3(Number(p.price)) : 0;
      const saleRaw = Number(p.salePrice);
      const salePrice = Number.isFinite(saleRaw) && saleRaw > 0 && saleRaw < price ? round3(saleRaw) : 0;
      return {
        id: p.id,
        name: p.name.trim().slice(0, 60),
        nameAr: typeof p.nameAr === 'string' ? p.nameAr.trim().slice(0, 60) : '',
        brand: p.brand,
        price,
        salePrice,
        tag: typeof p.tag === 'string' ? p.tag : '',
        tagAr: typeof p.tagAr === 'string' ? p.tagAr : '',
        desc: typeof p.desc === 'string' ? p.desc : '',
        descAr: typeof p.descAr === 'string' ? p.descAr : '',
        icon: ICON_IDS.has(p.icon) ? p.icon : 'bag',
        image: typeof p.image === 'string' ? p.image : '',
        featured: Boolean(p.featured),
      };
    });
}

function normalizeSettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const phones = Array.isArray(src.phones)
    ? src.phones.filter((p) => typeof p === 'string' && p.trim()).map((p) => p.trim().slice(0, 24))
    : (typeof src.phone === 'string' && src.phone.trim() ? [src.phone.trim().slice(0, 24)] : []);
  const feeRaw = Number(src.deliveryFee);
  return {
    whatsapp: typeof src.whatsapp === 'string' ? src.whatsapp.trim() : '',
    phones,
    email: typeof src.email === 'string' ? src.email.trim() : '',
    instagram: typeof src.instagram === 'string' ? src.instagram.trim() : '',
    address: typeof src.address === 'string' ? src.address.trim() : '',
    addressAr: typeof src.addressAr === 'string' ? src.addressAr.trim() : '',
    hours: typeof src.hours === 'string' ? src.hours.trim() : '',
    hoursAr: typeof src.hoursAr === 'string' ? src.hoursAr.trim() : '',
    mapUrl: typeof src.mapUrl === 'string' ? src.mapUrl.trim() : '',
    deliveryFee: Number.isFinite(feeRaw) && feeRaw > 0 ? round3(Math.min(feeRaw, 1000000)) : 0,
    allSalePercent: clampPercent(src.allSalePercent),
  };
}

/* ---------- orders ---------- */

const STATUSES = ['pending', 'paid', 'out_for_delivery', 'delivered', 'cancelled'];
const STATUS_LABELS = {
  pending: { en: 'Pending', ar: 'قيد الانتظار' },
  paid: { en: 'Paid', ar: 'مدفوع' },
  out_for_delivery: { en: 'Out for delivery', ar: 'قيد التوصيل' },
  delivered: { en: 'Delivered', ar: 'تم التوصيل' },
  cancelled: { en: 'Cancelled', ar: 'ملغي' },
};
const STATUS_ALIASES = { new: 'pending', confirmed: 'paid', shipped: 'out_for_delivery' };

function normalizeStatus(status) {
  const s = String(status || '');
  if (STATUSES.includes(s)) return s;
  return STATUS_ALIASES[s] || 'pending';
}

function normalizeOrder(o) {
  const src = o && typeof o === 'object' ? o : {};
  const items = (Array.isArray(src.items) ? src.items : []).map((it) => {
    const price = round3(Number(it?.price) || 0);
    const origRaw = Number(it?.originalPrice);
    const originalPrice = Number.isFinite(origRaw) && origRaw > price ? round3(origRaw) : price;
    return {
      id: typeof it?.id === 'string' ? it.id : '',
      name: typeof it?.name === 'string' ? it.name : '',
      nameAr: typeof it?.nameAr === 'string' ? it.nameAr : '',
      brand: typeof it?.brand === 'string' ? it.brand : '',
      brandName: typeof it?.brandName === 'string' ? it.brandName : '',
      brandNameAr: typeof it?.brandNameAr === 'string' ? it.brandNameAr : '',
      price,
      originalPrice,
      saleLabel: typeof it?.saleLabel === 'string' ? it.saleLabel : '',
      saleLabelAr: typeof it?.saleLabelAr === 'string' ? it.saleLabelAr : '',
      qty: Math.max(1, Math.round(Number(it?.qty) || 1)),
    };
  });
  const computedSub = round3(items.reduce((sum, it) => sum + it.price * it.qty, 0));
  const subRaw = Number(src.subtotal);
  const subtotal = Number.isFinite(subRaw) ? round3(subRaw) : computedSub;
  const totalRaw = Number(src.total);
  const total = Number.isFinite(totalRaw) ? round3(totalRaw) : round3(subtotal);
  const delRaw = Number(src.delivery);
  const delivery = Number.isFinite(delRaw) && delRaw >= 0 ? round3(delRaw) : Math.max(0, round3(total - subtotal));
  return {
    id: typeof src.id === 'string' ? src.id : '',
    at: typeof src.at === 'string' ? src.at : new Date().toISOString(),
    status: normalizeStatus(src.status),
    name: typeof src.name === 'string' ? src.name : '',
    phone: typeof src.phone === 'string' ? src.phone : '',
    email: typeof src.email === 'string' ? src.email : '',
    area: typeof src.area === 'string' ? src.area : '',
    note: typeof src.note === 'string' ? src.note : '',
    items,
    subtotal,
    delivery,
    total: Math.max(total, 0),
  };
}

function normalizeOrders(raw) {
  return (Array.isArray(raw) ? raw : [])
    .filter((o) => o && typeof o === 'object' && typeof o.id === 'string' && o.id)
    .map(normalizeOrder);
}

let rawStores = readJSON(LS.stores, null);
if (!Array.isArray(rawStores)) {
  rawStores = DEFAULT_STORES.map((s) => ({ ...s }));
  writeJSON(LS.stores, rawStores);
}
let stores = normalizeStores(rawStores);

function storeById(id) {
  return stores.find((s) => s.id === id) || null;
}

function storeDisplayName(store) {
  if (!store) return 'NJ Center';
  return pick(store.name, store.nameAr) || store.name || 'NJ Center';
}

function storeName(id) {
  return storeDisplayName(storeById(id));
}

function storeAccent(id) {
  return storeById(id)?.accent || DEFAULT_ACCENT;
}

function prodName(product) {
  if (!product) return '';
  return pick(product.name, product.nameAr) || product.name || '';
}

let rawProducts = readJSON(LS.products, null);
if (!Array.isArray(rawProducts)) {
  rawProducts = [];
  writeJSON(LS.products, rawProducts);
}
let products = normalizeProducts(rawProducts).filter((p) => stores.some((s) => s.id === p.brand));

let orders = normalizeOrders(readJSON(LS.orders, null));
if (!Array.isArray(readJSON(LS.orders, null))) writeJSON(LS.orders, orders);

let settings = normalizeSettings({ ...DEFAULT_SETTINGS, ...(readJSON(LS.settings, {}) || {}) });

let cart = readJSON(LS.cart, {}) || {};
for (const id of Object.keys(cart)) {
  if (!products.some((p) => p.id === id)) delete cart[id];
}

let adminUnlocked = false;
try {
  adminUnlocked = sessionStorage.getItem(SESSION_KEY) === '1';
} catch { /* ignore */ }

/* =========================================================
   Pricing (product sale > store sale > all-stores sale)
   ========================================================= */

function pricing(product) {
  const original = round3(Number(product.price) || 0);
  const st = storeById(product.brand);
  let price = original;
  let label = null;
  let percent = 0;
  if (product.salePrice > 0 && product.salePrice < original) {
    price = round3(product.salePrice);
    percent = Math.round((1 - price / original) * 100);
    label = { kind: 'product', en: 'Product sale', ar: 'عرض على المنتج' };
  } else if (st && st.salePercent > 0) {
    percent = st.salePercent;
    price = round3(original * (1 - percent / 100));
    label = {
      kind: 'store',
      en: `${st.name} sale −${percent}%`,
      ar: `عرض ${st.nameAr || st.name} −${percent}%`,
    };
  } else if (settings.allSalePercent > 0) {
    percent = settings.allSalePercent;
    price = round3(original * (1 - percent / 100));
    label = { kind: 'all', en: `NJ Center sale −${percent}%`, ar: `عرض NJ Center −${percent}%` };
  }
  if (price > original) price = original;
  const hasSale = price < original;
  if (!hasSale) {
    label = null;
    percent = 0;
  }
  return { original, price, hasSale, percent, label };
}

/* =========================================================
   Hashing
   ========================================================= */

function fnv(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `fnv:${h.toString(16).padStart(8, '0')}`;
}

async function hashText(text) {
  try {
    if (globalThis.crypto?.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      const hex = [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
      return `sha256:${hex}`;
    }
  } catch { /* fall through */ }
  return fnv(text);
}

let localAdmin = readJSON(LS.admin, null);
if (!localAdmin || typeof localAdmin.email !== 'string' || typeof localAdmin.hash !== 'string') {
  localAdmin = null;
}

async function checkPassword(candidate) {
  return Boolean(localAdmin) && (await hashText(candidate)) === localAdmin.hash;
}

/* =========================================================
   Small DOM helpers
   ========================================================= */

const SVG_NS = 'http://www.w3.org/2000/svg';

function iconSvg(name, cls) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  if (cls) svg.setAttribute('class', cls);
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `#ic-${ICON_IDS.has(name) ? name : 'bag'}`);
  svg.append(use);
  return svg;
}

let toastTimer = 0;
function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function note(el, text, kind) {
  el.textContent = text || '';
  el.classList.remove('ok', 'error');
  if (kind) el.classList.add(kind);
}

function brandName(brand) {
  return storeName(brand);
}

function setHidden(id, hidden) {
  const el = $(id);
  if (el) el.hidden = hidden;
}

function overlayOpen() {
  return ['brandPanel', 'cartDrawer', 'gate', 'admin', 'productEditor', 'storeEditor', 'visitModal', 'receiptModal']
    .some((id) => !$(id).hidden);
}

function dateLocale() {
  return getLang() === 'ar' ? 'ar-BH' : 'en-GB';
}

function formatDateTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(dateLocale(), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function formatDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(dateLocale(), { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateTimeEn(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso || '');
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function monthKey(iso) {
  const d = new Date(iso);
  const ok = Number.isNaN(d.getTime()) ? new Date() : d;
  return `${ok.getFullYear()}-${String(ok.getMonth() + 1).padStart(2, '0')}`;
}

function statusText(status) {
  return t(`status_${normalizeStatus(status)}`);
}

function statusBoth(status) {
  const s = STATUS_LABELS[normalizeStatus(status)] || STATUS_LABELS.pending;
  return `${s.en} / ${s.ar}`;
}

function renderHouseNav() {
  const nav = document.querySelector('.houses');
  const visit = $('visitBtn');
  if (!nav || !visit) return;
  nav.querySelectorAll('button[data-brand]').forEach((btn) => btn.remove());
  for (const store of stores) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.brand = store.id;
    btn.textContent = storeDisplayName(store);
    nav.insertBefore(btn, visit);
  }
}

function renderIntroTag() {
  const el = $('introTag');
  if (!el) return;
  const names = stores.map((s) => storeDisplayName(s).replace(/^NJ\s+/i, '').trim()).filter(Boolean);
  el.textContent = names.length ? names.join(' · ') : 'NJ Center';
}

function renderFooter() {
  const el = $('footerLabel');
  if (!el) return;
  const addr = pick(settings.address, settings.addressAr);
  const label = addr ? `NJ Center · ${addr}` : 'NJ Center';
  el.textContent = DEMO_MODE ? `${label} · ${t('footer_demo')}` : label;
}

/* =========================================================
   Products grid (brand panel)
   ========================================================= */

let currentBrand = null;
let sharedHighlightId = null;

function uiIcon(name) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(SVG_NS, 'use');
  use.setAttribute('href', `#ic-${name}`);
  svg.append(use);
  return svg;
}

function productCard(product) {
  const card = document.createElement('article');
  card.className = 'product';
  card.dataset.productId = product.id;

  const pr = pricing(product);
  const displayName = prodName(product);
  const displayTag = pick(product.tag, product.tagAr);

  const art = document.createElement('div');
  art.className = 'product-art';
  art.style.background = artGradient(storeAccent(product.brand));
  if (displayTag) {
    const badge = document.createElement('span');
    badge.className = pr.hasSale ? 'badge only-tag' : 'badge';
    badge.textContent = displayTag;
    art.append(badge);
  }
  if (pr.hasSale) {
    const saleBadge = document.createElement('span');
    saleBadge.className = 'sale-badge';
    saleBadge.textContent = t('sale_percent', { percent: pr.percent });
    art.append(saleBadge);
  }
  art.append(iconSvg(product.icon, 'art'));
  if (product.image) {
    const img = document.createElement('img');
    img.src = product.image;
    img.alt = '';
    img.loading = 'lazy';
    art.append(img);
  }
  const share = document.createElement('button');
  share.type = 'button';
  share.className = 'share';
  share.dataset.share = product.id;
  share.setAttribute('aria-label', t('card_share_aria', { name: displayName }));
  share.title = t('card_share_title');
  share.append(uiIcon('share'));
  art.append(share);

  const body = document.createElement('div');
  body.className = 'product-body';

  const house = document.createElement('span');
  house.className = 'product-house';
  house.textContent = brandName(product.brand);

  const title = document.createElement('h3');
  title.textContent = displayName;
  const desc = document.createElement('p');
  desc.className = 'product-desc';
  desc.textContent = pick(product.desc, product.descAr) || '';

  if (pr.hasSale) {
    const reason = document.createElement('span');
    reason.className = 'sale-reason';
    reason.textContent = `${pick(pr.label.en, pr.label.ar)} · ${t('sale_save', { amount: money(round3(pr.original - pr.price)) })}`;
    body.append(house, reason);
  } else {
    body.append(house);
  }

  const buy = document.createElement('div');
  buy.className = 'product-buy';
  const priceWrap = document.createElement('span');
  priceWrap.className = 'price-wrap';
  const price = document.createElement('span');
  price.className = 'price price-now';
  price.textContent = money(pr.price);
  priceWrap.append(price);
  if (pr.hasSale) {
    const was = document.createElement('span');
    was.className = 'price-was';
    was.textContent = money(pr.original);
    was.title = t('was_price', { price: money(pr.original) });
    was.setAttribute('aria-label', t('original_price', { price: money(pr.original) }));
    priceWrap.append(was);
  }
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'add';
  add.dataset.add = product.id;
  add.textContent = t('card_add');
  buy.append(priceWrap, add);

  body.append(title, desc, buy);
  card.append(art, body);
  return card;
}

function markSharedCard() {
  const grid = $('productGrid');
  const card = [...grid.querySelectorAll('.product')].find((el) => el.dataset.productId === sharedHighlightId);
  if (!card) return;
  card.classList.add('shared');
  setTimeout(() => card.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
}

function renderBrandGrid(brand) {
  const grid = $('productGrid');
  grid.replaceChildren();
  const list = products
    .filter((p) => p.brand === brand)
    .sort((a, b) => Number(b.featured) - Number(a.featured));
  for (const product of list) grid.append(productCard(product));
  setHidden('emptyGrid', list.length > 0);
  $('brandCount').textContent = t(list.length === 1 ? 'brand_count_one' : 'brand_count_many', { n: list.length });
  if (sharedHighlightId) markSharedCard();
}

function applyBrandText() {
  const meta = storeById(currentBrand);
  if (!meta) return;
  $('brandTag').textContent = pick(meta.tag, meta.tagAr) || '';
  $('brandTitle').textContent = storeDisplayName(meta);
  $('brandLine').textContent = pick(meta.line, meta.lineAr) || '';
}

function openBrand(brand) {
  const meta = storeById(brand);
  if (!meta) return;
  currentBrand = brand;

  $('brandHero').style.backgroundImage = meta.hero
    ? `url("${meta.hero.replace(/"/g, '%22')}")`
    : heroGradient(meta.accent);
  applyBrandText();
  $('brandClose').setAttribute('aria-label', t('brand_back'));
  renderBrandGrid(brand);

  $('brandPanel').hidden = false;
  $('brandPanel').scrollTop = 0;
  templeCtl?.focus(brand);
}

function closeBrand() {
  $('brandPanel').hidden = true;
  currentBrand = null;
  templeCtl?.focus(null);
}

/* =========================================================
   Sharing a product
   ========================================================= */

let sharedPending = new URLSearchParams(location.search).get('product');

function productUrl(id) {
  const url = new URL(location.href);
  url.search = '';
  url.hash = '';
  if (DEMO_MODE) url.searchParams.set('demo', '1');
  url.searchParams.set('product', id);
  return url.toString();
}

async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* fall through to the older copy method */ }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

async function shareProduct(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;
  const pr = pricing(product);
  const displayName = prodName(product);
  const url = productUrl(id);
  const title = `${displayName} — ${brandName(product.brand)}`;
  const priceText = pr.hasSale
    ? `${money(pr.price)} (${t('was_price', { price: money(pr.original) })})`
    : money(pr.price);
  const line = `${displayName} · ${priceText} at ${brandName(product.brand)}${pick(product.desc, product.descAr) ? ` — ${pick(product.desc, product.descAr)}` : ''}`;
  if (navigator.share) {
    try {
      await navigator.share({ title, text: line, url });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  const copied = await copyText(`${line}\n${url}`);
  toast(copied ? t('share_copied') : t('share_address', { url }));
}

function tryRevealShared(settled) {
  if (!sharedPending) return;
  const product = products.find((p) => p.id === sharedPending && storeById(p.brand));
  if (product) {
    sharedPending = null;
    sharedHighlightId = product.id;
    if (!entered) enterTemple();
    openBrand(product.brand);
    return;
  }
  if (settled) {
    sharedPending = null;
    toast(t('share_gone'));
  }
}

/* =========================================================
   Cart
   ========================================================= */

function cartEntries() {
  return Object.entries(cart)
    .map(([id, qty]) => ({ product: products.find((p) => p.id === id), qty }))
    .filter((row) => row.product && row.qty > 0)
    .map((row) => ({ ...row, pr: pricing(row.product) }));
}

function cartSummary() {
  const entries = cartEntries();
  const subtotal = round3(entries.reduce((sum, row) => sum + row.pr.price * row.qty, 0));
  const delivery = entries.length ? round3(settings.deliveryFee || 0) : 0;
  const total = round3(subtotal + delivery);
  return { entries, subtotal, delivery, total };
}

function cartTotal() {
  return cartSummary().total;
}

function cartCount() {
  return cartEntries().reduce((sum, row) => sum + row.qty, 0);
}

function saveCart() {
  writeJSON(LS.cart, cart);
  updateCartBadge();
}

function updateCartBadge() {
  $('cartCount').textContent = String(cartCount());
}

function addToCart(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  renderCart();
  toast(t('card_added', { name: prodName(product) }));
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id] += delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  delete cart[id];
  saveCart();
  renderCart();
}

function renderCart() {
  const list = $('cartItems');
  list.replaceChildren();
  const { entries, subtotal, delivery, total } = cartSummary();

  for (const { product, qty, pr } of entries) {
    const row = document.createElement('div');
    row.className = 'cart-item';

    const displayName = prodName(product);
    const thumb = document.createElement('div');
    thumb.className = 'cart-thumb';
    thumb.style.background = artGradient(storeAccent(product.brand));
    thumb.append(iconSvg(product.icon));

    const info = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = displayName;
    const meta = document.createElement('p');
    meta.className = 'cart-meta';
    const nowEl = document.createElement('span');
    nowEl.className = 'price-now';
    nowEl.textContent = money(pr.price);
    meta.append(`${brandName(product.brand)} · `, nowEl);
    if (pr.hasSale) {
      const wasEl = document.createElement('span');
      wasEl.className = 'price-was';
      wasEl.textContent = money(pr.original);
      meta.append(' ', wasEl);
    }
    if (pr.hasSale) {
      const reason = document.createElement('span');
      reason.className = 'sale-reason';
      reason.textContent = pick(pr.label.en, pr.label.ar);
      meta.append(reason);
    }
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'cart-remove';
    remove.dataset.rm = product.id;
    remove.textContent = t('cart_remove');
    info.append(title, meta, remove);

    const qtyBox = document.createElement('div');
    qtyBox.className = 'qty';
    const minus = document.createElement('button');
    minus.type = 'button';
    minus.dataset.dec = product.id;
    minus.textContent = '−';
    minus.setAttribute('aria-label', t('cart_less', { name: displayName }));
    const count = document.createElement('span');
    count.textContent = String(qty);
    const plus = document.createElement('button');
    plus.type = 'button';
    plus.dataset.inc = product.id;
    plus.textContent = '+';
    plus.setAttribute('aria-label', t('cart_more', { name: displayName }));
    qtyBox.append(minus, count, plus);

    row.append(thumb, info, qtyBox);
    list.append(row);
  }

  $('cartEmpty').hidden = entries.length > 0;
  $('cartSubtotal').textContent = money(subtotal);
  $('cartDelivery').textContent = delivery > 0 ? money(delivery) : t('free');
  $('cartTotal').textContent = money(total);
  $('checkoutNote').textContent = settings.whatsapp ? t('checkout_note_wa') : t('checkout_note');
  updateCartBadge();
}

function openCart() {
  renderCart();
  $('cartDrawer').hidden = false;
}

function closeCart() {
  $('cartDrawer').hidden = true;
}

/* =========================================================
   Orders & checkout
   ========================================================= */

function newOrderId() {
  const stamp = String(Date.now()).slice(-6);
  return `NJC-${stamp}`;
}

function orderWhatsAppLink(order) {
  const digits = String(settings.whatsapp || '').replace(/\D/g, '');
  if (digits.length < 7) return null;
  const lines = [
    `NJ Center ${t('word_order')} ${order.id}`,
    ...order.items.map((it) => `${it.qty} × ${pick(it.name, it.nameAr)} — ${money(it.price * it.qty)}`),
    `${t('subtotal')}: ${money(order.subtotal)}`,
    `${t('delivery')}: ${order.delivery > 0 ? money(order.delivery) : t('free')}`,
    `${t('total')}: ${money(order.total)}`,
    `${t('checkout_name')}: ${order.name}`,
    `${t('checkout_phone')}: ${order.phone}`,
  ];
  if (order.area) lines.push(`${t('checkout_area')}: ${order.area}`);
  if (order.note) lines.push(`${t('checkout_note_label')}: ${order.note}`);
  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

function placeOrder(event) {
  event.preventDefault();
  const { entries, subtotal, delivery, total } = cartSummary();
  const formNote = $('checkoutNote');
  if (!entries.length) {
    note(formNote, t('err_cart_empty'), 'error');
    return;
  }

  const name = $('coName').value.trim();
  const phone = $('coPhone').value.trim();
  const email = $('coEmail').value.trim().toLowerCase();
  if (!name || !phone) {
    note(formNote, t('err_need_contact'), 'error');
    return;
  }
  if (email && !EMAIL_RE.test(email)) {
    note(formNote, t('err_email'), 'error');
    return;
  }

  const order = {
    id: newOrderId(),
    at: new Date().toISOString(),
    status: 'pending',
    name,
    phone,
    email,
    area: $('coArea').value.trim(),
    note: $('coNote').value.trim(),
    items: entries.map(({ product, qty, pr }) => {
      const st = storeById(product.brand);
      return {
        id: product.id,
        name: product.name,
        nameAr: product.nameAr || '',
        brand: product.brand,
        brandName: st ? st.name : '',
        brandNameAr: st ? (st.nameAr || '') : '',
        price: pr.price,
        originalPrice: pr.original,
        saleLabel: pr.hasSale ? pr.label.en : '',
        saleLabelAr: pr.hasSale ? pr.label.ar : '',
        qty,
      };
    }),
    subtotal,
    delivery,
    total,
  };

  orders.unshift(order);
  writeJSON(LS.orders, orders);
  if (cloudReady) cloud.saveOrder({ ...order }).catch(cloudWriteFailed);
  cart = {};
  saveCart();
  renderCart();
  refreshOrdersViews();

  const link = orderWhatsAppLink(order);
  if (link) window.open(link, '_blank', 'noopener');
  note(
    formNote,
    link ? t('order_placed_wa', { id: order.id }) : t('order_placed', { id: order.id, phone }),
    'ok',
  );
  $('coArea').value = '';
  $('coNote').value = '';
  toast(t('order_placed_toast', { id: order.id }));
}

/* ---------- notifications bell ---------- */

function pendingOrders() {
  return orders.filter((o) => o.status === 'pending');
}

function seenAt() {
  try {
    return Number(localStorage.getItem(SEEN_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

function markOrdersSeen() {
  try {
    localStorage.setItem(SEEN_KEY, String(Date.now()));
  } catch { /* ignore */ }
  renderBell();
  updateOrderBadge();
}

function orderIsFresh(order) {
  return new Date(order.at).getTime() > seenAt();
}

function updateOrderBadge() {
  const pending = pendingOrders();
  const badge = $('orderBadge');
  if (badge) badge.textContent = String(pending.length);
  const bell = $('bellBadge');
  if (bell) {
    bell.hidden = pending.length === 0;
    bell.textContent = String(pending.length);
    bell.classList.toggle('fresh', pending.some(orderIsFresh));
  }
  const bellBtn = $('bellBtn');
  if (bellBtn) {
    bellBtn.setAttribute('aria-label', pending.length ? t('bell_unread_aria', { n: pending.length }) : t('bell_aria'));
  }
}

function renderBell() {
  const list = $('bellList');
  if (!list) return;
  list.replaceChildren();
  const pending = pendingOrders().sort((a, b) => new Date(b.at) - new Date(a.at));
  if (!pending.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('bell_empty');
    list.append(empty);
    return;
  }
  for (const order of pending) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bell-item';
    btn.dataset.bellOrder = order.id;
    const b = document.createElement('b');
    b.textContent = order.id;
    if (orderIsFresh(order)) {
      const tag = document.createElement('span');
      tag.className = 'bell-new';
      tag.textContent = t('bell_new');
      b.append(tag);
    }
    const sub = document.createElement('span');
    sub.textContent = `${order.name} · ${money(order.total)} · ${formatDateTime(order.at)}`;
    btn.append(b, sub);
    list.append(btn);
  }
}

function orderSummaryLine() {
  const live = orders.filter((o) => o.status !== 'cancelled');
  const revenue = round3(live.reduce((sum, o) => sum + o.total, 0));
  return t('orders_summary', {
    orders: orders.length,
    ordersWord: orders.length === 1 ? t('word_order') : t('word_orders'),
    revenue: money(revenue),
  });
}

/* =========================================================
   Receipts (bilingual EN + AR)
   ========================================================= */

function orderDiscount(order) {
  return round3(order.items.reduce((sum, it) => {
    const orig = it.originalPrice > it.price ? it.originalPrice : it.price;
    return sum + (orig - it.price) * it.qty;
  }, 0));
}

function receiptHtml(order) {
  const subtotal = order.subtotal;
  const delivery = order.delivery;
  const rows = order.items.map((it) => {
    const unit = it.originalPrice > it.price
      ? `<span class="strike">${moneyBoth(it.originalPrice)}</span> ${moneyBoth(it.price)}`
      : moneyBoth(it.price);
    const labels = [it.saleLabel, it.saleLabelAr].filter(Boolean).map(esc).join(' · ');
    return `<tr>
      <td><bdi>${esc(it.name)}</bdi>${it.nameAr ? `<small dir="rtl">${esc(it.nameAr)}</small>` : ''}${labels ? `<span class="rsale">${labels}</span>` : ''}</td>
      <td class="num">${it.qty}</td>
      <td class="num">${unit}</td>
      <td class="num">${moneyBoth(round3(it.price * it.qty))}</td>
    </tr>`;
  }).join('');
  const customerLines = [
    `<p>${esc(t('receipt_name'))}: <b>${esc(order.name)}</b></p>`,
    `<p>${esc(t('receipt_phone'))}: ${esc(order.phone)}</p>`,
    order.email ? `<p>${esc(t('receipt_email'))}: ${esc(order.email)}</p>` : '',
    order.area ? `<p>${esc(t('receipt_area'))}: ${esc(order.area)}</p>` : '',
    order.note ? `<p>${esc(t('receipt_note'))}: ${esc(order.note)}</p>` : '',
  ].join('');
  return `<div class="receipt-paper">
    <div class="receipt-top">
      <div class="receipt-brand">NJ CENTER<small>${esc(t('receipt_title'))}</small></div>
      <div class="receipt-meta">
        <b>${esc(order.id)}</b><br>
        ${esc(formatDateTimeEn(order.at))}<br>
        ${esc(statusBoth(order.status))}
      </div>
    </div>
    <div class="receipt-grid">
      <div class="receipt-box">
        <h4>${esc(t('receipt_order_no'))}</h4>
        <p><b>${esc(order.id)}</b></p>
        <p>${esc(t('receipt_date'))}: ${esc(formatDateTimeEn(order.at))}</p>
        <p>${esc(t('receipt_status'))}: ${esc(statusBoth(order.status))}</p>
      </div>
      <div class="receipt-box">
        <h4>${esc(t('receipt_customer'))}</h4>
        ${customerLines}
      </div>
    </div>
    <table class="receipt-table">
      <thead>
        <tr>
          <th>${esc(t('receipt_item'))}</th>
          <th class="num">${esc(t('receipt_qty'))}</th>
          <th class="num">${esc(t('receipt_unit'))}</th>
          <th class="num">${esc(t('receipt_line'))}</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="receipt-totals">
      <div><span>${esc(t('receipt_subtotal'))}</span><span>${moneyBoth(subtotal)}</span></div>
      <div><span>${esc(t('receipt_delivery'))}</span><span>${delivery > 0 ? moneyBoth(delivery) : `${esc(t('free'))} / مجاني`}</span></div>
      <div class="grand"><span>${esc(t('receipt_total'))}</span><span>${moneyBoth(order.total)}</span></div>
    </div>
    <div class="receipt-foot">${esc(t('receipt_thanks'))}</div>
  </div>`;
}

let currentReceiptOrder = null;

function openReceipt(id) {
  const order = orders.find((o) => o.id === id);
  if (!order) {
    toast(t('receipt_not_found'));
    return;
  }
  currentReceiptOrder = order;
  $('receiptBody').innerHTML = receiptHtml(order);
  $('receiptModal').hidden = false;
}

function printViaArea(html) {
  const area = $('printArea');
  area.innerHTML = html;
  try {
    window.print();
  } catch { /* printing not available */ }
}

/* =========================================================
   Visit modal
   ========================================================= */

function visitRow(label, value, href, external) {
  const row = document.createElement('div');
  const dt = document.createElement('dt');
  dt.textContent = label;
  const dd = document.createElement('dd');
  if (href) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = value;
    if (external) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    dd.append(a);
  } else {
    dd.textContent = value;
  }
  row.append(dt, dd);
  return row;
}

function openVisit() {
  const list = $('visitList');
  list.replaceChildren();
  if (settings.whatsapp) {
    const digits = settings.whatsapp.replace(/\D/g, '');
    list.append(visitRow(t('visit_whatsapp'), settings.whatsapp, digits.length >= 7 ? `https://wa.me/${digits}` : null, true));
  }
  settings.phones.forEach((phone, i) => {
    list.append(visitRow(i === 0 ? t('visit_phone') : t('visit_phone_n', { n: i + 1 }), phone, `tel:${phone.replace(/[^\d+]/g, '')}`, false));
  });
  if (settings.email) list.append(visitRow(t('visit_email'), settings.email, `mailto:${settings.email}`, false));
  if (settings.instagram) list.append(visitRow(t('visit_instagram'), settings.instagram, null, false));
  const address = pick(settings.address, settings.addressAr);
  const hours = pick(settings.hours, settings.hoursAr);
  if (address) list.append(visitRow(t('visit_address'), address, null, false));
  if (hours) list.append(visitRow(t('visit_hours'), hours, null, false));
  const map = $('visitMap');
  if (settings.mapUrl) {
    map.href = settings.mapUrl;
    map.hidden = false;
  } else {
    map.removeAttribute('href');
    map.hidden = true;
  }
  $('visitModal').hidden = false;
}

/* =========================================================
   Admin: login
   ========================================================= */

let gateSetup = false;
let gateSendTo = '';
let gateNotReady = false;
let gatePasswordOnly = false;

function applyGateText() {
  $('gateTitle').textContent = gateSetup ? t('gate_title_setup') : t('gate_title_signin');
  $('gateHint').textContent = gateSetup
    ? (cloudReady
      ? t('gate_hint_setup_cloud', { sender: WHATSAPP_SENDER_NUMBER })
      : t('gate_hint_setup_local'))
    : (gatePasswordOnly
      ? t('gate_hint_password_only')
      : (cloudReady
        ? t('gate_hint_otp', { sender: WHATSAPP_SENDER_NUMBER })
        : (DEMO_MODE
          ? t('gate_hint_demo', { email: DEMO_ADMIN.email })
          : t('gate_hint_default'))));
  $('loginPassText').textContent = gateSetup ? t('gate_new_password') : t('gate_password');
  $('gateSubmit').textContent = gateSetup ? (cloudReady ? t('gate_btn_create') : t('gate_btn_save')) : t('gate_btn_signin');
}

function showGateStep(step) {
  const codeStep = step === 'code';
  $('loginForm').hidden = codeStep;
  $('codeForm').hidden = !codeStep;
  if (codeStep) {
    $('codeHint').textContent = t('gate_code_hint', {
      sender: WHATSAPP_SENDER_NUMBER,
      to: gateSendTo ? t('gate_code_to', { phone: gateSendTo }) : '',
    });
    $('loginCode').value = '';
    note($('codeNote'), '');
    setTimeout(() => $('loginCode').focus(), 60);
  }
}

function friendlyAuthError(err) {
  const code = String(err?.code || '');
  const key = authErrorKey(code);
  if (key) return t(key);
  const msg = String(err?.message || '')
    .replace(/^Firebase:\s*/i, '')
    .replace(/^functions\/[\w-]+:\s*/i, '')
    .replace(/^[\w-]+\/\w+:\s*/i, '');
  return msg || t('fill_required_error');
}

async function openGate() {
  $('loginNote').textContent = '';
  $('loginNote').classList.remove('ok', 'error');
  $('loginPass').value = '';
  $('loginPass2').value = '';
  $('loginUser').value = '';
  $('loginPhone').value = '';
  $('demoLink').hidden = true;
  gateSendTo = '';
  gateNotReady = false;
  gatePasswordOnly = false;
  showGateStep('credentials');
  gateSetup = false;
  note($('loginNote'), t('gate_checking'));

  if (cloudReady) {
    if (WHATSAPP_CODES_ENABLED) {
      try {
        gateSetup = !(await cloud.adminExists());
        note($('loginNote'), '');
      } catch {
        gateNotReady = true;
        note($('loginNote'), t('gate_cloud_not_ready'), 'error');
        $('demoLink').hidden = false;
      }
    } else {
      gatePasswordOnly = true;
      note($('loginNote'), '');
    }
  } else {
    gateSetup = !localAdmin;
    note($('loginNote'), '');
  }

  applyGateText();
  $('loginPass').autocomplete = gateSetup ? 'new-password' : 'current-password';
  $('loginUser').autocomplete = 'email';
  if (DEMO_MODE && !gateSetup) $('loginUser').value = DEMO_ADMIN.email;
  $('setupConfirm').hidden = !gateSetup;
  $('setupPhone').hidden = !(gateSetup && cloudReady);
  $('gate').hidden = false;
  setTimeout(() => (DEMO_MODE && !gateSetup ? $('loginPass') : $('loginUser')).focus(), 60);
}

async function handleLogin(event) {
  event.preventDefault();
  const email = $('loginUser').value.trim().toLowerCase();
  const pass = $('loginPass').value;
  const formNote = $('loginNote');

  if (!EMAIL_RE.test(email)) {
    note(formNote, t('gate_err_email'), 'error');
    return;
  }

  if (gateSetup && pass.length < 8) {
    note(formNote, t('gate_err_pass8'), 'error');
    return;
  }
  if (gateSetup && pass !== $('loginPass2').value) {
    note(formNote, t('gate_err_match'), 'error');
    return;
  }

  if (cloudReady) {
    if (gateNotReady) {
      $('demoLink').hidden = false;
      note(formNote, t('gate_cloud_not_ready_login'), 'error');
      return;
    }
    if (gatePasswordOnly) {
      $('gateSubmit').disabled = true;
      note(formNote, t('gate_signing_in'));
      try {
        await cloud.signIn(email, pass);
        const allowed = await cloud.checkAdminAccount();
        if (!allowed) {
          await cloud.signOutCloud();
          $('demoLink').hidden = false;
          note(formNote, t('gate_no_access_login'), 'error');
        } else {
          $('loginPass').value = '';
          finishAdminSignIn(t('gate_signed_in'));
        }
      } catch (err) {
        note(formNote, friendlyAuthError(err), 'error');
      } finally {
        $('gateSubmit').disabled = false;
      }
      return;
    }
    const phone = $('loginPhone').value.trim();
    if (gateSetup && !/^\+?\d{8,15}$/.test(phone.replace(/[\s\-().]/g, ''))) {
      note(formNote, t('gate_err_wa'), 'error');
      return;
    }
    $('gateSubmit').disabled = true;
    note(formNote, gateSetup ? t('gate_creating') : t('gate_signing_in'));
    try {
      if (gateSetup) await cloud.createAccount(email, pass);
      else await cloud.signIn(email, pass);
      note(formNote, t('gate_sending'));
      const sent = await cloud.sendWhatsAppCode(gateSetup ? phone : '');
      gateSendTo = sent.to || '';
      $('loginPass').value = '';
      $('loginPass2').value = '';
      $('loginPhone').value = '';
      showGateStep('code');
    } catch (err) {
      note(formNote, friendlyAuthError(err), 'error');
    } finally {
      $('gateSubmit').disabled = false;
    }
    return;
  }

  if (gateSetup) {
    localAdmin = { email, hash: await hashText(pass) };
    writeJSON(LS.admin, localAdmin);
  } else if (!localAdmin || localAdmin.email !== email || !(await checkPassword(pass))) {
    note(formNote, t('auth_wrong'), 'error');
    return;
  }

  finishAdminSignIn(t('gate_signed_in'));
}

async function handleCodeLogin(event) {
  event.preventDefault();
  const formNote = $('codeNote');
  const code = $('loginCode').value.replace(/\D/g, '');
  if (code.length !== 6) {
    note(formNote, t('gate_err_code6'), 'error');
    return;
  }
  $('verifyBtn').disabled = true;
  note(formNote, t('gate_checking_code'));
  try {
    await cloud.verifyWhatsAppCode(code);
    await cloud.hasAdminClaim();
  } catch (err) {
    note(formNote, friendlyAuthError(err), 'error');
    return;
  } finally {
    $('verifyBtn').disabled = false;
  }
  $('loginCode').value = '';
  finishAdminSignIn(t('gate_welcome'));
}

async function resendCode() {
  const formNote = $('codeNote');
  $('resendCode').disabled = true;
  try {
    const sent = await cloud.sendWhatsAppCode();
    if (sent.to) gateSendTo = sent.to;
    const to = gateSendTo ? t('gate_code_to', { phone: gateSendTo }) : '';
    note(formNote, t('gate_new_code', { to }), 'ok');
  } catch (err) {
    note(formNote, friendlyAuthError(err), 'error');
  } finally {
    $('resendCode').disabled = false;
  }
}

function finishAdminSignIn(message) {
  adminUnlocked = true;
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch { /* ignore */ }
  $('gate').hidden = true;
  $('loginPass').value = '';
  $('loginPass2').value = '';
  $('loginCode').value = '';
  showGateStep('credentials');
  openAdmin();
  if (cloudReady) {
    startOrdersWatch();
    seedCloudIfEmpty();
  }
  toast(message);
}

function openAdmin() {
  renderAdminStores();
  fillStoreFilter();
  renderAdminProducts();
  renderAdminOrders();
  renderAdminCustomers();
  renderAnalytics();
  renderBell();
  fillSettings();
  switchTab('stores');
  $('admin').hidden = false;
  $('admin').scrollTop = 0;
}

function closeAdmin() {
  $('admin').hidden = true;
  $('bellPanel').hidden = true;
}

async function logoutAdmin() {
  adminUnlocked = false;
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch { /* ignore */ }
  stopOrdersWatch();
  if (cloudReady) {
    try {
      await cloud.signOutCloud();
    } catch { /* ignore */ }
  }
  closeAdmin();
  toast(t('gate_signed_out'));
}

/* =========================================================
   Firebase link (catalogue, orders, admin verification)
   ========================================================= */

let cloud = null;
let cloudReady = false;
let cloudStoresLoaded = false;
let cloudProductsLoaded = false;
let orderWatchStop = null;
let ordersWatchLoaded = false;

function cloudWriteFailed() {
  toast(t('cloud_write_failed'));
}

function refreshOrdersViews() {
  renderAdminOrders();
  renderAdminCustomers();
  renderAnalytics();
  renderBell();
  updateOrderBadge();
}

function startOrdersWatch() {
  if (!cloudReady || orderWatchStop) return;
  orderWatchStop = cloud.watchOrders(
    (list) => {
      const next = normalizeOrders(list);
      if (ordersWatchLoaded) {
        const known = new Set(orders.map((o) => o.id));
        const fresh = next.find((o) => o.id && !known.has(o.id));
        if (fresh) toast(t('bell_new_order_toast', { id: fresh.id }));
      }
      ordersWatchLoaded = true;
      orders = next;
      writeJSON(LS.orders, orders);
      refreshOrdersViews();
    },
    () => { /* keep whatever is on screen */ },
  );
}

function stopOrdersWatch() {
  if (orderWatchStop) {
    try {
      orderWatchStop();
    } catch { /* ignore */ }
    orderWatchStop = null;
  }
  ordersWatchLoaded = false;
}

async function seedCloudIfEmpty() {
  if (!cloudReady || localStorage.getItem('njc_cloud_seeded') === '1') return;
  try {
    const [cloudStores, cloudSettings] = await Promise.all([cloud.getStoresOnce(), cloud.getSettingsOnce()]);
    if (!cloudStores.length) {
      for (const store of DEFAULT_STORES) await cloud.saveStore({ ...store });
    }
    if (!cloudSettings) await cloud.saveSettings({ ...DEFAULT_SETTINGS, ...settings });
    localStorage.setItem('njc_cloud_seeded', '1');
  } catch { /* the admin can still add stores by hand */ }
}

async function initCloud() {
  if (!isFirebaseConfigured()) return;
  try {
    const mod = await import('./cloud.js');
    await mod.initCloud();
    cloud = mod;
    cloudReady = true;
  } catch (err) {
    console.warn('Firebase is not reachable — using this browser\'s local data.', err);
    cloudReady = false;
    cloud = null;
    tryRevealShared(true);
    return;
  }

  cloud.watchStores(
    (list) => {
      stores = normalizeStores(list);
      cloudStoresLoaded = true;
      syncStoresUI();
      tryRevealShared(cloudStoresLoaded && cloudProductsLoaded);
    },
    () => {},
  );
  cloud.watchProducts(
    (list) => {
      products = normalizeProducts(list);
      cloudProductsLoaded = true;
      renderAdminStores();
      renderAdminProducts();
      renderCart();
      if (currentBrand) renderBrandGrid(currentBrand);
      tryRevealShared(cloudStoresLoaded && cloudProductsLoaded);
    },
    () => {},
  );
  cloud.watchSettings(
    (doc) => {
      if (!doc) return;
      settings = normalizeSettings({ ...DEFAULT_SETTINGS, ...doc });
      renderFooter();
      renderCart();
      if (currentBrand) renderBrandGrid(currentBrand);
      if (!$('visitModal').hidden) openVisit();
    },
    () => {},
  );

  if (adminUnlocked) {
    await cloud.authRestored();
    const stillAdmin = (await cloud.hasAdminClaim()) || (await cloud.checkAdminAccount());
    if (stillAdmin) {
      startOrdersWatch();
    } else {
      adminUnlocked = false;
      try {
        sessionStorage.removeItem(SESSION_KEY);
      } catch { /* ignore */ }
    }
  }
}

/* =========================================================
   Admin: stores (doors)
   ========================================================= */

function renderAdminStores() {
  const wrap = $('adminStores');
  if (!wrap) return;
  wrap.replaceChildren();
  if (!stores.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('stores_empty');
    wrap.append(empty);
    return;
  }

  for (const store of stores) {
    const row = document.createElement('div');
    row.className = 'admin-row';

    const thumb = document.createElement('div');
    thumb.className = 'thumb store-thumb';
    thumb.style.background = artGradient(store.accent);
    thumb.textContent = storeDisplayName(store).trim().charAt(0).toUpperCase() || '?';

    const info = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = store.nameAr ? `${store.name} · ${store.nameAr}` : store.name;
    const count = products.filter((p) => p.brand === store.id).length;
    const meta = document.createElement('p');
    meta.textContent = [
      pick(store.tag, store.tagAr),
      t(count === 1 ? 'store_product_count_one' : 'store_product_count_many', { n: count }),
      store.salePercent > 0 ? t('store_sale_meta', { percent: store.salePercent }) : '',
    ].filter(Boolean).join(' · ');
    info.append(title, meta);

    const colour = document.createElement('span');
    colour.className = 'store-colour';
    colour.style.background = store.accent;
    colour.title = t('thumb_accent', { accent: store.accent });

    const actions = document.createElement('div');
    actions.className = 'row-actions';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.dataset.editStore = store.id;
    edit.textContent = t('edit');
    const del = document.createElement('button');
    del.type = 'button';
    del.dataset.delStore = store.id;
    del.textContent = t('delete');
    actions.append(edit, del);

    row.append(thumb, info, colour, actions);
    wrap.append(row);
  }
}

function fillStoreFilter() {
  const sel = $('adminBrandFilter');
  if (!sel) return;
  const prev = sel.value;
  sel.replaceChildren();
  const all = document.createElement('option');
  all.value = 'all';
  all.textContent = t('products_all_stores');
  sel.append(all);
  for (const store of stores) {
    const opt = document.createElement('option');
    opt.value = store.id;
    opt.textContent = storeDisplayName(store);
    sel.append(opt);
  }
  sel.value = stores.some((s) => s.id === prev) ? prev : 'all';
}

function fillProductStoreSelect(selected) {
  const sel = $('prodBrand');
  sel.replaceChildren();
  for (const store of stores) {
    const opt = document.createElement('option');
    opt.value = store.id;
    opt.textContent = storeDisplayName(store);
    sel.append(opt);
  }
  if (stores.some((s) => s.id === selected)) sel.value = selected;
}

function syncStoresUI() {
  renderHouseNav();
  renderIntroTag();
  renderAdminStores();
  fillStoreFilter();
  renderAdminProducts();
  renderAnalytics();
  if (currentBrand) {
    if (storeById(currentBrand)) openBrand(currentBrand);
    else closeBrand();
  }
  templeCtl?.refresh?.();
}

let editingStoreId = null;

function openStoreEditor(id) {
  editingStoreId = id || null;
  const store = id ? storeById(id) : null;

  $('storeEditorTitle').textContent = store ? t('editor_store_edit') : t('editor_store_add');
  $('storeId').value = store?.id || '';
  $('storeName').value = store?.name || '';
  $('storeNameAr').value = store?.nameAr || '';
  $('storeTag').value = store?.tag || '';
  $('storeTagAr').value = store?.tagAr || '';
  $('storeLine').value = store?.line || '';
  $('storeLineAr').value = store?.lineAr || '';
  $('storeSale').value = String(store?.salePercent || 0);
  $('storeAccent').value = normalizeHex(store?.accent || DEFAULT_ACCENT);
  $('storeHero').value = store?.hero || '';
  $('storeNote').textContent = '';
  $('storeEditor').hidden = false;
  setTimeout(() => $('storeName').focus(), 60);
}

function saveStore(event) {
  event.preventDefault();
  const formNote = $('storeNote');
  const wasEdit = Boolean(editingStoreId);

  const name = $('storeName').value.trim();
  const nameAr = $('storeNameAr').value.trim();
  if (!name) return note(formNote, t('err_store_name'), 'error');
  if (!nameAr) return note(formNote, t('err_store_name_ar'), 'error');
  if (stores.some((s) => s.id !== editingStoreId && (
    s.name.toLowerCase() === name.toLowerCase()
    || (nameAr && s.nameAr && s.nameAr.toLowerCase() === nameAr.toLowerCase())
  ))) {
    return note(formNote, t('err_store_dup'), 'error');
  }
  const saleRaw = $('storeSale').value.trim();
  const saleNum = saleRaw === '' ? 0 : Number(saleRaw);
  if (!Number.isFinite(saleNum) || saleNum < 0 || saleNum > 90) {
    return note(formNote, t('err_store_sale'), 'error');
  }

  const payload = {
    id: editingStoreId || `s${Date.now()}`,
    name: name.slice(0, 40),
    nameAr: nameAr.slice(0, 40),
    tag: $('storeTag').value.trim().slice(0, 70),
    tagAr: $('storeTagAr').value.trim().slice(0, 70),
    line: $('storeLine').value.trim().slice(0, 180),
    lineAr: $('storeLineAr').value.trim().slice(0, 180),
    accent: normalizeHex($('storeAccent').value),
    hero: $('storeHero').value.trim(),
    salePercent: Math.round(saleNum),
  };

  if (editingStoreId) {
    stores = stores.map((s) => (s.id === editingStoreId ? payload : s));
  } else {
    stores.push(payload);
  }
  writeJSON(LS.stores, stores);
  if (cloudReady) cloud.saveStore({ ...payload }).catch(cloudWriteFailed);
  $('storeEditor').hidden = true;
  editingStoreId = null;
  syncStoresUI();
  renderCart();
  renderAnalytics();
  toast(wasEdit ? t('store_updated') : t('store_added'));
}

function removeStore(id) {
  const store = storeById(id);
  if (!store) return;
  const owned = products.filter((p) => p.brand === id);
  const msg = owned.length
    ? t('confirm_del_store_products', { name: storeDisplayName(store), n: owned.length, number: owned.length })
    : t('confirm_del_store', { name: storeDisplayName(store) });
  if (!window.confirm(msg)) return;

  stores = stores.filter((s) => s.id !== id);
  writeJSON(LS.stores, stores);
  if (owned.length) {
    products = products.filter((p) => p.brand !== id);
    writeJSON(LS.products, products);
    for (const p of owned) delete cart[p.id];
    saveCart();
  }
  if (cloudReady) {
    cloud.deleteStore(id).catch(cloudWriteFailed);
    for (const p of owned) cloud.deleteProduct(p.id).catch(cloudWriteFailed);
  }
  syncStoresUI();
  renderCart();
  renderAnalytics();
  toast(t('store_removed'));
}

/* =========================================================
   Admin: products
   ========================================================= */

function renderAdminProducts() {
  const wrap = $('adminProducts');
  if (!wrap) return;
  wrap.replaceChildren();
  const filter = $('adminBrandFilter').value;
  const list = products
    .filter((p) => stores.some((s) => s.id === p.brand))
    .filter((p) => filter === 'all' || p.brand === filter)
    .sort((a, b) => stores.findIndex((s) => s.id === a.brand) - stores.findIndex((s) => s.id === b.brand) || a.name.localeCompare(b.name));

  if (!list.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = stores.length ? t('products_empty') : t('products_no_stores');
    wrap.append(empty);
    return;
  }

  for (const product of list) {
    const row = document.createElement('div');
    row.className = 'admin-row';

    const thumb = document.createElement('div');
    thumb.className = 'thumb';
    thumb.style.background = artGradient(storeAccent(product.brand));
    thumb.append(iconSvg(product.icon));

    const info = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = prodName(product);
    const meta = document.createElement('p');
    const tagText = pick(product.tag, product.tagAr);
    meta.textContent = `${brandName(product.brand)}${tagText ? ` · ${tagText}` : ''}${product.featured ? ` · ${t('products_featured')}` : ''}`;
    info.append(title, meta);

    const pr = pricing(product);
    const price = document.createElement('span');
    price.className = 'price-wrap';
    const nowEl = document.createElement('span');
    nowEl.className = 'price price-now';
    nowEl.textContent = money(pr.price);
    price.append(nowEl);
    if (pr.hasSale) {
      const wasEl = document.createElement('span');
      wasEl.className = 'price-was';
      wasEl.textContent = money(pr.original);
      price.append(wasEl);
    }

    const actions = document.createElement('div');
    actions.className = 'row-actions';
    const edit = document.createElement('button');
    edit.type = 'button';
    edit.dataset.edit = product.id;
    edit.textContent = t('edit');
    const del = document.createElement('button');
    del.type = 'button';
    del.dataset.del = product.id;
    del.textContent = t('delete');
    actions.append(edit, del);

    row.append(thumb, info, price, actions);
    wrap.append(row);
  }
}

function removeProduct(id) {
  const product = products.find((p) => p.id === id);
  if (!product) return;
  if (!window.confirm(t('confirm_del_product', { name: prodName(product) }))) return;
  products = products.filter((p) => p.id !== id);
  writeJSON(LS.products, products);
  if (cloudReady) cloud.deleteProduct(id).catch(cloudWriteFailed);
  delete cart[id];
  saveCart();
  renderAdminProducts();
  renderAdminStores();
  renderCart();
  if (currentBrand) renderBrandGrid(currentBrand);
  toast(t('product_removed'));
}

let editingProductId = null;

function openEditor(id) {
  if (!stores.length) {
    toast(t('toast_add_store_first'));
    return;
  }
  editingProductId = id || null;
  const product = id ? products.find((p) => p.id === id) : null;

  $('editorTitle').textContent = product ? t('editor_product_edit') : t('editor_product_add');
  $('prodId').value = product?.id || '';
  $('prodName').value = product?.name || '';
  $('prodNameAr').value = product?.nameAr || '';
  const preferredBrand = product?.brand || (storeById(currentBrand) ? currentBrand : stores[0].id);
  fillProductStoreSelect(preferredBrand);
  $('prodPrice').value = product ? product.price.toFixed(3) : '';
  $('prodSalePrice').value = product && product.salePrice > 0 ? product.salePrice.toFixed(3) : '';
  $('prodTag').value = product?.tag || '';
  $('prodTagAr').value = product?.tagAr || '';
  $('prodDesc').value = product?.desc || '';
  $('prodDescAr').value = product?.descAr || '';
  $('prodIcon').value = product?.icon || 'bag';
  $('prodImage').value = product?.image || '';
  $('prodFeatured').checked = Boolean(product?.featured);
  $('productNote').textContent = '';
  $('productEditor').hidden = false;
  setTimeout(() => $('prodName').focus(), 60);
}

function saveProduct(event) {
  event.preventDefault();
  const formNote = $('productNote');

  const name = $('prodName').value.trim();
  const nameAr = $('prodNameAr').value.trim();
  const brand = $('prodBrand').value;
  const price = Number($('prodPrice').value);
  const saleRaw = $('prodSalePrice').value.trim();
  const saleNum = saleRaw === '' ? 0 : Number(saleRaw);
  if (!name) return note(formNote, t('err_prod_name'), 'error');
  if (!nameAr) return note(formNote, t('err_prod_name_ar'), 'error');
  if (!storeById(brand)) return note(formNote, t('err_prod_store'), 'error');
  if (!Number.isFinite(price) || price < 0) return note(formNote, t('err_prod_price'), 'error');
  if (saleRaw !== '' && (!Number.isFinite(saleNum) || saleNum < 0 || saleNum >= price)) {
    return note(formNote, t('err_prod_sale'), 'error');
  }

  const icon = ICON_IDS.has($('prodIcon').value) ? $('prodIcon').value : 'bag';
  const payload = {
    id: editingProductId || `p${Date.now()}`,
    name,
    nameAr,
    brand,
    price: round3(price),
    salePrice: saleNum > 0 ? round3(saleNum) : 0,
    tag: $('prodTag').value.trim(),
    tagAr: $('prodTagAr').value.trim(),
    desc: $('prodDesc').value.trim(),
    descAr: $('prodDescAr').value.trim(),
    icon,
    image: $('prodImage').value.trim(),
    featured: $('prodFeatured').checked,
  };

  if (editingProductId) {
    products = products.map((p) => (p.id === editingProductId ? payload : p));
  } else {
    products.push(payload);
  }
  writeJSON(LS.products, products);
  if (cloudReady) cloud.saveProduct({ ...payload }).catch(cloudWriteFailed);
  $('productEditor').hidden = true;
  renderAdminProducts();
  renderAdminStores();
  renderCart();
  if (currentBrand) renderBrandGrid(currentBrand);
  toast(editingProductId ? t('product_updated') : t('product_added'));
  editingProductId = null;
}

/* =========================================================
   Admin: orders
   ========================================================= */

function renderAdminOrders() {
  const wrap = $('adminOrders');
  if (!wrap) return;
  wrap.replaceChildren();
  $('orderSummary').textContent = orderSummaryLine();

  if (!orders.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('orders_empty');
    wrap.append(empty);
    updateOrderBadge();
    renderAdminCustomers();
    return;
  }

  for (const order of orders) {
    const card = document.createElement('article');
    card.className = 'order-card';
    card.id = `orderCard-${order.id}`;
    card.dataset.orderId = order.id;

    const top = document.createElement('div');
    top.className = 'order-top';
    const id = document.createElement('b');
    id.textContent = order.id;
    const pill = document.createElement('span');
    pill.className = `status-pill ${order.status}`;
    pill.textContent = statusText(order.status);
    const when = document.createElement('span');
    when.className = 'order-meta';
    when.textContent = formatDateTime(order.at);
    top.append(id, pill, when);

    const meta = document.createElement('p');
    meta.className = 'order-meta';
    meta.textContent = [order.name, order.phone, order.email, order.area, order.note].filter(Boolean).join(' · ');

    const items = document.createElement('div');
    items.className = 'order-items';
    for (const it of order.items) {
      const line = document.createElement('span');
      const left = document.createElement('span');
      left.className = 'order-item-name';
      left.textContent = `${it.qty} × ${pick(it.name, it.nameAr)}`;
      if (it.originalPrice > it.price) {
        left.title = pick(it.saleLabel, it.saleLabelAr);
        const was = document.createElement('small');
        was.textContent = money(it.originalPrice);
        was.className = 'order-line-was';
        left.append(was);
      }
      const right = document.createElement('span');
      right.textContent = money(it.price * it.qty);
      line.append(left, right);
      items.append(line);
    }

    const foot = document.createElement('div');
    foot.className = 'order-foot';
    const select = document.createElement('select');
    select.dataset.order = order.id;
    select.setAttribute('aria-label', t('order_status_aria', { id: order.id }));
    for (const value of STATUSES) {
      const opt = document.createElement('option');
      opt.value = value;
      opt.textContent = t(`status_${value}`);
      if (order.status === value) opt.selected = true;
      select.append(opt);
    }
    const actions = document.createElement('div');
    actions.className = 'order-actions';
    const receiptBtn = document.createElement('button');
    receiptBtn.type = 'button';
    receiptBtn.dataset.receipt = order.id;
    receiptBtn.textContent = t('order_receipt');
    actions.append(receiptBtn);
    const total = document.createElement('span');
    total.className = 'order-total';
    total.textContent = money(order.total);
    foot.append(select, actions, total);

    card.append(top, meta, items, foot);
    wrap.append(card);
  }
  updateOrderBadge();
  renderAdminCustomers();
}

function customerList() {
  const map = new Map();
  for (const order of orders) {
    const phoneKey = String(order.phone || '').replace(/[^\d+]/g, '');
    const emailKey = String(order.email || '').trim().toLowerCase();
    const nameKey = String(order.name || '').trim().toLowerCase();
    const key = phoneKey || emailKey || nameKey;
    if (!key) continue;
    let entry = map.get(key);
    if (!entry) {
      entry = { key, name: '', phone: '', email: '', orders: 0, spent: 0, lastAt: '' };
      map.set(key, entry);
    }
    entry.orders += 1;
    if (order.status !== 'cancelled') entry.spent = round3(entry.spent + Number(order.total || 0));
    if (order.phone && !entry.phone) entry.phone = order.phone;
    if (order.email && !entry.email) entry.email = order.email;
    if (order.name && !entry.name) entry.name = order.name;
    if (!entry.lastAt || new Date(order.at) > new Date(entry.lastAt)) {
      entry.lastAt = order.at;
      if (order.name) entry.name = order.name;
    }
  }
  return [...map.values()].sort((a, b) => new Date(b.lastAt) - new Date(a.lastAt));
}

function renderAdminCustomers() {
  const wrap = $('adminCustomers');
  if (!wrap) return;
  wrap.replaceChildren();
  const list = customerList();
  const badge = $('customerBadge');
  if (badge) badge.textContent = String(list.length);
  const summary = $('customerSummary');
  if (summary) {
    summary.textContent = list.length
      ? t('customers_summary', { n: list.length, word: list.length === 1 ? t('word_customer') : t('word_customers') })
      : '';
  }

  if (!list.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = t('customers_empty');
    wrap.append(empty);
    return;
  }

  for (const customer of list) {
    const row = document.createElement('div');
    row.className = 'admin-row';

    const thumb = document.createElement('div');
    thumb.className = 'thumb customer-thumb';
    thumb.textContent = (customer.name.trim().charAt(0) || '?').toUpperCase();

    const info = document.createElement('div');
    const title = document.createElement('h4');
    title.textContent = customer.name || t('customer_fallback');
    const contact = document.createElement('p');
    contact.textContent = [customer.phone, customer.email].filter(Boolean).join(' · ') || t('customer_no_contact');
    const meta = document.createElement('p');
    const when = customer.lastAt ? formatDate(customer.lastAt) : '';
    meta.textContent = t('customer_meta', {
      orders: customer.orders,
      ordersWord: customer.orders === 1 ? t('word_order') : t('word_orders'),
      spent: money(customer.spent),
      last: when ? t('customer_last', { date: when }) : '',
    });
    info.append(title, contact, meta);

    const actions = document.createElement('div');
    actions.className = 'row-actions';
    const digits = customer.phone.replace(/[^\d]/g, '');
    if (digits.length >= 7) {
      const wa = document.createElement('a');
      wa.href = `https://wa.me/${digits}`;
      wa.target = '_blank';
      wa.rel = 'noopener';
      wa.dataset.wa = customer.key;
      wa.textContent = t('customers_whatsapp');
      const call = document.createElement('a');
      call.href = `tel:${customer.phone.replace(/[^\d+]/g, '')}`;
      call.textContent = t('customers_call');
      actions.append(wa, call);
    }
    if (customer.email) {
      const mail = document.createElement('a');
      mail.href = `mailto:${customer.email}`;
      mail.textContent = t('customers_email');
      actions.append(mail);
    }

    row.append(thumb, info, actions);
    wrap.append(row);
  }
}

function setOrderStatus(id, status) {
  const order = orders.find((o) => o.id === id);
  if (!order || !STATUSES.includes(status)) return;
  order.status = status;
  writeJSON(LS.orders, orders);
  if (cloudReady) cloud.saveOrder({ ...order }).catch(cloudWriteFailed);
  refreshOrdersViews();
  toast(t('order_marked', { id, status: t(`status_${status}`) }));
}

/* =========================================================
   Admin: analytics
   ========================================================= */

function summarize(list) {
  const totals = {
    orders: 0, liveOrders: 0, cancelled: 0, items: 0, revenue: 0, delivery: 0,
    discounts: 0, pending: 0, deliveredRevenue: 0,
  };
  const storesMap = new Map();
  for (const order of list) {
    totals.orders += 1;
    if (order.status === 'pending') totals.pending += 1;
    if (order.status === 'cancelled') {
      totals.cancelled += 1;
      continue;
    }
    totals.liveOrders += 1;
    totals.revenue = round3(totals.revenue + order.total);
    totals.delivery = round3(totals.delivery + (order.delivery || 0));
    totals.discounts = round3(totals.discounts + orderDiscount(order));
    if (order.status === 'delivered') totals.deliveredRevenue = round3(totals.deliveredRevenue + order.total);
    const seenStores = new Set();
    for (const it of order.items) {
      totals.items += it.qty;
      const sid = it.brand || 'other';
      let g = storesMap.get(sid);
      if (!g) {
        g = { brand: sid, orders: 0, units: 0, revenue: 0, snapshotName: '', snapshotNameAr: '' };
        storesMap.set(sid, g);
      }
      if (!g.snapshotName && it.brandName) {
        g.snapshotName = it.brandName;
        g.snapshotNameAr = it.brandNameAr || '';
      }
      g.units += it.qty;
      g.revenue = round3(g.revenue + round3(it.price * it.qty));
      if (!seenStores.has(sid)) {
        seenStores.add(sid);
        g.orders += 1;
      }
    }
  }
  return { totals, stores: storesMap };
}

function computeAnalytics() {
  const byMonth = new Map();
  for (const order of orders) {
    const key = monthKey(order.at);
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key).push(order);
  }
  const months = new Map();
  for (const [key, list] of byMonth) {
    const { totals, stores: st } = summarize(list);
    months.set(key, { key, ...totals, stores: st });
  }
  const overall = summarize(orders);
  return { months, totals: overall.totals, stores: overall.stores };
}

function storeLabel(entry) {
  const st = storeById(entry.brand);
  if (st) return storeDisplayName(st);
  return pick(entry.snapshotName, entry.snapshotNameAr) || entry.brand || '—';
}

function storeLabelBoth(entry) {
  const st = storeById(entry.brand);
  const en = st ? st.name : (entry.snapshotName || entry.brand || '—');
  const ar = st ? (st.nameAr || '') : (entry.snapshotNameAr || '');
  return ar && ar !== en ? `${esc(en)} / <span dir="rtl">${esc(ar)}</span>` : esc(en);
}

function avgOrder(totals) {
  return totals.liveOrders ? round3(totals.revenue / totals.liveOrders) : 0;
}

function renderAnalytics() {
  const cards = $('analyticsCards');
  const monthsWrap = $('analyticsMonths');
  const storesWrap = $('analyticsStores');
  if (!cards || !monthsWrap || !storesWrap) return;

  const data = computeAnalytics();
  const { totals } = data;

  cards.replaceChildren();
  const cardDefs = [
    [t('analytics_card_revenue'), money(totals.revenue)],
    [t('analytics_card_orders'), String(totals.liveOrders)],
    [t('analytics_card_avg'), money(avgOrder(totals))],
    [t('analytics_card_pending'), String(totals.pending)],
    [t('analytics_card_delivered'), money(totals.deliveredRevenue)],
    [t('analytics_card_discounts'), money(totals.discounts)],
  ];
  for (const [label, value] of cardDefs) {
    const card = document.createElement('div');
    card.className = 'stat-card';
    const span = document.createElement('span');
    span.textContent = label;
    const b = document.createElement('b');
    b.textContent = value;
    card.append(span, b);
    cards.append(card);
  }

  const monthKeys = [...data.months.keys()].sort().reverse();
  if (!monthKeys.length) {
    monthsWrap.innerHTML = `<p class="empty" style="padding:16px">${esc(t('analytics_empty'))}</p>`;
    storesWrap.innerHTML = `<p class="empty" style="padding:16px">${esc(t('analytics_empty'))}</p>`;
    return;
  }

  const monthRows = monthKeys.map((key) => {
    const m = data.months.get(key);
    return `<tr data-month="${esc(key)}">
      <td>${esc(monthLabel(key))}</td>
      <td class="num">${m.liveOrders}</td>
      <td class="num">${m.items}</td>
      <td class="num">${esc(money(m.delivery))}</td>
      <td class="num">${esc(money(m.discounts))}</td>
      <td class="num rev">${esc(money(m.revenue))}</td>
      <td>
        <div class="month-actions">
          <button type="button" data-pdf-month="${esc(key)}">${esc(t('analytics_pdf'))}</button>
          <button type="button" class="danger" data-del-month="${esc(key)}">${esc(t('analytics_delete_month'))}</button>
        </div>
      </td>
    </tr>`;
  }).join('');

  monthsWrap.innerHTML = `<table class="analytics-table">
    <thead><tr>
      <th>${esc(t('analytics_th_month'))}</th>
      <th class="num">${esc(t('analytics_th_orders'))}</th>
      <th class="num">${esc(t('analytics_th_items'))}</th>
      <th class="num">${esc(t('analytics_th_delivery'))}</th>
      <th class="num">${esc(t('analytics_th_discounts'))}</th>
      <th class="num">${esc(t('analytics_th_revenue'))}</th>
      <th>${esc(t('analytics_th_actions'))}</th>
    </tr></thead>
    <tbody>${monthRows}</tbody>
  </table>
  <p class="form-note" style="padding:8px 12px;margin:0">${esc(t('analytics_cancelled'))}</p>`;

  const storeList = [...data.stores.values()].sort((a, b) => b.revenue - a.revenue);
  const totalStoreRevenue = storeList.reduce((sum, s) => sum + s.revenue, 0);
  const storeRows = storeList.map((s) => {
    const share = totalStoreRevenue > 0 ? (s.revenue / totalStoreRevenue) * 100 : 0;
    return `<tr>
      <td>${esc(storeLabel(s))}</td>
      <td class="num">${s.orders}</td>
      <td class="num">${s.units}</td>
      <td class="num rev">${esc(money(s.revenue))}</td>
      <td class="num">${share.toFixed(1)}%</td>
    </tr>`;
  }).join('');

  storesWrap.innerHTML = `<table class="analytics-table">
    <thead><tr>
      <th>${esc(t('analytics_th_store'))}</th>
      <th class="num">${esc(t('analytics_th_orders'))}</th>
      <th class="num">${esc(t('analytics_th_items'))}</th>
      <th class="num">${esc(t('analytics_th_revenue'))}</th>
      <th class="num">${esc(t('analytics_th_share'))}</th>
    </tr></thead>
    <tbody>${storeRows}</tbody>
  </table>`;
}

const REPORT_LABELS = {
  title: 'Sales report / تقرير المبيعات',
  generated: 'Generated / تاريخ الإصدار',
  period: 'Period / الفترة',
  allMonths: 'All months / كل الأشهر',
  monthly: 'Month-by-month summary / الملخص الشهري',
  stores: 'Sales by store / المبيعات حسب المتجر',
  orders: 'Order details / تفاصيل الطلبات',
  ordersCount: 'Orders / الطلبات',
  items: 'Items sold / القطع المباعة',
  delivery: 'Delivery fees / رسوم التوصيل',
  discounts: 'Discounts / الخصومات',
  revenue: 'Revenue / الإيرادات',
  avg: 'Average order value / متوسط قيمة الطلب',
  month: 'Month / الشهر',
  store: 'Store / المتجر',
  qty: 'Qty / الكمية',
  unit: 'Unit / سعر الوحدة',
  line: 'Total / الإجمالي',
  item: 'Item / المنتج',
  subtotal: 'Subtotal / المجموع الفرعي',
  total: 'Total / الإجمالي',
  free: 'Free / مجاني',
  customer: 'Customer / العميل',
  none: 'No orders in this period. / لا توجد طلبات في هذه الفترة.',
  note: 'Discounts are the difference between the original and sale prices of the items. / الخصومات هي الفرق بين السعر الأصلي وسعر البيع للقطع.',
};

const REPORT_NOTE = 'Discounts are the difference between the original and sale prices of the items. / الخصومات هي الفرق بين السعر الأصلي وسعر البيع للقطع.';

function reportOrderHtml(order) {
  const rows = order.items.map((it) => {
    const labels = [it.saleLabel, it.saleLabelAr].filter(Boolean).map(esc).join(' · ');
    const unit = it.originalPrice > it.price
      ? `<span style="text-decoration:line-through;color:#9a8f7c">${moneyBoth(it.originalPrice)}</span> ${moneyBoth(it.price)}`
      : moneyBoth(it.price);
    return `<tr>
      <td><bdi>${esc(it.name)}</bdi>${it.nameAr ? ` / <span dir="rtl">${esc(it.nameAr)}</span>` : ''}${labels ? `<br><span style="color:#a8452f;font-size:10px">${labels}</span>` : ''}</td>
      <td class="num">${it.qty}</td>
      <td class="num">${unit}</td>
      <td class="num">${moneyBoth(round3(it.price * it.qty))}</td>
    </tr>`;
  }).join('');
  const contact = [
    esc(order.name),
    esc(order.phone),
    order.email ? esc(order.email) : '',
    order.area ? `<br>${esc(order.area)}` : '',
    order.note ? `<br>${esc(order.note)}` : '',
  ].filter(Boolean).join(' · ');
  return `<div class="r-order">
    <div class="r-order-head">
      <b>${esc(order.id)}</b>
      <span>${esc(formatDateTimeEn(order.at))}</span>
      <span>${esc(statusBoth(order.status))}</span>
    </div>
    <table>
      <thead><tr>
        <th>${REPORT_LABELS.item}</th>
        <th class="num">${REPORT_LABELS.qty}</th>
        <th class="num">${REPORT_LABELS.unit}</th>
        <th class="num">${REPORT_LABELS.line}</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="r-two">
      <div><b>${REPORT_LABELS.customer}</b><br>${contact}</div>
      <div>
        ${REPORT_LABELS.subtotal}: ${moneyBoth(order.subtotal)}<br>
        ${REPORT_LABELS.delivery}: ${order.delivery > 0 ? moneyBoth(order.delivery) : REPORT_LABELS.free}<br>
        <b>${REPORT_LABELS.total}: ${moneyBoth(order.total)}</b>
      </div>
    </div>
  </div>`;
}

function buildReportHtml(scope) {
  const all = scope === 'all';
  const list = all ? orders : orders.filter((o) => monthKey(o.at) === scope);
  const { totals, stores: storesMap } = summarize(list);
  const avg = avgOrder(totals);
  const periodLabel = all ? REPORT_LABELS.allMonths : monthLabelInBoth(scope);
  const generated = formatDateTimeEn(new Date().toISOString());
  const cards = [
    [REPORT_LABELS.ordersCount, String(totals.liveOrders)],
    [REPORT_LABELS.items, String(totals.items)],
    [REPORT_LABELS.delivery, moneyBoth(totals.delivery)],
    [REPORT_LABELS.discounts, moneyBoth(totals.discounts)],
    [REPORT_LABELS.revenue, moneyBoth(totals.revenue)],
    [REPORT_LABELS.avg, moneyBoth(avg)],
  ].map(([label, value]) => `<div class="r-card"><span>${label}</span><b>${esc(value)}</b></div>`).join('');

  let monthlyHtml = '';
  if (all) {
    const data = computeAnalytics();
    const keys = [...data.months.keys()].sort();
    const rows = keys.map((key) => {
      const m = data.months.get(key);
      return `<tr>
        <td>${esc(monthLabelInBoth(key))}</td>
        <td class="num">${m.liveOrders}</td>
        <td class="num">${m.items}</td>
        <td class="num">${moneyBoth(m.delivery)}</td>
        <td class="num">${moneyBoth(m.discounts)}</td>
        <td class="num">${moneyBoth(m.revenue)}</td>
      </tr>`;
    }).join('');
    monthlyHtml = `<h2>${REPORT_LABELS.monthly}</h2>
      <table>
        <thead><tr>
          <th>${REPORT_LABELS.month}</th>
          <th class="num">${REPORT_LABELS.ordersCount}</th>
          <th class="num">${REPORT_LABELS.items}</th>
          <th class="num">${REPORT_LABELS.delivery}</th>
          <th class="num">${REPORT_LABELS.discounts}</th>
          <th class="num">${REPORT_LABELS.revenue}</th>
        </tr></thead>
        <tbody>${rows || `<tr><td colspan="6">${REPORT_LABELS.none}</td></tr>`}</tbody>
      </table>`;
  }

  const totalStoreRevenue = [...storesMap.values()].reduce((sum, s) => sum + s.revenue, 0);
  const storeRows = [...storesMap.values()]
    .sort((a, b) => b.revenue - a.revenue)
    .map((s) => {
      const share = totalStoreRevenue > 0 ? ((s.revenue / totalStoreRevenue) * 100).toFixed(1) : '0.0';
      return `<tr>
        <td>${storeLabelBoth(s)}</td>
        <td class="num">${s.orders}</td>
        <td class="num">${s.units}</td>
        <td class="num">${moneyBoth(s.revenue)}</td>
        <td class="num">${share}%</td>
      </tr>`;
    }).join('');

  const storesHtml = `<h2>${REPORT_LABELS.stores}</h2>
    <table>
      <thead><tr>
        <th>${REPORT_LABELS.store}</th>
        <th class="num">${REPORT_LABELS.ordersCount}</th>
        <th class="num">${REPORT_LABELS.items}</th>
        <th class="num">${REPORT_LABELS.revenue}</th>
        <th class="num">Share / النسبة</th>
      </tr></thead>
      <tbody>${storeRows || `<tr><td colspan="5">${REPORT_LABELS.none}</td></tr>`}</tbody>
    </table>`;

  const ordered = [...list].sort((a, b) => new Date(b.at) - new Date(a.at));
  const ordersHtml = `<h2>${REPORT_LABELS.orders}</h2>
    ${ordered.length ? ordered.map(reportOrderHtml).join('') : `<p class="r-muted">${REPORT_LABELS.none}</p>`}`;

  return `<div class="report-doc">
    <div class="r-top">
      <div>
        <h1>NJ Center</h1>
        <div class="r-muted">${REPORT_LABELS.title}</div>
      </div>
      <div class="r-muted" style="text-align:end">
        ${REPORT_LABELS.generated}: ${esc(generated)}<br>
        ${REPORT_LABELS.period}: ${periodLabel}
      </div>
    </div>
    <div class="r-cards">${cards}</div>
    ${monthlyHtml}
    ${storesHtml}
    ${ordersHtml}
    <div class="r-foot">${REPORT_NOTE}</div>
  </div>`;
}

function monthLabelInBoth(key) {
  const [y, m] = String(key).split('-').map(Number);
  const en = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][m - 1] || key;
  const ar = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'][m - 1] || '';
  return `${en} ${y} / ${ar} ${y}`;
}

function deleteMonth(key) {
  const label = monthLabel(key);
  if (!window.confirm(t('analytics_confirm_delete', { month: label }))) return;
  const targets = orders.filter((o) => monthKey(o.at) === key);
  const ids = new Set(targets.map((o) => o.id));
  orders = orders.filter((o) => !ids.has(o.id));
  writeJSON(LS.orders, orders);
  if (cloudReady) {
    Promise.all(targets.map((o) => cloud.deleteOrder(o.id))).catch(() => {
      toast(t('analytics_delete_failed'));
    });
  }
  refreshOrdersViews();
  toast(t('analytics_deleted', { month: label }));
}

/* =========================================================
   Admin: settings & password
   ========================================================= */

function addPhoneRow(value = '') {
  const row = document.createElement('div');
  row.className = 'phone-row';
  const input = document.createElement('input');
  input.type = 'tel';
  input.maxLength = 24;
  input.placeholder = '+973 3xxx xxxx';
  input.value = value;
  input.setAttribute('aria-label', t('set_phones'));
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'row-x';
  remove.dataset.rmPhone = '1';
  remove.setAttribute('aria-label', t('delete'));
  remove.textContent = '×';
  row.append(input, remove);
  $('setPhones').append(row);
  return input;
}

function fillSettings() {
  $('setWhatsapp').value = settings.whatsapp || '';
  $('setPhones').replaceChildren();
  for (const phone of settings.phones) addPhoneRow(phone);
  $('setEmail').value = settings.email || '';
  $('setInstagram').value = settings.instagram || '';
  $('setAddress').value = settings.address || '';
  $('setAddressAr').value = settings.addressAr || '';
  $('setHours').value = settings.hours || '';
  $('setHoursAr').value = settings.hoursAr || '';
  $('setMapUrl').value = settings.mapUrl || '';
  $('setDeliveryFee').value = Number(settings.deliveryFee || 0).toFixed(3);
  $('setAllSale').value = String(settings.allSalePercent || 0);
  $('settingsNote').textContent = '';
  $('passwordNote').textContent = '';
}

function normalizeMapUrl(raw) {
  const value = String(raw || '').trim();
  if (!value) return '';
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') return null;
    return url.toString();
  } catch {
    return null;
  }
}

function saveSettings(event) {
  event.preventDefault();
  const formNote = $('settingsNote');
  const mapUrl = normalizeMapUrl($('setMapUrl').value);
  if (mapUrl === null) {
    return note(formNote, t('err_map_invalid'), 'error');
  }
  const feeRaw = $('setDeliveryFee').value.trim();
  const fee = feeRaw === '' ? 0 : Number(feeRaw);
  if (!Number.isFinite(fee) || fee < 0) {
    return note(formNote, t('err_delivery_fee'), 'error');
  }
  const saleRaw = $('setAllSale').value.trim();
  const allSale = saleRaw === '' ? 0 : Number(saleRaw);
  if (!Number.isFinite(allSale) || allSale < 0 || allSale > 90) {
    return note(formNote, t('err_all_sale'), 'error');
  }
  const phones = [...document.querySelectorAll('#setPhones input')].map((input) => input.value.trim()).filter(Boolean);
  settings = normalizeSettings({
    whatsapp: $('setWhatsapp').value,
    phones,
    email: $('setEmail').value,
    instagram: $('setInstagram').value,
    address: $('setAddress').value,
    addressAr: $('setAddressAr').value,
    hours: $('setHours').value,
    hoursAr: $('setHoursAr').value,
    mapUrl,
    deliveryFee: fee,
    allSalePercent: allSale,
  });
  writeJSON(LS.settings, settings);
  if (cloudReady) cloud.saveSettings({ ...settings }).catch(cloudWriteFailed);
  fillSettings();
  renderFooter();
  renderCart();
  if (currentBrand) renderBrandGrid(currentBrand);
  if (!$('visitModal').hidden) openVisit();
  note(formNote, t('settings_saved_note'), 'ok');
  toast(t('settings_saved_toast'));
}

async function changePassword(event) {
  event.preventDefault();
  const formNote = $('passwordNote');
  const current = $('pwCurrent').value;
  const next = $('pwNew').value;

  if (next.length < 8) {
    return note(formNote, t('err_pw_short'), 'error');
  }

  if (cloudReady) {
    try {
      await cloud.changePassword(next);
    } catch (err) {
      return note(formNote, friendlyAuthError(err), 'error');
    }
  } else {
    if (!(await checkPassword(current))) {
      return note(formNote, t('err_pw_current'), 'error');
    }
    localAdmin = { email: localAdmin.email, hash: await hashText(next) };
    writeJSON(LS.admin, localAdmin);
  }

  $('pwCurrent').value = '';
  $('pwNew').value = '';
  note(formNote, t('pw_updated'), 'ok');
  toast(t('pw_updated_toast'));
}

/* =========================================================
   Tabs
   ========================================================= */

function switchTab(tab) {
  document.querySelectorAll('.tabs button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });
  document.querySelectorAll('[data-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.panel !== tab;
  });
  if (tab === 'orders') renderAdminOrders();
  if (tab === 'customers') renderAdminCustomers();
  if (tab === 'stores') renderAdminStores();
  if (tab === 'products') renderAdminProducts();
  if (tab === 'analytics') renderAnalytics();
}

/* =========================================================
   Language
   ========================================================= */

function renderIconOptions() {
  const sel = $('prodIcon');
  if (!sel) return;
  const prev = sel.value;
  sel.replaceChildren();
  for (const [value] of ICONS) {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = t(`icon_${value}`);
    sel.append(opt);
  }
  if (ICON_IDS.has(prev)) sel.value = prev;
}

function applyLanguage() {
  const html = document.documentElement;
  const lang = getLang();
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = lang === 'ar' ? 'NJ Center — كل المتاجر في مكان واحد' : 'NJ Center';

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    el.setAttribute('placeholder', t(el.dataset.i18nPh));
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(el.dataset.i18nAria));
  });
  const adminLink = $('adminLink');
  if (adminLink) adminLink.textContent = t('admin_title');

  const touch = window.matchMedia('(hover: none)').matches;
  $('hintAction').textContent = t(touch ? 'hint_tap' : 'hint_click');

  renderIconOptions();
  renderHouseNav();
  renderIntroTag();
  renderFooter();
  renderCart();
  updateCartBadge();
  renderAdminStores();
  fillStoreFilter();
  renderAdminProducts();
  renderAdminOrders();
  renderAdminCustomers();
  renderAnalytics();
  renderBell();
  updateOrderBadge();
  if (currentBrand) {
    applyBrandText();
    $('brandClose').setAttribute('aria-label', t('brand_back'));
    renderBrandGrid(currentBrand);
  }
  if (!$('visitModal').hidden) openVisit();
  if (!$('gate').hidden) applyGateText();
  if (!$('receiptModal').hidden && currentReceiptOrder) {
    $('receiptBody').innerHTML = receiptHtml(currentReceiptOrder);
  }
  templeCtl?.refresh?.();
}

function toggleLanguage() {
  setLang(getLang() === 'ar' ? 'en' : 'ar');
  applyLanguage();
}

/* =========================================================
   Intro & overlays
   ========================================================= */

let templeCtl = null;
let entered = false;

function enterTemple() {
  if (entered) return;
  entered = true;
  const intro = $('intro');
  intro.classList.add('gone');
  setTimeout(() => {
    intro.hidden = true;
  }, 950);
  $('topbar').hidden = false;
  $('footer').hidden = false;
  $('hallHint').hidden = false;
  templeCtl?.enter();
  if (DEMO_MODE) toast(t('demo_toast'));
}

function closeTopOverlay() {
  if (!$('productEditor').hidden) return setHidden('productEditor', true);
  if (!$('storeEditor').hidden) return setHidden('storeEditor', true);
  if (!$('receiptModal').hidden) return setHidden('receiptModal', true);
  if (!$('visitModal').hidden) return setHidden('visitModal', true);
  if (!$('gate').hidden) return setHidden('gate', true);
  if (!$('admin').hidden) return closeAdmin();
  if (!$('cartDrawer').hidden) return closeCart();
  if (!$('brandPanel').hidden) return closeBrand();
}

/* =========================================================
   Wire up UI
   ========================================================= */

$('langIntro').addEventListener('click', toggleLanguage);
$('langBtn').addEventListener('click', toggleLanguage);
$('langAdmin').addEventListener('click', toggleLanguage);
$('langFoot').addEventListener('click', toggleLanguage);

$('enterBtn').addEventListener('click', enterTemple);

document.querySelector('.houses').addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-brand]');
  if (btn) openBrand(btn.dataset.brand);
});

$('brandClose').addEventListener('click', closeBrand);
$('cartBtn').addEventListener('click', openCart);
$('cartClose').addEventListener('click', closeCart);
$('visitBtn').addEventListener('click', openVisit);
$('visitFooter').addEventListener('click', openVisit);

$('productGrid').addEventListener('click', (event) => {
  const share = event.target.closest('button[data-share]');
  if (share) return shareProduct(share.dataset.share);
  const btn = event.target.closest('button[data-add]');
  if (btn) addToCart(btn.dataset.add);
});

$('cartItems').addEventListener('click', (event) => {
  const inc = event.target.closest('button[data-inc]');
  if (inc) return changeQty(inc.dataset.inc, 1);
  const dec = event.target.closest('button[data-dec]');
  if (dec) return changeQty(dec.dataset.dec, -1);
  const rm = event.target.closest('button[data-rm]');
  if (rm) return removeFromCart(rm.dataset.rm);
});

$('checkoutForm').addEventListener('submit', placeOrder);

$('adminLink').addEventListener('click', () => {
  if (adminUnlocked) openAdmin();
  else openGate();
});
$('loginForm').addEventListener('submit', handleLogin);
$('codeForm').addEventListener('submit', handleCodeLogin);
$('resendCode').addEventListener('click', resendCode);
$('adminLogout').addEventListener('click', logoutAdmin);
$('adminClose').addEventListener('click', closeAdmin);

document.querySelectorAll('.tabs button').forEach((btn) => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

$('adminBrandFilter').addEventListener('change', renderAdminProducts);
$('addProduct').addEventListener('click', () => openEditor());

$('adminProducts').addEventListener('click', (event) => {
  const edit = event.target.closest('button[data-edit]');
  if (edit) return openEditor(edit.dataset.edit);
  const del = event.target.closest('button[data-del]');
  if (del) return removeProduct(del.dataset.del);
});

$('addStore').addEventListener('click', () => openStoreEditor());
$('storeForm').addEventListener('submit', saveStore);
$('adminStores').addEventListener('click', (event) => {
  const edit = event.target.closest('button[data-edit-store]');
  if (edit) return openStoreEditor(edit.dataset.editStore);
  const del = event.target.closest('button[data-del-store]');
  if (del) return removeStore(del.dataset.delStore);
});

$('adminOrders').addEventListener('change', (event) => {
  const select = event.target.closest('select[data-order]');
  if (select) setOrderStatus(select.dataset.order, select.value);
});
$('adminOrders').addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-receipt]');
  if (btn) openReceipt(btn.dataset.receipt);
});

$('receiptPrint').addEventListener('click', () => {
  if (currentReceiptOrder) printViaArea(receiptHtml(currentReceiptOrder));
});

$('bellBtn').addEventListener('click', (event) => {
  event.stopPropagation();
  const panel = $('bellPanel');
  const willOpen = panel.hidden;
  panel.hidden = !willOpen;
  if (willOpen) renderBell();
});
$('bellSeen').addEventListener('click', markOrdersSeen);
$('bellList').addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-bell-order]');
  if (!btn) return;
  $('bellPanel').hidden = true;
  switchTab('orders');
  const card = document.getElementById(`orderCard-${btn.dataset.bellOrder}`);
  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
});
document.addEventListener('click', (event) => {
  const panel = $('bellPanel');
  if (panel.hidden) return;
  if (event.target.closest('#bellPanel') || event.target.closest('#bellBtn')) return;
  panel.hidden = true;
});

$('analyticsPdfAll').addEventListener('click', () => printViaArea(buildReportHtml('all')));
$('analyticsMonths').addEventListener('click', (event) => {
  const pdfBtn = event.target.closest('button[data-pdf-month]');
  if (pdfBtn) return printViaArea(buildReportHtml(pdfBtn.dataset.pdfMonth));
  const delBtn = event.target.closest('button[data-del-month]');
  if (delBtn) return deleteMonth(delBtn.dataset.delMonth);
});

$('settingsForm').addEventListener('submit', saveSettings);
$('addSetPhone').addEventListener('click', () => addPhoneRow('').focus());
$('setPhones').addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-rm-phone]');
  if (btn) btn.closest('.phone-row').remove();
});
$('passwordForm').addEventListener('submit', changePassword);
$('productForm').addEventListener('submit', saveProduct);

document.querySelectorAll('[data-close]').forEach((btn) => {
  btn.addEventListener('click', () => setHidden(btn.dataset.close, true));
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeTopOverlay();
});

applyLanguage();
if (DEMO_MODE || !isFirebaseConfigured()) tryRevealShared(true);
if (!DEMO_MODE) initCloud();

/* =========================================================
   Temple — procedural three.js scene
   ========================================================= */

const DOOR_Z = -8.8;
const DOOR_PITCH = 4.8;
const DOOR_SPAN = 22;
const COLUMN_X = 11.6;

function doorLayout() {
  const n = stores.length;
  if (!n) return { xs: [], scale: 1, maxEdge: 0 };
  const scale = Math.min(1, DOOR_SPAN / (n * DOOR_PITCH));
  const pitch = DOOR_PITCH * scale;
  const xs = [];
  for (let i = 0; i < n; i += 1) xs.push((i - (n - 1) / 2) * pitch);
  const maxEdge = Math.abs(xs[xs.length - 1]) + 1.95 * scale;
  return { xs, scale, maxEdge };
}

async function initTemple() {
  const canvas = $('scene');
  let THREE;
  try {
    THREE = await import('./vendor/three.module.js');
  } catch {
    canvas.style.display = 'none';
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    canvas.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070604);
  scene.fog = new THREE.Fog(0x070604, 22, 56);

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 140);

  /* ---------- environment for the gold ---------- */

  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x0d0a07);
    const card = (color, w, h, x, y, z, ry) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
      );
      mesh.position.set(x, y, z);
      mesh.rotation.y = ry;
      envScene.add(mesh);
    };
    card(0xffe3b0, 16, 9, 0, 7, -12, 0);
    card(0x8a6430, 14, 8, 0, -6, 10, Math.PI);
    card(0x5a3f1c, 10, 8, -12, 2, 0, Math.PI / 2);
    card(0x3a2a14, 10, 8, 12, 2, 0, -Math.PI / 2);
    scene.environment = pmrem.fromScene(envScene, 0.02).texture;
    pmrem.dispose();
  } catch { /* env is optional */ }

  /* ---------- texture helpers ---------- */

  function canvasTexture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'));
    const tex = new THREE.CanvasTexture(c);
    if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  function drawSpaced(ctx, text, cx, y, spacing) {
    const widths = [...text].map((ch) => ctx.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + spacing * (text.length - 1);
    let x = cx - total / 2;
    [...text].forEach((ch, i) => {
      ctx.fillText(ch, x, y);
      x += widths[i] + spacing;
    });
  }

  const marbleTex = canvasTexture(1024, 1024, (ctx) => {
    ctx.fillStyle = '#191410';
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 44; i += 1) {
      ctx.beginPath();
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(
        x + (Math.random() - 0.5) * 300, y + Math.random() * 200,
        x + (Math.random() - 0.5) * 380, y + 380 + Math.random() * 260,
        x + (Math.random() - 0.5) * 320, y + 660 + Math.random() * 240,
      );
      ctx.strokeStyle = `rgba(212, 178, 118, ${0.025 + Math.random() * 0.075})`;
      ctx.lineWidth = 0.6 + Math.random() * 2.2;
      ctx.stroke();
    }
    for (let i = 0; i < 900; i += 1) {
      ctx.fillStyle = `rgba(240, 226, 198, ${Math.random() * 0.035})`;
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 1.4, 1.4);
    }
  });
  marbleTex.wrapS = THREE.RepeatWrapping;
  marbleTex.wrapT = THREE.RepeatWrapping;
  marbleTex.repeat.set(6, 7);

  function fitDoorTitle(ctx, title, maxW, maxSize, isAr) {
    const fontFor = (size) => (isAr ? `600 ${size}px "Segoe UI", Tahoma, sans-serif` : `400 ${size}px Georgia, serif`);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const words = title.split(/\s+/).filter(Boolean);
    for (let size = maxSize; size >= 34; size -= 2) {
      ctx.font = fontFor(size);
      if (ctx.measureText(title).width <= maxW) return { lines: [title], size };
      if (size <= 60 && words.length > 1) {
        let best = null;
        for (let i = 1; i < words.length; i += 1) {
          const a = words.slice(0, i).join(' ');
          const b = words.slice(i).join(' ');
          const w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
          if (!best || w < best.w) best = { a, b, w };
        }
        if (best && best.w <= maxW) return { lines: [best.a, best.b], size };
      }
    }
    ctx.font = fontFor(34);
    return { lines: [title], size: 34 };
  }

  function storePanelTexture(store) {
    const accent = normalizeHex(store.accent);
    return canvasTexture(512, 860, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 860);
      g.addColorStop(0, mixHex(accent, '#0b0805', 0.72));
      g.addColorStop(0.55, mixHex(accent, '#0b0805', 0.86));
      g.addColorStop(1, '#0b0805');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 860);

      const glow = ctx.createRadialGradient(256, 300, 20, 256, 300, 430);
      glow.addColorStop(0, 'rgba(255, 244, 214, 0.22)');
      glow.addColorStop(0.55, 'rgba(255, 244, 214, 0.06)');
      glow.addColorStop(1, 'rgba(255, 244, 214, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 512, 860);

      ctx.strokeStyle = 'rgba(231, 198, 109, 0.16)';
      ctx.lineWidth = 1.6;
      for (const r of [150, 205, 260]) {
        ctx.beginPath();
        ctx.arc(256, 450, r, Math.PI, Math.PI * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(231, 198, 109, 0.30)';
      ctx.beginPath();
      ctx.arc(256, 450, 118, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();

      // star
      ctx.fillStyle = 'rgba(240, 214, 150, 0.92)';
      ctx.beginPath();
      const starY = 112;
      for (let i = 0; i < 8; i += 1) {
        const a = (Math.PI / 4) * i - Math.PI / 2;
        const r = i % 2 === 0 ? 15 : 6;
        const px = 256 + Math.cos(a) * r;
        const py = starY + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();

      // store name
      const rawTitle = pick(store.name, store.nameAr) || '';
      const isAr = /[\u0600-\u06FF]/.test(rawTitle);
      const title = isAr ? rawTitle : rawTitle.toUpperCase();
      const fitted = fitDoorTitle(ctx, title, 386, 92, isAr);
      ctx.font = isAr ? `600 ${fitted.size}px "Segoe UI", Tahoma, sans-serif` : `400 ${fitted.size}px Georgia, serif`;
      ctx.fillStyle = '#f6ead0';
      if (fitted.lines.length === 1) {
        ctx.fillText(fitted.lines[0], 256, 372);
      } else {
        const gap = fitted.size * 1.06;
        ctx.fillText(fitted.lines[0], 256, 372 - gap / 2);
        ctx.fillText(fitted.lines[1], 256, 372 + gap / 2);
      }

      ctx.fillStyle = 'rgba(243, 236, 223, 0.4)';
      ctx.fillRect(196, 530, 120, 1.5);

      const rawTag = pick(store.tag, store.tagAr) || '';
      const tagAr = /[\u0600-\u06FF]/.test(rawTag);
      const tag = tagAr ? rawTag : rawTag.toUpperCase();
      if (tag) {
        ctx.font = tagAr ? '500 24px "Segoe UI", Tahoma, sans-serif' : '500 22px "Segoe UI", sans-serif';
        ctx.fillStyle = 'rgba(244, 233, 205, 0.88)';
        ctx.fillText(tag, 256, 588, 396);
      }

      ctx.font = '400 15px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(243, 236, 223, 0.5)';
      ctx.textAlign = 'left';
      drawSpaced(ctx, 'NJ CENTER', 256, 790, 8);

      ctx.strokeStyle = 'rgba(231, 198, 109, 0.24)';
      ctx.lineWidth = 1.5;
      const inset = 16;
      const springY = 860 * (1 - 3.34 / 4.96);
      ctx.beginPath();
      ctx.moveTo(inset, 860 - inset);
      ctx.lineTo(inset, springY);
      ctx.arc(256, springY, 256 - inset, Math.PI, 0, false);
      ctx.lineTo(512 - inset, 860 - inset);
      ctx.closePath();
      ctx.stroke();
    });
  }

  function plaqueTexture(store) {
    const accent = normalizeHex(store.accent);
    return canvasTexture(1024, 256, (ctx) => {
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#16110b');
      g.addColorStop(1, '#0a0805');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 1024, 256);
      ctx.strokeStyle = mixHex(accent, '#d6b26a', 0.55);
      ctx.lineWidth = 6;
      ctx.strokeRect(14, 14, 996, 228);
      ctx.strokeStyle = 'rgba(214, 178, 106, 0.32)';
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 30, 964, 196);

      const rawTitle = pick(store.name, store.nameAr) || '';
      const isAr = /[\u0600-\u06FF]/.test(rawTitle);
      const title = isAr ? rawTitle : rawTitle.toUpperCase();
      let size = 124;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (; size >= 46; size -= 2) {
        ctx.font = isAr ? `600 ${size}px "Segoe UI", Tahoma, sans-serif` : `400 ${size}px Georgia, serif`;
        if (ctx.measureText(title).width <= 900) break;
      }
      ctx.fillStyle = '#f6d98c';
      ctx.fillText(title, 512, 132);
    });
  }

  const emblemTex = canvasTexture(512, 512, (ctx) => {
    ctx.clearRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(231, 198, 109, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(256, 256, 236, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(231, 198, 109, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(256, 256, 208, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '400 168px Georgia, serif';
    ctx.fillStyle = '#eedcae';
    ctx.fillText('NJ', 256, 250);
    ctx.font = '400 26px "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(231, 198, 109, 0.8)';
    ctx.fillText('C E N T E R', 256, 352);
  });

  /* ---------- materials ---------- */

  const gold = new THREE.MeshStandardMaterial({
    color: 0xc9a24c,
    metalness: 0.88,
    roughness: 0.32,
    emissive: 0x332408,
    emissiveIntensity: 0.5,
    envMapIntensity: 0.9,
  });
  const darkMarble = new THREE.MeshStandardMaterial({
    color: 0x2a231a,
    roughness: 0.55,
    metalness: 0.15,
  });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x17120c, roughness: 0.85, metalness: 0.05 });
  const floorMat = new THREE.MeshStandardMaterial({
    map: marbleTex,
    color: 0xcfc2ae,
    roughness: 0.34,
    metalness: 0.22,
    envMapIntensity: 0.55,
  });

  /* ---------- lights ---------- */

  scene.add(new THREE.HemisphereLight(0x453a28, 0x080604, 0.65));

  const sun = new THREE.DirectionalLight(0xffe7bd, 2.3);
  sun.position.set(9, 15, 11);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -16;
  sun.shadow.camera.right = 16;
  sun.shadow.camera.top = 16;
  sun.shadow.camera.bottom = -10;
  sun.shadow.camera.far = 50;
  scene.add(sun);

  const hallLight = new THREE.PointLight(0xffcf8a, 55, 34, 2);
  hallLight.position.set(0, 7.6, 5.5);
  scene.add(hallLight);

  /* ---------- floor ---------- */

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(54, 66), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // central medallion
  const medallion = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.MeshBasicMaterial({ map: emblemTex, transparent: true, opacity: 0.55, depthWrite: false }),
  );
  medallion.rotation.x = -Math.PI / 2;
  medallion.position.set(0, 0.02, 3.2);
  scene.add(medallion);

  const medRing = new THREE.Mesh(new THREE.TorusGeometry(1.98, 0.045, 10, 64), gold);
  medRing.rotation.x = -Math.PI / 2;
  medRing.position.set(0, 0.03, 3.2);
  scene.add(medRing);

  // runner
  const runner = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 20),
    new THREE.MeshStandardMaterial({ color: 0x1d1114, roughness: 0.95, metalness: 0.05 }),
  );
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0, 0.012, -1);
  runner.receiveShadow = true;
  scene.add(runner);

  for (const side of [-1, 1]) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 20), gold);
    strip.position.set(side * 2.05, 0.02, -1);
    scene.add(strip);
  }

  /* ---------- columns ---------- */

  const shaftGeo = new THREE.CylinderGeometry(0.5, 0.58, 6.3, 24);
  const baseGeo = new THREE.CylinderGeometry(0.95, 1.06, 0.5, 24);
  const bandGeo = new THREE.CylinderGeometry(0.64, 0.64, 0.14, 24);
  const capGeo = new THREE.BoxGeometry(1.5, 0.32, 1.5);

  function addColumn(x, z) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(baseGeo, darkMarble);
    base.position.y = 0.25;
    const shaft = new THREE.Mesh(shaftGeo, darkMarble);
    shaft.position.y = 3.65;
    shaft.castShadow = true;
    const lowBand = new THREE.Mesh(bandGeo, gold);
    lowBand.position.y = 0.62;
    const highBand = new THREE.Mesh(bandGeo, gold);
    highBand.position.y = 6.68;
    const cap = new THREE.Mesh(capGeo, gold);
    cap.position.y = 7.05;
    g.add(base, shaft, lowBand, highBand, cap);
    g.position.set(x, 0, z);
    scene.add(g);
  }

  for (const x of [-COLUMN_X, COLUMN_X]) {
    for (const z of [-9, -3, 3, 9]) addColumn(x, z);
  }

  for (const x of [-COLUMN_X, COLUMN_X]) {
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 20.4), darkMarble);
    lintel.position.set(x, 7.45, 0);
    scene.add(lintel);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 20.4), gold);
    trim.position.set(x, 7.72, 0);
    scene.add(trim);
  }

  /* ---------- back wall & alcoves ---------- */

  const wall = new THREE.Mesh(new THREE.BoxGeometry(25, 10, 0.9), wallMat);
  wall.position.set(0, 5, -11.6);
  wall.receiveShadow = true;
  scene.add(wall);

  const cornice = new THREE.Mesh(new THREE.BoxGeometry(25, 0.2, 1.2), gold);
  cornice.position.set(0, 9.65, -11.5);
  scene.add(cornice);
  const cornice2 = new THREE.Mesh(new THREE.BoxGeometry(25, 0.1, 1.2), gold);
  cornice2.position.set(0, 0.34, -11.5);
  scene.add(cornice2);

  function archShape(w, straightH) {
    const s = new THREE.Shape();
    const r = w / 2;
    s.moveTo(-r, 0);
    s.lineTo(r, 0);
    s.lineTo(r, straightH);
    s.absarc(0, straightH, r, 0, Math.PI, false);
    s.lineTo(-r, 0);
    return s;
  }

  const frameShape = archShape(3.9, 3.3);
  const frameHole = archShape(3.16, 3.3);
  frameShape.holes.push(frameHole);

  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 28,
  });

  const doorRoot = new THREE.Group();
  scene.add(doorRoot);
  const doorEntries = new Map();
  const hitTargets = [];

  const plinthGeo = new THREE.BoxGeometry(4.6, 1.15, 1.7);
  const plinthTrimGeo = new THREE.BoxGeometry(4.7, 0.06, 1.78);
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x231c13, roughness: 0.5, metalness: 0.2 });
  const PANEL_W = 3.24;
  const PANEL_STRAIGHT = 3.34;
  const PANEL_H = PANEL_STRAIGHT + PANEL_W / 2;
  const panelGeo = new THREE.ShapeGeometry(archShape(PANEL_W, PANEL_STRAIGHT), 28);
  {
    const pos = panelGeo.attributes.position;
    const uv = panelGeo.attributes.uv;
    for (let i = 0; i < pos.count; i += 1) {
      uv.setXY(i, (pos.getX(i) + PANEL_W / 2) / PANEL_W, pos.getY(i) / PANEL_H);
    }
    uv.needsUpdate = true;
  }
  const plaqueGeo = new THREE.PlaneGeometry(3.5, 0.875);
  const hitGeo = new THREE.BoxGeometry(4.7, 7.3, 2.9);
  const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });

  function rebuildDoors() {
    for (const entry of doorEntries.values()) {
      doorRoot.remove(entry.group);
      entry.panel.material.map?.dispose();
      entry.panel.material.dispose();
      entry.plaque.material.map?.dispose();
      entry.plaque.material.dispose();
    }
    doorEntries.clear();
    hitTargets.length = 0;
    hovered = null;

    const layout = doorLayout();
    stores.forEach((store, index) => {
      const accent = new THREE.Color(normalizeHex(store.accent));
      const group = new THREE.Group();

      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.set(0, 0.575, 1.15);
      plinth.castShadow = true;
      plinth.receiveShadow = true;

      const plinthTrim = new THREE.Mesh(plinthTrimGeo, gold);
      plinthTrim.position.set(0, 1.16, 1.15);

      const panelMat = new THREE.MeshStandardMaterial({
        map: storePanelTexture(store),
        emissive: 0xffffff,
        emissiveIntensity: 0.42,
        roughness: 0.8,
        metalness: 0.1,
      });
      panelMat.emissiveMap = panelMat.map;

      const panel = new THREE.Mesh(panelGeo, panelMat);
      panel.position.set(0, 1.15, 0.36);

      const frame = new THREE.Mesh(frameGeo, gold);
      frame.position.set(0, 1.15, 0.5);
      frame.castShadow = true;

      const plaqueMat = new THREE.MeshStandardMaterial({
        map: plaqueTexture(store),
        roughness: 0.6,
        metalness: 0.15,
        emissive: 0xffffff,
        emissiveIntensity: 0.45,
      });
      plaqueMat.emissiveMap = plaqueMat.map;

      const plaque = new THREE.Mesh(plaqueGeo, plaqueMat);
      plaque.position.set(0, 0.62, 2.03);

      const glow = new THREE.PointLight(accent, 18, 10.5, 2);
      glow.position.set(0, 3.4, 2.2);

      const hit = new THREE.Mesh(hitGeo, hitMat);
      hit.position.set(0, 3.8, 1.3);
      hit.userData.storeId = store.id;

      group.add(plinth, plinthTrim, panel, frame, plaque, glow, hit);
      group.position.set(layout.xs[index], 0, DOOR_Z);
      group.scale.setScalar(layout.scale);

      doorRoot.add(group);
      hitTargets.push(hit);
      doorEntries.set(store.id, {
        group,
        panel,
        frame,
        plaque,
        glow,
        hit,
        x: layout.xs[index],
        baseGlow: 18,
        baseEmissive: 0.42,
      });
    });

    computeFraming();
  }

  /* ---------- floating emblem ---------- */

  const emblemGroup = new THREE.Group();
  const emblem = new THREE.Mesh(
    new THREE.PlaneGeometry(1.95, 1.95),
    new THREE.MeshBasicMaterial({ map: emblemTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }),
  );
  const emblemRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.035, 8, 64), gold);
  emblemRing.position.z = -0.02;
  const emblemStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.09), gold);
  emblemStar.position.set(0, 1.3, 0);
  emblemGroup.add(emblem, emblemRing, emblemStar);
  emblemGroup.position.set(0, 7.15, -8.7);
  scene.add(emblemGroup);

  /* ---------- lanterns ---------- */

  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xffd9a0,
    emissive: 0xffb45e,
    emissiveIntensity: 1.6,
    roughness: 0.4,
  });

  function addLantern(x, z, y) {
    const g = new THREE.Group();
    const cage = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 6, 18), gold);
    cage.rotation.x = Math.PI / 2;
    const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), lanternMat);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.22, 8), gold);
    top.position.y = 0.42;
    const bottom = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.18, 8), gold);
    bottom.position.y = -0.4;
    bottom.rotation.z = Math.PI;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 6), gold);
    rod.position.y = 1.1;
    g.add(cage, bulb, top, bottom, rod);
    g.position.set(x, y, z);
    g.userData.phase = Math.random() * Math.PI * 2;
    scene.add(g);
    return g;
  }

  const lanterns = [];
  for (const x of [-3.6, 3.6]) {
    for (const z of [3.6, -4.6]) lanterns.push(addLantern(x, z, 6.3));
  }

  /* ---------- gold dust ---------- */

  const dustCount = 420;
  const dustPositions = new Float32Array(dustCount * 3);
  const dustSpeeds = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i += 1) {
    dustPositions[i * 3] = (Math.random() - 0.5) * 21;
    dustPositions[i * 3 + 1] = 0.4 + Math.random() * 8.4;
    dustPositions[i * 3 + 2] = -10.5 + Math.random() * 21;
    dustSpeeds[i] = 0.04 + Math.random() * 0.12;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      color: 0xe7c66d,
      size: 0.045,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    }),
  );
  scene.add(dust);

  /* ---------- camera rig ---------- */

  const introFrom = new THREE.Vector3(0, 1.9, 30);
  const introTo = new THREE.Vector3(0, 4.35, 12.2);
  const camPos = introFrom.clone();
  const camLook = new THREE.Vector3(0, 3.2, DOOR_Z + 0.5);
  const targetPos = new THREE.Vector3();
  const targetLook = new THREE.Vector3();
  let fitZ = 12.2;

  function computeFraming() {
    const aspect = window.innerWidth / Math.max(1, window.innerHeight);
    const fov = aspect < 0.85 ? 60 : 50;
    camera.fov = fov;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();

    const layout = doorLayout();
    const halfW = Math.max(8.2, layout.maxEdge + 1.7);
    const tanHalfH = Math.tan((fov * Math.PI) / 360) * aspect;
    const dist = Math.max(13, halfW / Math.max(tanHalfH, 0.1));
    fitZ = DOOR_Z + dist;
    introTo.set(0, 4.35, fitZ);
    scene.fog.near = dist + 1.5;
    scene.fog.far = dist + 32;
  }

  let introT = 0;
  let mode = 'waiting';
  let focusBrand = null;
  let pointerX = 0;
  let pointerY = 0;
  let smoothX = 0;
  let smoothY = 0;

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    pointerY = (event.clientY / window.innerHeight) * 2 - 1;
  });

  /* ---------- raycasting ---------- */

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hovered = null;

  function setHover(id) {
    if (hovered === id) return;
    if (hovered && doorEntries.has(hovered)) {
      const a = doorEntries.get(hovered);
      a.glow.intensity = a.baseGlow;
      a.panel.material.emissiveIntensity = a.baseEmissive;
      a.frame.scale.set(1, 1, 1);
    }
    hovered = id;
    if (hovered && doorEntries.has(hovered)) {
      const a = doorEntries.get(hovered);
      a.glow.intensity = a.baseGlow * 2.1;
      a.panel.material.emissiveIntensity = a.baseEmissive + 0.3;
      a.frame.scale.set(1.015, 1.015, 1);
    }
    canvas.style.cursor = hovered && !overlayOpen() && entered ? 'pointer' : '';
  }

  function pickAt(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    pointer.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(hitTargets, false)[0];
    return hit ? hit.object.userData.storeId : null;
  }

  let tapStart = null;
  let lastTouchOpen = 0;

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    setHover(pickAt(event.clientX, event.clientY));
  });

  canvas.addEventListener('pointerleave', () => setHover(null));

  canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'touch') return;
    tapStart = { x: event.clientX, y: event.clientY, at: Date.now() };
    setHover(pickAt(event.clientX, event.clientY));
  });

  canvas.addEventListener('pointerup', (event) => {
    if (event.pointerType !== 'touch' || !tapStart) return;
    const moved = Math.hypot(event.clientX - tapStart.x, event.clientY - tapStart.y);
    const held = Date.now() - tapStart.at;
    tapStart = null;
    if (moved > 18 || held > 900) return;
    if (!entered || overlayOpen()) return;
    const id = pickAt(event.clientX, event.clientY);
    if (id) {
      lastTouchOpen = Date.now();
      openBrand(id);
    }
  });

  canvas.addEventListener('pointercancel', () => {
    tapStart = null;
  });

  canvas.addEventListener('click', (event) => {
    if (Date.now() - lastTouchOpen < 700) return;
    if (!entered || overlayOpen()) return;
    const id = pickAt(event.clientX, event.clientY) || hovered;
    if (id) openBrand(id);
  });

  /* ---------- resize ---------- */

  window.addEventListener('resize', () => {
    computeFraming();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  });

  /* ---------- loop ---------- */

  const clock = new THREE.Clock();
  let elapsed = 0;

  function animate() {
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    smoothX += (pointerX - smoothX) * Math.min(1, dt * 2.4);
    smoothY += (pointerY - smoothY) * Math.min(1, dt * 2.4);

    if (mode === 'intro') {
      introT += dt;
      const t = Math.min(introT / 3.4, 1);
      const ease = 1 - (1 - t) ** 3;
      targetPos.lerpVectors(introFrom, introTo, ease);
      targetLook.set(0, 3.3, DOOR_Z + 0.5);
      if (t >= 1) mode = 'idle';
    } else if (mode === 'focus' && focusBrand && doorEntries.has(focusBrand)) {
      const x = doorEntries.get(focusBrand).x;
      targetPos.set(x * 0.42, 3.5, 3.6);
      targetLook.set(x * 0.92, 3.6, DOOR_Z + 0.5);
    } else if (mode === 'idle') {
      targetPos.set(
        smoothX * 1.15 + Math.sin(elapsed * 0.11) * 0.8,
        4.35 + Math.sin(elapsed * 0.07) * 0.12 + smoothY * 0.28,
        fitZ,
      );
      targetLook.set(smoothX * 0.75, 3.2 - smoothY * 0.3, DOOR_Z + 0.5);
    } else {
      targetPos.set(0, 1.9, Math.max(30, fitZ + 8));
      targetLook.set(0, 3.2, DOOR_Z + 0.5);
    }

    const damping = mode === 'focus' ? 2.4 : 1.9;
    const k = 1 - Math.exp(-dt * damping);
    camPos.lerp(targetPos, k);
    camLook.lerp(targetLook, k);
    camera.position.copy(camPos);
    camera.lookAt(camLook);

    emblemGroup.position.y = 7.15 + Math.sin(elapsed * 0.6) * 0.08;
    emblemGroup.lookAt(camera.position);
    emblemStar.rotation.z = elapsed * 0.9;
    emblemStar.rotation.y = elapsed * 0.55;

    for (const lantern of lanterns) {
      lantern.rotation.y = Math.sin(elapsed * 0.4 + lantern.userData.phase) * 0.25;
    }

    const positions = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i += 1) {
      positions[i * 3 + 1] += dustSpeeds[i] * dt;
      if (positions[i * 3 + 1] > 8.9) positions[i * 3 + 1] = 0.35;
    }
    dustGeo.attributes.position.needsUpdate = true;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  animate();

  templeCtl = {
    enter() {
      if (mode === 'waiting') {
        mode = 'intro';
        introT = 0;
      }
    },
    focus(brand) {
      focusBrand = brand || null;
      if (brand) mode = 'focus';
      else {
        setHover(null);
        if (entered) mode = 'idle';
      }
    },
    refresh() {
      rebuildDoors();
      if (focusBrand && doorEntries.has(focusBrand)) mode = 'focus';
    },
  };

  rebuildDoors();

  if (entered) templeCtl.enter();
  if (currentBrand) templeCtl.focus(currentBrand);
}

initTemple();
