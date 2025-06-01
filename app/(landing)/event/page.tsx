"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Header from "@/app/component/general/Header";
import Footer from "@/app/component/general/Footer";
import { getPublicAllEvent } from "@/app/api/event";

export default function EventPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [events, setEvents] = useState([
    {
      id: 0,
      title: "",
      description: "",
      date_event: "",
      images: [
        {
          id: 0,
          image: "",
        },
      ],
    },
  ]);
  const [isLoading, setIsLoading] = useState(true);

  const slides = events
    .slice()
    .sort(
      (a, b) =>
        new Date(b.date_event).getTime() - new Date(a.date_event).getTime()
    )
    .slice(0, 3);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  useEffect(() => {
    const fetchData = async () => {
      const reponse = await getPublicAllEvent();
      setEvents(reponse.data);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <Header />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Hero Carousel Skeleton */}
          <section className="mb-12">
            <div className="relative w-full h-80 md:h-96 bg-gray-200 rounded-xl overflow-hidden flex items-center justify-center">
              <div className="w-2/3 h-10 bg-gray-300 rounded mb-4" />
            </div>
            <div className="flex justify-center space-x-2 mt-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="w-3 h-3 rounded-full bg-gray-300" />
              ))}
            </div>
          </section>

          {/* Events Skeleton */}
          <section>
            <div className="h-8 w-48 bg-gray-300 rounded mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-lg shadow-sm overflow-hidden"
                >
                  <div className="w-full h-48 bg-gray-200" />
                  <div className="p-6 flex flex-col items-start">
                    <div className="h-6 w-40 bg-gray-300 rounded mb-2" />
                    <div className="h-4 w-24 bg-gray-200 rounded mb-3" />
                    <div className="h-4 w-full bg-gray-200 rounded mb-2" />
                    <div className="h-4 w-3/4 bg-gray-200 rounded mb-4" />
                    <div className="h-8 w-28 bg-gray-300 rounded" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="bg-[#f7f9fa] z-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Carousel */}
        <section className="mb-12">
          <div className="relative w-full h-80 md:h-96 bg-black rounded-xl overflow-hidden">
            {/* Carousel Track */}
            <div
              className="flex w-full h-full transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {slides.map((slide, index) => (
                <div
                  key={index}
                  className="w-full h-full flex-shrink-0 relative"
                >
                  <Image
                    src={slide.images[0].image}
                    alt={slide.title}
                    fill
                    className="object-cover"
                  />
                  {/* <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-white text-xl font-semibold z-10">
                      {slide.title}
                    </div>
                  </div> */}
                </div>
              ))}
            </div>

            {/* Navigation Buttons */}
            <button
              onClick={prevSlide}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full flex items-center justify-center transition-all duration-200 z-10"
            >
              <svg
                className="w-6 h-6 text-gray-800"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 w-10 h-10 bg-white bg-opacity-80 hover:bg-opacity-100 rounded-full flex items-center justify-center transition-all duration-200 z-10"
            >
              <svg
                className="w-6 h-6 text-gray-800"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          </div>

          {/* Carousel Dots */}
          <div className="flex justify-center space-x-2 mt-4">
            {slides.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-3 h-3 rounded-full transition-colors duration-200 ${
                  index === currentSlide ? "bg-gray-800" : "bg-gray-300"
                }`}
              />
            ))}
          </div>
        </section>

        {/* events Section */}
        <section>
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">
            Kegiatan Prodi
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden"
              >
                {/* Card Image */}
                <div className="w-full h-48 bg-gradient-to-br from-blue-900 to-blue-700 relative overflow-hidden">
                  <Image
                    src={event.images[0].image}
                    alt={event.title}
                    fill
                    className="object-cover"
                  />
                </div>

                {/* Card Content */}
                <div className="p-6 flex flex-col items-start">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {event.title}
                  </h3>

                  <div className="flex items-center text-sm text-gray-500 mb-3">
                    <svg
                      className="w-4 h-4 mr-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    {new Date(event.date_event).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </div>

                  <p className="text-gray-600 text-sm leading-relaxed mb-4">
                    {event.description.split(" ").slice(0, 15).join(" ")}
                    {event.description.split(" ").length > 15 && "..."}
                  </p>

                  {/* <button className="flex self-end border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200">
                    Selengkapnya
                  </button> */}
                  <button
                    className="flex self-end border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 opacity-50 cursor-not-allowed"
                    disabled
                  >
                    Selengkapnya
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
