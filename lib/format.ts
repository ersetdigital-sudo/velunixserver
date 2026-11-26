export function rupiah(n: number): string {
  return "Rp " + Math.round(n).toLocaleString("id-ID");
}

/** Angka dan satuannya ("6 GB", "30 hari") tidak boleh terpisah antar baris. */
export function keepTogether(text: string): string {
  return text.replace(/(\d)\s(GB|MB|hari)\b/g, "$1 $2");
}

/** "Freedom Internet 6 GB · 2 hari" -> nama paket + masa aktif (item lain tidak berubah). */
export function splitPack(label: string): [string, string] {
  const at = label.lastIndexOf(" · ");
  return at < 0 ? [label, ""] : [label.slice(0, at), label.slice(at + 3)];
}
