"use client";

import { motion } from "framer-motion";

export default function WhySection() {
  const cards = [
    {
      color: "blue",
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
        </svg>
      ),
      number: "01 — PROYEK NYATA",
      title: "Proyek Koding Praktis",
      description:
        "Pengalaman ngoding langsung dengan proyek-proyek relevan industri untuk meningkatkan keterampilanmu secara nyata — bukan sekadar teori.",
    },
    {
      color: "yellow",
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#E8A800" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="9" y1="21" x2="9" y2="9" />
        </svg>
      ),
      number: "02 — LIVE CLASS",
      title: "Live Class Interaktif",
      description:
        "Bergabunglah dalam sesi langsung yang interaktif dan belajar dari instruktur terbaik secara real-time, kapanpun kamu siap.",
    },
    {
      color: "red",
      icon: (
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#E84347" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
      number: "03 — PERSONAL",
      title: "Dukungan 1-on-1",
      description:
        "Kami memberikan bimbingan personal bersama mentor berpengalaman untuk membantu kamu mengatasi tantangan dan mencapai tujuan belajar lebih cepat.",
    },
  ];

  return (
    <section className="relative overflow-hidden px-4 py-16 md:px-16 md:py-24" style={{ background: "#F5F7FF" }}>      {/* Dot pattern */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, #c7d4f5 1px, transparent 1.5px)",
          backgroundSize: "28px 28px",
          opacity: 0.5,
        }}
      />
      {/* Fade mask biar dot ga terlalu keras di pinggir */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, #F5F7FF 100%)",
        }}
      />

      {/* Decorative blobs */}
      <div
        className="absolute w-72 h-72 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, #dce7ff 0%, transparent 70%)",
          top: "-80px",
          right: "-60px",
          opacity: 0.6,
        }}
      />
      <div
        className="absolute w-48 h-48 rounded-full pointer-events-none"
        style={{
          background: "radial-gradient(circle, #fff3d6 0%, transparent 70%)",
          bottom: "40px",
          left: "-40px",
          opacity: 0.5,
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between mb-10 md:mb-14 gap-6 text-center md:text-left">
          <div className="w-full">
            <div className="inline-flex items-center gap-2 text-blue-600 font-semibold text-xs md:text-sm mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              Kenapa Kami?
            </div>
            <h2 className="font-bold text-2xl md:text-4xl text-slate-900 leading-tight tracking-tight">
              Support Penuh yang<br className="hidden md:block" />{" "}
              Kalian{" "}
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage: "linear-gradient(95deg, #1D4ED8 10%, #0891B2 90%)",
                }}
              >
                Dapatkan
              </span>{" "}
              Bersama Kami
            </h2>
          </div>
        </div>

        {/* Cards */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: { opacity: 0 },
            visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
          }}
        >
          {cards.map((card) => (
          <motion.div
            key={card.number}
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { type: "spring", stiffness: 120, damping: 20 },
              },
            }}
            whileHover={{ y: -4 }}
            className="relative bg-white rounded-2xl p-6 md:p-8 border border-slate-100 overflow-hidden group hover:shadow-xl transition-shadow duration-200"
          >
            {/* Bottom accent line on hover */}
            <div
              className={`absolute bottom-0 left-0 right-0 h-[3px] rounded-b-2xl opacity-0 group-hover:opacity-100 transition-opacity ${card.color === "blue"
                ? "bg-blue-600"
                : card.color === "yellow"
                  ? "bg-yellow-400"
                  : "bg-red-500"
                }`}
            />

            {/* Icon */}
            <div
              className={`w-14 h-14 rounded-xl flex items-center justify-center mb-5 ${card.color === "blue"
                ? "bg-blue-50"
                : card.color === "yellow"
                  ? "bg-yellow-50"
                  : "bg-red-50"
                }`}
            >
              {card.icon}
            </div>

            {/* Number */}
            <div
              className={`font-bold text-sm tracking-wide mb-2.5 ${card.color === "blue"
                ? "text-blue-600"
                : card.color === "yellow"
                  ? "text-amber-700"
                  : "text-red-500"
                }`}
            >
              {card.number}
            </div>

            {/* Title */}
            <h3 className="font-bold text-lg text-slate-900 mb-2.5 leading-snug">
              {card.title}
            </h3>

            {/* Description */}
            <p className="text-slate-500 text-sm leading-relaxed">
              {card.description}
            </p>
          </motion.div>
        ))}
        </motion.div>
      </div>
    </section>
  );
}
