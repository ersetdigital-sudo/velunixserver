/** Satu sumber untuk FAQ di halaman dan JSON-LD, supaya isinya selalu sama. */
export const FAQS = [
  {
    q: "Berapa lama pesanan diproses?",
    a: "Setelah kamu membayar dan menekan Saya Sudah Bayar, admin mengecek pembayaranmu, lalu pesanan diteruskan ke sistem. Biasanya cepat, tapi saat admin sedang sibuk atau operator gangguan bisa lebih lama. Cek statusnya kapan saja lewat kode invoice.",
  },
  {
    q: "Metode pembayaran apa saja yang tersedia?",
    a: "QRIS. Satu kode bisa dibayar dari e-wallet atau m-banking apa pun yang mendukung QRIS. Setelah membayar, tekan Saya Sudah Bayar dan simpan kode invoice-mu.",
  },
  {
    q: "Status pesanan saya belum berubah, bagaimana?",
    a: "Pembayaran dicek manual oleh admin. Kalau lebih dari 15 menit belum berubah, kirim kode invoice beserta bukti bayar lewat WhatsApp supaya dicek lebih cepat.",
  },
  {
    q: "Bagaimana jika User ID atau nomor tujuan salah?",
    a: "Pesanan yang sudah diproses ke tujuan yang salah tidak bisa ditarik kembali, jadi periksa lagi User ID, Zone ID, atau nomor HP sebelum membayar. Kalau pesanan belum diproses, segera hubungi admin dengan kode invoice.",
  },
  {
    q: "Apakah aman? Perlu login akun game?",
    a: "Tidak perlu login. Velunixserver tidak pernah meminta password atau kode OTP. Top up game hanya butuh User ID (dan Zone ID bila ada), sedangkan PPOB cukup nomor tujuan.",
  },
  {
    q: "Bagaimana jika waktu bayar habis atau transaksi gagal?",
    a: "Pesanan yang tidak dibayar sampai batas waktu otomatis dibatalkan, jadi buat pesanan baru. Kalau kamu sudah terlanjur membayar atau transaksi gagal, hubungi admin dengan kode invoice dan bukti bayar.",
  },
  {
    q: "Bagaimana cara mengecek pesanan?",
    a: "Buka menu Cek Invoice, masukkan kode invoice yang muncul setelah kamu memesan (berawalan VLX-), lalu status, rincian, dan total pesananmu tampil.",
  },
] as const;
