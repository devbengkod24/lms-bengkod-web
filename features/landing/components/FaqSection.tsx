"use client";

import { AnimatePresence, motion } from "framer-motion";

interface Faq {
  id: number;
  question: string;
  answer: string;
}

interface FaqSectionProps {
  faqs: Faq[];
  openIndex: number | null;
  toggleFAQ: (index: number) => void;
}

export default function FaqSection({ faqs, openIndex, toggleFAQ }: FaqSectionProps) {
  return (
    <section className="relative px-4 py-16 md:px-16 md:py-24 bg-white overflow-hidden">
      {/* Decorative blobs */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: "320px",
          height: "320px",
          background: "radial-gradient(circle, #dce7ff 0%, transparent 70%)",
          top: "-80px",
          right: "-100px",
          opacity: 0.5,
        }}
      />
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: "200px",
          height: "200px",
          background: "radial-gradient(circle, #fff3d6 0%, transparent 70%)",
          bottom: "40px",
          left: "-60px",
          opacity: 0.4,
        }}
      />

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10 md:mb-14">
          <div className="inline-flex items-center gap-2 text-blue-600 font-semibold text-xs md:text-sm mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
            FAQ
          </div>
          <h2 className="font-bold text-2xl md:text-4xl text-slate-900 leading-tight tracking-tight mb-3">
            Pertanyaan yang Sering{" "}
            <span
              className="text-transparent bg-clip-text"
              style={{
                backgroundImage: "linear-gradient(95deg, #1D4ED8 10%, #0891B2 90%)",
              }}
            >
              Ditanyakan
            </span>
          </h2>
          <p className="text-slate-500 text-sm md:text-base max-w-sm mx-auto">
            Ada yang ingin kamu tanyakan? Kami siapkan jawabannya di sini.
          </p>
        </div>

        {/* FAQ List */}
        <div className="flex flex-col gap-3">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.id}
                className={`bg-white rounded-2xl overflow-hidden transition-all duration-200 ${
                  isOpen
                    ? "border border-blue-200 shadow-lg"
                    : "border border-slate-100 hover:border-slate-200"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleFAQ(index)}
                  className="w-full flex items-center justify-between gap-3 md:gap-4 p-4 md:p-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-inset rounded-2xl"
                >
                  <span
                    className={`font-semibold text-sm transition-colors ${
                      isOpen ? "text-blue-600" : "text-slate-900"
                    }`}
                  >
                    {faq.question}
                  </span>
                  <motion.div
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ type: "spring", stiffness: 260, damping: 22 }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-200 ${
                      isOpen ? "bg-blue-600" : "bg-blue-50"
                    }`}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={isOpen ? "white" : "#2563EB"}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    >
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 md:px-5 pb-4 md:pb-5 text-sm text-slate-500 leading-relaxed border-t border-slate-50 pt-4">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}