import Link from "next/link";
import { LogoMark } from "@/components/ui/LogoMark";
import { getStorefront } from "@/lib/storefront";
import { WA_DISPLAY, waLink } from "@/lib/ppob";

export async function Footer() {
  const { games, ppob } = await getStorefront();
  const wa = waLink();

  return (
    <footer className="border-t border-white/10 py-14">
      <div className="max-w-6xl mx-auto px-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark className="w-7 h-7 shrink-0" id="vlxGoldFooter" />
              <span className="font-display text-lg font-extrabold">
                Velunix<span className="text-gold">server</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm text-muted">
              Top up game dan PPOB dalam satu tempat. Bayar lewat QRIS, status pesanan bisa dilacak pakai kode invoice.
            </p>
          </div>
          <nav aria-label="Menu footer">
            <h3 className="text-sm font-bold">Menu</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-muted">
              <li><a href="#top" className="hover:text-white transition-colors">Home</a></li>
              <li><a href="#game" className="hover:text-white transition-colors">Game</a></li>
              <li><a href="#ppob" className="hover:text-white transition-colors">PPOB</a></li>
              <li><a href="#cara" className="hover:text-white transition-colors">Cara Order</a></li>
              <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
              <li><Link href="/invoice/" className="hover:text-white transition-colors">Cek Invoice</Link></li>
            </ul>
          </nav>
          <div>
            <h3 className="text-sm font-bold">Game</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-muted">
              {games.map((game) => (
                <li key={game.slug}>
                  <Link href={`/top-up/${game.slug}/`} className="hover:text-white transition-colors">
                    Top up {game.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold">PPOB &amp; Kontak</h3>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-muted">
              {ppob.map((service) => (
                <li key={service.slug}>
                  <Link href={`/top-up/${service.slug}/`} className="hover:text-white transition-colors">
                    {service.name}
                  </Link>
                </li>
              ))}
              {wa && (
                <li>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                    WhatsApp {WA_DISPLAY}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
        <p className="mt-10 max-w-3xl text-xs leading-relaxed text-muted">
          Disclaimer: Velunixserver adalah penyedia layanan top up independen dan tidak berafiliasi dengan Moonton, Garena,
          Tencent, Activision, maupun operator seluler dan penyedia dompet digital. Seluruh nama game dan merek adalah milik
          pemegang hak masing-masing.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-muted">
          <p>© 2026 Velunixserver. Seluruh hak dilindungi.</p>
          <p className="font-mono">velunixserver.com</p>
        </div>
      </div>
    </footer>
  );
}
