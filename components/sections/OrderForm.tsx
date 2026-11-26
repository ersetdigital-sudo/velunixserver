"use client";

import { useState } from "react";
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
}

const labelClass = "block text-xs uppercase tracking-[.15em] text-white/40 mb-2";
const inputClass =
  "w-full bg-raise hairline rounded-xl px-4 py-3 text-sm outline-none transition focus:border-gold/60";

export function OrderForm({ service, brandSlug, qrisMethodId, qrisUrl }: OrderFormProps) {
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

  return (
    <>
      <form
        id="orderForm"
        onSubmit={submit}
        noValidate
        className="hairline rounded-3xl p-4 sm:p-5 md:p-8 bg-panel/80 backdrop-blur-xl space-y-4 sm:space-y-5"
      >
        <div>
          <label htmlFor="serviceName" className={labelClass}>
            {ppob ? "Layanan" : "Game"}
          </label>
          <input id="serviceName" value={service.name} disabled readOnly className={`${inputClass} opacity-70 cursor-not-allowed`} />
        </div>

        {/* ----- tujuan ----- */}
        <div className={!ppob && zoneField ? "grid grid-cols-2 gap-4" : ""}>
          <div>
            <label htmlFor="target" className={labelClass}>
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
              className={`${inputClass} ${showTargetError ? "border-red-400/60 focus:border-red-400" : ""}`}
            />
            {showTargetError && (
              <p className="mt-1.5 text-xs text-red-400">
                {phoneService ? "Masukkan nomor HP yang benar (10 sampai 14 digit)." : `${targetLabel} belum lengkap.`}
              </p>
            )}
            {meta && !showTargetError && <p className="mt-1.5 text-xs text-white/35">{meta.tip}</p>}
          </div>

          {!ppob && zoneField && (
            <div>
              <label htmlFor="zone" className={labelClass}>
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
                className={`${inputClass} ${touched && !zoneOk ? "border-red-400/60 focus:border-red-400" : ""}`}
              />
              {touched && !zoneOk && <p className="mt-1.5 text-xs text-red-400">{zoneField.label} wajib diisi.</p>}
            </div>
          )}
        </div>

        {/* ----- penyedia ----- */}
        {ppob && service.providers.length > 1 && (
          <div>
            <span className={labelClass}>
              {auto ? "Operator" : service.slug === "bpjs" ? "Kelas" : "Pilih penyedia"} <span className="text-red-400">*</span>
              {auto && detectedOk && provider === detectedOk && <span className="ml-2 normal-case tracking-normal text-gold">terdeteksi otomatis</span>}
            </span>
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
                    className={`hairline rounded-xl px-3.5 py-2 text-sm font-semibold transition min-h-[44px] ${
                      active ? "border-gold/80 bg-gold/10 text-white" : "text-white/70 hover:border-gold/60"
                    }`}
                  >
                    {name}
                  </button>
                );
              })}
            </div>
            {touched && !providerOk && (
              <p className="mt-1.5 text-xs text-red-400">
                {auto ? "Operator belum dikenali dari nomor ini, pilih manual." : "Pilih salah satu dulu."}
              </p>
            )}
          </div>
        )}

        {/* ----- nominal ----- */}
        <div>
          <span className={labelClass}>
            {service.slug === "bpjs" ? "Jumlah bulan" : "Nominal"} <span className="text-red-400">*</span>
          </span>
          {ppob && !provider ? (
            <p className="rounded-xl border border-dashed border-white/15 p-4 text-center text-sm text-white/45">
              {auto ? "Isi nomor HP dulu, nominal sesuai operatormu muncul di sini." : "Pilih penyedia dulu."}
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3" role="radiogroup" aria-label="Pilih nominal">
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
                    className={`hairline rounded-xl px-3 py-3 text-left text-sm transition min-h-[44px] min-w-0 ${
                      active ? "border-gold/80 bg-gold/10 text-white" : "text-white/75 hover:border-gold/60"
                    }`}
                  >
                    <span className="block font-semibold leading-snug">{keepTogether(title)}</span>
                    {duration && <span className="mt-0.5 block text-[11px] text-white/40">Masa aktif {keepTogether(duration)}</span>}
                    <span className="mt-1 block text-[12px] font-semibold text-gold">{rupiah(item.price)}</span>
                  </button>
                );
              })}
            </div>
          )}
          {touched && !chosen && providerOk && <p className="mt-1.5 text-xs text-red-400">Pilih nominal terlebih dahulu.</p>}
        </div>

        {error && (
          <p role="alert" className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={`w-full font-semibold py-3.5 rounded-xl transition ${
            canSubmit ? "btn-gold" : "bg-white/10 text-white/35 cursor-not-allowed"
          }`}
          aria-disabled={!canSubmit}
        >
          {submitting ? "Membuat pesanan…" : "Lanjut ke Pembayaran"}
        </button>
        <p className="text-xs text-white/35 text-center">
          {chosen ? `Total ${rupiah(chosen.price)}. ` : ""}Pembayaran lewat QRIS, dicek admin, dan bisa dilacak pakai kode invoice.
        </p>
      </form>

      {order && (
        <CheckoutOverlay
          order={order}
          qrisUrl={qrisUrl}
          onClose={() => {
            setOrder(null);
            setPickedId(null);
          }}
        />
      )}
    </>
  );
}
