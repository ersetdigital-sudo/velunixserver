"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { rupiah } from "@/lib/format";
import { waLink } from "@/lib/ppob";

export interface CheckoutOrder {
  /** Kode invoice dari database, mis. VLX-AB12CD. */
  ref: string;
  total: number;
  /** Batas bayar (ms epoch) dari database. */
  expiresAt: number;
  lines: [string, string][];
}

interface CheckoutOverlayProps {
  order: CheckoutOrder;
  qrisUrl: string | null;
  onClose: () => void;
}

type Step = "pay" | "verify" | "expired";

function secondsUntil(target: number) {
  return Math.max(0, Math.ceil((target - Date.now()) / 1000));
}

export function CheckoutOverlay({ order, qrisUrl, onClose }: CheckoutOverlayProps) {
  const [step, setStep] = useState<Step>(() => (secondsUntil(order.expiresAt) > 0 ? "pay" : "expired"));
  const [secondsLeft, setSecondsLeft] = useState(() => secondsUntil(order.expiresAt));
  const [copied, setCopied] = useState(false);

  // Lama bayar penuh = sisa waktu saat overlay dibuka; dipakai untuk lingkaran dan bar timer.
  const [duration] = useState(() => Math.max(1, secondsUntil(order.expiresAt)));

  useEffect(() => {
    if (step !== "pay") return;
    const timer = window.setInterval(() => {
      const next = secondsUntil(order.expiresAt);
      setSecondsLeft(next);
      if (next <= 0) setStep("expired");
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, order.expiresAt]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && step !== "pay") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [step, onClose]);

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(order.ref);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard tidak tersedia */
    }
  };

  const RING_C = 119.4;
  const fraction = Math.min(1, secondsLeft / duration);
  const ringOffset = RING_C * (1 - fraction);
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const low = secondsLeft <= 60;
  const proof = waLink(`Halo admin Velunixserver, saya sudah bayar QRIS untuk invoice ${order.ref}.`);

  const closeButton = (
    <button
      type="button"
      onClick={onClose}
      aria-label="Tutup"
      className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-white/[.06] text-xl leading-none text-white/60 ring-1 ring-white/10 transition hover:bg-white/10 hover:text-white md:right-5 md:top-5"
    >
      ×
    </button>
  );

  return (
    <div id="pay" className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Pembayaran Velunixserver">
      <div className="absolute inset-0 bg-[rgba(10,10,10,.84)] backdrop-blur-[14px]" onClick={step === "pay" ? undefined : onClose} />
      <div className="relative h-full overflow-y-auto">
        <div className="flex min-h-full items-end justify-center md:items-center md:p-6">
          <div
            className={`pay-card relative overflow-clip rounded-t-[28px] md:rounded-[28px] ${
              step === "pay" ? "md:max-w-[940px]" : "md:max-w-[480px]"
            }`}
          >
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-white/20 md:hidden" />

            {step === "pay" && (
              <div className="relative grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:grid-rows-[1fr_auto]">
                {closeButton}

                {/* ============================ panel QR ============================ */}
                <div className="relative bg-gradient-to-b from-[#2d2d2d] to-[#222] px-5 pb-6 pt-5 md:row-span-2 md:border-r md:border-white/[.07] md:px-8 md:py-8">
                  <p className="text-[10px] uppercase tracking-[.25em] text-white/40">Pembayaran</p>
                  <h3 className="mt-1 font-display text-2xl font-semibold">Scan QRIS</h3>

                  <div className="mt-5 rounded-2xl bg-black/25 px-4 py-3 ring-1 ring-white/[.07]">
                    <div className="flex items-center gap-3">
                      <svg className="timer-ring h-[46px] w-[46px] shrink-0 -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
                        <circle cx="22" cy="22" r="19" fill="none" strokeWidth="4" stroke="rgba(255,255,255,.09)" />
                        <circle
                          cx="22"
                          cy="22"
                          r="19"
                          fill="none"
                          strokeWidth="4"
                          strokeLinecap="round"
                          stroke={low ? "#f87171" : "#F5B700"}
                          strokeDasharray={String(RING_C)}
                          strokeDashoffset={String(ringOffset)}
                        />
                      </svg>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] uppercase tracking-[.15em] text-white/40">Bayar dalam</p>
                        <p className={`font-display text-2xl font-semibold tabular-nums ${low ? "text-red-400" : "gold-text"}`}>
                          {mm}:{ss}
                        </p>
                      </div>
                      <span className="flex items-center gap-2 text-[11px] text-emerald-300/80">
                        <span className="pulse-dot" /> Menunggu
                      </span>
                    </div>
                    <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/[.08]">
                      <div
                        className={`h-full rounded-full transition-[width] duration-1000 ease-linear ${low ? "bg-red-400" : "bg-gold"}`}
                        style={{ width: `${Math.round(fraction * 100)}%` }}
                      />
                    </div>
                  </div>

                  <div className="relative mt-5 flex flex-col items-center gap-2.5 rounded-[22px] bg-white p-4 shadow-[0_24px_60px_-28px_rgba(0,0,0,.9)]">
                    <div className="flex items-center gap-2 self-start">
                      <span className="font-display text-[13px] font-bold tracking-tight text-[#1C1C1C]">QRIS</span>
                      <span className="text-[9px] uppercase tracking-[.18em] text-[#1C1C1C]/50">Velunixserver</span>
                    </div>
                    {qrisUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={qrisUrl}
                        alt="Kode QRIS Velunixserver"
                        width={260}
                        height={260}
                        style={{ width: "min(64vw, 260px)", height: "auto", borderRadius: 8, objectFit: "contain" }}
                      />
                    ) : (
                      <p className="grid aspect-square w-[min(64vw,260px)] place-items-center p-4 text-center text-sm text-[#1C1C1C]/70">
                        QRIS belum tersedia. Hubungi admin lewat WhatsApp untuk menyelesaikan pembayaran.
                      </p>
                    )}
                    <p className="pb-0.5 text-[10px] text-[#1C1C1C]/55">Satu QR untuk semua e-wallet &amp; m-banking</p>
                  </div>

                  <ol className="mt-6 hidden space-y-2.5 text-[13px] text-white/55 md:block">
                    {["Buka e-wallet atau m-banking", "Pilih Scan / Bayar QRIS", "Bayar sesuai nominal, lalu tekan Saya Sudah Bayar"].map((text, index) => (
                      <li key={text} className="flex items-start gap-3">
                        <span className="mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/[.07] text-[11px] font-bold text-white/60 ring-1 ring-white/10">
                          {index + 1}
                        </span>
                        {text}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* ============================ panel struk ============================ */}
                <div className="px-5 pt-6 md:col-start-2 md:row-start-1 md:px-8 md:pt-8">
                  <p className="text-[10px] uppercase tracking-[.25em] text-white/40">Detail pesanan</p>
                  <dl className="mt-4 space-y-3 text-sm">
                    {order.lines.map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-4">
                        <dt className="text-white/40">{label}</dt>
                        <dd className="min-w-0 break-words text-right text-white/90">{value}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="dash my-5" />

                  <div className="flex items-end justify-between gap-4">
                    <span className="text-sm text-white/40">Total bayar</span>
                    <span className="font-display text-3xl font-semibold tabular-nums gold-text">{rupiah(order.total)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={copyRef}
                    className="mt-5 flex w-full items-center justify-between gap-3 rounded-2xl bg-black/25 px-4 py-3 text-left ring-1 ring-white/[.07] transition hover:ring-gold/40"
                  >
                    <span className="min-w-0">
                      <span className="block text-[10px] uppercase tracking-[.18em] text-white/40">Kode invoice</span>
                      <span className="block truncate font-mono text-sm text-gold">{order.ref}</span>
                    </span>
                    <span className="shrink-0 text-xs text-white/50">{copied ? "Tersalin ✓" : "Salin"}</span>
                  </button>

                  <ul className="mt-5 space-y-2.5 text-[12.5px] leading-relaxed text-white/50">
                    {[
                      `Bayar tepat sesuai nominal ${rupiah(order.total)}.`,
                      "Setelah membayar, tekan Saya Sudah Bayar. Admin akan mengecek pembayaranmu.",
                      "Pesanan dibatalkan otomatis kalau waktu bayar habis.",
                    ].map((text) => (
                      <li key={text} className="flex gap-2.5">
                        <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold/80" />
                        {text}
                      </li>
                    ))}
                  </ul>
                  {proof && (
                    <a
                      href={proof}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center text-[12.5px] font-semibold text-gold underline-offset-4 hover:underline"
                    >
                      Butuh bantuan? Chat admin
                    </a>
                  )}
                </div>

                {/* ============================ aksi (menempel di bawah sheet) ============================ */}
                <div className="sticky bottom-0 z-10 border-t border-white/[.07] bg-[#1C1C1C]/95 px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 backdrop-blur-md md:static md:col-start-2 md:row-start-2 md:border-0 md:bg-transparent md:px-8 md:pb-8 md:pt-6 md:backdrop-blur-none">
                  <div className="mb-3 flex items-baseline justify-between gap-4 md:hidden">
                    <span className="text-xs uppercase tracking-[.18em] text-white/45">Total bayar</span>
                    <span className="font-display text-xl font-semibold tabular-nums gold-text">{rupiah(order.total)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep("verify")}
                    className="btn-pay w-full rounded-2xl py-4 text-[15px] font-semibold"
                  >
                    Saya Sudah Bayar
                  </button>
                  <p className="mt-3 hidden text-center text-[11px] leading-relaxed text-white/35 md:block">
                    Pesananmu sudah tercatat. Simpan kode invoice untuk melacak status.
                  </p>
                </div>
              </div>
            )}

            {step === "verify" && (
              <div className="relative px-6 pb-8 pt-6 text-center md:px-8">
                {closeButton}
                <div
                  className="check-pop mx-auto flex h-20 w-20 items-center justify-center rounded-full"
                  style={{ background: "radial-gradient(circle at 50% 35%,rgba(245,183,0,.22),rgba(245,183,0,.05))", border: "1px solid rgba(245,183,0,.35)" }}
                >
                  <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#F5B700" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </div>
                <h3 className="mt-6 font-display text-2xl font-semibold">Pembayaran sedang dicek</h3>
                <p className="mt-2 text-sm font-light text-white/55">
                  Admin akan memeriksa pembayaranmu. Kalau status belum berubah, kirim bukti bayar lewat WhatsApp.
                </p>

                <dl className="mt-6 space-y-2.5 rounded-2xl bg-black/25 p-4 text-left text-sm ring-1 ring-white/[.07]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-white/40">Kode invoice</dt>
                    <dd>
                      <button type="button" onClick={copyRef} className="font-mono text-xs text-gold transition hover:text-gold-bright">
                        {order.ref} · {copied ? "Tersalin ✓" : "Salin"}
                      </button>
                    </dd>
                  </div>
                  {order.lines.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4">
                      <dt className="text-white/40">{label}</dt>
                      <dd className="min-w-0 break-words text-right text-white/85">{value}</dd>
                    </div>
                  ))}
                  <div className="dash" />
                  <div className="flex justify-between pt-1">
                    <dt className="text-white/40">Total</dt>
                    <dd className="font-display font-semibold tabular-nums gold-text">{rupiah(order.total)}</dd>
                  </div>
                </dl>

                <Link
                  href={`/invoice/?id=${encodeURIComponent(order.ref)}`}
                  className="btn-pay mt-6 flex w-full items-center justify-center rounded-2xl py-4 font-semibold"
                >
                  Lacak Pesanan
                </Link>
                {proof && (
                  <a
                    href={proof}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 flex w-full items-center justify-center rounded-2xl border border-white/10 py-3.5 text-sm font-semibold transition hover:border-white/30 hover:bg-white/[.04]"
                  >
                    Kirim bukti bayar via WhatsApp
                  </a>
                )}
                <button type="button" onClick={onClose} className="mt-3 w-full text-xs text-white/35 transition hover:text-white/70">
                  Tutup
                </button>
              </div>
            )}

            {step === "expired" && (
              <div className="px-6 pb-8 pt-6 text-center md:px-8">
                <div
                  className="mx-auto flex h-20 w-20 items-center justify-center rounded-full"
                  style={{ border: "1px solid rgba(255,255,255,.12)", background: "rgba(255,255,255,.03)" }}
                >
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#a9a18f" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </div>
                <h3 className="mt-6 font-display text-2xl font-semibold">Waktu bayar habis</h3>
                <p className="mt-2 text-sm font-light text-white/55">
                  Batas pembayaran untuk {order.ref} sudah lewat. Buat pesanan baru untuk melanjutkan. Kalau kamu sudah terlanjur
                  membayar, hubungi admin dengan kode invoice ini.
                </p>
                <button type="button" onClick={onClose} className="btn-pay mt-6 w-full rounded-2xl py-4 font-semibold">
                  Buat Pesanan Baru
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
