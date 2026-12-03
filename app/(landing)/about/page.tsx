"use client";
import React, { useEffect, useState } from "react";
import Header from "@/features/shared/components/Header";
import Footer from "@/features/shared/components/Footer";
import Image from "next/image";
import { getAboutStatistics } from "../../api/aboutPage";

const AboutPage = () => {
  const [dataStatistics, setDataStatistics] = useState([
    {
      active_assistants: 0,
      active_students: 0,
      total_classrooms: 0,
      total_courses: 0,
    },
  ]);

  const labelStatistics = [
    {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" className="w-full">
          <path d="M242-249q-20-11-31-29.5T200-320v-192l-96-53q-11-6-16-15t-5-20q0-11 5-20t16-15l338-184q9-5 18.5-7.5T480-829q10 0 19.5 2.5T518-819l381 208q10 5 15.5 14.5T920-576v256q0 17-11.5 28.5T880-280q-17 0-28.5-11.5T840-320v-236l-80 44v192q0 23-11 41.5T718-249L518-141q-9 5-18.5 7.5T480-131q-10 0-19.5-2.5T442-141L242-249Zm238-203 274-148-274-148-274 148 274 148Zm0 241 200-108v-151l-161 89q-9 5-19 7.5t-20 2.5q-10 0-20-2.5t-19-7.5l-161-89v151l200 108Zm0-241Zm0 121Zm0 0Z" />
        </svg>
      ),
      label: "Mahasiswa Aktif",
    },
    {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" className="w-full">
          <path d="M40-272q0-34 17.5-62.5T104-378q62-31 126-46.5T360-440q66 0 130 15.5T616-378q29 15 46.5 43.5T680-272v32q0 33-23.5 56.5T600-160H120q-33 0-56.5-23.5T40-240v-32Zm800 112H738q11-18 16.5-38.5T760-240v-40q0-44-24.5-84.5T666-434q51 6 96 20.5t84 35.5q36 20 55 44.5t19 53.5v40q0 33-23.5 56.5T840-160ZM360-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Zm400-160q0 66-47 113t-113 47q-11 0-28-2.5t-28-5.5q27-32 41.5-71t14.5-81q0-42-14.5-81T544-792q14-5 28-6.5t28-1.5q66 0 113 47t47 113ZM120-240h480v-32q0-11-5.5-20T580-306q-54-27-109-40.5T360-360q-56 0-111 13.5T140-306q-9 5-14.5 14t-5.5 20v32Zm240-320q33 0 56.5-23.5T440-640q0-33-23.5-56.5T360-720q-33 0-56.5 23.5T280-640q0 33 23.5 56.5T360-560Zm0 320Zm0-400Z" />
        </svg>
      ),
      label: "Asisten Aktif",
    },
    {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" className="w-full">
          <path d="M240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h480q33 0 56.5 23.5T800-800v640q0 33-23.5 56.5T720-80H240Zm0-80h480v-640h-80v245q0 12-10 17.5t-20-.5l-49-30q-10-6-20.5-6t-20.5 6l-49 30q-10 6-20.5.5T440-555v-245H240v640Zm0 0v-640 640Zm200-395q0 12 10.5 17.5t20.5-.5l49-30q10-6 20.5-6t20.5 6l49 30q10 6 20 .5t10-17.5q0 12-10 17.5t-20-.5l-49-30q-10-6-20.5-6t-20.5 6l-49 30q-10 6-20.5.5T440-555Z" />
        </svg>
      ),
      label: "Kelas Aktif",
    },
    {
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960" className="w-full">
          <path d="M440-400h80q17 0 28.5-11.5T560-440q0-17-11.5-28.5T520-480h-80q-17 0-28.5 11.5T400-440q0 17 11.5 28.5T440-400Zm0-120h240q17 0 28.5-11.5T720-560q0-17-11.5-28.5T680-600H440q-17 0-28.5 11.5T400-560q0 17 11.5 28.5T440-520Zm0-120h240q17 0 28.5-11.5T720-680q0-17-11.5-28.5T680-720H440q-17 0-28.5 11.5T400-680q0 17 11.5 28.5T440-640ZM320-240q-33 0-56.5-23.5T240-320v-480q0-33 23.5-56.5T320-880h480q33 0 56.5 23.5T880-800v480q0 33-23.5 56.5T800-240H320Zm0-80h480v-480H320v480ZM160-80q-33 0-56.5-23.5T80-160v-520q0-17 11.5-28.5T120-720q17 0 28.5 11.5T160-680v520h520q17 0 28.5 11.5T720-120q0 17-11.5 28.5T680-80H160Zm160-720v480-480Z" />
        </svg>
      ),
      label: "Kursus Tersedia",
    },
  ];

  const batch21 = [
    { name: "Arif Saputra", nim: "A11.2021.13480", role: "Web Developer" },
    { name: "Samuel Andrey Aji Prasetya", nim: "A11.2021.13716", role: "System Developer" },
    { name: "Rayhan Ashlikh Rosyada", nim: "A11.2021.13398", role: "System Developer" },
    { name: "Muhamad Alif Anwar", nim: "A11.2021.13717", role: "Web Developer" },
    { name: "Muhamad Fannan Najma Falahi", nim: "A11.2021.13639", role: "Mobile Developer" },
    { name: "Shaka Arisya", nim: "A11.2021.13406", role: "Mobile Developer" },
    { name: "Itsna Maulana Hasan", nim: "A11.2021.13366", role: "Mobile Developer" },
    { name: "Ibrahim Mahardhika", nim: "A11.2021.13603", role: "Mobile Developer" },
    { name: "Hafiz Aminsalim", nim: "A11.2021.13218", role: "Web Developer" },
  ];

  const batch22 = [
    { name: "Gayuh Widyanata", nim: "A11.2022.14636", role: "Backend Developer" },
    { name: "Nurudin Wafiq Mustaqim", nim: "A11.2022.14797", role: "Fullstack Developer" },
    { name: "Restu Aditya Setyawan", nim: "A11.2022.14654", role: "Mobile Developer" },
    { name: "Maulidya Ayu Ardiena", nim: "A11.2022.14310", role: "UI/UX" },
  ];

  const batch20 = [
    { name: "Data mahasiswa belum tersedia", role: "" },
  ];

  const batch23 = [
    { name: "Irgi Alfarizal Ardiansyah", role: "Developer" },
    { name: "Rafiq Susetya Nugraha", role: "Developer" },
    { name: "Tri Yuliana", role: "Developer" },
    { name: "Aulia Anjali Rizaldi", role: "Developer" },
    { name: "Rindi Fadilah", role: "Developer" },
    { name: "Kamilah Falah Syifa", role: "Developer" },
    { name: "Tiara Sofa", role: "Developer" },
    { name: "Sindu Aditya Janadi", role: "Developer" },
    { name: "Erma Ardelia", role: "Developer" },
    { name: "Naya Nasywa Puspita Haryanto", role: "Developer" },
    { name: "Aisya Nur Syakbani", role: "Developer" },
    { name: "Faris Anugrah", role: "Developer" },
    { name: "Sufyaan Adil Rusydi", role: "Developer" },
    { name: "Suci Ayu Veronica", role: "Developer" },
    { name: "Annisa Angelica Nugraha", role: "Developer" },
    { name: "Muhammad Rakha Keanura", role: "Developer" },
    { name: "Mohamad Aprilian Tanjung", role: "Developer" },
    { name: "Jovan Santosa", role: "Developer" },
    { name: "Yusuf Farhan Abdurrahman", role: "Developer" },
    { name: "Bryant Fawwaz Bernhard", role: "Data Science" },
    { name: "Audi Husen Mustofa", role: "Data Science" },
    { name: "Krisna Nindya Kambara", role: "Data Science" },
    { name: "Auliya Shadrina Nabilah", role: "Data Science" },
    { name: "M. Alauddin Nuurul Hudaa", role: "Data Science" },
    { name: "Destyasti Sri Puspito Widi", role: "Data Science" },
    { name: "Raina Aqila Zahrie", role: "Data Science" },
    { name: "Rio Fardinan", role: "Data Science" },
    { name: "Rizki DWI Latifasari", role: "Data Science" },
    { name: "Fatih Pratama Ramadhan", role: "Data Science" },
    { name: "Helena Hapsari N", role: "Data Science" },
    { name: "Radian Dhuha Farsainsa", role: "Data Science" },
    { name: "Shazia Mirza", role: "Data Science" },
    { name: "Ilham Gozali", role: "Data Science" },
    { name: "Khaura Aqila Maharani", role: "Data Science" },
    { name: "Azmi Khofipah", role: "Data Science" },
    { name: "Muhammad Vendra H", role: "Data Science" },
    { name: "Tegar Aji Pangestu", role: "Data Science" },
  ];

  useEffect(() => {
    const fetchData = async () => {
      const responseStatistics = await getAboutStatistics();
      setDataStatistics(responseStatistics.data);
    };
    fetchData();
  }, []);

  const [selectedBatch, setSelectedBatch] = useState<"20" | "21" | "22" | "23">("23");
  const timDevs = selectedBatch === "20" ? batch20 : selectedBatch === "21" ? batch21 : selectedBatch === "22" ? batch22 : batch23;

  // Atur src + posisi crop per batch di sini. Kalau ada foto yang masih
  // kepotong nggak pas (misal wajah kepotong di atas/bawah), tinggal ubah
  // nilai objectPosition-nya. Format: "horizontal vertical" (contoh: "center top",
  // "center 30%", "center bottom", "left center", dst).
  const batchPhotos: Record<
    "20" | "21" | "22" | "23",
    { src: string; objectPosition: string }
  > = {
    "20": { src: "/img/batch/2020.jpg", objectPosition: "center 14%" },
    "21": { src: "/img/batch/2021.jpg", objectPosition: "center 12%" },
    "22": { src: "/img/batch/2022.jpg", objectPosition: "center center" },
    "23": { src: "/img/batch/2023.jpg", objectPosition: "center 85%" },
  };

  const groupedByRole = timDevs.reduce((acc, member) => {
    if (!acc[member.role]) acc[member.role] = [];
    acc[member.role].push(member.name);
    return acc;
  }, {} as Record<string, string[]>);

  const stats = [
    { label: labelStatistics[0].label, value: dataStatistics[0].active_students, icon: labelStatistics[0].icon },
    { label: labelStatistics[1].label, value: dataStatistics[0].active_assistants, icon: labelStatistics[1].icon },
    { label: labelStatistics[2].label, value: dataStatistics[0].total_classrooms, icon: labelStatistics[2].icon },
    { label: labelStatistics[3].label, value: dataStatistics[0].total_courses, icon: labelStatistics[3].icon },
  ];

  return (
    <div className="bg-[#f7f9fa]">
      <Header />

      {/* HERO */}
      <section className="relative h-[420px] sm:h-[480px] lg:h-[56vh] flex items-center">
        <div className="absolute inset-0 z-0">
          <Image
            src="/img/about-us.jpeg"
            alt="Tim Bengkel Koding"
            fill
            className="object-cover"
            style={{ objectPosition: "center 75%" }}
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0f172a]/90 via-[#0f172a]/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 w-full">
          <div className="mx-auto text-center">
            <span className="inline-flex items-center gap-2 bg-white/10 text-white/90 font-medium text-xs sm:text-sm px-4 py-1.5 rounded-full mb-4 sm:mb-5 backdrop-blur-sm border border-white/20">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Tentang Kami
            </span>
            <h1 className="max-w-2xl mx-auto text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight mb-3 sm:mb-4">
              Tim di Balik{" "}
              <span className="text-white">
                Bengkel Koding
              </span>
            </h1>
            <p className="text-sm sm:text-base text-white/75 max-w-3xl mx-auto leading-relaxed">
              Program pembelajaran praktis dari Teknik Informatika Universitas Dian Nuswantoro yang membimbing mahasiswa menguasai teknologi sesuai minat melalui materi dan pelatihan praktis.
            </p>
          </div>
        </div>
      </section>

      {/* STAT BAR */}
      <section className="relative z-20 -mt-10 mx-4 lg:mx-auto lg:max-w-4xl">
        <div className="bg-white rounded-2xl shadow-md px-3 sm:px-6 py-4 sm:py-5">
          <div className="grid grid-cols-4 divide-x divide-slate-100">
            {stats.map((stat, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-1 sm:gap-1.5 px-1.5 sm:px-4">
                <div className="w-5 h-5 sm:w-6 sm:h-6 text-blue-700">{stat.icon}</div>
                <p className="text-base sm:text-xl font-bold text-slate-900">
                  {stat.value}
                  <span className="text-blue-600">+</span>
                </p>
                <p className="text-[10px] sm:text-xs text-slate-500 font-medium leading-tight">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BATCH + FOTO + MEMBER */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10 md:py-16">

        {/* Batch Selector — scroll horizontal 1 baris, robust untuk jumlah item berapa pun
   (nggak kayak grid yang cuma pas di angka genap tertentu) */}
        <div className="mb-8 md:mb-10 -mx-4 sm:mx-0 px-4 sm:px-0">
          <div className="flex justify-start sm:justify-center overflow-x-auto no-scrollbar">
            <div className="flex gap-2 bg-white border border-slate-100 rounded-full p-1 shadow-sm">
              {["23", "22", "21", "20"].map((batch) => (
                <button
                  key={batch}
                  onClick={() => setSelectedBatch(batch as "21" | "22" | "23")}
                  className={`flex-shrink-0 px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${selectedBatch === batch
                    ? "bg-gradient-to-r from-blue-700 to-cyan-600 text-white shadow-md shadow-blue-600/30"
                    : "text-slate-500 hover:text-slate-800"
                    }`}
                >
                  Batch 20{batch}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Group Photo */}
        <div className="relative w-full h-56 sm:h-64 md:h-80 rounded-2xl overflow-hidden mb-10 md:mb-12 shadow-sm">
          <Image
            src={batchPhotos[selectedBatch].src}
            alt={`Batch ${selectedBatch} Photo`}
            fill
            className="object-cover"
            style={{ objectPosition: batchPhotos[selectedBatch].objectPosition }}
          />
        </div>

        {/* Member List by Role */}
        <div className="space-y-6 md:space-y-8">
          {Object.entries(groupedByRole).map(([role, names]) => (
            <div key={role} className="text-center">
              <p className="inline-block font-bold text-xs sm:text-sm text-blue-700 uppercase tracking-widest mb-2">
                {role}
              </p>
              <p className="text-sm text-slate-500 leading-relaxed">
                {names.join(" · ")}
              </p>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AboutPage;