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

  // Lama bayar penuh = sisa waktu saat overlay dibuka; dipakai untuk lingkaran timer.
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
  const ringOffset = RING_C * (1 - Math.min(1, secondsLeft / duration));
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const low = secondsLeft <= 60;
  const proof = waLink(`Halo admin Velunixserver, saya sudah bayar QRIS untuk invoice ${order.ref}.`);

  return (
    <div id="pay" className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Pembayaran Velunixserver">
      <div className="absolute inset-0 bg-[rgba(10,10,10,.84)] backdrop-blur-[14px]" onClick={step === "pay" ? undefined : onClose} />
      <div className="relative max-w-[440px] mx-auto h-full overflow-y-auto py-6 px-4 flex items-start sm:items-center">
        <div className="pay-card" style={{ borderRadius: 26 }}>
          {step === "pay" && (
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] tracking-[.25em] uppercase text-white/40">Pembayaran</p>
                  <h3 className="font-display text-xl font-semibold mt-1">Scan QRIS</h3>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup"
                  className="w-9 h-9 rounded-full hairline text-white/50 hover:text-white hover:border-white/25 transition text-lg leading-none"
                >
                  ×
                </button>
              </div>

              <div className="mt-5 flex items-center gap-3 hairline rounded-2xl px-4 py-3 bg-panel">
                <svg className="timer-ring w-[46px] h-[46px] -rotate-90" viewBox="0 0 44 44" aria-hidden="true">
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
                <div className="flex-1">
                  <p className="text-[11px] text-white/40 uppercase tracking-[.15em]">Bayar dalam</p>
                  <p className={`font-display text-xl font-semibold ${low ? "text-red-400" : "gold-text"}`}>
                    {mm}:{ss}
                  </p>
                </div>
                <span className="flex items-center gap-2 text-[11px] text-emerald-300/80">
                  <span className="pulse-dot" /> Menunggu
                </span>
              </div>

              <div className="mt-5 relative bg-white rounded-[18px] p-3.5 flex flex-col items-center gap-2">
                <div className="flex items-center gap-2 self-start">
                  <span className="font-display text-[13px] font-bold tracking-tight text-[#1C1C1C]">QRIS</span>
                  <span className="text-[9px] text-[#1C1C1C]/50 uppercase tracking-[.18em]">Velunixserver</span>
                </div>
                {qrisUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={qrisUrl}
                    alt="Kode QRIS Velunixserver"
                    width={230}
                    height={230}
                    style={{ width: "min(62vw, 230px)", height: "auto", borderRadius: 6, objectFit: "contain" }}
                  />
                ) : (
                  <p className="grid aspect-square w-[min(62vw,230px)] place-items-center p-4 text-center text-sm text-[#1C1C1C]/70">
                    QRIS belum tersedia. Hubungi admin lewat WhatsApp untuk menyelesaikan pembayaran.
                  </p>
                )}
                <p className="text-[10px] text-[#1C1C1C]/55 pb-1">Satu QR untuk semua e-wallet &amp; m-banking</p>
              </div>

              <div className="mt-5 space-y-2.5 text-sm">
                {order.lines.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <span className="text-white/40">{label}</span>
                    <span className="text-white/85 text-right break-words">{value}</span>
                  </div>
                ))}
                <div className="flex justify-between gap-4">
                  <span className="text-white/40">Kode invoice</span>
                  <span className="text-white/60 text-xs font-mono">{order.ref}</span>
                </div>
                <div className="border-t border-white/5 pt-3 flex justify-between items-center">
                  <span className="text-white/40">Total</span>
                  <span className="font-display text-xl font-semibold gold-text">{rupiah(order.total)}</span>
                </div>
              </div>

              <button type="button" onClick={() => setStep("verify")} className="btn-gold w-full font-semibold py-3.5 rounded-xl mt-5 transition">
                Saya Sudah Bayar
              </button>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-white/35">
                Pesananmu sudah tercatat dengan kode di atas. Simpan kodenya untuk melacak status.
              </p>
            </div>
          )}

          {step === "verify" && (
            <div className="text-center py-2">
              <div
                className="check-pop mx-auto w-20 h-20 rounded-full flex items-center justify-center"
                style={{ background: "radial-gradient(circle at 50% 35%,rgba(245,183,0,.22),rgba(245,183,0,.05))", border: "1px solid rgba(245,183,0,.35)" }}
              >
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#F5B700" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>
              <h3 className="font-display text-2xl font-semibold mt-6">Pembayaran sedang dicek</h3>
              <p className="text-white/55 text-sm font-light mt-2">
                Admin akan memeriksa pembayaranmu. Kalau status belum berubah, kirim bukti bayar lewat WhatsApp.
              </p>

              <div className="mt-6 hairline rounded-2xl p-4 text-left space-y-2.5 text-sm bg-panel">
                <div className="flex justify-between items-center gap-3">
                  <span className="text-white/40">Kode invoice</span>
                  <button type="button" onClick={copyRef} className="font-mono text-xs text-gold hover:text-gold-bright transition">
                    {order.ref} · {copied ? "Tersalin ✓" : "Salin"}
                  </button>
                </div>
                {order.lines.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4">
                    <span className="text-white/40">{label}</span>
                    <span className="text-white/85 text-right break-words">{value}</span>
                  </div>
                ))}
                <div className="border-t border-white/5 pt-2.5 flex justify-between">
                  <span className="text-white/40">Total</span>
                  <span className="gold-text font-display font-semibold">{rupiah(order.total)}</span>
                </div>
              </div>

              <Link
                href={`/invoice/?id=${encodeURIComponent(order.ref)}`}
                className="btn-gold flex w-full items-center justify-center font-semibold py-3.5 rounded-xl mt-6 transition"
              >
                Lacak Pesanan
              </Link>
              {proof && (
                <a
                  href={proof}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex w-full items-center justify-center rounded-xl border border-white/10 py-3 text-sm font-semibold transition hover:border-white/30 hover:bg-white/[.04]"
                >
                  Kirim bukti bayar via WhatsApp
                </a>
              )}
              <button type="button" onClick={onClose} className="w-full text-xs text-white/35 hover:text-white/70 transition mt-3">
                Tutup
              </button>
            </div>
          )}

          {step === "expired" && (
            <div className="text-center py-2">
              <div
                className="mx-auto w-20 h-20 rounded-full flex items-center justify-center"
                style={{ border: "1px solid rgba(255,255,255,.12)", background: "rgba(255,255,255,.03)" }}
              >
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#a9a18f" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>
              <h3 className="font-display text-2xl font-semibold mt-6">Waktu bayar habis</h3>
              <p className="text-white/55 text-sm font-light mt-2">
                Batas pembayaran untuk {order.ref} sudah lewat. Buat pesanan baru untuk melanjutkan. Kalau kamu sudah terlanjur
                membayar, hubungi admin dengan kode invoice ini.
              </p>
              <button type="button" onClick={onClose} className="btn-gold w-full font-semibold py-3.5 rounded-xl mt-6 transition">
                Buat Pesanan Baru
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
