"use client";
import React, { useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import { useAlumniLanding } from "@/features/landing/hooks/useAlumniLanding";
import Header from "@/features/shared/components/Header";
import Footer from "@/features/shared/components/Footer";
import HeroSection from "@/features/landing/components/HeroSection";
import WhySection from "@/features/landing/components/WhySection";
import CourseSection from "@/features/landing/components/CourseSection";
import TestimonialSection from "@/features/landing/components/TestimonialSection";
import FaqSection from "@/features/landing/components/FaqSection";
import ShowcaseSection from "@/features/landing/components/ShowcaseSection";
import AlumniDirectorySection from "@/features/landing/components/AlumniDirectorySection";
import {
  getAlumniPortalUrl,
} from "@/features/landing/types/alumniLanding";
import {
  getFaqs,
  getStatistics,
  getTestimonies,
} from "./api/homePage";

const HomePage = () => {
  // FAQ Open and Close
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const [statistics, setStatistics] = useState({
    total_students: 0,
    total_five_stars: 0,
    total_courses: 0,
  });
  const [testimonies, setTestimonies] = useState([
    {
      id: 0,
      title: "",
      comment: "",
      rating: 0,
      student_name: "",
    },
  ]);
  const [faqs, setFaqs] = useState([
    {
      id: 0,
      question: "",
      answer: "",
    },
  ]);
  const { data: alumniData, loading: alumniLoading, retry: retryAlumni, retryBlocked } = useAlumniLanding();
  const alumniPortalUrl = getAlumniPortalUrl();

  useEffect(() => {
    let cancelled = false;

    getStatistics().then(response => {
      if (!cancelled && response?.data) setStatistics(response.data);
    }).catch(() => {});
    getTestimonies().then(response => {
      if (!cancelled && response?.data) setTestimonies(response.data);
    }).catch(() => {});
    getFaqs().then(response => {
      if (!cancelled && response?.data) setFaqs(response.data);
    }).catch(() => {});

    return () => { cancelled = true; };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="bg-white z-50">
        <Header />
        <HeroSection statistics={statistics} />
        <WhySection />
        <CourseSection />
        <ShowcaseSection
          items={alumniData.spotlight}
          state={alumniData.sections.spotlight}
          onRetry={retryAlumni}
          isLoading={alumniLoading.spotlight}
          retryBlocked={retryBlocked}
        />
        <AlumniDirectorySection
          items={alumniData.alumni}
          state={alumniData.sections.alumni}
          onRetry={retryAlumni}
          retryBlocked={retryBlocked}
          isLoading={alumniLoading.alumni}
          portalUrl={alumniPortalUrl}
        />
        <TestimonialSection testimonies={testimonies} />
        <FaqSection faqs={faqs} openIndex={openIndex} toggleFAQ={toggleFAQ} />
        <Footer />
      </div>
    </MotionConfig>
  );
};

export default HomePage;
