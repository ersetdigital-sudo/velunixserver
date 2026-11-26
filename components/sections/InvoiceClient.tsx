"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { rupiah } from "@/lib/format";
import { WA_DISPLAY, waLink } from "@/lib/ppob";

type PublicStatus = "success" | "processing" | "pending" | "expired";

interface ApiOrder {
  inv: string;
  status: PublicStatus;
  service: string;
  product: string;
  lines: [string, string][];
  method: string;
  total: number;
  sn: string;
  created: number;
  paidAt?: number;
  qris: string | null;
}

const STATUS: Record<PublicStatus, { label: string; tone: string }> = {
  pending: { label: "Menunggu pembayaran", tone: "border-gold/50 bg-gold/10 text-gold" },
  processing: { label: "Dicek admin / diproses", tone: "border-sky-300/40 bg-sky-300/10 text-sky-200" },
  success: { label: "Selesai", tone: "border-emerald-300/40 bg-emerald-300/10 text-emerald-300" },
  expired: { label: "Dibatalkan", tone: "border-white/20 bg-white/5 text-white/55" },
};

async function fetchOrder(code: string): Promise<ApiOrder | null> {
  try {
    const response = await fetch(`/api/orders/${encodeURIComponent(code)}`, { cache: "no-store" });
    return response.ok ? ((await response.json()) as ApiOrder) : null;
  } catch {
    return null;
  }
}

function formatDate(value: number) {
  return new Date(value).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function InvoiceClient() {
  const params = useSearchParams();
  const initial = (params.get("id") ?? "").trim().toUpperCase();
  const [query, setQuery] = useState(initial);
  const [result, setResult] = useState<ApiOrder | null | undefined>(undefined);
  const [loading, setLoading] = useState(!!initial);
  const [copied, setCopied] = useState(false);

  // Pencarian otomatis dari ?id= di URL; state baru diisi setelah fetch selesai.
  useEffect(() => {
    if (!initial) return;
    let active = true;
    void fetchOrder(initial).then((data) => {
      if (!active) return;
      setResult(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [initial]);

  const lookup = async (code: string) => {
    setLoading(true);
    setResult(await fetchOrder(code));
    setLoading(false);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const code = query.trim().toUpperCase();
    if (!code) return;
    setQuery(code);
    window.history.replaceState(null, "", `/invoice/?id=${encodeURIComponent(code)}`);
    void lookup(code);
  };

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard tidak tersedia */
    }
  };

  const help = result ? waLink(`Halo admin Velunixserver, saya ingin cek pesanan ${result.inv}.`) : waLink();

  return (
    <section className="relative overflow-hidden pb-24 pt-28 md:pt-36">
      <div className="glow" style={{ width: 420, height: 420, background: "#F5B700", top: "5%", left: -160, opacity: 0.14 }} />
      <div className="relative mx-auto max-w-5xl px-4 sm:px-5">
        <p className="font-mono text-xs uppercase tracking-[.2em] text-gold">Lacak pesanan</p>
        <h1 className="mt-3 font-display h-sec font-semibold">
          Pesananmu sampai <span className="gold-text">mana?</span>
        </h1>
        <p className="mt-4 max-w-lg text-sm font-light text-muted">
          Masukkan kode invoice yang muncul setelah kamu memesan (berawalan VLX-). Status diambil langsung dari server.
        </p>

        <form onSubmit={submit} className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value.toUpperCase())}
            placeholder="VLX-XXXXXX"
            aria-label="Kode invoice"
            autoComplete="off"
            spellCheck={false}
            className="flex-1 rounded-2xl bg-raise/70 px-4 py-3.5 font-mono text-sm tracking-wider outline-none ring-1 ring-white/10 transition focus:bg-raise focus:ring-2 focus:ring-gold/70"
          />
          <button type="submit" disabled={loading} className="btn-pay rounded-2xl px-7 py-3.5 font-semibold transition disabled:opacity-60">
            {loading ? "Mencari…" : "Cek Status"}
          </button>
        </form>

        <div className="mt-8" aria-live="polite">
          {result === undefined && !loading && (
            <div className="max-w-2xl rounded-3xl border border-white/10 bg-panel/70 p-8 text-center">
              <p className="font-display text-xl font-semibold">Belum ada yang dicek</p>
              <p className="mt-2 text-sm text-muted">Kode invoice ada di layar pembayaran setelah kamu memesan.</p>
              <Link href="/#game" className="btn-pay mt-6 inline-flex rounded-2xl px-6 py-3 text-sm font-semibold">
                Mulai Top Up
              </Link>
            </div>
          )}

          {loading && <div className="max-w-2xl rounded-3xl border border-white/10 bg-panel/70 p-8 text-center text-muted">Mencari pesanan…</div>}

          {!loading && result === null && (
            <div className="max-w-2xl rounded-3xl border border-white/10 bg-panel/70 p-8 text-center">
              <p className="font-display text-xl font-semibold">Kode tidak ketemu</p>
              <p className="mt-2 text-sm text-muted">
                Cek lagi kodenya ({query.trim().toUpperCase() || "—"}). Pastikan sesuai dengan yang tampil saat memesan.
              </p>
            </div>
          )}

          {!loading && result && (
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              {/* ---------------------------- status & rincian ---------------------------- */}
              <div className="min-w-0 rounded-3xl border border-white/10 bg-panel/80 p-5 sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-[.2em] text-white/40">{result.service}</p>
                    <button type="button" onClick={() => copy(result.inv)} className="mt-1 text-left font-mono text-lg text-gold transition hover:text-gold-bright">
                      {result.inv}
                      <span className="ml-2 text-xs text-white/40">{copied ? "Tersalin ✓" : "Salin"}</span>
                    </button>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${STATUS[result.status].tone}`}>
                    {STATUS[result.status].label}
                  </span>
                </div>

                <ol className="mt-7 space-y-0">
                  {[
                    { title: "Pesanan dibuat", detail: formatDate(result.created), done: true },
                    {
                      title: result.status === "expired" ? "Pesanan dibatalkan" : "Pembayaran dicek admin",
                      detail: result.paidAt ? formatDate(result.paidAt) : "Pembayaran QRIS dicek manual",
                      done: result.status === "processing" || result.status === "success",
                    },
                    { title: "Pesanan selesai", detail: "Diteruskan ke penyedia setelah pembayaran terverifikasi", done: result.status === "success" },
                  ].map((step, index, all) => (
                    <li key={step.title} className="relative flex gap-4 pb-6 last:pb-0">
                      {index < all.length - 1 && (
                        <span className={`absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-px ${step.done ? "bg-gold/60" : "bg-white/10"}`} />
                      )}
                      <span
                        className={`relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          step.done ? "bg-gold text-ink" : "bg-ink text-white/45 ring-1 ring-white/20"
                        }`}
                      >
                        {step.done ? "✓" : index + 1}
                      </span>
                      <div>
                        <p className={`text-sm font-semibold ${step.done ? "text-white" : "text-white/55"}`}>{step.title}</p>
                        <p className="text-xs text-muted">{step.detail}</p>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="dash mt-6" />
                <dl className="mt-5 space-y-3 text-sm">
                  {result.lines.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4">
                      <dt className="text-white/40">{label}</dt>
                      <dd className="min-w-0 break-words text-right text-white/85">{value}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-4">
                    <dt className="text-white/40">Metode</dt>
                    <dd className="text-white/85">{result.method}</dd>
                  </div>
                  {result.sn && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-white/40">SN / Token</dt>
                      <dd className="break-all text-right font-mono text-gold">{result.sn}</dd>
                    </div>
                  )}
                  <div className="flex items-end justify-between gap-4 border-t border-white/5 pt-4">
                    <dt className="text-white/40">Total</dt>
                    <dd className="font-display text-2xl font-semibold tabular-nums gold-text">{rupiah(result.total)}</dd>
                  </div>
                </dl>
              </div>

              {/* ---------------------------- kolom kanan ---------------------------- */}
              <div className="min-w-0 space-y-5 lg:sticky lg:top-24">
                {result.status === "pending" && result.qris && (
                  <div className="rounded-3xl bg-white p-5 text-center shadow-[0_24px_60px_-28px_rgba(0,0,0,.9)]">
                    <p className="text-sm font-semibold text-[#1C1C1C]">Belum bayar? Scan QRIS ini</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={result.qris} alt="Kode QRIS Velunixserver" width={240} height={240} className="mx-auto mt-3 h-auto w-[min(64vw,240px)]" />
                    <p className="mt-2 text-xs tabular-nums text-[#1C1C1C]/60">Nominal {rupiah(result.total)}</p>
                  </div>
                )}

                <div className="rounded-3xl border border-white/10 bg-panel/70 p-5">
                  <p className="text-sm font-semibold">Butuh bantuan?</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Kirim kode invoice ke admin kalau status belum berubah setelah kamu membayar.
                  </p>
                  {help && (
                    <a
                      href={help}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 flex w-full items-center justify-center rounded-2xl border border-white/10 py-3 text-sm font-semibold transition hover:border-gold/50 hover:bg-white/[.04]"
                    >
                      Tanya admin via WhatsApp {WA_DISPLAY && `(${WA_DISPLAY})`}
                    </a>
                  )}
                </div>

                <Link
                  href="/#game"
                  className="flex w-full items-center justify-center rounded-2xl border border-white/10 py-3 text-sm font-semibold text-white/70 transition hover:text-white"
                >
                  Pesan lagi
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
