"use client";

import type React from "react";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import { getStudentEvents } from "@/app/api/student/dashboard";
import { on } from "events";

const Stats = ({ onLoadStart, onLoadEnd }) => {
  const hasFetched = useRef(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [isTouching, setIsTouching] = useState(false);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);

  const [events, setEvents] = useState([
    {
      id: 9,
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

  const totalSlides = events.length;

  const goToSlide = useCallback(
    (index: number) => {
      let slideIndex = index;

      if (index < 0) {
        slideIndex = totalSlides - 1;
      } else if (index >= totalSlides) {
        slideIndex = 0;
      }

      setCurrentSlide(slideIndex);
    },
    [totalSlides]
  );

  const nextSlide = useCallback(() => {
    goToSlide(currentSlide + 1);
  }, [currentSlide, goToSlide]);

  const prevSlide = useCallback(() => {
    goToSlide(currentSlide - 1);
  }, [currentSlide, goToSlide]);

  // Auto-slide functionality
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isAutoPlaying && !isTouching) {
      interval = setInterval(() => {
        nextSlide();
      }, 5000); // Change slide every 5 seconds
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAutoPlaying, isTouching, nextSlide]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsTouching(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    setIsTouching(false);

    // If swipe distance is significant enough
    const swipeDistance = touchEndX.current - touchStartX.current;

    if (swipeDistance > 50) {
      prevSlide(); // Swipe right
    } else if (swipeDistance < -50) {
      nextSlide(); // Swipe left
    }
  };

  const fetchData = async () => {
    onLoadStart();
    try {
      const response = await getStudentEvents();
      setEvents(response.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
    onLoadEnd();
  };

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    fetchData();
    console.log("Fetching events data...");
  }, [onLoadStart, onLoadEnd]);

  // Pause auto-play when hovering
  const handleMouseEnter = () => setIsAutoPlaying(false);
  const handleMouseLeave = () => setIsAutoPlaying(true);

  return (
    <div className="w-full">
      <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M9 0.9C4.5 0.9 0.9 4.5 0.9 9C0.9 13.5 4.5 17.1 9 17.1C13.5 17.1 17.1 13.5 17.1 9C17.1 4.5 13.5 0.9 9 0.9ZM9 15.3C5.5 15.3 2.7 12.5 2.7 9C2.7 5.5 5.5 2.7 9 2.7C12.5 2.7 15.3 5.5 15.3 9C15.3 12.5 12.5 15.3 9 15.3ZM9.9 5.4H8.1V9.9H12.6V8.1H9.9V5.4Z"
            fill="white"
          />
        </svg>
        Kegiatan
      </h3>
      <div className="p-2 border rounded-b-[12px] rounded-tr-[12px] relative">
        <div
          className="relative overflow-hidden rounded-lg"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {events && events.length > 0 && events[0].id !== 0 ? (
              events.map((event) => (
                <div key={event.id} className="w-full flex-shrink-0 relative">
                  <div className="relative w-full h-48 md:h-64 lg:h-72 aspect-16/9 object-cover">
                    <Image
                      // src={event.images[0].image}
                      src={
                        event.images?.[0]?.image?.includes("hehe")
                          ? "/img/kursus-image-1.png"
                          : event.images?.[0]?.image || "/img/kursus-image-1.png"
                      }
                      alt={event.title}
                      fill
                      className="object-cover rounded-lg"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      priority={event.id === 1}
                    />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white rounded-b-lg backdrop-blur-sm">
                    <h4 className="font-bold text-lg md:text-xl">
                      {event.title}
                    </h4>
                    <p className="text-sm md:text-base line-clamp-2">
                      {event.description}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="w-full flex-shrink-0 flex flex-col items-center justify-center h-48 md:h-64 lg:h-72 bg-gray-100 rounded-lg">
                <span className="text-gray-400 text-4xl mb-2">📅</span>
                <p className="text-gray-500 text-center">
                  Belum ada event yang tersedia
                </p>
              </div>
            )}
          </div>

          {/* Navigation Buttons - with improved styling */}
          <button
            onClick={prevSlide}
            className="absolute top-1/2 left-2 -translate-y-1/2 bg-white/70 hover:bg-white text-blue-600 p-2 rounded-full shadow-lg transition-all duration-300 z-[1] opacity-70 hover:opacity-100"
            aria-label="Previous slide"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M15 18L9 12L15 6"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            onClick={nextSlide}
            className="absolute top-1/2 right-2 -translate-y-1/2 bg-white/70 hover:bg-white text-blue-600 p-2 rounded-full shadow-lg transition-all duration-300 z-[1] opacity-70 hover:opacity-100"
            aria-label="Next slide"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M9 6L15 12L9 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Indicator Dots - with active state */}
          <div className="absolute -bottom-6 left-0 right-0 flex justify-center gap-2">
            {events.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  currentSlide === index
                    ? "w-4 bg-blue-600"
                    : "bg-gray-300 hover:bg-blue-400"
                }`}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={currentSlide === index ? "true" : "false"}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Stats;