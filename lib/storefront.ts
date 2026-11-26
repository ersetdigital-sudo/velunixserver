import { getCatalog, type CatalogMethod, type CatalogService } from "@/lib/db/server";
import type { WebBrand } from "@/lib/db/types";
import { isPpob } from "@/lib/ppob";

export type StoreItem = {
  id: string;
  /** Nama item tanpa awalan penyedia, mis. "Pulsa 5rb" atau "86 Diamond". */
  label: string;
  /** Operator / dompet digital / kelas; `null` untuk game. */
  provider: string | null;
  price: number;
};

export type StoreService = {
  dbId: string;
  slug: string;
  name: string;
  kind: "game" | "ppob";
  inputs: CatalogService["inputs"];
  items: StoreItem[];
  providers: string[];
  /** Harga termurah, `0` bila belum ada produk. */
  from: number;
};

export type Storefront = {
  brand: WebBrand | null;
  services: StoreService[];
  games: StoreService[];
  ppob: StoreService[];
  methods: CatalogMethod[];
};

function toService(service: CatalogService): StoreService {
  const kind = isPpob(service.slug) ? "ppob" : "game";
  const items: StoreItem[] = service.products.map((product) => {
    if (kind === "ppob") {
      const at = product.nama.indexOf(" · ");
      if (at > 0) {
        return {
          id: product.id,
          provider: product.nama.slice(0, at),
          label: product.nama.slice(at + 3),
          price: product.hargaJual,
        };
      }
    }
    return { id: product.id, provider: null, label: product.nama, price: product.hargaJual };
  });
  const providers = [...new Set(items.map((item) => item.provider).filter((p): p is string => !!p))];
  const prices = items.map((item) => item.price);
  return {
    dbId: service.dbId,
    slug: service.slug,
    name: service.nama,
    kind,
    inputs: service.inputs,
    items,
    providers,
    from: prices.length ? Math.min(...prices) : 0,
  };
}

export async function getStorefront(): Promise<Storefront> {
  const result = await getCatalog();
  if (!result.data) return { brand: null, services: [], games: [], ppob: [], methods: [] };
  const services = result.data.services.map(toService).filter((service) => service.items.length > 0);
  return {
    brand: result.data.brand,
    services,
    games: services.filter((service) => service.kind === "game"),
    ppob: services.filter((service) => service.kind === "ppob"),
    methods: result.data.methods,
  };
}

export async function getService(slug: string) {
  const storefront = await getStorefront();
  return { ...storefront, service: storefront.services.find((service) => service.slug === slug) ?? null };
}

/** Metode QRIS (atau metode aktif pertama) untuk membuat pesanan. */
export function pickQris(methods: CatalogMethod[]): CatalogMethod | null {
  return methods.find((method) => method.name.toLowerCase() === "qris") ?? methods[0] ?? null;
}
