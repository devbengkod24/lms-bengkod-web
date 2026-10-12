import React from "react";
import Header from "@/features/shared/components/Header";
import Footer from "@/features/shared/components/Footer";

const PrivacyPage = () => {
  return (
    <div className="bg-[#f7f9fa] z-50">
      <Header />

      <section
        id="Privacy"
        className="max-w-5xl min-h-screen mx-auto px-2 lg:px-4 py-4 mb-20"
      >
        <div className="w-full mx-auto pt-6 pb-10 lg:pt-10 lg:pb-20">
          <h2 className="font-bold bg-gradient-to-r from-blue-700 to-cyan-600 bg-clip-text text-transparent">
            Kebijakan Privasi
          </h2>
          <p className="text-neutral2">Bengkel Koding</p>
        </div>

        <div className="flex flex-col gap-4 lg:gap-6">
          <p>
            Kami di <strong>Bengkel Koding</strong> menghormati privasi Anda dan
            berkomitmen untuk melindungi informasi pribadi Anda. Kebijakan
            Privasi ini menjelaskan bagaimana kami mengumpulkan, menggunakan,
            dan melindungi informasi yang Anda berikan kepada kami melalui situs
            ini.
          </p>
          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Informasi yang Kami Kumpulkan
            </h3>
            <p className="text-sm lg:text-base">
              Kami dapat mengumpulkan informasi pribadi dan non-pribadi dari
              pengguna, termasuk:
            </p>
            <ul className="text-sm lg:text-base list-disc list-inside">
              <li>
                <strong>Informasi Pribadi</strong>: Nama, alamat email, dan data
                lainnya yang diberikan saat mendaftar atau menggunakan layanan
                kami.
              </li>
              <li>
                <strong>Informasi Non-Pribadi</strong>: Data teknis seperti
                alamat IP, jenis perangkat, browser, dan aktivitas Anda di situs
                kami.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Penggunaan Informasi
            </h3>
            <p className="text-sm lg:text-base">
              Kami menggunakan informasi yang dikumpulkan untuk:
            </p>
            <ul className="text-sm lg:text-base list-disc list-inside">
              <li>Memberikan dan meningkatkan layanan kami.</li>
              <li>
                Mengelola akun pengguna dan menyediakan akses ke kursus atau
                konten.
              </li>
              <li>
                Mengirimkan pembaruan, penawaran, atau komunikasi terkait
                layanan kami.
              </li>
              <li>Mematuhi peraturan hukum atau kewajiban lainnya.</li>
            </ul>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Penyimpanan dan Perlindungan Data
            </h3>
            <p className="text-sm lg:text-base">
              Kami menggunakan langkah-langkah teknis dan organisasi yang sesuai
              untuk melindungi data Anda dari akses, penggunaan, atau
              pengungkapan yang tidak sah. Informasi Anda disimpan di server
              yang aman dan hanya dapat diakses oleh pihak yang berwenang.
            </p>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Berbagi Informasi dengan Pihak Ketiga
            </h3>
            <p className="text-sm lg:text-base">
              Kami tidak menjual, menyewakan, atau membagikan informasi pribadi
              Anda kepada pihak ketiga, kecuali dalam keadaan berikut:
            </p>
            <ul className="text-sm lg:text-base list-disc list-inside">
              <li>Jika diwajibkan oleh hukum.</li>
              <li>
                Untuk mematuhi perintah pengadilan atau proses hukum lainnya.
              </li>
              <li>
                Untuk melindungi hak, properti, atau keamanan{" "}
                <strong>Bengkel Koding</strong>, pengguna kami, atau pihak lain.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Penggunaan Cookies
            </h3>
            <p className="text-sm lg:text-base">
              Kami menggunakan cookies untuk meningkatkan pengalaman pengguna di
              situs kami. Cookies membantu kami:
            </p>
            <ul className="text-sm lg:text-base list-disc list-inside">
              <li>Mengingat preferensi pengguna.</li>
              <li>
                Melacak aktivitas di situs untuk analisis dan peningkatan. Anda
                dapat mengatur browser Anda untuk menolak cookies, tetapi ini
                dapat mempengaruhi pengalaman Anda di situs kami.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Tautan ke Situs Eksternal
            </h3>
            <p className="text-sm lg:text-base">
              Situs kami mungkin berisi tautan ke situs pihak ketiga. Kami tidak
              bertanggung jawab atas kebijakan privasi atau konten dari situs
              tersebut. Pastikan untuk membaca kebijakan privasi dari situs
              eksternal yang Anda kunjungi.
            </p>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Hak Anda atas Data Anda
            </h3>
            <p className="text-sm lg:text-base">
              Sebagai pengguna, Anda memiliki hak untuk:
            </p>
            <ul className="text-sm lg:text-base list-disc list-inside">
              <li>Meminta akses ke data pribadi Anda yang kami miliki.</li>
              <li>Memperbarui atau mengoreksi informasi pribadi Anda.</li>
              <li>
                Meminta penghapusan data Anda, kecuali jika kami diwajibkan
                menyimpannya oleh hukum.
              </li>
            </ul>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">
              Perubahan pada Kebijakan Privasi
            </h3>
            <p className="text-sm lg:text-base">
              Kami dapat memperbarui Kebijakan Privasi ini dari waktu ke waktu
              untuk mencerminkan perubahan dalam praktik atau hukum yang
              berlaku. Versi terbaru akan selalu tersedia di situs kami.
            </p>
          </div>

          <div>
            <h3 className="lg:text-xl font-semibold mb-1">Kontak</h3>
            <p className="text-sm lg:text-base">
              Jika Anda memiliki pertanyaan atau kekhawatiran tentang Kebijakan
              Privasi ini, silakan hubungi kami melalui{" "}
              <strong>bengkelkodingudinus@gmail.com</strong>.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PrivacyPage;
