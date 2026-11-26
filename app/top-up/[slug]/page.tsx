import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/sections/Header";
import { Footer } from "@/components/sections/Footer";
import { OrderForm } from "@/components/sections/OrderForm";
import { Breadcrumb, breadcrumbJsonLd } from "@/components/ui/Breadcrumb";
import { rupiah } from "@/lib/format";
import { GAME_META, PPOB_META, isPpob } from "@/lib/ppob";
import { site } from "@/lib/site";
import { getService, pickQris } from "@/lib/storefront";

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

export default async function TopUpPage({ params }: PageProps) {
  const { slug } = await params;
  const { service, brand, methods } = await getService(slug);
  if (!service) notFound();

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

  return (
    <>
      <Header />
      <main className="flex-1">
        <section className="relative overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24">
          <div className="glow" style={{ width: 420, height: 420, background: "#F5B700", top: "10%", left: -140, opacity: 0.16 }} />
          <div className="relative max-w-5xl mx-auto px-5 grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-16 items-start">
            <div className="min-w-0">
              <Breadcrumb items={crumbs} className="mb-4" />
              <p className="text-[11px] tracking-[.25em] uppercase text-white/40">{ppob ? "PPOB" : "Top Up"}</p>
              <h1 className="mt-3 font-display h-sec font-semibold">
                {service.name}
                <br />
                <span className="gold-text">Mulai {rupiah(service.from)}</span>
              </h1>
              <p className="mt-5 text-muted text-sm font-light max-w-sm">
                {ppobMeta ? ppobMeta.desc : `${service.items.length} pilihan nominal. Isi User ID${service.inputs[1] ? " dan Zone ID" : ""}, pilih paket, lalu bayar.`}
              </p>
              <ul className="mt-8 space-y-3 text-sm text-white/60">
                {bullets.map((text) => (
                  <li key={text} className="flex gap-3">
                    <span className="text-gold shrink-0">✓</span> {text}
                  </li>
                ))}
              </ul>

              {gameMeta && (
                <div className="mt-8 hidden lg:block">
                  <div className="logo-wrap !h-auto justify-start">
                    <Image
                      src={gameMeta.logo}
                      alt={`Logo ${service.name}`}
                      width={gameMeta.width}
                      height={gameMeta.height}
                      className="w-auto h-auto"
                      sizes="120px"
                    />
                  </div>
                </div>
              )}
            </div>

            <OrderForm
              service={service}
              brandSlug={brand?.slug ?? ""}
              qrisMethodId={qris?.id ?? null}
              qrisUrl={brand?.qris_image_url ?? null}
            />
          </div>
        </section>

        <section className="sect relative overflow-hidden border-t border-white/5">
          <div className="max-w-4xl mx-auto px-5 text-center relative">
            <div
              className="glow"
              style={{ width: 400, height: 400, background: "#F5B700", top: -120, left: "50%", transform: "translateX(-50%)", opacity: 0.16 }}
            />
            <h2 className="relative font-display h-cta font-semibold leading-tight">
              Butuh <span className="gold-text">layanan lain</span>?
            </h2>
            <p className="relative mt-5 text-muted font-light">Game dan PPOB lainnya tersedia dengan cara bayar yang sama.</p>
            <Link href="/#game" className="relative inline-block mt-8 btn-gold font-semibold px-8 py-3.5 rounded-full transition">
              Lihat Semua Layanan
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(crumbs)) }} />
    </>
  );
}
