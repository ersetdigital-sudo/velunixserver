const rawUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://velunixserver.com";

export const site = {
  name: "Velunixserver",
  description:
    "Velunixserver adalah layanan top up game dan PPOB: Mobile Legends, Free Fire, PUBG Mobile, Call of Duty Mobile, Magic Chess Go Go, plus pulsa, paket data, e-wallet, token PLN, dan BPJS. Bayar lewat QRIS, status pesanan bisa dilacak.",
  url: rawUrl.replace(/\/+$/, ""),
  locale: "id_ID",
  themeColor: "#1C1C1C",
  ogImage: "/images/og-velunixserver.png",
} as const;
