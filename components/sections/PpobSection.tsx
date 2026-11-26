import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { rupiah } from "@/lib/format";
import { ICON_PATHS, PPOB_META, isPpob } from "@/lib/ppob";
import type { StoreService } from "@/lib/storefront";

interface PpobSectionProps {
  services: StoreService[];
}

export function PpobSection({ services }: PpobSectionProps) {
  if (services.length === 0) return null;

  return (
    <section id="ppob" className="relative sect border-t border-white/10">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[.2em] text-gold">02 — PPOB</p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold">Pulsa, data, e-wallet &amp; tagihan</h2>
          <p className="mt-4 text-muted">
            Kebutuhan harian selain game. Isi nomor tujuan, pilih nominal, bayar satu QRIS yang sama.
          </p>
        </Reveal>

        <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {services.map((service, i) => {
            const meta = isPpob(service.slug) ? PPOB_META[service.slug] : null;
            return (
              <Reveal as="article" key={service.slug} delay={i * 60} className="card p-5 flex flex-col">
                <div className="flex items-center justify-between gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-panel text-gold">
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{ __html: ICON_PATHS[meta?.icon ?? "wallet"] }}
                    />
                  </span>
                  <span className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-muted">
                    {service.providers.length > 1 ? `${service.providers.length} pilihan` : "PPOB"}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-bold">{service.name}</h3>
                <p className="mt-1 text-sm text-muted">{meta?.desc}</p>
                <p className="mt-3 font-mono text-xs text-gold">Mulai {rupiah(service.from)}</p>
                <Link
                  href={`/top-up/${service.slug}/`}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 btn-gold font-semibold text-sm"
                >
                  Pesan {service.name}
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
