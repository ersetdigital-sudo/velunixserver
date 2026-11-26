import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { rupiah } from "@/lib/format";
import { GAME_META } from "@/lib/ppob";
import type { StoreService } from "@/lib/storefront";

interface GamesSectionProps {
  games: StoreService[];
}

export function GamesSection({ games }: GamesSectionProps) {
  return (
    <section id="game" className="relative sect border-t border-white/10">
      <div className="max-w-6xl mx-auto px-5">
        <Reveal className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[.2em] text-gold">01 — Game</p>
          <h2 className="mt-3 font-display text-3xl sm:text-5xl font-extrabold">Pilih game kamu</h2>
          <p className="mt-4 text-muted">
            {games.length} game yang kami layani saat ini. Tekan Top Up, isi User ID, pilih nominal, lalu bayar lewat QRIS.
          </p>
        </Reveal>

        {games.length === 0 ? (
          <p className="mt-8 rounded-2xl border border-dashed border-white/15 p-6 text-center text-sm text-muted">
            Katalog game belum tersedia. Coba muat ulang sebentar lagi.
          </p>
        ) : (
          <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {games.map((game, i) => {
              const meta = GAME_META[game.slug];
              return (
                <Reveal as="article" key={game.slug} delay={i * 60} className="card p-5 flex flex-col">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex h-[78px] w-[126px] shrink-0 items-center justify-center rounded-2xl border border-white/10 px-3 py-2.5 bg-panel">
                      {meta ? (
                        <Image
                          src={meta.logo}
                          alt={`Logo ${game.name}`}
                          width={meta.width}
                          height={meta.height}
                          className="w-auto h-auto max-h-full"
                          sizes="126px"
                          priority={i < 2}
                        />
                      ) : (
                        <span className="font-display text-lg font-bold text-gold">{game.name.slice(0, 2)}</span>
                      )}
                    </div>
                    <span className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-muted">{meta?.unit ?? "Game"}</span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold">{game.name}</h3>
                  <p className="mt-1 text-sm text-muted">
                    Mulai {rupiah(game.from)} · {game.items.length} nominal
                  </p>
                  <Link
                    href={`/top-up/${game.slug}/`}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 btn-gold font-semibold text-sm"
                  >
                    Top Up
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
