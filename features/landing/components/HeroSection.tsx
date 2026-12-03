"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

interface HeroSectionProps {
  statistics: {
    total_students: number;
    total_five_stars: number;
    total_courses: number;
  };
}

const heroContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.04,
    },
  },
};

const heroItemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 120,
      damping: 18,
    },
  },
};

const stageVariants = {
  hidden: { opacity: 0, scale: 0.94 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      type: "spring" as const,
      stiffness: 110,
      damping: 20,
      delay: 0.18,
    },
  },
};

export default function HeroSection({ statistics }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden px-4 py-10 md:px-16 bg-white min-h-0">
      {/* Background radial gradient */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 900px 600px at 78% 20%, #E0EBFF 0%, #EFF4FF 45%, #FFFFFF 80%)",
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Left: Copy (OSS Hero staggered spring entrance) */}
          <motion.div
            className="flex flex-col text-center lg:text-left items-center lg:items-start"
            variants={heroContainerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Eyebrow */}
            <motion.span
              variants={heroItemVariants}
              className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 font-semibold text-xs sm:text-sm px-4 py-1.5 rounded-full w-max mb-4 sm:mb-5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              Mari Belajar
            </motion.span>

            {/* Title */}
            <motion.h1
              variants={heroItemVariants}
              className="font-bold text-4xl sm:text-5xl lg:text-[3.375rem] leading-[1.15] tracking-tight text-slate-900"
            >
              Mengubah{" "}
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage: "linear-gradient(95deg, #1D4ED8 10%, #0891B2 90%)",
                }}
              >
                Ide
              </span>
              <br />
              Menjadi{" "}
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage: "linear-gradient(95deg, #1D4ED8 10%, #0891B2 90%)",
                }}
              >
                Kode
              </span>
            </motion.h1>

            {/* Description */}
            <motion.p
              variants={heroItemVariants}
              className="mt-4 sm:mt-5 text-slate-600 text-sm sm:text-base leading-relaxed max-w-md"
            >
              Ayo mulai petualangan belajarmu bersama kami. Dari kelas
              interaktif hingga bimbingan 1-on-1, semua kamu butuhkan ada di
              satu tempat.
            </motion.p>

            {/* Action Buttons */}
            <motion.div
              variants={heroItemVariants}
              className="flex flex-wrap justify-center lg:justify-start gap-3 sm:gap-3.5 mt-5"
            >
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/masuk"
                  className="inline-block bg-primary1 text-white font-semibold text-sm sm:text-base px-5 sm:px-7 py-3 sm:py-3.5 rounded-xl hover:shadow-lg hover:shadow-blue-600/25 transition-shadow duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                >
                  Mulai Belajar
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/learning-path"
                  className="inline-block bg-transparent text-slate-900 font-semibold text-sm sm:text-base px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl border border-gray-200 hover:border-blue-500 hover:text-blue-600 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
                >
                  Lihat Learning Path
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Right: Visual */}
          <motion.div
            variants={stageVariants}
            initial="hidden"
            animate="visible"
            className="relative mx-auto mt-8 lg:mt-0 w-[260px] sm:w-[320px] md:w-[380px] lg:w-[420px] aspect-square"
          >
            {/* Ring Background */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background: "linear-gradient(160deg, #E0EBFF, #DCE7FF)",
                zIndex: 0,
              }}
            />

            {/* Decorative dots */}
            <span
              className="absolute w-3 h-3 sm:w-4 sm:h-4 rounded-full"
              style={{ background: "#FFC93C", top: "14%", left: "8%", zIndex: 2 }}
            />
            <span
              className="absolute w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
              style={{ background: "#FF5A5F", top: "22%", left: "4%", zIndex: 2 }}
            />
            <span
              className="absolute w-2 h-2 sm:w-3 sm:h-3 rounded-full"
              style={{ background: "#FF5A5F", bottom: "22%", left: "6%", zIndex: 2 }}
            />
            <span
              className="absolute w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
              style={{ background: "#FFC93C", bottom: "14%", left: "12%", zIndex: 2 }}
            />
            <span
              className="absolute w-2 h-2 sm:w-3 sm:h-3 rounded-full"
              style={{ background: "#0EA5E9", bottom: "16%", right: "6%", zIndex: 2 }}
            />
            <span
              className="absolute w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full"
              style={{ background: "#2563EB", bottom: "24%", right: "3%", zIndex: 2 }}
            />

            {/* Side Rail Icons */}
            <div className="flex absolute right-0 sm:right-3 md:right-6 top-[10%] sm:top-[14%] flex-col gap-1.5 sm:gap-2 md:gap-2.5 z-30">
              {[
                <svg key="code" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[18px] sm:h-[18px]">
                  <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
                </svg>,
                <svg key="chart" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[18px] sm:h-[18px]">
                  <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
                </svg>,
                <svg key="globe" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[18px] sm:h-[18px]">
                  <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>,
              ].map((icon, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.08, type: "spring", stiffness: 140, damping: 18 }}
                  className="w-7 h-7 sm:w-9 sm:h-9 md:w-11 md:h-11 bg-white rounded-xl flex items-center justify-center shadow-md"
                >
                  {icon}
                </motion.div>
              ))}
            </div>

            {/* Photo Wrap */}
            <div
              className="absolute inset-[4%] rounded-full overflow-hidden shadow-lg z-10"
              style={{ filter: "drop-shadow(0 24px 40px rgba(20,33,61,0.18))" }}
            >
              <Image
                src="/img/herobaru.png"
                alt="Siswa belajar coding di Bengkel Koding"
                fill
                sizes="(max-width: 640px) 240px, (max-width: 768px) 296px, (max-width: 1024px) 352px, 392px"
                className="object-cover"
                priority
              />
            </div>

            {/* Float Card - Top Left */}
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.34, type: "spring", stiffness: 130, damping: 18 }}
              whileHover={{ y: -3 }}
              className="absolute top-[4%] left-[6%] sm:top-[6%] sm:left-[10%] bg-white rounded-2xl shadow-lg px-3 py-2 sm:px-4 sm:py-3 z-20 flex items-center gap-1.5 sm:gap-2.5 font-semibold text-slate-900 text-xs sm:text-sm whitespace-nowrap"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-[18px] sm:h-[18px]">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              1-on-1 Asistensi
            </motion.div>

            {/* Float Card - Bottom Right */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42, type: "spring", stiffness: 130, damping: 18 }}
              whileHover={{ y: -3 }}
              className="absolute bottom-[6%] right-[4%] sm:bottom-[8%] sm:right-[8%] bg-white rounded-2xl shadow-lg px-3 py-2.5 sm:px-4 sm:py-3.5 z-20 flex flex-col items-start gap-0.5"
            >
              <div className="flex items-center gap-1.5 sm:gap-2">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFC93C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sm:w-5 sm:h-5">
                  <circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                </svg>
                <span className="font-bold text-slate-900 text-base sm:text-lg">20+</span>
              </div>
              <span className="text-slate-500 text-[10px] sm:text-xs">Mentor Berpengalaman</span>
            </motion.div>
          </motion.div>
        </div>

        {/* Stats Strip */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.36, type: "spring", stiffness: 120, damping: 20 }}
          className="mt-8 pt-6 md:pt-8 border-t border-gray-200"
        >
          <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center sm:gap-0">
            <div className="text-center sm:text-left sm:pr-12 sm:border-r sm:border-gray-200">
              <span className="font-bold text-xl sm:text-3xl text-slate-900">
                {statistics.total_students}
                <span className="text-blue-600">+</span>
              </span>
              <p className="text-slate-500 text-xs sm:text-sm">Mahasiswa</p>
            </div>

            <div className="text-center sm:text-left sm:px-12 sm:border-r sm:border-gray-200">
              <span className="font-bold text-xl sm:text-3xl text-slate-900">
                {statistics.total_five_stars}
                <span className="text-blue-600">+</span>
              </span>
              <p className="text-slate-500 text-xs sm:text-sm">Bintang 5</p>
            </div>

            <div className="text-center sm:text-left sm:pl-12">
              <span className="font-bold text-xl sm:text-3xl text-slate-900">
                {statistics.total_courses}
                <span className="text-blue-600">+</span>
              </span>
              <p className="text-slate-500 text-xs sm:text-sm">Kursus</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
