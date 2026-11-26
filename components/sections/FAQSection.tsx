import { Reveal } from "@/components/ui/Reveal";
import { FAQS } from "@/lib/faq";

export function FAQSection() {
  return (
    <section id="faq" className="sect border-t border-white/10">
      <div className="max-w-6xl mx-auto px-5 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
        <Reveal className="lg:col-span-4">
          <p className="font-mono text-xs uppercase tracking-[.2em] text-gold">04 — FAQ</p>
          <h2 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold">Pertanyaan yang sering diajukan</h2>
          <p className="mt-4 text-muted">Belum menemukan jawabannya? Hubungi admin lewat WhatsApp.</p>
        </Reveal>
        <div className="lg:col-span-8 flex flex-col gap-3">
          {FAQS.map((item) => (
            <Reveal key={item.q}>
              <details className="card px-5 py-4 group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  <h3 className="text-base font-bold">{item.q}</h3>
                  <svg className="shrink-0 transition-transform group-open:rotate-45" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{item.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
