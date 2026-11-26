"use client";

import { useState, type ReactNode } from "react";
import { CheckoutOverlay, type CheckoutOrder } from "@/components/checkout/CheckoutOverlay";
import { createOrder } from "@/lib/db/client";
import { toPublicError } from "@/lib/db/errors";
import { keepTogether, rupiah, splitPack } from "@/lib/format";
import {
  PPOB_META,
  detectOperator,
  isAutoOperator,
  isPhoneService,
  isPpob,
  normalizePhone,
} from "@/lib/ppob";
import type { StoreService } from "@/lib/storefront";

interface OrderFormProps {
  service: StoreService;
  brandSlug: string;
  qrisMethodId: string | null;
  qrisUrl: string | null;
  /** Kolom kiri (kartu layanan) dari server component; ringkasan pesanan ditambahkan di bawahnya. */
  aside?: ReactNode;
}

const inputClass =
  "w-full rounded-2xl bg-raise/70 px-4 py-3.5 text-[15px] outline-none ring-1 ring-white/10 transition placeholder:text-white/25 focus:bg-raise focus:ring-2 focus:ring-gold/70";

function Check({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

function StepHead({ n, title, hint, done }: { n: number; title: string; hint?: ReactNode; done: boolean }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <span
        className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold transition ${
          done ? "bg-gold text-ink" : "bg-white/[.07] text-white/55 ring-1 ring-white/10"
        }`}
      >
        {done ? <Check /> : n}
      </span>
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold leading-tight">{title}</h2>
        {hint && <p className="mt-1 text-xs leading-relaxed text-white/40">{hint}</p>}
      </div>
    </div>
  );
}

function PayButton({ ready, busy, className = "" }: { ready: boolean; busy: boolean; className?: string }) {
  return (
    <button
      type="submit"
      form="orderForm"
      disabled={busy}
      aria-disabled={!ready}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition ${
        ready ? "btn-pay" : "bg-white/10 text-white/45"
      } ${className}`}
    >
      {busy ? "Membuat pesanan…" : "Lanjut ke Pembayaran"}
      {!busy && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      )}
    </button>
  );
}

export function OrderForm({ service, brandSlug, qrisMethodId, qrisUrl, aside }: OrderFormProps) {
  const ppob = service.kind === "ppob" && isPpob(service.slug);
  const meta = ppob ? PPOB_META[service.slug as keyof typeof PPOB_META] : null;
  const phoneService = ppob && isPhoneService(service.slug);
  const auto = ppob && isAutoOperator(service.slug);
  const idField = service.inputs[0];
  const zoneField = !ppob ? service.inputs[1] : undefined;

  const [target, setTarget] = useState("");
  const [zone, setZone] = useState("");
  const [manualProvider, setManualProvider] = useState<string | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState<CheckoutOrder | null>(null);

  /* ------------------------------ turunan ------------------------------ */
  const detected = auto ? detectOperator(target) : null;
  const detectedOk = detected && service.providers.includes(detected) ? detected : null;
  const provider = !ppob
    ? null
    : (manualProvider ??
      (auto ? detectedOk : service.providers.length === 1 ? service.providers[0] : null));

  const visibleItems = ppob ? service.items.filter((item) => item.provider === provider) : service.items;
  const chosen = visibleItems.find((item) => item.id === pickedId) ?? null;

  const cleanTarget = phoneService ? normalizePhone(target) : target.replace(/\s+/g, "");
  const targetOk = !ppob
    ? target.trim().length >= 4
    : phoneService
      ? cleanTarget.length >= 10 && cleanTarget.length <= 14
      : cleanTarget.replace(/\D/g, "").length >= 6;
  const zoneRequired = !!zoneField?.wajib;
  const zoneOk = !zoneField || !zoneRequired || zone.trim().length > 0;
  const providerOk = !ppob || !!provider;
  const canSubmit = targetOk && zoneOk && providerOk && !!chosen && !submitting;

  const targetLabel = ppob ? (meta?.target ?? "Tujuan") : (idField?.label ?? "User ID");
  const targetPlaceholder = idField?.placeholder || (ppob ? "0812 3456 7890" : "123456789");

  /* ------------------------------ handler ------------------------------ */
  const handleTarget = (value: string) => {
    const next = ppob ? value.replace(phoneService ? /[^0-9+\s-]/g : /[^0-9\s]/g, "") : value.replace(/[^0-9]/g, "");
    if (auto && detectOperator(next) !== detected) {
      setManualProvider(null);
      setPickedId(null);
    }
    setTarget(next);
    setError("");
  };

  const pickProvider = (name: string) => {
    setManualProvider(name);
    setPickedId(null);
    setError("");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setTouched(true);
    setError("");
    if (!canSubmit || !chosen) return;
    if (!brandSlug || !qrisMethodId) {
      setError("Pembayaran belum tersedia. Coba lagi sebentar.");
      return;
    }

    setSubmitting(true);
    try {
      const uid = target.trim();
      const zoneValue = zone.trim();
      const nomorTujuan = ppob ? cleanTarget : zoneValue ? `${uid} (${zoneValue})` : uid;
      const created = await createOrder({
        brandSlug,
        serviceId: service.dbId,
        productId: chosen.id,
        nomorTujuan,
        input: {
          ...(provider ? { provider } : {}),
          item: chosen.label,
          nomor_tujuan: nomorTujuan,
          ...(ppob ? {} : { uid, ...(zoneValue ? { zone: zoneValue } : {}) }),
        },
        paymentMethodId: qrisMethodId,
      });

      const lines: [string, string][] = ppob
        ? [
            ["Layanan", service.name],
            ...(provider ? ([["Penyedia", provider]] as [string, string][]) : []),
            ["Item", chosen.label],
            [targetLabel, cleanTarget],
          ]
        : [
            ["Game", service.name],
            [targetLabel, uid],
            ...(zoneField && zoneValue ? ([[zoneField.label, zoneValue]] as [string, string][]) : []),
            ["Paket", chosen.label],
          ];
      setOrder({ ref: created.ref, total: created.total, expiresAt: Date.parse(created.expires_at), lines });
    } catch (failure) {
      setError(toPublicError(failure).message);
    } finally {
      setSubmitting(false);
    }
  };

  const showTargetError = touched && !targetOk;

  /* ------------------------- ringkasan & langkah ------------------------- */
  const targetShown = ppob ? cleanTarget : target.trim();
  const summary: [string, string][] = ppob
    ? [
        ["Layanan", service.name],
        ...(service.providers.length > 1 ? ([[service.slug === "bpjs" ? "Kelas" : "Penyedia", provider ?? ""]] as [string, string][]) : []),
        ["Item", chosen?.label ?? ""],
        [targetLabel, targetShown],
      ]
    : [
        ["Game", service.name],
        [targetLabel, targetShown],
        ...(zoneField ? ([[zoneField.label, zone.trim()]] as [string, string][]) : []),
        ["Paket", chosen?.label ?? ""],
      ];

  const needsProvider = ppob && service.providers.length > 1;
  const targetDone = targetOk && zoneOk && (zoneField ? zone.trim().length > 0 || !zoneRequired : true);
  const stepNumber = { target: 1, provider: 2, item: needsProvider ? 3 : 2 };

  return (
    <>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
        {/* ----------------------- kolom kiri: kartu + ringkasan ----------------------- */}
        <aside className="min-w-0 space-y-5 lg:sticky lg:top-24">
          {aside}

          <div className="hidden overflow-hidden rounded-3xl border border-white/10 bg-panel/80 lg:block">
            <div className="flex items-center justify-between px-6 pt-5">
              <p className="text-[11px] uppercase tracking-[.22em] text-white/40">Ringkasan pesanan</p>
              <span className={`flex items-center gap-1.5 text-[11px] ${canSubmit ? "text-emerald-300" : "text-white/35"}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${canSubmit ? "bg-emerald-400" : "bg-white/25"}`} />
                {canSubmit ? "Siap dibayar" : "Lengkapi data"}
              </span>
            </div>
            <dl className="space-y-3 px-6 py-5 text-sm">
              {summary.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-white/40">{label}</dt>
                  <dd className={`min-w-0 break-words text-right ${value ? "text-white/90" : "text-white/25"}`}>{value || "—"}</dd>
                </div>
              ))}
            </dl>
            <div className="dash mx-6" />
            <div className="flex items-end justify-between gap-4 px-6 pb-2 pt-5">
              <span className="text-sm text-white/40">Total</span>
              <span className="font-display text-3xl font-semibold tabular-nums gold-text">{chosen ? rupiah(chosen.price) : "Rp 0"}</span>
            </div>
            <div className="px-6 pb-6 pt-4">
              <PayButton ready={canSubmit} busy={submitting} className="w-full py-4 text-[15px]" />
              <p className="mt-3 text-center text-[11px] leading-relaxed text-white/35">
                Bayar lewat QRIS, dicek admin, dan bisa dilacak pakai kode invoice.
              </p>
            </div>
          </div>
        </aside>

        {/* ----------------------------- kolom kanan: form ----------------------------- */}
        <form
          id="orderForm"
          onSubmit={submit}
          noValidate
          className="min-w-0 divide-y divide-white/[.06] rounded-3xl border border-white/10 bg-panel/70 p-5 backdrop-blur-xl sm:p-7 [&>section]:py-6 [&>section:first-child]:pt-0 [&>section:last-child]:pb-0"
        >
          {/* ----- tujuan ----- */}
          <section>
            <StepHead
              n={stepNumber.target}
              done={targetDone && targetOk}
              title={ppob ? targetLabel : "Data akun"}
              hint={ppob ? (meta?.tip ?? undefined) : "Cukup ID akun game, tanpa password atau kode OTP."}
            />
            <div className={!ppob && zoneField ? "grid grid-cols-2 gap-3" : ""}>
              <div className="min-w-0">
                <label htmlFor="target" className={`mb-2 block text-xs uppercase tracking-[.15em] text-white/40 ${ppob ? "sr-only" : ""}`}>
                  {targetLabel} <span className="text-red-400">*</span>
                </label>
                <input
                  id="target"
                  type="text"
                  inputMode={phoneService ? "tel" : "numeric"}
                  autoComplete="off"
                  value={target}
                  onChange={(event) => handleTarget(event.target.value)}
                  placeholder={targetPlaceholder}
                  className={`${inputClass} ${showTargetError ? "!ring-red-400/70" : ""}`}
                />
                {showTargetError && (
                  <p className="mt-1.5 text-xs text-red-400">
                    {phoneService ? "Masukkan nomor HP yang benar (10 sampai 14 digit)." : `${targetLabel} belum lengkap.`}
                  </p>
                )}
              </div>

              {!ppob && zoneField && (
                <div className="min-w-0">
                  <label htmlFor="zone" className="mb-2 block text-xs uppercase tracking-[.15em] text-white/40">
                    {zoneField.label} {zoneRequired ? <span className="text-red-400">*</span> : <span className="text-white/25">(opsional)</span>}
                  </label>
                  <input
                    id="zone"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    value={zone}
                    onChange={(event) => {
                      setZone(event.target.value.replace(/[^0-9]/g, ""));
                      setError("");
                    }}
                    placeholder={zoneField.placeholder}
                    className={`${inputClass} ${touched && !zoneOk ? "!ring-red-400/70" : ""}`}
                  />
                  {touched && !zoneOk && <p className="mt-1.5 text-xs text-red-400">{zoneField.label} wajib diisi.</p>}
                </div>
              )}
            </div>
          </section>

          {/* ----- penyedia ----- */}
          {needsProvider && (
            <section>
              <StepHead
                n={stepNumber.provider}
                done={!!provider}
                title={auto ? "Operator" : service.slug === "bpjs" ? "Kelas" : "Pilih penyedia"}
                hint={
                  auto && detectedOk && provider === detectedOk ? (
                    <span className="text-gold">Terdeteksi otomatis dari nomor HP</span>
                  ) : auto ? (
                    "Terisi otomatis setelah nomor HP diketik, atau pilih manual."
                  ) : undefined
                }
              />
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Pilih penyedia">
                {service.providers.map((name) => {
                  const active = provider === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => pickProvider(name)}
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${
                        active ? "bg-gold text-ink ring-gold" : "bg-raise/60 text-white/75 ring-white/10 hover:ring-gold/50"
                      }`}
                    >
                      {active && <Check size={13} />}
                      {name}
                    </button>
                  );
                })}
              </div>
              {touched && !providerOk && (
                <p className="mt-2 text-xs text-red-400">
                  {auto ? "Operator belum dikenali dari nomor ini, pilih manual." : "Pilih salah satu dulu."}
                </p>
              )}
            </section>
          )}

          {/* ----- nominal ----- */}
          <section>
            <StepHead
              n={stepNumber.item}
              done={!!chosen}
              title={service.slug === "bpjs" ? "Jumlah bulan" : "Pilih nominal"}
              hint={chosen ? undefined : `${visibleItems.length || service.items.length} pilihan tersedia`}
            />
            {ppob && !provider ? (
              <p className="rounded-2xl border border-dashed border-white/15 p-5 text-center text-sm text-white/45">
                {auto ? "Isi nomor HP dulu, nominal sesuai operatormu muncul di sini." : "Pilih penyedia dulu."}
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3" role="radiogroup" aria-label="Pilih nominal">
                {visibleItems.map((item) => {
                  const active = pickedId === item.id;
                  const [title, duration] = service.slug === "paket-data" ? splitPack(item.label) : [item.label, ""];
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setPickedId(item.id);
                        setError("");
                      }}
                      className={`relative min-h-[68px] min-w-0 rounded-2xl px-3.5 py-3 text-left transition ${
                        active
                          ? "bg-gold/10 ring-2 ring-gold shadow-[0_10px_34px_-14px_rgba(245,183,0,.6)]"
                          : "bg-raise/55 ring-1 ring-white/10 hover:-translate-y-0.5 hover:ring-gold/45"
                      }`}
                    >
                      <span className="block pr-5 text-[13px] font-semibold leading-snug">{keepTogether(title)}</span>
                      {duration && <span className="mt-0.5 block text-[11px] text-white/40">Masa aktif {keepTogether(duration)}</span>}
                      <span className="mt-1.5 block text-[13px] font-bold tabular-nums text-gold">{rupiah(item.price)}</span>
                      {active && (
                        <span className="absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full bg-gold text-ink">
                          <Check size={11} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
            {touched && !chosen && providerOk && <p className="mt-2 text-xs text-red-400">Pilih nominal terlebih dahulu.</p>}
          </section>

          {error && (
            <section>
              <p role="alert" className="rounded-2xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
                {error}
              </p>
            </section>
          )}
        </form>
      </div>

      {/* ---------- bar total di bawah layar ponsel (hilang saat checkout terbuka) ---------- */}
      {!order && (
        <div className="dock fixed inset-x-0 bottom-0 z-40 lg:hidden">
          <div className="mx-auto flex max-w-xl items-center gap-4 px-4 pt-3">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] uppercase tracking-[.18em] text-white/40">Total bayar</p>
              <p className="truncate font-display text-xl font-semibold tabular-nums gold-text">
                {chosen ? rupiah(chosen.price) : "Pilih nominal"}
              </p>
            </div>
            <PayButton ready={canSubmit} busy={submitting} className="shrink-0 px-6 py-3.5 text-sm" />
          </div>
        </div>
      )}

      {order && <CheckoutOverlay order={order} qrisUrl={qrisUrl} onClose={() => setOrder(null)} />}
    </>
  );
}
