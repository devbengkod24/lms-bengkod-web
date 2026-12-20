export function LockGuide() {
  return (
    <section className="space-y-2.5 rounded-xl border border-line bg-white p-4 text-[11px] leading-4 text-text">
      <h2 className="!text-[10px] font-bold uppercase text-muted-foreground">Panduan Kunci Komponen</h2>
      <div className="rounded-lg border border-navy100 bg-navy50 px-3 py-2">
        <h3 className="mb-1 !text-[11px] font-bold text-navy800">Kunci Aktif (Soal / Lampiran)</h3>
        Konten tetap dari pengajar, hanya dibaca mahasiswa (tanpa poin).
      </div>
      <div className="rounded-lg border border-line bg-slate-50 px-3 py-2">
        <h3 className="mb-1 !text-[11px] font-bold">Kunci Nonaktif (Diisi Mahasiswa)</h3>
        Memuat instruksi, bobot poin, dan kolom jawaban mahasiswa.
      </div>
    </section>
  );
}
