# Velunixserver

Toko top up game dan PPOB (pulsa, paket data, e-wallet, token PLN, BPJS) dengan tampilan gelap + emas.
Dibangun dengan Next.js (App Router) + TypeScript + Tailwind CSS v4.

## Struktur

```
app/
  page.tsx              beranda (hero, game, PPOB, cara order, FAQ)
  top-up/[slug]/        halaman pesan satu layanan (game atau PPOB)
  invoice/              cek status pesanan lewat kode invoice
  api/orders/[invoice]/ data publik status pesanan
  admin/                dashboard admin (modul bersama)
components/             sections/, checkout/, ui/
lib/                    db/ (Supabase), storefront, ppob (operator & WhatsApp), format, faq, site
modules/admin/          modul admin mandiri (lihat modules/admin/README.md)
```

## Menjalankan

1. Salin `.env.example` menjadi `.env.local`, isi nilainya.
2. `npm install`
3. `npm run dev`

## Data

Katalog (layanan, nominal, harga), pesanan, QRIS, dan akun admin ada di Supabase bersama untuk semua brand.
Brand dipilih lewat env `BRAND_SLUG`. Schema dan migrasi dikelola di repo master, jangan dijalankan dari repo ini.

- Game dan PPOB sama-sama layanan di tabel `services`; nominalnya di `products`.
- Produk PPOB bernama `"<penyedia> · <item>"` (mis. `Telkomsel · Pulsa 5rb`), game cukup nama item.
- Pesanan dibuat lewat RPC `create_order`; status diubah admin dari dashboard `/admin`.
- QRIS diunggah di admin, menu Pengaturan.
