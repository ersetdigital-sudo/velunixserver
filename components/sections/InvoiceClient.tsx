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
    <section className="relative overflow-hidden pt-28 pb-20 md:pt-36">
      <div className="glow" style={{ width: 420, height: 420, background: "#F5B700", top: "5%", left: -160, opacity: 0.14 }} />
      <div className="relative max-w-3xl mx-auto px-5">
        <p className="font-mono text-xs uppercase tracking-[.2em] text-gold">Lacak pesanan</p>
        <h1 className="mt-3 font-display h-sec font-semibold">
          Pesananmu sampai <span className="gold-text">mana?</span>
        </h1>
        <p className="mt-4 text-muted text-sm font-light max-w-lg">
          Masukkan kode invoice yang muncul setelah kamu memesan (berawalan VLX-). Status diambil langsung dari server.
        </p>

        <form onSubmit={submit} className="mt-8 flex flex-col sm:flex-row gap-3">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value.toUpperCase())}
            placeholder="VLX-XXXXXX"
            aria-label="Kode invoice"
            autoComplete="off"
            spellCheck={false}
            className="flex-1 bg-raise hairline rounded-xl px-4 py-3.5 text-sm font-mono tracking-wider outline-none transition focus:border-gold/60"
          />
          <button type="submit" disabled={loading} className="btn-gold font-semibold px-7 py-3.5 rounded-xl transition disabled:opacity-60">
            {loading ? "Mencari…" : "Cek Status"}
          </button>
        </form>

        <div className="mt-8" aria-live="polite">
          {result === undefined && !loading && (
            <div className="hairline rounded-3xl p-8 text-center bg-panel/70">
              <p className="font-display text-xl font-semibold">Belum ada yang dicek</p>
              <p className="mt-2 text-sm text-muted">Kode invoice ada di layar pembayaran setelah kamu memesan.</p>
              <Link href="/#game" className="btn-gold mt-6 inline-flex rounded-xl px-6 py-3 text-sm font-semibold">
                Mulai Top Up
              </Link>
            </div>
          )}

          {loading && <div className="hairline rounded-3xl p-8 text-center bg-panel/70 text-muted">Mencari pesanan…</div>}

          {!loading && result === null && (
            <div className="hairline rounded-3xl p-8 text-center bg-panel/70">
              <p className="font-display text-xl font-semibold">Kode tidak ketemu</p>
              <p className="mt-2 text-sm text-muted">
                Cek lagi kodenya ({query.trim().toUpperCase() || "—"}). Pastikan sesuai dengan yang tampil saat memesan.
              </p>
            </div>
          )}

          {!loading && result && (
            <div className="hairline rounded-3xl p-5 sm:p-7 bg-panel/80">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-[.2em] text-white/40">{result.service}</p>
                  <button type="button" onClick={() => copy(result.inv)} className="mt-1 font-mono text-lg text-gold hover:text-gold-bright transition text-left">
                    {result.inv}
                    <span className="ml-2 text-xs text-white/40">{copied ? "Tersalin ✓" : "Salin"}</span>
                  </button>
                </div>
                <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${STATUS[result.status].tone}`}>
                  {STATUS[result.status].label}
                </span>
              </div>

              <ol className="mt-6 space-y-4">
                {[
                  { title: "Pesanan dibuat", detail: formatDate(result.created), done: true },
                  {
                    title: result.status === "expired" ? "Pesanan dibatalkan" : "Pembayaran dicek admin",
                    detail: result.paidAt ? formatDate(result.paidAt) : "Pembayaran QRIS dicek manual",
                    done: result.status === "processing" || result.status === "success",
                  },
                  { title: "Pesanan selesai", detail: "Diteruskan ke penyedia setelah pembayaran terverifikasi", done: result.status === "success" },
                ].map((step, index) => (
                  <li key={step.title} className="flex gap-3">
                    <span
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${
                        step.done ? "border-gold bg-gold text-ink" : "border-white/20 text-white/40"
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

              <div className="mt-6 space-y-2.5 border-t border-white/5 pt-5 text-sm">
                {result.lines.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <span className="text-white/40">{label}</span>
                    <span className="text-white/85 text-right break-words">{value}</span>
                  </div>
                ))}
                <div className="flex justify-between gap-4">
                  <span className="text-white/40">Metode</span>
                  <span className="text-white/85">{result.method}</span>
                </div>
                {result.sn && (
                  <div className="flex justify-between gap-4">
                    <span className="text-white/40">SN / Token</span>
                    <span className="font-mono text-gold break-all text-right">{result.sn}</span>
                  </div>
                )}
                <div className="flex items-center justify-between gap-4 border-t border-white/5 pt-3">
                  <span className="text-white/40">Total</span>
                  <span className="font-display text-xl font-semibold gold-text">{rupiah(result.total)}</span>
                </div>
              </div>

              {result.status === "pending" && result.qris && (
                <div className="mt-6 rounded-2xl bg-white p-4 text-center">
                  <p className="text-xs font-semibold text-[#1C1C1C]">Belum bayar? Scan QRIS ini</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={result.qris} alt="Kode QRIS Velunixserver" width={220} height={220} className="mx-auto mt-2 h-auto w-[min(60vw,220px)]" />
                  <p className="mt-1 text-[11px] text-[#1C1C1C]/60">Nominal {rupiah(result.total)}</p>
                </div>
              )}

              {help && (
                <a
                  href={help}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex w-full items-center justify-center rounded-xl border border-white/10 py-3 text-sm font-semibold transition hover:border-white/30 hover:bg-white/[.04]"
                >
                  Tanya admin via WhatsApp {WA_DISPLAY && `(${WA_DISPLAY})`}
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
