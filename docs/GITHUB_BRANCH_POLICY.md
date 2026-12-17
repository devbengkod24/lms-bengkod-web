# Aturan Push, Pull Request, dan Rilis LMS Bengkel Koding

**Status** · Usulan SOP untuk ditetapkan PL.

| Repositori | Default branch GitHub | Target PR pekerjaan | Target rilis |
| --- | --- | --- | --- |
| [LMS Web](https://github.com/devbengkod24/lms-bengkod-web) | `development` | `development` | `production_v3` |
| [LMS API](https://github.com/devbengkod24/lms-bengkod-api) | `production_v3` | `development` | `production_v3` |

## Ukuran dan cakupan PR

Fokuskan satu PR pada satu alur pengguna atau satu kelompok fitur yang dapat ditinjau, diuji, dan dikembalikan secara mandiri. Targetkan **maksimal 25 file**. Gunakan jumlah file sebagai panduan awal dan pertimbangkan risiko perubahan, terutama untuk hak akses, pengumpulan tugas, dan penilaian.

| Ukuran | File berubah | Tindakan |
| --- | ---: | --- |
| Kecil | 1–10 | Ideal untuk satu perubahan terarah. |
| Sedang | 11–25 | Wajar jika semua file mendukung tujuan yang sama. |
| Besar | 26–50 | Sebaiknya pecah per alur. Jika tetap satu PR, koordinasikan dengan PL sebelum mengajukan review. |
| Sangat besar | >50 | Diskusikan rencana pemecahan dengan PL sebelum membuka PR. |

- Pisahkan refactor, redesign, perbaikan bug, dan fitur baru jika dapat dirilis sendiri. Sertakan tes yang membuktikan perubahan dalam PR yang sama.
- Contoh pemecahan modul mahasiswa meliputi PR dashboard, PR pendaftaran kelas, dan PR ujian. Jangan memisahkan komponen dari hook yang dibutuhkannya hanya demi mengejar jumlah file.
- Jika perubahan besar harus tetap bersama, tulis alasan, urutan review, bukti uji per alur, dependensi, dan cara rollback di deskripsi PR. Untuk PR besar yang sudah terbuka, batasi revisi pada temuan review dan pindahkan fitur tambahan ke tiket lain.
- Hitung seluruh file pada tab **Files changed** di GitHub. Untuk memeriksa commit lokal sebelum push, jalankan `git fetch origin` lalu `git diff --shortstat origin/development...HEAD` untuk PR ke `development`.

## Sebelum push

1. Buat branch kerja dari `origin/development`. Gunakan satu branch per tiket atau perubahan yang bisa direview sendiri.
2. Pakai nama `feat/<role>-<fitur>`, `design/<role>-<halaman>`, `fix/<area>-<bug>`, `refactor/<area>`, atau `docs/<topik>`. Contoh `fix/presensi-akses-kelas`.
3. Cek `git status --short`, `git diff --staged --stat`, dan `git diff --staged --check` sebelum commit. Pastikan diff bebas dari kredensial, `.env` berisi nilai asli, dan data mahasiswa. Gunakan data sintetis untuk screenshot atau fixture.
4. Push ke branch kerja. PR draft boleh dibuka untuk pekerjaan yang masih berjalan. Semua perubahan pada `development` dan `production_v3` masuk lewat PR. Larangan push langsung, force push, dan hapus berlaku untuk kedua branch tersebut, termasuk bagi admin.

```bash
git fetch origin
git switch -c fix/presensi-akses-kelas origin/development
# Jalankan setelah commit perubahan yang sudah diperiksa.
git push -u origin fix/presensi-akses-kelas
```

## Syarat merge ke `development`

- **Cek base PR.** Pilih `development` secara eksplisit, terutama di repo API. Jika memakai GitHub CLI, gunakan `gh pr create --base development` dari branch kerja yang sudah dipush.
- **PR siap ditinjau.** Cantumkan tiket, ringkasan perubahan, role yang terdampak, dan bukti uji pada commit terakhir. Untuk perubahan UI, sertakan screenshot jika membantu reviewer. Pisahkan refactor yang tidak diperlukan dari bugfix legacy.
- **Satu approval dari orang lain.** Reviewer menyetujui perubahan terakhir, dan semua komentar yang memblokir merge sudah diselesaikan. Jika ada perubahan kode setelah approval, minta review ulang sebelum merge.
- **Cek sesuai repo.** Web menjalankan `npm run lint` dan `npx tsc --noEmit`. Untuk landing alumni, jalankan `npm run test:alumni-landing`. Untuk editor artikel, jalankan `node --conditions=import --import tsx scripts/article-roundtrip/run.ts`. Perubahan PHP menjalankan `php -l` untuk file PHP yang diubah. Tes backend yang memakai database hanya dijalankan setelah koneksinya dipastikan memakai database uji terisolasi.
- **Perubahan berisiko punya bukti uji khusus.** Untuk akses role, uji aksi yang diizinkan dan ditolak. Untuk nilai atau penghapusan, pakai fixture dengan riwayat akademik. Untuk API atau migrasi, tulis dampak ke web/mobile, uji kompatibilitas data lama, dan catat cara pulih bila rilis gagal. Minta PL menyetujui risiko sebelum merge.

## Syarat rilis ke `production_v3`

1. PIC merilis `development` ke staging dan mencatat SHA kandidat yang diuji. Pastikan trigger staging tersedia sebelum promosi dan uji alur yang berubah. Jika rilis menyentuh kedua repo, catat pasangan SHA web/API dan urutan rilisnya.
2. Buka PR `development` → `production_v3`. Lampirkan bukti staging, SHA kandidat, catatan migrasi, dan cara pulih jika ada perubahan skema. Jika kandidat berubah setelah diuji, ulangi pemeriksaan yang terdampak.
3. Setelah satu approval teknis dan izin rilis dari PL tercatat di PR, merge pada jadwal rilis. Periksa trigger workflow pada `production_v3` hasil merge. Untuk `push`, pantau deploy yang dipicu merge. Untuk `workflow_dispatch`, jalankan deploy dari `production_v3`. PIC mencatat SHA yang dirilis dan hasil smoke test produksi.
4. Untuk insiden yang butuh hotfix, minta izin PL di PR, buat `fix/<area>-<bug>` dari `origin/production_v3`, dan ajukan PR ke `production_v3` dengan review serta bukti uji terfokus. Setelah rilis, sinkronkan perbaikan ke `development` lewat PR.

## Berlaku sekarang dan cara menegakkan di GitHub

Kedua repo privat. Pada 9 Desember 2026, GitHub mengembalikan `403` pada pemeriksaan Rulesets dan Branch Protection untuk kedua branch, dengan pesan bahwa fitur tersebut memerlukan upgrade paket atau repo publik. Selama pengaturan itu belum tersedia, reviewer dan PIC merge menegakkan SOP ini lewat PR.

Saat fitur tersedia, admin bisa membuat *branch ruleset* untuk `development` dan `production_v3` di masing-masing repo. Aktifkan PR wajib dengan minimal satu approval, pembatalan approval lama saat ada commit yang mengubah diff, penyelesaian percakapan sebelum merge, blokir force push, dan pembatasan hapus. Terapkan tanpa bypass rutin. [Aturan branch ruleset GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rules-for-rulesets)

Kedua repo memiliki workflow **Build & Deploy**. Pada 9 Desember 2026, versi di `development` memakai `workflow_dispatch` dan versi di `production_v3` memakai `push`. Kedua versi belum menjalankan pemeriksaan PR. [Deploy Web di GitHub](https://github.com/devbengkod24/lms-bengkod-web/actions/workflows/deploy.yml) · [Deploy API di GitHub](https://github.com/devbengkod24/lms-bengkod-api/actions/workflows/main.yml)

Buat workflow `pull_request` terpisah jika ingin menjalankan lint, TypeScript, dan tes sebelum merge. GitHub Actions bisa menjalankan check tersebut, sementara *required status checks* baru bisa diwajibkan setelah proteksi branch tersedia. Aktifkan kewajiban check setelah nama job tampil dan lulus pada PR uji untuk setiap target yang akan dilindungi. [Status checks pada branch yang dilindungi](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches#require-status-checks-before-merging)
