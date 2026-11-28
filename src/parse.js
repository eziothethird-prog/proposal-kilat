// Membaca brief klien (gaya chat WhatsApp) menjadi isian awal proposal.
// Semua berbasis aturan: jalan offline, tidak ada data yang keluar dari browser.
// shortcut: kata kunci dan daftar kota terbatas; hasil selalu ditampilkan untuk dicek manusia.

const BUSINESS_TYPES = {
  'Katering': ['katering', 'catering'],
  'Kos-kosan': ['kos', 'kost', 'kosan', 'kontrakan'],
  'Bengkel': ['bengkel', 'servis motor', 'servis mobil'],
  'Klinik': ['klinik', 'praktik', 'dokter', 'dental', 'gigi', 'apotek'],
  'Travel umrah': ['umrah', 'umroh', 'haji'],
  'Travel dan wisata': ['travel', 'tour', 'wisata', 'rental mobil'],
  'Salon dan barbershop': ['salon', 'barbershop', 'barber', 'spa', 'nail art'],
  'Laundry': ['laundry', 'londri'],
  'Kafe dan restoran': ['restoran', 'resto', 'cafe', 'kafe', 'warung', 'kedai', 'coffee', 'kopi', 'bakery', 'toko kue'],
  'Sekolah dan kursus': ['sekolah', 'kursus', 'bimbel', 'les', 'pesantren', 'tpq'],
  'Properti': ['properti', 'perumahan', 'kavling', 'agen rumah'],
  'Fotografi dan wedding': ['fotografer', 'studio foto', 'wedding', 'dekorasi', 'wo'],
  'Toko': ['toko', 'olshop', 'online shop', 'jualan', 'butik', 'distro'],
};

const CITIES = [
  'Jakarta', 'Bogor', 'Depok', 'Tangerang', 'Bekasi', 'Bandung', 'Cirebon', 'Semarang', 'Solo',
  'Surakarta', 'Yogyakarta', 'Jogja', 'Magelang', 'Salatiga', 'Kudus', 'Pekalongan', 'Tegal',
  'Purwokerto', 'Surabaya', 'Malang', 'Sidoarjo', 'Kediri', 'Jember', 'Madiun', 'Denpasar', 'Bali',
  'Medan', 'Padang', 'Pekanbaru', 'Palembang', 'Jambi', 'Lampung', 'Batam', 'Pontianak',
  'Balikpapan', 'Samarinda', 'Banjarmasin', 'Makassar', 'Manado', 'Kendari', 'Palu', 'Mataram',
  'Kupang', 'Ambon', 'Jayapura', 'Serang', 'Cilegon', 'Sukabumi', 'Tasikmalaya', 'Karawang',
];

const NEGATION_BEFORE = /\b(tidak|tak|ga|gak|nggak|ngga|enggak|tanpa|jangan|sudah punya|udah punya|sudah ada|udah ada|ga usah|gak usah|nggak usah)\b[^.,;!?]*$/;
const NEGATION_AFTER = /^[^.,;!?]*?\b(sudah ada|udah ada|sudah punya|udah punya|ga perlu|gak perlu|nggak perlu|tidak perlu|ga usah|gak usah)\b/;
const SHOP_HINT = /\b(toko online|checkout|keranjang|bayar online|payment gateway|ongkir|ongkos kirim|jualan online|e-?commerce)\b/;
const MULTIPAGE_HINT = /\b(beberapa halaman|banyak halaman|company profile|compro|profil perusahaan|halaman tentang|tentang kami)\b/;

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordRe = (kw) => new RegExp(`\\b${escapeRe(kw)}\\b`, 'i');

// "2,5" / "2.5" -> 2.5 ; "1.500.000" -> 1500000
function toNumber(raw) {
  if (/^\d{1,3}(\.\d{3})+$/.test(raw)) return Number(raw.replace(/\./g, ''));
  return Number(raw.replace(',', '.'));
}

function unitValue(n, unit) {
  if (/^(jt|juta)$/.test(unit)) return Math.round(n * 1_000_000);
  if (/^(rb|ribu|k)$/.test(unit)) return Math.round(n * 1_000);
  return Math.round(n);
}

export function parseBudget(text) {
  const t = text.toLowerCase();
  // Titik di antara angka (2.500.000) bukan akhir kalimat.
  const clauses = t.split(/(?<!\d)\.|\.(?!\d)|[\n;!?]/);
  // Utamakan kalimat yang memang membahas budget, bukan omzet atau harga jual.
  const scoped = clauses.find((c) => /\b(budget|bujet|dana|anggaran|kisaran|biaya|modal)\b/.test(c)) ?? t;
  const num = '(\\d+(?:[.,]\\d+)*)';
  const unit = '(jt|juta|rb|ribu|k)';

  const range = scoped.match(new RegExp(`${num}\\s*${unit}?\\s*(?:-|–|sampai|s\\/d|hingga|sd)\\s*${num}\\s*${unit}\\b`));
  if (range) {
    const u = range[2] ?? range[4];
    return { min: unitValue(toNumber(range[1]), u), max: unitValue(toNumber(range[3]), range[4]) };
  }
  const single = scoped.match(new RegExp(`${num}\\s*${unit}\\b`));
  if (single) {
    const v = unitValue(toNumber(single[1]), single[2]);
    return { min: v, max: v };
  }
  const rp = scoped.match(/rp\.?\s*(\d{1,3}(?:\.\d{3})+|\d+)/);
  if (rp) {
    const v = toNumber(rp[1]);
    return { min: v, max: v };
  }
  return null;
}

export function parseDeadline(text) {
  const t = text.toLowerCase();
  const before = t.match(/\bsebelum\s+([a-z0-9 ]{3,30}?)(?=[.,;!?\n]|$)/);
  if (before) return `sebelum ${before[1].trim()}`;
  const within = t.match(/\b(?:dalam|maksimal|max|paling lama|kurang dari)\s+(\d+)\s*(hari|minggu|bulan)\b/);
  if (within) return `dalam ${within[1]} ${within[2]}`;
  const next = t.match(/\b(minggu depan|bulan depan|akhir bulan|awal bulan)\b/);
  if (next) return next[1];
  if (/\b(secepatnya|asap|urgent|buru-buru|cepat)\b/.test(t)) return 'secepatnya';
  return '';
}

function findKeyword(text, keywords) {
  const clauses = text.split(/[.\n;!?]/);
  for (const clause of clauses) {
    const lower = clause.toLowerCase();
    for (const kw of keywords) {
      const m = wordRe(kw).exec(lower);
      if (!m) continue;
      const before = lower.slice(0, m.index);
      const after = lower.slice(m.index + m[0].length);
      if (NEGATION_BEFORE.test(before) || NEGATION_AFTER.test(after)) continue;
      return { keyword: kw, quote: clause.trim() };
    }
  }
  return null;
}

function parseBusinessType(text) {
  for (const [label, kws] of Object.entries(BUSINESS_TYPES)) {
    const hit = findKeyword(text, kws);
    if (hit) return label;
  }
  return '';
}

function parseCity(text) {
  for (const city of CITIES) if (wordRe(city).test(text)) return city === 'Jogja' ? 'Yogyakarta' : city;
  const m = text.match(/\b(?:di|daerah|kota)\s+([A-Z][a-z]{2,})/);
  return m ? m[1] : '';
}

const CAP_WORDS = "([A-Z][\\w'&-]*(?:\\s+(?:[A-Z][\\w'&-]*|&|di|de|van))*?)";
const STOP_AFTER_NAME = '(?=\\s+(?:di|yang|ini|itu|mau|kak|mas|mbak|pak|bu)\\b|[,.!?\\n]|$)';

function parseNames(text) {
  const contact =
    text.match(/\bnama saya\s+([A-Z][a-z]+)/) ??
    text.match(/\b(?:saya|aku)\s+([A-Z][a-z]+)(?=\s+dari\b|[,.!\n])/);
  const business =
    text.match(/["“]([^"”]{2,40})["”]/) ??
    text.match(new RegExp(`\\b(?:usaha|toko|bisnis|brand|warung|kedai|klinik|salon|bengkel|katering)\\s+(?:saya\\s+|kami\\s+|aku\\s+)?(?:namanya\\s+|bernama\\s+)?${CAP_WORDS}${STOP_AFTER_NAME}`)) ??
    text.match(new RegExp(`\\b(?:namanya|bernama|dari)\\s+${CAP_WORDS}${STOP_AFTER_NAME}`));
  return { contact: contact?.[1] ?? '', business: business?.[1]?.trim() ?? '' };
}

export function detectAddons(text, addons) {
  const found = [];
  for (const addon of addons) {
    if (addon.id === 'domain') {
      // Domain dan hosting dibutuhkan semua situs, kecuali klien sudah punya.
      const has = /\b(sudah|udah)\s+(punya|ada)\s+(domain|hosting)\b|\b(domain|hosting)(nya)?\s+(sudah|udah)\s+(punya|ada)\b/i.test(text);
      if (!has) found.push({ id: 'domain', quote: '' });
      continue;
    }
    const hit = findKeyword(text, addon.keywords);
    if (hit) found.push({ id: addon.id, quote: hit.quote });
  }
  return found;
}

export function suggestPackage(text, addonHits) {
  const t = text.toLowerCase();
  if (SHOP_HINT.test(t)) return 'shop';
  const heavy = addonHits.filter((a) => !['domain', 'whatsapp'].includes(a.id)).length;
  if (MULTIPAGE_HINT.test(t) || heavy >= 3) return 'company';
  return 'landing';
}

export function parseBrief(text, ratecard) {
  const addons = detectAddons(text, ratecard.addons);
  const { contact, business } = parseNames(text);
  return {
    contact,
    business,
    businessType: parseBusinessType(text),
    city: parseCity(text),
    budget: parseBudget(text),
    deadline: parseDeadline(text),
    packageId: suggestPackage(text, addons),
    addons,
  };
}
