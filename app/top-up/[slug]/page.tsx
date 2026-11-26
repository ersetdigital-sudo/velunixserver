import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { OrderForm } from "@/components/sections/OrderForm";
import { Breadcrumb, breadcrumbJsonLd } from "@/components/ui/Breadcrumb";
import { rupiah } from "@/lib/format";
import { GAME_META, ICON_PATHS, PPOB_META, isPpob } from "@/lib/ppob";
import { site } from "@/lib/site";
import { getService, getStorefront, pickQris } from "@/lib/storefront";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { service } = await getService(slug);
  if (!service) return { title: "Layanan tidak ditemukan" };

  const ppob = service.kind === "ppob";
  const title = ppob ? `${service.name} Murah — Bayar QRIS` : `Top Up ${service.name} Murah & Cepat`;
  const description = ppob
    ? `Pesan ${service.name} di Velunixserver mulai ${rupiah(service.from)}. Harga tampil di awal, bayar lewat QRIS, status bisa dilacak.`
    : `Top up ${service.name} di Velunixserver mulai ${rupiah(service.from)}. Tanpa login akun, bayar lewat QRIS, status bisa dilacak.`;

  return {
    title,
    description,
    openGraph: {
      title: `${title} | Velunixserver`,
      description,
      url: `${site.url}/top-up/${slug}`,
      images: [{ url: site.ogImage, width: 1200, height: 630, alt: `${service.name} di Velunixserver` }],
    },
    alternates: { canonical: `/top-up/${slug}` },
  };
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export default async function TopUpPage({ params }: PageProps) {
  const { slug } = await params;
  const { service, brand, methods } = await getService(slug);
  if (!service) notFound();
  const store = await getStorefront();

  const qris = pickQris(methods);
  const ppob = service.kind === "ppob" && isPpob(service.slug);
  const gameMeta = GAME_META[service.slug];
  const ppobMeta = ppob ? PPOB_META[service.slug as keyof typeof PPOB_META] : null;

  const crumbs = [
    { label: "Home", href: "/" },
    { label: ppob ? "PPOB" : "Top Up", href: ppob ? "/#ppob" : "/#game" },
    { label: service.name },
  ];

  const bullets = ppob
    ? [
        "Harga dan nominal tampil sebelum kamu membayar",
        "Bayar satu QRIS dari e-wallet atau m-banking apa pun",
        "Status pesanan bisa dilacak pakai kode invoice",
      ]
    : [
        "Cukup User ID, tanpa password atau kode OTP",
        "Bayar satu QRIS dari e-wallet atau m-banking apa pun",
        "Status pesanan bisa dilacak pakai kode invoice",
      ];

  const others = [...store.games, ...store.ppob].filter((item) => item.slug !== service.slug);

  const aside = (
    <div key="service-card" className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#2b2b2b] via-[#232323] to-[#1d1d1d] p-5 lg:p-7">
      <div className="glow" style={{ width: 260, height: 260, background: "#F5B700", top: -120, right: -90, opacity: 0.2 }} />
      <div className="relative flex items-center gap-4 lg:flex-col lg:items-start lg:gap-6">
        <div className="grid min-h-16 min-w-16 shrink-0 place-items-center rounded-2xl bg-ink/70 px-4 ring-1 ring-gold/30 lg:min-h-20 lg:min-w-20">
          {gameMeta ? (
            <Image
              src={gameMeta.logo}
              alt={`Logo ${service.name}`}
              width={gameMeta.width}
              height={gameMeta.height}
              className="h-auto max-h-10 w-auto max-w-[116px] object-contain lg:max-h-12"
              sizes="120px"
            />
          ) : (
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#F5B700"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              dangerouslySetInnerHTML={{ __html: ICON_PATHS[ppobMeta?.icon ?? "wallet"] }}
            />
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] uppercase tracking-[.25em] text-white/40">{ppob ? "PPOB" : "Top Up Game"}</p>
          <h1 className="mt-1.5 font-display text-2xl font-semibold leading-tight sm:text-3xl lg:text-4xl">{service.name}</h1>
          <p className="mt-1.5 text-sm text-muted">
            Mulai <span className="font-semibold tabular-nums text-gold">{rupiah(service.from)}</span>
            <span className="mx-1.5 text-white/20">·</span>
            {service.items.length} pilihan
          </p>
        </div>
      </div>

      <p className="relative mt-5 hidden text-sm font-light leading-relaxed text-muted lg:block">
        {ppobMeta ? ppobMeta.desc : `Isi User ID${service.inputs[1] ? " dan Zone ID" : ""}, pilih paket, lalu bayar. Pesananmu langsung tercatat.`}
      </p>

      <ul className="relative mt-5 hidden space-y-3 text-sm text-white/65 lg:block">
        {bullets.map((text) => (
          <li key={text} className="flex gap-3">
            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
              <CheckIcon />
            </span>
            {text}
          </li>
        ))}
      </ul>

      <div className="relative mt-4 flex flex-wrap gap-2 lg:hidden">
        {["Bayar QRIS", ppob ? "Harga di awal" : "Tanpa login", "Bisa dilacak"].map((chip) => (
          <span key={chip} className="rounded-full bg-white/[.06] px-3 py-1 text-[11px] text-white/60 ring-1 ring-white/10">
            {chip}
          </span>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="relative overflow-hidden pb-32 pt-24 md:pt-32 lg:pb-20">
          <div className="glow" style={{ width: 460, height: 460, background: "#F5B700", top: "6%", left: -160, opacity: 0.13 }} />
          <div className="glow" style={{ width: 380, height: 380, background: "#C99700", top: "40%", right: -160, opacity: 0.08 }} />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-5">
            <Breadcrumb items={crumbs} className="mb-5" />
            <OrderForm
              service={service}
              brandSlug={brand?.slug ?? ""}
              qrisMethodId={qris?.id ?? null}
              qrisUrl={brand?.qris_image_url ?? null}
              aside={aside}
            />
          </div>
        </section>

        {others.length > 0 && (
          <section className="border-t border-white/5 py-12 lg:pb-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-5">
              <h2 className="font-display text-xl font-semibold">Layanan lainnya</h2>
              <p className="mt-1 text-sm text-muted">Game dan PPOB lain dengan cara bayar yang sama.</p>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {others.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/top-up/${item.slug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-panel px-4 py-2.5 text-sm font-medium text-white/75 ring-1 ring-white/10 transition hover:text-white hover:ring-gold/50"
                  >
                    {item.name}
                    <span className="text-[11px] tabular-nums text-gold">{rupiah(item.from)}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs)) }} />
    </>
  );
}
