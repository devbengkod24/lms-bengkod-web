import type { ApiBuilderField } from "@/features/shared/kursus/form-builder/article-editor/conversion";

const fence = "```";

const mainSection = `# Fitur Markdown

Paragraf dengan **tebal**, *miring*, ~~coret~~, \`inline code\`, dan [tautan **tebal**](https://developer.mozilla.org/id/docs/Web).
Baris kedua di paragraf yang sama.

- Item pertama dengan paragraf

  Paragraf kedua di dalam item pertama.

- Item kedua
  - Sub item A
  - Sub item B
    1. Langkah satu
    2. Langkah dua

> Kutipan paragraf pertama.
>
> Kutipan paragraf kedua dengan \`kode\`.

| Kiri | Tengah | Kanan | Bawaan |
|:-----|:------:|------:|--------|
| a    | b      | c     | d      |
| 1    | **2**  | [tiga](https://contoh.com) | \`a\\|b\` |

${fence}bash title="Install dependensi"
npm install next react
${fence}

<div align="center">
  <strong>HTML mentah</strong>
</div>

https://www.youtube.com/watch?v=dQw4w9WgXcQ

![Diagram client server](https://contoh.com/client_server.png)

- [ ] Tugas belum selesai
- [x] Tugas selesai`;

const edgeCaseSection = `3. Mulai dari tiga
4. Empat

1) Kurung satu
2) Kurung dua

Teks dengan snake_case_name, 2 * 3 = 6, &lt;p&gt; sebagai entity, \\*bintang\\* literal, dan tekan <kbd>F12</kbd>.

Lihat [dokumentasi][mdn] atau https://youtu.be/ab_cd-EF_12 di tengah kalimat, juga www.dinus.ac.id.

[mdn]: https://developer.mozilla.org

Judul Setext
============

#### Heading empat

***

Baris pertama<br>baris kedua lewat tag br.

![Diagram kecil rata kiri](https://contoh.com/kecil.png#w=25&a=left)

${fence}
kode tanpa bahasa
${fence}

${fence}js
const nilai = \`template \${x}\`;
${fence}

    kode indentasi`;

export const featureFixture: ApiBuilderField[] = [
  { id: 1, type: "richtext", content: mainSection, sort_order: 1 },
  { id: 2, type: "image", content: "https://contoh.com/komponen-gambar.png", sort_order: 2 },
  { id: 3, type: "video", content: "https://youtu.be/dQw4w9WgXcQ", sort_order: 3 },
  { id: 4, type: "richtext", content: edgeCaseSection, sort_order: 4 },
  { id: 5, type: "richtext", content: "Penutup materi.", sort_order: 5 },
  { id: 6, type: "file", content: '{"label":"Lampiran"}', sort_order: 6 },
  { id: 7, type: "image", content: "https://contoh.com/komponen-sedang.png#w=37&a=right", sort_order: 7 },
];
