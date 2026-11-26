import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";

export function CTASection() {
  return (
    <section className="sect border-t border-white/10">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="card relative overflow-hidden p-6 sm:p-8 md:p-14 text-center">
          <div className="absolute inset-0 grid-bg opacity-60" aria-hidden="true" />
          <div className="glow" style={{ width: 420, height: 420, background: "#F5B700", bottom: -220, left: "50%", transform: "translateX(-50%)", opacity: 0.3 }} />
          <div className="relative">
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold">Siap top up sekarang?</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">
              Pilih layanan, isi tujuan, dan scan QRIS. Simpan kode invoice-mu, lalu pantau statusnya kapan saja.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/#game" className="btn-gold inline-flex items-center rounded-xl px-7 py-3.5 font-semibold">
                Top Up Sekarang
              </Link>
              <Link href="/invoice/" className="inline-flex items-center rounded-xl px-7 py-3.5 font-semibold border border-white/10 transition hover:border-white/30 hover:bg-white/[.04]">
                Cek Invoice
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
