"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "../../component/general/Header";
import Footer from "../../component/general/Footer";
import Button from "../../component/general/Button";
import Cookies from "js-cookie";
import { getFeedback, postFeedback } from "../../api/student/feedback";
import { toast, ToastContainer } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import "react-toastify/dist/ReactToastify.css";

const FeedbackPage = () => {
  const router = useRouter();
  const [hover, setHover] = useState<number | null>(null);
  const [currentCourseId, setCurrentCourseId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState({
    rating: 0,
    comment: "",
  });
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false); // Track if feedback was already submitted

  // Fetch initial data
  useEffect(() => {
    const courseId = Cookies.get("current_course_id");
    console.log("Current Course ID from cookies:", courseId);
    if (!courseId) {
      router.push("/not-found");
      return;
    }

    setCurrentCourseId(courseId);

    const fetchData = async () => {
      try {
        const response = await getFeedback(Number(courseId));
        if (response.data.rating !== "" || response.data.comment !== "") {
          setIsSubmitted(true);
        }
        setFeedback(response.data);
      } catch (err: any) {
        console.error("Failed to fetch feedback data:", err);
        toast.error(getApiErrorMessage(err, "Gagal mendapatkan data feedback!"));
      }
    };

    fetchData();
  }, [router]);

  // Handle feedback submission
  const handlePostFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCourseId) return;

    try {
      const response = await postFeedback(
        Number(currentCourseId),
        feedback.rating,
        feedback.comment
      );
      toast.success(getApiSuccessMessage(response, "Feedback berhasil dikirim"));
      setIsSubmitted(true);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal mengirim feedback"));
    }
  };

  return (
    <div className="bg-[#f7f9fa] z-50">
      <Header />
      <main className="min-h-screen flex justify-center items-center">
        <div className="flex flex-col items-center p-6 rounded-lg shadow-lg -mt-40">
          <div className="text-center mb-6">
            <h2 className="font-bold bg-gradient-to-r from-blue-700 to-cyan-600 bg-clip-text text-transparent text-2xl">
              Berikan Feedback
            </h2>
            <p className="text-neutral2">
              Pengalaman belajar Anda di Bengkel Koding
            </p>
          </div>
          <form
            className="space-y-4 w-full max-w-md"
            onSubmit={handlePostFeedback}
          >
            <div className="flex space-x-2 justify-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  disabled={isSubmitted} // Disable button if feedback is already submitted
                  onClick={() =>
                    setFeedback((prev) => ({ ...prev, rating: star }))
                  }
                  onMouseEnter={() => setHover(star)}
                  onMouseLeave={() => setHover(null)}
                  className={`w-10 h-10 flex justify-center items-center rounded-full border transition-all duration-300 ${
                    (hover || feedback.rating) >= star
                      ? "bg-gradient-to-r from-yellow-400 via-yellow-300 to-yellow-500 text-white shadow-md"
                      : "bg-gray-200 text-gray-500"
                  } ${isSubmitted ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 17.27L18.18 21 16.54 13.97 22 9.24 14.81 8.63 12 2 9.19 8.63 2 9.24 7.46 13.97 5.82 21 12 17.27z"
                    />
                  </svg>
                </button>
              ))}
            </div>

            <div>
              <textarea
                id="comment"
                value={feedback.comment}
                readOnly={isSubmitted} // Make textarea read-only if feedback is already submitted
                onChange={(e) =>
                  setFeedback((prev) => ({ ...prev, comment: e.target.value }))
                }
                className={`block w-full px-3 py-2 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm ${
                  isSubmitted ? "bg-gray-100 cursor-not-allowed" : ""
                }`}
                placeholder="Berikan komentarmu disini..."
                rows={4}
              ></textarea>
            </div>
            {!isSubmitted && (
              <div className="flex justify-end">
                <Button text="Kirim" type="submit" />
              </div>
            )}
          </form>
        </div>
      </main>
      <Footer />
      <ToastContainer />
    </div>
  );
};

export default FeedbackPage;
