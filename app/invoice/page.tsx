import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { InvoiceClient } from "@/components/sections/InvoiceClient";

export const metadata: Metadata = {
  title: "Cek Invoice",
  description: "Lacak pesanan Velunixserver dengan kode invoice VLX- dan lihat status pembayarannya.",
  alternates: { canonical: "/invoice" },
};

export default function InvoicePage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <Suspense fallback={<div className="min-h-[60vh]" aria-hidden="true" />}>
          <InvoiceClient />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
