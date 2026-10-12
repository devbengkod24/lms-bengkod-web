"use client";

import { useEffect, useState } from "react";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";
import "./student-tour.css";

const StudentTour = () => {
  const [showWelcome, setShowWelcome] = useState(true);

  const startTour = () => {
    setShowWelcome(false);

    // Kasih sedikit waktu supaya opening menghilang
    // sebelum Driver.js muncul
    setTimeout(() => {
      const driverObj = driver({
        showProgress: false,

        showButtons: ["previous", "next"],

        nextBtnText: "Berikutnya",
        prevBtnText: "Kembali",
        doneBtnText: "Selesai",

        popoverClass: "bengkod-driver-popover",

        steps: [
          {
            element: "#tour-kelas",
            popover: {
              title: "Kelas",
              description:
                "Di sini kamu bisa melihat dan mengakses kelas Bengkel Koding yang sedang kamu ikuti.",
              side: "right",
              align: "start",
            },
          },
          {
            element: "#tour-learning-path",
            popover: {
              title: "Learning Path",
              description:
                "Learning Path membantu kamu melihat alur pembelajaran dan tahapan materi yang perlu kamu ikuti.",
              side: "right",
              align: "start",
            },
          },
          {
            element: "#tour-sertifikat",
            popover: {
              title: "Sertifikat",
              description:
                "Di sini kamu bisa melihat sertifikat yang kamu dapatkan setelah menyelesaikan pembelajaran.",
              side: "right",
              align: "start",
            },
          },
          {
            element: "#tour-riwayat-kelas",
            popover: {
              title: "Riwayat Kelas",
              description:
                "Di sini kamu bisa melihat riwayat kelas yang pernah kamu ikuti.",
              side: "right",
              align: "start",
            },
          },
        ],
      });

      driverObj.drive();
    }, 300);
  };

  useEffect(() => {
    const handleRestartTour = () => {
      setShowWelcome(true);
    };

    window.addEventListener("restart-student-tour", handleRestartTour);

    return () => {
      window.removeEventListener(
        "restart-student-tour",
        handleRestartTour
      );
    };
  }, []);

  if (!showWelcome) {
    return null;
  }

  return (
    <div className="student-tour-welcome-overlay">
      <div className="student-tour-welcome-card">
        {/* Logo */}
        <div className="student-tour-logo">
          <img
            src="/logo/bengkelkoding-text.png"
            alt="Bengkel Koding"
          />
        </div>

        {/* Icon / dekorasi */}
        <div className="student-tour-welcome-icon">
          👋
        </div>

        {/* Judul */}
        <h2 className="student-tour-welcome-title">
          Selamat Datang di
          <span>LMS Bengkel Koding!</span>
        </h2>

        {/* Deskripsi */}
        <p className="student-tour-welcome-description">
          Yuk, kenali fitur-fitur utama yang akan membantu kamu
          selama proses pembelajaran.
        </p>

        {/* Button */}
        <button
          type="button"
          onClick={startTour}
          className="student-tour-start-button"
        >
          Mulai Panduan
        </button>
      </div>
    </div>
  );
};

export default StudentTour;