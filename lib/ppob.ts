/**
 * Pengetahuan layanan yang tidak ada di database: jenis layanan, deteksi operator,
 * dan nomor WhatsApp CS. Harga, nominal, dan nama produk selalu dari database.
 */

export const PPOB_SLUGS = ["pulsa", "paket-data", "e-wallet", "pln", "bpjs"] as const;
export type PpobSlug = (typeof PPOB_SLUGS)[number];

export function isPpob(slug: string): slug is PpobSlug {
  return (PPOB_SLUGS as readonly string[]).includes(slug);
}

/** Pulsa dan paket data: operator ditebak dari nomor HP. */
export function isAutoOperator(slug: string): boolean {
  return slug === "pulsa" || slug === "paket-data";
}

/** Layanan yang tujuannya nomor HP. */
export function isPhoneService(slug: string): boolean {
  return slug === "pulsa" || slug === "paket-data" || slug === "e-wallet";
}

export const PPOB_META: Record<PpobSlug, { desc: string; icon: string; target: string; tip: string }> = {
  pulsa: {
    desc: "Isi pulsa semua operator, dari Rp5.000 sampai Rp1 juta.",
    icon: "pulsa",
    target: "Nomor HP",
    tip: "Operator terdeteksi otomatis dari nomor HP.",
  },
  "paket-data": {
    desc: "Kuota internet harian sampai bulanan, paket tiap operator.",
    icon: "data",
    target: "Nomor HP",
    tip: "Paket yang tampil menyesuaikan operator nomor HP kamu.",
  },
  "e-wallet": {
    desc: "Top up DANA, OVO, GoPay, ShopeePay, dan LinkAja.",
    icon: "wallet",
    target: "Nomor HP terdaftar",
    tip: "Pilih dompet digital, lalu masukkan nomor yang terdaftar di aplikasinya.",
  },
  pln: {
    desc: "Token listrik prabayar, dari Rp20.000 sampai Rp1 juta.",
    icon: "bolt",
    target: "Nomor meter / ID pelanggan",
    tip: "Cek nomor meter di kWh meter atau struk token sebelumnya.",
  },
  bpjs: {
    desc: "Iuran BPJS Kesehatan per kelas, bisa bayar beberapa bulan sekaligus.",
    icon: "shield",
    target: "Nomor VA keluarga",
    tip: "Nomor VA keluarga tertera di kartu atau aplikasi JKN.",
  },
};

export const ICON_PATHS: Record<string, string> = {
  pulsa: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
  data: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.8 16a5 5 0 0 1 6.4 0"/><circle cx="12" cy="19.2" r="1" fill="currentColor"/>',
  wallet: '<rect x="2.5" y="5.5" width="19" height="14" rx="3"/><path d="M2.5 9.5h19M16.5 14.5h2"/>',
  bolt: '<path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/>',
  shield:
    '<path d="M12 2.8 4.5 5.6v5.8c0 4.6 3.1 8.3 7.5 9.8 4.4-1.5 7.5-5.2 7.5-9.8V5.6z"/><path d="m8.8 12 2.3 2.3 4.2-4.6"/>',
};

export type GameMeta = {
  logo: string;
  width: number;
  height: number;
  fill?: boolean;
  unit: string;
};

/** Logo dan satuan tiap game. Slug harus sama dengan slug layanan di database. */
export const GAME_META: Record<string, GameMeta> = {
  "pubg-mobile": {
    logo: "/images/2152abaf-2c67-44a4-aa81-b8cfee21fb8c.png",
    width: 512,
    height: 380,
    unit: "UC",
  },
  "mobile-legends": { logo: "/images/mlbb.svg", width: 120, height: 120, fill: true, unit: "Diamond" },
  "free-fire": {
    logo: "/images/8b9500ef-e94d-484d-b247-3f975ef0f35a.png",
    width: 616,
    height: 90,
    fill: true,
    unit: "Diamond",
  },
  "magic-chess-go-go": {
    logo: "/images/9a74910c-df0a-435b-a592-ab4be4fe33ac.png",
    width: 154,
    height: 62,
    fill: true,
    unit: "Diamond",
  },
  "call-of-duty-mobile": {
    logo: "/images/5b821f40-5788-45dc-84c4-c4f4433e7314.webp",
    width: 445,
    height: 227,
    fill: true,
    unit: "CP",
  },
};

/* ------------------------------ operator seluler ------------------------------ */

/** Nama operator harus sama persis dengan awalan nama produk di database ("Telkomsel · Pulsa 5rb"). */
const OPERATORS: [string, string[]][] = [
  ["Telkomsel", ["0811", "0812", "0813", "0821", "0822", "0823", "0851", "0852", "0853"]],
  ["Indosat", ["0814", "0815", "0816", "0855", "0856", "0857", "0858"]],
  ["XL", ["0817", "0818", "0819", "0859", "0877", "0878"]],
  ["Axis", ["0831", "0832", "0833", "0838"]],
  ["Tri", ["0895", "0896", "0897", "0898", "0899"]],
  ["Smartfren", ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"]],
];

/** `+62 812-3456-7890` / `6281234567890` / `81234567890` -> `081234567890`. */
export function normalizePhone(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  if (digits.startsWith("62")) digits = `0${digits.slice(2)}`;
  else if (digits.startsWith("8")) digits = `0${digits}`;
  return digits;
}

export function detectOperator(raw: string): string | null {
  const number = normalizePhone(raw);
  if (number.length < 4) return null;
  const prefix = number.slice(0, 4);
  return OPERATORS.find(([, prefixes]) => prefixes.includes(prefix))?.[0] ?? null;
}

/* ------------------------------ WhatsApp CS ------------------------------ */

const WA_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, "");

export const WA_DISPLAY = WA_NUMBER.startsWith("62") ? `0${WA_NUMBER.slice(2)}` : WA_NUMBER;

/** Tautan WhatsApp CS, atau `null` bila nomornya belum diisi di env. */
export function waLink(message?: string): string | null {
  if (!WA_NUMBER) return null;
  return `https://wa.me/${WA_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
