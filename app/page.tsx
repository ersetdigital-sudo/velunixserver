import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { GamesSection } from "@/components/sections/GamesSection";
import { PpobSection } from "@/components/sections/PpobSection";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { FAQSection } from "@/components/sections/FAQSection";
import { CTASection } from "@/components/sections/CTASection";
import { Footer } from "@/components/sections/Footer";
import { faqJsonLd } from "@/lib/json-ld";
import { getStorefront } from "@/lib/storefront";

export default async function Home() {
  const { games, ppob, services } = await getStorefront();
  const products = services.reduce((total, service) => total + service.items.length, 0);
  const from = services.length ? Math.min(...services.map((service) => service.from)) : 0;

  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero games={games.length} ppob={ppob.length} products={products} from={from} />
        <GamesSection games={games} />
        <PpobSection services={ppob} />
        <HowItWorks />
        <FAQSection />
        <CTASection />
      </main>
      <Footer />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </>
  );
}
