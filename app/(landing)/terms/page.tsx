import React from "react";
import Header from "@/features/shared/components/Header";
import Footer from "@/features/shared/components/Footer";

const TermsPage = () => {
  return (
    <div className="bg-[#f7f9fa] z-50">
      <Header />

      <section
        id="Terms"
        className="max-w-5xl min-h-screen mx-auto px-2 lg:px-4 py-4 mb-20"
      >
        <div className="w-full mx-auto pt-6 pb-10 lg:pt-10 lg:pb-20">
          <h2 className="font-bold bg-gradient-to-r from-blue-700 to-cyan-600 bg-clip-text text-transparent">
            Aturan dan Syarat Penggunaan
          </h2>
          <p className="text-neutral2">Bengkel Koding</p>
        </div>

        <div className="flex flex-col gap-4 lg:gap-6">
          <div>
            <h3 className="lg:text-xl font-semibold mb-1">Pendahuluan</h3>
            <p className="text-sm lg:text-base">
              Selamat datang di <strong>Bengkel Koding</strong>! Dengan
              mengakses situs ini, Anda setuju untuk mematuhi dan terikat oleh
              Syarat dan Ketentuan berikut. Jika Anda tidak menyetujui salah
              satu bagian dari ketentuan ini, harap jangan menggunakan layanan
              kami.
            </p>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">Definisi</h3>
            <ul className="text-sm lg:text-base list-disc list-inside">
              <li>
                <strong>Bengkel Koding</strong>: Platform pelatihan pemrograman
                yang dikelola oleh Program Studi S1 Teknik Informatika
                Universitas Dian Nuswantoro.
              </li>
              <li>
                <strong>Pengguna</strong>: Setiap individu atau organisasi yang
                mengakses situs dan menggunakan layanan kami.
              </li>
              <li>
                <strong>Konten</strong>: Segala informasi, materi, atau data
                yang tersedia di situs ini, termasuk materi pelatihan, artikel,
                video, dan lainnya.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Layanan yang Disediakan
            </h3>
            <p className="text-sm lg:text-base">
              Kami menyediakan layanan edukasi dalam bentuk:
            </p>
            <ul className="text-sm lg:text-base list-disc list-inside">
              <li>Kursus online dan offline terkait pemrograman.</li>
              <li>Proyek praktis dan sumber daya pembelajaran.</li>
              <li>Dukungan belajar melalui komunitas dan mentor.</li>
            </ul>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Hak Kekayaan Intelektual
            </h3>
            <p className="text-sm lg:text-base">
              Semua konten di situs ini, termasuk desain, teks, grafik, video,
              dan materi lainnya, adalah milik <strong>Bengkel Koding</strong>{" "}
              atau pihak ketiga yang telah memberikan izin kepada kami. Pengguna
              dilarang untuk:
            </p>
            <ul className="text-sm lg:text-base list-disc list-inside">
              <li>
                Menyalin, mendistribusikan, atau memodifikasi konten tanpa izin
                tertulis.
              </li>
              <li>
                Menggunakan konten untuk tujuan komersial tanpa persetujuan.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">Penggunaan Situs</h3>
            <p className="text-sm lg:text-base">Pengguna setuju untuk:</p>
            <ul className="text-sm lg:text-base list-disc list-inside">
              <li>Tidak menggunakan situs ini untuk tujuan ilegal.</li>
              <li>
                Tidak mencoba mengakses bagian situs yang dilindungi tanpa izin.
              </li>
              <li>Tidak mengganggu atau merusak infrastruktur situs.</li>
            </ul>
            <p className="text-sm lg:text-base">
              Kami berhak menangguhkan atau menghentikan akses Anda jika
              ditemukan pelanggaran terhadap ketentuan ini.
            </p>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Pendaftaran dan Akun Pengguna
            </h3>
            <p className="text-sm lg:text-base">
              Anda bertanggung jawab untuk menjaga kerahasiaan informasi akun
              Anda dan setuju untuk:
            </p>
            <ul className="text-sm lg:text-base list-disc list-inside">
              <li>Memberikan informasi yang akurat dan terkini.</li>
              <li>
                Segera memberi tahu kami jika terdapat pelanggaran keamanan atau
                penggunaan akun tanpa izin.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Batasan Tanggung Jawab
            </h3>
            <p className="text-sm lg:text-base">
              Kami tidak bertanggung jawab atas:
            </p>
            <ul className="text-sm lg:text-base list-disc list-inside">
              <li>
                Kerugian langsung, tidak langsung, atau konsekuensi yang timbul
                dari penggunaan situs ini.
              </li>
              <li>
                Kesalahan atau ketidaktepatan dalam materi yang disediakan.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Perubahan pada Ketentuan
            </h3>
            <p className="text-sm lg:text-base">
              Kami dapat memperbarui Syarat dan Ketentuan ini kapan saja tanpa
              pemberitahuan sebelumnya. Versi terbaru akan selalu tersedia di
              situs kami.
            </p>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Hukum yang Berlaku
            </h3>
            <p className="text-sm lg:text-base">
              Syarat dan Ketentuan ini diatur oleh hukum yang berlaku di
              Indonesia. Segala sengketa yang timbul akan diselesaikan melalui
              jalur hukum yang sesuai.
            </p>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">Kontak</h3>
            <p className="text-sm lg:text-base">
              Jika Anda memiliki pertanyaan atau keluhan mengenai Syarat dan
              Ketentuan ini, silakan hubungi kami melalui{" "}
              <strong>bengkelkodingudinus@gmail.com</strong>.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default TermsPage;
