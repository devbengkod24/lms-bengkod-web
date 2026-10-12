"use client";
import React, { useEffect, useState } from "react";
import Header from "@/features/shared/components/Header";
import Image from "next/image";
import Link from "next/link";
import Footer from "@/features/shared/components/Footer";
import { getListCourses } from "../../api/courses";

const KelasPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const [listCourses, setListCourses] = useState([
    {
      id: 0,
      title: "",
      image: "",
      background_image: "",
      tools: "",
      rating: 0,
      level: "",
      student_count: 0,
    },
  ]);

  const toolsArray = (tools: string) => {
    const data = tools?.split(", ");
    return data?.map((d, index) => (
      <span
        key={index}
        className="text-xs bg-sky-50 text-blue-600 px-2.5 py-0.5 rounded-full font-semibold border border-sky-100"
      >
        {d}
      </span>
    ));
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const responseListCourses = await getListCourses(searchTerm);
        setListCourses(responseListCourses.data);
      } catch (err) {
        setError("Failed to load data. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [searchTerm]);

  if (isLoading) {
    return (
      <div className="bg-[#F8FAFF]">
        <Header />
        <div className="max-w-lg lg:max-w-7xl lg:mx-auto lg:px-8 px-4 py-6 lg:py-6 min-h-screen">
          {/* Desktop skeleton: 3-column grid */}
          <div className="hidden lg:block">
            <div className="grid grid-cols-3 gap-12 items-start">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden bg-white border border-slate-100">
                  <div className="w-full h-44 bg-slate-100 animate-pulse" />
                  <div className="p-4 space-y-3">
                    <div className="h-5 bg-slate-100 rounded animate-pulse w-3/4" />
                    <div className="flex gap-3">
                      <div className="h-4 bg-slate-100 rounded animate-pulse w-16" />
                      <div className="h-4 bg-slate-100 rounded animate-pulse w-12" />
                    </div>
                    <div className="flex gap-1.5">
                      <div className="h-5 bg-slate-100 rounded-full animate-pulse w-16" />
                      <div className="h-5 bg-slate-100 rounded-full animate-pulse w-20" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {/* Mobile skeleton */}
          <div className="flex flex-col gap-4 lg:hidden">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="w-[90%] mx-auto h-72 rounded-2xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <div className="bg-[#F8FAFF] min-h-screen">
      <Header />

      <main className="max-w-lg mx-auto px-4 py-6 min-h-screen lg:max-w-7xl lg:px-8">
        {/* Header */}
        <div className="text-center pt-6 pb-8 lg:pt-10 lg:pb-12">
          <h2 className="font-bold text-2xl lg:text-3xl">
            <strong className="font-bold bg-gradient-to-r from-blue-700 to-cyan-600 bg-clip-text text-transparent">
              Kursus
            </strong>{" "}
            di Bengkel Koding
          </h2>
          <p className="text-slate-500 mt-2 text-sm lg:text-base">
            Pelajari kursus ini untuk mengasah keterampilanmu ke level berikutnya!
          </p>
        </div>

        {/* Search */}
        <div className="flex justify-center mb-6 lg:mb-8">
          <div className="relative w-full max-w-sm">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <input
              type="text"
              onChange={handleSearchChange}
              className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-slate-800 bg-white border border-slate-200 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
              placeholder="Cari kursus..."
            />
          </div>
        </div>

        {/* List Kursus */}
        <section className="flex flex-col items-center gap-4 lg:grid lg:grid-cols-3 lg:items-start lg:gap-12">
          {listCourses.length > 0 ? (
            listCourses.map((k, index) => (
              <Link
                href={`/kursus/${k.id}`}
                key={index}
                className="w-[90%] lg:w-full rounded-2xl overflow-hidden bg-white border border-slate-100 shadow-sm hover:-translate-y-1 hover:shadow-lg transition-all duration-200"
              >
                {/* Thumbnail */}
                <div className="relative w-full h-44 bg-slate-100">
                  {k.image ? (
                    <Image
                      src={k.image}
                      alt={k.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 90vw, 30vw"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center"
                      style={{ background: "linear-gradient(135deg, #6B21A8, #4F46E5, #2563EB)" }}
                    >
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 2L2 7l10 5 10-5-10-5z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Body */}
                <div className="p-4">
                  <p className="font-bold text-base text-slate-900 mb-2.5 leading-snug">
                    {k.title}
                  </p>

                  {/* Stats */}
                  <div className="flex items-center gap-3 mb-3">
                    <span className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
                      </svg>
                      {k.student_count}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="#FFC93C">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                      </svg>
                      {k.rating}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-100">
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                      </svg>
                      {k.level}
                    </span>
                  </div>

                  {/* Tools */}
                  <div className="flex flex-wrap gap-1.5">
                    {toolsArray(k.tools)}
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-3 w-full text-center py-16">
              <p className="text-3xl mb-3"></p>
              <h2 className="font-semibold text-lg text-slate-700">
                Kursus tidak ditemukan
              </h2>
              <p className="text-sm text-slate-400 mt-1">Coba kata kunci lain</p>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default KelasPage;