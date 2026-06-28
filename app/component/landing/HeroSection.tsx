"use client";

import Image from "next/image";
import Link from "next/link";

interface HeroSectionProps {
  statistics: {
    total_students: number;
    total_five_stars: number;
    total_courses: number;
  };
}

export default function HeroSection({ statistics }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden px-16 py-10 bg-white min-h-0">
      <style>{`
        @keyframes floatA {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        @keyframes floatB {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.75); }
        }
        @keyframes pulseGlow {
          0%, 100% { box-shadow: 0 4px 12px rgba(37, 99, 235, 0.08); }
          50% { box-shadow: 0 4px 20px rgba(37, 99, 235, 0.35); }
        }
        .glow-a { animation: pulseGlow 2.5s ease-in-out infinite; }
        .glow-b { animation: pulseGlow 2.5s ease-in-out infinite 0.8s; }
        .glow-c { animation: pulseGlow 2.5s ease-in-out infinite 1.6s; }
        .float-a { animation: floatA 3.5s ease-in-out infinite; }
        .float-b { animation: floatB 4.2s ease-in-out infinite 0.8s; }
        .dot-blink-a { animation: blink 2s ease-in-out infinite; }
        .dot-blink-b { animation: blinkB 2.6s ease-in-out infinite 0.5s; }
      `}</style>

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
          {/* Left: Copy */}
          <div className="flex flex-col">
            {/* Eyebrow */}
            <span className="inline-flex items-center gap-2 bg-blue-50 text-blue-600 font-semibold text-sm px-4 py-1.5 rounded-full w-max mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
              Mari Belajar
            </span>

            {/* Title */}
            <h1 className="font-bold text-5xl lg:text-[3.375rem] leading-[1.15] tracking-tight text-slate-900">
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
            </h1>

            {/* Description */}
            <p className="mt-5 text-slate-600 text-md leading-relaxed max-w-md">
              Ayo mulai petualangan belajarmu bersama kami. Dari kelas
              interaktif hingga bimbingan 1-on-1, semua kamu butuhkan ada di
              satu tempat.
            </p>

            {/* Action Buttons */}
            <div className="flex gap-3.5 mt-5">
              <Link
                href="/masuk"
                className="bg-primary1 text-white font-semibold text-base px-7 py-3.5 rounded-xl hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/30 transition-all duration-150"
              >
                Mulai Belajar
              </Link>
              <Link
                href="/learning-path"
                className="bg-transparent text-slate-900 font-semibold text-base px-6 py-3.5 rounded-xl border border-gray-200 hover:border-blue-500 hover:text-blue-600 transition-all duration-150"
              >
                Lihat Learning Path
              </Link>
            </div>
          </div>

          {/* Right: Visual */}
          <div className="relative flex justify-center items-center scale-[0.9]">
            {/* Ring Background */}
            <div
              className="absolute rounded-full aspect-square"
              style={{
                width: "460px",
                background: "linear-gradient(160deg, #E0EBFF, #DCE7FF)",
                zIndex: 0,
              }}
            />

            {/* Decorative dots — mengikuti kurva lingkaran */}
            {/* Kiri atas */}
            <span className="absolute w-4 h-4 rounded-full dot-blink-a"
              style={{ background: "#FFC93C", top: "14%", left: "8%", zIndex: 2 }} />
            <span className="absolute w-2 h-2 rounded-full dot-blink-b"
              style={{ background: "#FF5A5F", top: "22%", left: "4%", zIndex: 2, animationDelay: "0.6s" }} />

            {/* Kiri bawah */}
            <span className="absolute w-3 h-3 rounded-full dot-blink-b"
              style={{ background: "#FF5A5F", bottom: "22%", left: "6%", zIndex: 2, animationDelay: "1s" }} />
            <span className="absolute w-2 h-2 rounded-full dot-blink-a"
              style={{ background: "#FFC93C", bottom: "14%", left: "12%", zIndex: 2, animationDelay: "0.3s" }} />

            {/* Kanan bawah */}
            <span className="absolute w-3 h-3 rounded-full dot-blink-a"
              style={{ background: "#0EA5E9", bottom: "16%", right: "6%", zIndex: 2, animationDelay: "0.8s" }} />
            <span className="absolute w-2 h-2 rounded-full dot-blink-b"
              style={{ background: "#2563EB", bottom: "24%", right: "3%", zIndex: 2, animationDelay: "1.3s" }} />

            {/* Side Rail Icons */}
            <div className="absolute right-6 top-[14%] flex flex-col gap-2.5 z-10">
              {[
                <svg key="code" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
                </svg>,
                <svg key="chart" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
                </svg>,
                <svg key="globe" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>,
              ].map((icon, i) => (
                <div key={i} className={`w-11 h-11 bg-white rounded-xl flex items-center justify-center shadow-md ${i === 0 ? "glow-a" : i === 1 ? "glow-b" : "glow-c"}`}>
                  {icon}
                </div>
              ))}
            </div>

            {/* Photo Wrap */}
            <div
              className="relative z-10 w-[420px] h-[420px] rounded-full overflow-hidden shadow-lg"
              style={{ filter: "drop-shadow(0 24px 40px rgba(20,33,61,0.18))" }}
            >
              <Image
                src="/img/herobaru.png"
                alt="Siswa belajar coding di Bengkel Koding"
                fill
                className="object-cover"
                priority
              />
            </div>

            {/* Float Card - Top Left — ngambang */}
            <div className="float-a absolute top-[6%] left-[10%] bg-white rounded-2xl shadow-lg px-4 py-3 z-20 flex items-center gap-2.5 font-semibold text-slate-900 text-sm">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
              1-on-1 Asistensi
            </div>

            {/* Float Card - Bottom Right — ngambang offset */}
            <div className="float-b absolute bottom-[8%] right-[8%] bg-white rounded-2xl shadow-lg px-4 py-3.5 z-20 flex flex-col items-start gap-0.5">
              <div className="flex items-center gap-2">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFC93C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="6" /><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                </svg>
                <span className="font-bold text-slate-900 text-lg">20+</span>
              </div>
              <span className="text-slate-500 text-xs">Mentor Berpengalaman</span>
            </div>
          </div>
        </div>

        {/* Stats Strip */}
        <div className="flex items-center mt-8 pt-8 border-t border-gray-200">
          <div className="pr-12 border-r border-gray-200">
            <span className="font-bold text-3xl text-slate-900">
              {statistics.total_students}
              <span className="text-blue-600">+</span>
            </span>
            <p className="text-slate-500 text-sm">Mahasiswa</p>
          </div>

          <div className="px-12 border-r border-gray-200">
            <span className="font-bold text-3xl text-slate-900">
              {statistics.total_five_stars}
              <span className="text-blue-600">+</span>
            </span>
            <p className="text-slate-500 text-sm">Bintang 5</p>
          </div>

          <div className="pl-12">
            <span className="font-bold text-3xl text-slate-900">
              {statistics.total_courses}
              <span className="text-blue-600">+</span>
            </span>
            <p className="text-slate-500 text-sm">Kursus</p>
          </div>
        </div>
      </div>
    </section>
  );
}