import Link from "next/link";
import { rupiah } from "@/lib/format";

interface HeroProps {
  games: number;
  ppob: number;
  products: number;
  from: number;
}

export function Hero({ games, ppob, products, from }: HeroProps) {
  return (
    <section id="top" className="relative overflow-hidden pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-48 md:pb-32">
      <div className="absolute inset-0 grid-bg [mask-image:radial-gradient(ellipse_at_50%_0%,black,transparent_72%)]" aria-hidden="true" />
      <div className="glow" style={{ width: 520, height: 520, background: "#F5B700", top: -200, left: -140, opacity: 0.22 }} />
      <div className="glow" style={{ width: 420, height: 420, background: "#FFF8E6", top: -100, right: -160, opacity: 0.1 }} />

      <div className="relative max-w-6xl mx-auto px-5">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-panel px-3.5 py-1.5 text-xs text-muted">
              <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-[#34D399]" />
              Pesan kapan saja — bayar lewat QRIS
            </span>

            <h1 className="mt-6 font-display text-[2.5rem] sm:text-6xl lg:text-[4.2rem] font-extrabold leading-[1.06]">
              Top up game &amp; PPOB <span className="gold-text">cepat, jelas,</span> satu tempat.
            </h1>

            <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-muted">
              Velunixserver melayani top up Mobile Legends, Free Fire, PUBG Mobile, Call of Duty Mobile, dan Magic Chess Go Go,
              plus pulsa, paket data, e-wallet, token PLN, dan BPJS. Harga tampil di awal, bayar satu QRIS, lalu lacak pesananmu
              pakai kode invoice.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#game" className="btn-gold inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-semibold">
                Mulai Top Up
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </a>
              <Link href="/invoice/" className="inline-flex items-center rounded-xl px-6 py-3.5 font-semibold border border-white/10 transition hover:border-white/30 hover:bg-white/[.04]">
                Cek Invoice
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3.5">
            <div className="card col-span-2 p-5">
              <p className="text-xs uppercase tracking-widest text-muted">Layanan tersedia</p>
              <p className="font-mono mt-2 text-4xl font-bold text-fg">
                {games + ppob}
                <span className="ml-2 text-base font-medium text-muted">
                  {games} game · {ppob} PPOB
                </span>
              </p>
              <p className="mt-1 text-xs text-muted">{products} pilihan nominal siap dipesan</p>
            </div>
            <div className="card p-5">
              <p className="text-xs uppercase tracking-widest text-muted">Mulai dari</p>
              <p className="font-mono mt-2 text-2xl font-bold text-fg">{from ? rupiah(from) : "—"}</p>
            </div>
            <div className="card p-5">
              <p className="text-xs uppercase tracking-widest text-muted">Pembayaran</p>
              <p className="mt-2 flex items-center gap-2 text-lg font-bold text-fg">
                <span className="pulse-dot h-2 w-2 rounded-full bg-[#34D399]" /> QRIS
              </p>
              <p className="mt-1 text-xs text-muted">Dicek admin</p>
            </div>
          </div>
        </div>

        <ul className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <li className="card p-5">
            <h2 className="text-base font-bold">Harga di Awal</h2>
            <p className="mt-1.5 text-sm text-muted">Nominal dan harga tampil sebelum kamu bayar, tanpa biaya tersembunyi.</p>
          </li>
          <li className="card p-5">
            <h2 className="text-base font-bold">Satu QRIS</h2>
            <p className="mt-1.5 text-sm text-muted">Bayar dari e-wallet atau m-banking apa pun yang mendukung QRIS.</p>
          </li>
          <li className="card p-5">
            <h2 className="text-base font-bold">Tanpa Login Akun</h2>
            <p className="mt-1.5 text-sm text-muted">Cukup User ID atau nomor tujuan. Kami tidak pernah meminta password atau OTP.</p>
          </li>
          <li className="card p-5">
            <h2 className="text-base font-bold">Bisa Dilacak</h2>
            <p className="mt-1.5 text-sm text-muted">Setiap pesanan punya kode invoice untuk cek statusnya kapan saja.</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
