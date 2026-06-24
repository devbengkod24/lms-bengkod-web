"use client";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Header from "./component/general/Header";
import Footer from "./component/general/Footer";
import HeroSection from "./component/landing/HeroSection";
import WhySection from "./component/landing/WhySection";
import CourseSection from "./component/landing/CourseSection";
import TestimonialSection from "./component/landing/TestimonialSection";
import FaqSection from "./component/landing/FaqSection";
import {
  getFaqs,
  getHomeListPath,
  getHomePathDetail,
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
  const [listPaths, setListPaths] = useState([
    {
      id: 0,
      name: "",
      description: "",
      image: "",
    },
  ]);
  const [pathDetail, setPathDetail] = useState({
    id: 0,
    name: "",
    short_description: "",
    course_count: 0,
    classroom_count: 0,
    student_count: 0,
    courses: [
      {
        id: 0,
        image: "",
        level: "",
        title: "",
        rating: 0,
        brief_description: "",
        student_count: 0,
      },
    ],
  });
  const [activeIdPath, setActiveIdPath] = useState(1);
  const [courseLoading, setCourseLoading] = useState(true);

  const handleActivePath = (id: number) => {
    setActiveIdPath(id);
  };

  useEffect(() => {
    const fetchData = async () => {
      // Response Statistics
      const responseStatistics = await getStatistics();
      setStatistics(responseStatistics.data);
      // Response Testimonies
      const responseTestimonies = await getTestimonies();
      setTestimonies(responseTestimonies.data);
      // Response FAQs
      const responseFaqs = await getFaqs();
      setFaqs(responseFaqs.data);
      // Response List Paths
      const responseListPaths = await getHomeListPath();
      setListPaths(responseListPaths.data);
      // Response Path Detail
      const responsePathDetail = await getHomePathDetail(activeIdPath);
      setPathDetail(responsePathDetail.data);
      setCourseLoading(false);
    };
    fetchData();
  }, [activeIdPath]);

  const pathNavRef = useRef<HTMLDivElement>(null);

  const pathNavScrollLeft = () => {
    if (pathNavRef.current) {
      pathNavRef.current.scrollBy({
        left: -224,
        behavior: "smooth",
      });
    }
  };

  const pathNavScrollRight = () => {
    if (pathNavRef.current) {
      pathNavRef.current.scrollBy({
        left: 224,
        behavior: "smooth",
      });
    }
  };

  const courseRef = useRef<HTMLDivElement>(null);

  const courseScrollLeft = () => {
    if (courseRef.current) {
      courseRef.current.scrollBy({
        left: -224,
        behavior: "smooth",
      });
    }
  };

  const courseScrollRight = () => {
    if (courseRef.current) {
      courseRef.current.scrollBy({
        left: 224,
        behavior: "smooth",
      });
    }
  };

  return (
    <div className="bg-white z-50">
      <Header />
      <HeroSection statistics={statistics} />
      <WhySection />
      <CourseSection listPaths={listPaths} pathDetail={pathDetail} activeIdPath={activeIdPath} onPathChange={handleActivePath} isLoading={courseLoading} /> 
      <TestimonialSection testimonies={testimonies} />
      <FaqSection faqs={faqs} openIndex={openIndex} toggleFAQ={toggleFAQ} />
      <Footer />
    </div>
  );
};

export default HomePage;
