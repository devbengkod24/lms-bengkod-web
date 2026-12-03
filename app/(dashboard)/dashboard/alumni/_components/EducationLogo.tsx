"use client";

import React, { useEffect, useState } from "react";

/**
 * EducationLogo — foto/logo pendidikan OTOMATIS.
 *
 * Prioritas:
 *   1) logoUrl manual (bila pengguna pernah mengubahnya) — dipakai apa adanya;
 *   2) logo otomatis dari nama institusi (resolveEducationLogo):
 *        - cocok katalog (mis. "unair" → Universitas Airlangga) → logo resmi,
 *        - tidak cocok → favicon domain tebakan;
 *   3) default: "monogram" inisial institusi dengan latar gradient lembut —
 *      rapi seperti referensi LinkedIn (mis. "Universitas Airlangga" → "UA").
 *
 * Bila logo otomatis gagal dimuat (offline/domain salah), otomatis jatuh ke
 * monogram sehingga tidak pernah tampil gambar rusak.
 *
 * Komponen ini berdiri sendiri dan tidak mengubah bagian lain.
 */




/** Inisial 1–2 huruf dari nama institusi: "Universitas Airlangga" → "UA". */
function initials(name: string): string {
  const words = (name || "")
    .replace(/[^A-Za-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  const skip = /^(universitas|institut|sekolah|sma|smk|smp|ma|man|mts|sd|negeri|n|the|of)$/i;
  const meaningful = words.filter((w) => !skip.test(w));
  const pick = (meaningful.length ? meaningful : words).slice(0, 2);
  return pick.map((w) => w[0].toUpperCase()).join("");
}

/** Warna latar monogram yang stabil berdasarkan nama (deterministik). */
const GRADIENTS = [
  "from-[#1E3A8A] to-[#3B82F6]",
  "from-[#0F766E] to-[#14B8A6]",
  "from-[#7C3AED] to-[#A78BFA]",
  "from-[#B45309] to-[#F59E0B]",
  "from-[#BE123C] to-[#FB7185]",
  "from-[#0369A1] to-[#38BDF8]",
  "from-[#4338CA] to-[#818CF8]",
  "from-[#166534] to-[#22C55E]",
];
function gradientFor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return GRADIENTS[h % GRADIENTS.length];
}

export default function EducationLogo({
  name,
  logoUrl,
  className = "w-full h-full object-contain p-1",
  textClassName = "text-[22px]",
}: {
  /** Nama institusi — sumber logo otomatis & monogram. */
  name: string;
  /** Logo manual (opsional) — menimpa logo otomatis bila ada. */
  logoUrl?: string;
  className?: string;
  textClassName?: string;
}) {
  const manual = (logoUrl || "").trim();
  const auto = manual ? "" : resolveEducationLogo(name);
  const src = manual || auto;

  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setFailed(false);
  }, [src]);

  const showImage = !!src && !failed;

  return (
    <div className="w-full h-full flex items-center justify-center overflow-hidden">
      {showImage ? (
        <img
          src={src}
          alt={name}
          className={className}
          onError={() => setFailed(true)}
        />
      ) : (
        <div
          className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${gradientFor(
            name || "?"
          )} text-white font-bold tracking-wide select-none ${textClassName}`}
          aria-label={name}
          title={name}
        >
          {initials(name)}
        </div>
      )}
    </div>
  );
}

// ============================================================
// EDUCATION LOGOS — Foto/logo pendidikan OTOMATIS
// ------------------------------------------------------------
// Saat pengguna mengetik nama institusi, logo diambil otomatis:
//   1) Nama cocok dengan katalog institusi (mis. "unair" →
//      Universitas Airlangga) → logo resmi lewat favicon domain.
//   2) Tidak ada di katalog → pakai favicon domain yang ditebak
//      dari nama (mis. "Universitas Dian Nuswantoro" → udinus.ac.id).
//   3) Masih kosong → komponen memakai default "monogram" inisial
//      (lihat EducationLogo.tsx) yang rapi seperti referensi LinkedIn.
//
// Berkas ini berdiri sendiri dan tidak mengubah bagian lain.
// ============================================================

// ------------------------------------------------------------
// KATALOG INSTITUSI (kampus & sekolah populer di Indonesia)
// `keys` = alias/kata kunci pencocokan (tanpa spasi, huruf kecil).
// ------------------------------------------------------------
export interface InstitutionEntry {
  name: string;
  domain: string;
  keys: string[];
}

export const INSTITUTIONS: InstitutionEntry[] = [
  { name: "Universitas Airlangga", domain: "unair.ac.id", keys: ["unair", "universitasairlangga", "airlangga"] },
  { name: "Universitas Indonesia", domain: "ui.ac.id", keys: ["ui", "universitasindonesia"] },
  { name: "Universitas Gadjah Mada", domain: "ugm.ac.id", keys: ["ugm", "universitasgadjahmada", "gadjahmada"] },
  { name: "Institut Teknologi Bandung", domain: "itb.ac.id", keys: ["itb", "institutteknologibandung"] },
  { name: "Institut Teknologi Sepuluh Nopember", domain: "its.ac.id", keys: ["its", "institutteknologisepuluhnopember", "sepuluhnopember"] },
  { name: "IPB University", domain: "ipb.ac.id", keys: ["ipb", "ipbuniversity", "institutpertanianbogor"] },
  { name: "Universitas Diponegoro", domain: "undip.ac.id", keys: ["undip", "universitasdiponegoro", "diponegoro"] },
  { name: "Universitas Brawijaya", domain: "ub.ac.id", keys: ["ub", "universitasbrawijaya", "brawijaya"] },
  { name: "Universitas Padjadjaran", domain: "unpad.ac.id", keys: ["unpad", "universitaspadjadjaran", "padjadjaran"] },
  { name: "Universitas Sebelas Maret", domain: "uns.ac.id", keys: ["uns", "universitassebelasmaret", "sebelasmaret"] },
  { name: "Universitas Negeri Yogyakarta", domain: "uny.ac.id", keys: ["uny", "universitasnegeriyogyakarta"] },
  { name: "Universitas Negeri Semarang", domain: "unnes.ac.id", keys: ["unnes", "universitasnegerisemarang"] },
  { name: "Universitas Negeri Malang", domain: "um.ac.id", keys: ["um", "universitasnegerimalang"] },
  { name: "Universitas Bina Nusantara", domain: "binus.ac.id", keys: ["binus", "universitasbinanusantara", "bina"] },
  { name: "Universitas Telkom", domain: "telkomuniversity.ac.id", keys: ["telkom", "telkomuniversity", "universitastelkom"] },
  { name: "Universitas Dian Nuswantoro", domain: "dinus.ac.id", keys: ["udinus", "universitasdiannuswantoro", "diannuswantoro", "dinus"] },
  { name: "Universitas Muhammadiyah Yogyakarta", domain: "umy.ac.id", keys: ["umy", "universitasmuhammadiyahyogyakarta"] },
  { name: "Universitas Islam Indonesia", domain: "uii.ac.id", keys: ["uii", "universitasislamindonesia"] },
  { name: "Universitas Katolik Indonesia Atma Jaya", domain: "atmajaya.ac.id", keys: ["atmajaya", "unikaatma"] },
  { name: "Universitas Sanata Dharma", domain: "usd.ac.id", keys: ["usd", "sanatadharma", "universitassanatadharma"] },
  { name: "Universitas Ahmad Dahlan", domain: "uad.ac.id", keys: ["uad", "universitasahmaddahlan"] },
  { name: "Universitas Hasanuddin", domain: "unhas.ac.id", keys: ["unhas", "universitashasanuddin", "hasanuddin"] },
  { name: "Universitas Sumatera Utara", domain: "usu.ac.id", keys: ["usu", "universitassumaterautara"] },
  { name: "Universitas Andalas", domain: "unand.ac.id", keys: ["unand", "universitasandalas"] },
  { name: "Universitas Sriwijaya", domain: "unsri.ac.id", keys: ["unsri", "universitassriwijaya", "sriwijaya"] },
  { name: "Universitas Riau", domain: "unri.ac.id", keys: ["unri", "universitasriau"] },
  { name: "Universitas Udayana", domain: "unud.ac.id", keys: ["unud", "universitasudayana", "udayana"] },
  { name: "Universitas Jenderal Soedirman", domain: "unsoed.ac.id", keys: ["unsoed", "jenderalsoedirman", "soedirman"] },
  { name: "Universitas Negeri Surabaya", domain: "unesa.ac.id", keys: ["unesa", "universitasnegerisurabaya"] },
  { name: "Universitas Islam Negeri Sunan Kalijaga", domain: "uin-suka.ac.id", keys: ["uinsuka", "sunankalijaga"] },
  { name: "Universitas Islam Negeri Maulana Malik Ibrahim", domain: "uin-malang.ac.id", keys: ["uinmalang", "maulanamalikibrahim"] },
  { name: "Universitas Pelita Harapan", domain: "uph.edu", keys: ["uph", "pelitaharapan", "universitaspelitaharapan"] },
  { name: "Universitas Multimedia Nusantara", domain: "umn.ac.id", keys: ["umn", "multimedianusantara", "universitasmultimedianusantara"] },
  { name: "Universitas Prasetiya Mulya", domain: "pmbs.ac.id", keys: ["prasetiyamulya", "pmbs"] },
  { name: "Universitas Ciputra", domain: "ciputra.ac.id", keys: ["ciputra", "universitasciputra"] },
  { name: "Universitas Tarumanagara", domain: "untar.ac.id", keys: ["untar", "tarumanagara", "universitastarumanagara"] },
  { name: "Universitas Trisakti", domain: "trisakti.ac.id", keys: ["trisakti", "universitastrisakti"] },
  { name: "Universitas Mercu Buana", domain: "mercubuana.ac.id", keys: ["mercubuana", "universitasmercubuana"] },
  { name: "Universitas Gunadarma", domain: "gunadarma.ac.id", keys: ["gunadarma", "universitasgunadarma"] },
  { name: "Universitas Atma Jaya Yogyakarta", domain: "uajy.ac.id", keys: ["uajy", "atmajayayogyakarta"] },
  { name: "Universitas Esa Unggul", domain: "esaunggul.ac.id", keys: ["esaunggul", "universitasesaunggul"] },
  { name: "Universitas Muhammadiyah Malang", domain: "umm.ac.id", keys: ["umm", "universitasmuhammadiyahmalang"] },
  { name: "Universitas Negeri Padang", domain: "unp.ac.id", keys: ["unp", "universitasnegeripadang"] },
  { name: "Universitas Negeri Makassar", domain: "unm.ac.id", keys: ["unm", "universitasnegerimakassar"] },
  { name: "Universitas Lambung Mangkurat", domain: "ulm.ac.id", keys: ["ulm", "lambungmangkurat"] },
  { name: "Universitas Syiah Kuala", domain: "usk.ac.id", keys: ["usk", "syiahkuala", "unsyiah"] },
  { name: "Universitas Sam Ratulangi", domain: "unsrat.ac.id", keys: ["unsrat", "samratulangi"] },
  { name: "Universitas Jember", domain: "unej.ac.id", keys: ["unej", "universitasjember"] },
  { name: "Universitas Nusa Cendana", domain: "undana.ac.id", keys: ["undana", "nusacendana"] },
];

// ------------------------------------------------------------
// HELPER INTERNAL
// ------------------------------------------------------------
/** Bersihkan teks untuk pencocokan: huruf kecil, tanpa spasi & tanda baca. */
function clean(s: string): string {
  return (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

/**
 * Cari entri katalog yang paling cocok untuk sebuah nama.
 * Pencocokan: alias (keys) yang menjadi bagian dari nama, atau sebaliknya.
 */
export function matchInstitution(name: string): InstitutionEntry | null {
  const n = clean(name);
  if (!n) return null;
  for (const entry of INSTITUTIONS) {
    for (const key of entry.keys) {
      if (!key) continue;
      if (n === key) return entry;
      // alias cukup panjang agar tidak salah cocok (mis. "ui" terlalu pendek bila berdiri sendiri)
      if (key.length >= 3 && (n.includes(key) || key.includes(n))) return entry;
    }
  }
  return null;
}

/** Domain website dari nama institusi (katalog dulu, lalu tebakan dari nama). */
export function institutionDomain(name: string): string {
  const matched = matchInstitution(name);
  if (matched) return matched.domain;
  return guessDomain(name);
}

/**
 * Tebak domain situs dari nama institusi (untuk favicon).
 *   "Universitas Dian Nuswantoro" → "udinus.ac.id"  (singkatan kata depan + kata terakhir)
 *   "SMAN 2 Kudus"                → "sman2kudus.sch.id"
 *   "SMA Negeri 1 Semarang"       → "sman1semarang.sch.id"
 */
export function guessDomain(name: string): string {
  const raw = (name || "").trim();
  if (!raw) return "";

  // Sudah berupa domain? pakai apa adanya.
  if (/\.[a-z]{2,}$/i.test(raw) && !/\s/.test(raw)) return raw.toLowerCase();

  const words = raw.split(/\s+/).filter(Boolean);

  // Sekolah: SMA / SMK / SMP / MAN / MTs (negeri) → <singkatan><nomor><kota>.sch.id
  // "SMAN 2 Kudus" → "sman2kudus.sch.id", "SMA Negeri 1 Semarang" → "sman1semarang.sch.id"
  const firstTok = words[0].toUpperCase().replace(/[^A-Z]/g, "");
  const schoolMatch = firstTok.match(/^(SMA|SMK|SMP|MAN|MA|MTS|SD)(N?)$/);
  if (schoolMatch) {
    const base = schoolMatch[1];
    const isNegeri = schoolMatch[2] === "N" || words.some((w) => /^negeri$/i.test(w));
    const num = words.find((w) => /^\d+$/.test(w)) || "";
    const city = words
      .filter(
        (w, i) =>
          i > 0 &&
          !/^(sma|smk|smp|ma|man|mts|sd|n)$/i.test(w) &&
          !/^negeri$/i.test(w) &&
          !/^\d+$/.test(w)
      )
      .join("")
      .toLowerCase();
    return `${base.toLowerCase()}${isNegeri ? "n" : ""}${num}${city}.sch.id`;
  }

  // Kampus: singkatan kata depan berhuruf kapital + kata terakhir (non-generik)
  const generic = new Set([
    "universitas", "institut", "sekolah", "tinggi", "politeknik", "akademi",
    "negeri", "swasta", "islam", "katolik", "kristen", "hindu", "buddha",
  ]);
  const abbr = words
    .slice(0, -1)
    .filter((w) => /^[A-Z]/.test(w))
    .map((w) => w[0])
    .join("")
    .toLowerCase();
  const tail = words
    .filter((w) => !generic.has(w.toLowerCase()) && /^[A-Za-z]/.test(w))
    .pop()?.toLowerCase() || "";

  const slug = (abbr && tail ? abbr + tail : tail || words.join("").toLowerCase()).replace(/[^a-z0-9]/g, "");
  return slug ? `${slug}.ac.id` : "";
}

/** URL favicon dari sebuah domain. */
export function faviconForDomain(domain: string): string {
  const d = (domain || "").trim();
  if (!d) return "";
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(d)}&sz=128`;
}

/**
 * LOGO OTOMATIS untuk sebuah nama institusi.
 * Mengembalikan URL logo, atau "" bila tidak dapat ditentukan
 * (pemanggil memakai default monogram).
 */
export function resolveEducationLogo(name: string): string {
  const domain = institutionDomain(name);
  return domain ? faviconForDomain(domain) : "";
}

/** Apakah nama cocok dengan katalog institusi (dipakai untuk badge/cepat). */
export function hasCuratedLogo(name: string): boolean {
  return matchInstitution(name) !== null;
}

// ------------------------------------------------------------
// SARAN AUTOCOMPLETE untuk field "Institusi"
// ------------------------------------------------------------
/** Cari institusi dari katalog berdasarkan kata kunci yang diketik. */
export function suggestInstitutions(query: string, limit = 6): InstitutionEntry[] {
  const q = clean(query);
  if (!q) return [];
  const starts: InstitutionEntry[] = [];
  const contains: InstitutionEntry[] = [];
  for (const entry of INSTITUTIONS) {
    const name = clean(entry.name);
    const hitStart = entry.keys.some((k) => k.startsWith(q)) || name.startsWith(q);
    const hitAny = entry.keys.some((k) => k.includes(q)) || name.includes(q);
    if (hitStart) starts.push(entry);
    else if (hitAny) contains.push(entry);
  }
  return [...starts, ...contains].slice(0, limit);
}
