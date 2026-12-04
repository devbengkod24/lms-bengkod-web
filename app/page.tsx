"use client";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MotionConfig } from "framer-motion";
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
  AlumniLandingPayload,
  getAlumniPortalUrl,
} from "@/features/landing/types/alumniLanding";
import {
  getFaqs,
  getHomeListPath,
  getHomeListPathV3,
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
  const [listPaths, setListPaths] = useState<any[]>([
    {
      id: 0,
      name: "",
      description: "",
      image: "",
    },
  ]);
  const [pathCategories, setPathCategories] = useState<string[]>([]);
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
  const [alumniData, setAlumniData] = useState<AlumniLandingPayload>({
    spotlight: [],
    alumni: [],
    total_alumni_terdaftar: 0,
    total_karya_live: 0,
    degraded: false,
  });
  const [alumniLoading, setAlumniLoading] = useState(true);
  const alumniPortalUrl = getAlumniPortalUrl();

  useEffect(() => {
    let cancelled = false;
    fetch("/api/public/alumni-landing")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AlumniLandingPayload | null) => {
        if (!cancelled && data) {
          setAlumniData(data);
        }
      })
      .catch(() => {
        // Fallback diam-diam ke state kosong agar landing page tetap tampil
      })
      .finally(() => {
        if (!cancelled) setAlumniLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleActivePath = (id: number) => {
    setActiveIdPath(id);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Response Statistics
        try {
          const responseStatistics = await getStatistics();
          if (responseStatistics?.data) setStatistics(responseStatistics.data);
        } catch {
          // fallback ke state default agar landing page tetap tampil
        }
        // Response Testimonies
        try {
          const responseTestimonies = await getTestimonies();
          if (responseTestimonies?.data) setTestimonies(responseTestimonies.data);
        } catch {
          // fallback
        }
        // Response FAQs
        try {
          const responseFaqs = await getFaqs();
          if (responseFaqs?.data) setFaqs(responseFaqs.data);
        } catch {
          // fallback
        }

        // Response Path Categories & Paths dari V3
        let masterCategories: string[] = [];
        let v3Paths: any[] = [];
        try {
          const resV3 = await getHomeListPathV3();
          if (resV3?.data && Array.isArray(resV3.data)) {
            resV3.data.forEach((cat: any) => {
              const catName = cat.name?.trim();
              if (catName && catName.toLowerCase() !== "lainnya" && cat.id) {
                masterCategories.push(catName);
              }
              if (Array.isArray(cat.paths)) {
                cat.paths.forEach((p: any) => {
                  v3Paths.push({
                    ...p,
                    path_category:
                      catName === "Lainnya" || !cat.id
                        ? null
                        : { id: cat.id, name: catName },
                  });
                });
              }
            });
          }
        } catch {
          // fallback
        }

        // Response List Paths V1
        let rawPaths: any[] = [...v3Paths];
        try {
          const responseListPaths = await getHomeListPath();
          if (responseListPaths?.data && Array.isArray(responseListPaths.data)) {
            if (rawPaths.length === 0) {
              rawPaths = responseListPaths.data;
            } else {
              rawPaths = rawPaths.map((vp) => {
                const matchedV1 = responseListPaths.data.find((p: any) => p.id === vp.id);
                if (matchedV1) {
                  return {
                    ...matchedV1,
                    ...vp,
                    path_category: vp.path_category || matchedV1.path_category,
                    image: vp.image || matchedV1.image,
                    short_description: vp.short_description || matchedV1.short_description,
                  };
                }
                return vp;
              });
            }
          }
        } catch {
          // fallback
        }

        setListPaths(rawPaths);

        // Kumpulkan kategori gabungan (tanpa "Lainnya")
        const pathsCatNames = rawPaths
          .map((p: any) => p.path_category?.name)
          .filter((c: string) => Boolean(c) && c.toLowerCase() !== "lainnya") as string[];

        const combinedCategories = Array.from(
          new Set(
            [...masterCategories, ...pathsCatNames]
              .map((c) => c.trim())
              .filter((c) => Boolean(c) && c.toLowerCase() !== "lainnya")
          )
        );

        if (combinedCategories.length > 0) {
          setPathCategories(["Semua", ...combinedCategories]);
        }

        // Response Path Detail
        try {
          const targetId = activeIdPath || (rawPaths[0]?.id ? rawPaths[0].id : 1);
          const responsePathDetail = await getHomePathDetail(targetId);
          if (responsePathDetail?.data) setPathDetail(responsePathDetail.data);
        } catch {
          // fallback
        }
      } finally {
        setCourseLoading(false);
      }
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
    <MotionConfig reducedMotion="user">
      <div className="bg-white z-50">
        <Header />
        <HeroSection statistics={statistics} />
        <WhySection />
        <CourseSection
          listPaths={listPaths}
          pathDetail={pathDetail}
          activeIdPath={activeIdPath}
          onPathChange={handleActivePath}
          isLoading={courseLoading}
          categories={pathCategories}
        />
        <ShowcaseSection
          items={alumniData.spotlight}
          isLoading={alumniLoading}
          portalUrl={alumniPortalUrl}
        />
        <AlumniDirectorySection
          items={alumniData.alumni}
          totalAlumni={alumniData.total_alumni_terdaftar}
          totalKarya={alumniData.total_karya_live}
          isLoading={alumniLoading}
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
