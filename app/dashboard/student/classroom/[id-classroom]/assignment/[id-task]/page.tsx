"use client";
import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import Button from "@/app/component/general/Button";
import Modal from "@/app/component/general/Modal";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getStudentAssignmentDetail } from "@/app/api/student/dashboard";

// Mock API functions - replace with actual API calls
// const getStudentAssignmentDetail = async (classroomId, assignmentId) => {
//   // Simulate API call
//   return {
//     data: {
//       id: assignmentId,
//       title: "Tugas Pemrograman Web Minggu 3",
//       type: "assignment",
//       description:
//         "Buatlah sebuah website portfolio sederhana menggunakan HTML, CSS, dan JavaScript. Website harus responsif dan memiliki minimal 3 halaman.",
//       start_time: "2025-02-20T08:00:00",
//       deadline: "2025-02-27T23:59:59",
//       question_file: "https://example.com/files/tugas-web-minggu3.pdf",
//       is_uploaded: false,
//       tasks: {
//         id: 0,
//         score: null,
//         is_submitted: false,
//         answer_file: "",
//         comment: "",
//       },
//     },
//   };
// };

const postUploadTask = async (classroomId, assignmentId, file, comment) => {
  // Simulate API call
  console.log("Uploading task:", { classroomId, assignmentId, file, comment });
  return { success: true };
};

const postSubmitTask = async (classroomId, assignmentId) => {
  // Simulate API call
  console.log("Submitting task:", { classroomId, assignmentId });
  return { success: true };
};

const allowedFileTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

const POLLING_INTERVAL = 30000; // 30 seconds

const StudentClassroomTaskDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const idClassroom = params["id-classroom"];
  const idAssignment = params["id-assignment"];

  const [assignment, setAssignment] = useState({
    id: 0,
    title: "",
    type: "",
    description: "",
    start_time: "",
    deadline: "",
    question_file: "",
    is_uploaded: false,
    tasks: {
      id: 0,
      score: 0,
      is_submitted: false,
      answer_file: "",
      comment: "",
    },
  });

  const [formData, setFormData] = useState({ answerFile: null, comment: "" });
  const [status, setStatus] = useState({
    loading: true,
    error: null,
    success: null,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState(false);

  const dataBreadcrumb = [
    { text: "Dashboard", href: "/dashboard/student" },
    { text: "Kelas", href: `/dashboard/student/classroom/${idClassroom}` },
    { text: "Detail Tugas" },
  ];

  const hasFetched = useRef(false);

  //   Polling mechanism
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchAssignmentDetail();
    }, POLLING_INTERVAL);

    return () => clearInterval(intervalId); // Clear the interval when the component unmounts
  }, []);

  const fetchAssignmentDetail = async () => {
    try {
      const response = await getStudentAssignmentDetail(
        String(idClassroom),
        String(idAssignment)
      );
      console.log(response);
    } catch (error) {
      if (error.data.error === "Assignment not found") {
        router.back();
      } else {
        setStatus((prev) => ({ ...prev, error: error.message }));
      }
    }
    setStatus((prev) => ({ ...prev, loading: false }));
  };

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    fetchAssignmentDetail();
  }, [idAssignment]);

  const handleFormChange = (e) => {
    const { id, value } = e.target;

    if (e.target.files) {
      const files = e.target.files;
      setFormData((prev) => ({
        ...prev,
        [id]: files[0],
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [id]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { answerFile, comment } = formData;

    if (!comment || !answerFile) {
      setStatus({
        loading: false,
        error: "Please fill all fields",
        success: null,
      });
      return;
    }

    if (!allowedFileTypes.includes(answerFile.type)) {
      setStatus({
        loading: false,
        error: "File must be of type pdf, doc, docx, or txt",
        success: null,
      });
      return;
    }

    try {
      await postUploadTask(idClassroom, idAssignment, answerFile, comment);
      setStatus({
        loading: false,
        error: null,
        success: "File uploaded successfully",
      });
      toast.success("Berhasil upload tugas!");
      fetchAssignmentDetail(); // Fetch updated data after successful upload
    } catch (error) {
      toast.error("Gagal upload tugas!");
      setStatus({
        loading: false,
        error: "File upload failed",
        success: null,
      });
    }
  };

  const handlePostSubmitTask = async () => {
    try {
      await postSubmitTask(idClassroom, idAssignment);
      setStatus({
        loading: false,
        error: null,
        success: "Task submitted successfully",
      });
      setIsModalOpen(false);
      toast.success("Berhasil konfirmasi upload tugas!");
      fetchAssignmentDetail(); // Fetch updated data after successful submission
    } catch (error) {
      setStatus({
        loading: false,
        error: "Failed to submit task",
        success: null,
      });
    }
  };

  function calculateTimeDifference(deadline, startTime) {
    const deadlineDate = new Date(deadline);
    const startTimeDate = new Date(startTime);
    const diffInMs = deadlineDate.getTime() - startTimeDate.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const diffInHours = Math.floor(
      (diffInMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );
    const diffInMinutes = Math.floor(
      (diffInMs % (1000 * 60 * 60)) / (1000 * 60)
    );

    let result = "";
    if (diffInDays > 0) result += `${diffInDays} Hari `;
    if (diffInHours > 0) result += `${diffInHours} Jam `;
    if (diffInMinutes > 0 && diffInDays === 0)
      result += `${diffInMinutes} Menit `;
    result += "Lagi";

    return result.trim();
  }

  function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getFileNameFromUrl(url) {
    if (!url) {
      return "";
    }
    const parts = url.split("/");
    return parts[parts.length - 1];
  }

  const toggleUploadForm = () => setUploadForm(!uploadForm);

  if (status.loading) {
    return (
      <div className="animate-pulse p-4">
        <div className="h-8 bg-gray-200 rounded w-3/4 mb-6"></div>
        <div className="h-32 bg-gray-200 rounded mb-6"></div>
        <div className="h-16 bg-gray-200 rounded w-1/2 mb-6"></div>
        <div className="h-24 bg-gray-200 rounded mb-6"></div>
      </div>
    );
  }

  if (status.error) {
    return (
      <div className="p-4 text-red-500">
        <p>{status.error}</p>
        <Button text="Retry" onClick={fetchAssignmentDetail} className="mt-4" />
      </div>
    );
  }

  return (
    <>
      <Breadcrumb items={dataBreadcrumb} />

      <div className="pt-4 lg:pt-6">
        {/* Title */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="min-w-24 h-24 bg-[#ECF2FF] rounded-lg flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="48px"
              viewBox="0 -960 960 960"
              width="48px"
              fill="#1E3A8A"
            >
              <path d="M360-240h240q17 0 28.5-11.5T640-280q0-17-11.5-28.5T600-320H360q-17 0-28.5 11.5T320-280q0 17 11.5 28.5T360-240Zm0-160h240q17 0 28.5-11.5T640-440q0-17-11.5-28.5T600-480H360q-17 0-28.5 11.5T320-440q0 17 11.5 28.5T360-400ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h287q16 0 30.5 6t25.5 17l194 194q11 11 17 25.5t6 30.5v447q0 33-23.5 56.5T720-80H240Zm280-560v-160H240v640h480v-440H560q-17 0-28.5-11.5T520-640ZM240-800v200-200 640-640Z" />
            </svg>
          </div>

          <div className="w-full flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <h1 className="text-xl font-semibold text-neutral-800">
                {assignment.title}
              </h1>
              <div className="flex mt-1 gap-6">
                <p className="text-sm text-gray-500">
                  Diberikan{" "}
                  <span className="text-gray-700">
                    {formatDate(assignment.start_time)}
                  </span>
                </p>
                <p className="text-sm text-gray-500">
                  Deadline{" "}
                  <span className="text-gray-700">
                    {formatDate(assignment.deadline)}
                  </span>
                </p>
              </div>
            </div>
            <div className="h-max flex gap-6 bg-[#ECF2FF] p-4 rounded-lg mt-4 md:mt-0">
              <div>
                <p className="text-sm mb-1">Status</p>
                {assignment.is_uploaded ? (
                  <div className="flex items-center bg-green-100 border-2 border-dashed border-green-500 text-green-500 font-medium py-1 px-2 text-sm rounded-md">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="16px"
                      viewBox="0 -960 960 960"
                      width="16px"
                      fill="currentColor"
                      className="mr-1"
                    >
                      <path d="M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Zm-36 116 198-198-56-58-142 142-86-84-56 56 142 142Z" />
                    </svg>
                    <span>Sudah dikumpulkan</span>
                  </div>
                ) : (
                  <div className="flex items-center bg-red-100 border-2 border-dashed border-red-500 text-red-500 font-medium py-1 px-2 text-sm rounded-md">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="16px"
                      viewBox="0 -960 960 960"
                      width="16px"
                      fill="currentColor"
                      className="mr-1"
                    >
                      <path d="M480-280q17 0 28.5-11.5T520-320q0-17-11.5-28.5T480-360q-17 0-28.5 11.5T440-320q0 17 11.5 28.5T480-280Zm-40-160h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
                    </svg>
                    <span>Belum dikumpulkan</span>
                  </div>
                )}
              </div>
              <div>
                <p className="text-sm mb-1">Batas Waktu</p>
                <div className="flex items-center bg-red-100 border-2 border-red-500 text-red-500 font-medium py-1 px-2 text-sm rounded-md">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="16px"
                    viewBox="0 -960 960 960"
                    width="16px"
                    fill="currentColor"
                    className="mr-1"
                  >
                    <path d="M480-120q-138 0-240.5-91.5T122-440h82q14 104 92.5 172T480-200q117 0 198.5-81.5T760-480q0-117-81.5-198.5T480-760q-69 0-129 32t-101 88h110v80H120v-240h80v94q51-64 124.5-99T480-840q75 0 140.5 28.5t114 77q48.5 48.5 77 114T840-480q0 75-28.5 140.5t-77 114q-48.5 48.5-114 77T480-120Zm112-192L440-464v-216h80v184l128 128-56 56Z" />
                  </svg>
                  <p>
                    {calculateTimeDifference(
                      assignment.deadline,
                      assignment.start_time
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Description and File Attachment */}
        <div className="mt-8">
          <h2 className="text-lg font-medium">Deskripsi</h2>
          <p className="text-gray-600 mt-2">{assignment.description}</p>

          {assignment.question_file && (
            <>
              <h2 className="text-lg font-medium mt-6">File Soal</h2>
              <div className="mt-2 w-full lg:max-w-md flex justify-between items-center p-3 border rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex gap-3 items-center">
                  <div className="w-10 h-10 bg-[#1E3A8A]/20 text-[#1E3A8A] rounded-md flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="20px"
                      viewBox="0 -960 960 960"
                      width="20px"
                      fill="currentColor"
                    >
                      <path d="M360-240h240q17 0 28.5-11.5T640-280q0-17-11.5-28.5T600-320H360q-17 0-28.5 11.5T320-280q0 17 11.5 28.5T360-240Zm0-160h240q17 0 28.5-11.5T640-440q0-17-11.5-28.5T600-480H360q-17 0-28.5 11.5T320-440q0 17 11.5 28.5T360-400ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h287q16 0 30.5 6t25.5 17l194 194q11 11 17 25.5t6 30.5v447q0 33-23.5 56.5T720-80H240Zm280-560v-160H240v640h480v-440H560q-17 0-28.5-11.5T520-640ZM240-800v200-200 640-640Z" />
                    </svg>
                  </div>
                  <p className="max-w-60 text-sm truncate">
                    {getFileNameFromUrl(assignment.question_file)}
                  </p>
                </div>
                <Link
                  href={assignment.question_file}
                  target="_blank"
                  className="flex gap-1 items-center text-[#1E3A8A] hover:text-[#152A66] transition duration-200"
                >
                  <span className="text-sm">View</span>
                </Link>
              </div>
            </>
          )}

          {assignment.tasks?.answer_file && (
            <>
              <h2 className="text-lg font-medium mt-6">Jawaban Anda</h2>
              <p className="text-gray-600 mt-1">{assignment.tasks?.comment}</p>
              <div className="mt-2 w-full lg:max-w-md flex justify-between items-center p-3 border rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="flex gap-3 items-center">
                  <div className="w-10 h-10 bg-green-500/20 text-green-500 rounded-md flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="20px"
                      viewBox="0 -960 960 960"
                      width="20px"
                      fill="currentColor"
                    >
                      <path d="M360-240h240q17 0 28.5-11.5T640-280q0-17-11.5-28.5T600-320H360q-17 0-28.5 11.5T320-280q0 17 11.5 28.5T360-240Zm0-160h240q17 0 28.5-11.5T640-440q0-17-11.5-28.5T600-480H360q-17 0-28.5 11.5T320-440q0 17 11.5 28.5T360-400ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h287q16 0 30.5 6t25.5 17l194 194q11 11 17 25.5t6 30.5v447q0 33-23.5 56.5T720-80H240Zm280-560v-160H240v640h480v-440H560q-17 0-28.5-11.5T520-640ZM240-800v200-200 640-640Z" />
                    </svg>
                  </div>
                  <p className="max-w-60 text-sm truncate">
                    {getFileNameFromUrl(assignment.tasks?.answer_file)}
                  </p>
                </div>
                <Link
                  href={assignment.tasks?.answer_file}
                  target="_blank"
                  className="flex gap-1 items-center text-green-600 hover:text-green-700 transition duration-200"
                >
                  <span className="text-sm">View</span>
                </Link>
              </div>
            </>
          )}
        </div>

        {/* Upload Form Toggle */}
        <div
          className={`mt-8 flex gap-2 ${
            assignment.tasks?.is_submitted ? "hidden" : ""
          }`}
        >
          <Button
            text={
              uploadForm
                ? "Cancel"
                : assignment.is_uploaded
                ? "Edit Tugas"
                : "Upload Tugas"
            }
            onClick={toggleUploadForm}
            className={`relative px-4 py-2 rounded-lg font-semibold text-white transition-all duration-300 ${
              uploadForm
                ? "bg-red-500 hover:bg-red-600"
                : "bg-[#1E3A8A] hover:bg-[#152A66]"
            }`}
          />
          <Button
            text="Konfirmasi Upload"
            onClick={() => setIsModalOpen(true)}
            className={`${
              assignment.is_uploaded
                ? "block bg-green-600 hover:bg-green-700 focus:ring-green-100"
                : "hidden"
            }`}
          />
        </div>

        {/* Upload Form */}
        <div
          className={`mt-4 p-6 rounded-lg border border-gray-200 shadow-sm transition-all duration-500 ease-in-out transform ${
            uploadForm
              ? "opacity-100 translate-y-0"
              : "opacity-0 -translate-y-10 hidden"
          }`}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Answer File */}
            <div className="space-y-3">
              <label
                htmlFor="answerFile"
                className="block text-sm font-medium text-gray-700"
              >
                Upload File
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 transition-colors hover:border-[#1E3A8A] bg-gray-50">
                <div className="flex flex-col items-center justify-center space-y-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="32px"
                    viewBox="0 -960 960 960"
                    width="32px"
                    fill="#9CA3AF"
                  >
                    <path d="M440-320v-326L336-542l-56-56 200-200 200 200-56 56-104-104v326h-80ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z" />
                  </svg>
                  <div className="text-sm text-center">
                    <label
                      htmlFor="answerFile"
                      className="relative cursor-pointer rounded-md font-medium text-[#1E3A8A] hover:text-[#152A66]"
                    >
                      <span>Upload file</span>
                      <input
                        type="file"
                        id="answerFile"
                        accept=".pdf, .doc, .docx, .txt"
                        className="sr-only"
                        onChange={handleFormChange}
                        required
                      />
                    </label>
                    <p className="text-xs text-gray-500">
                      PDF, DOCX, TXT hingga 10MB
                    </p>
                  </div>
                </div>
                {formData.answerFile && (
                  <div className="mt-4 flex items-center justify-between bg-white p-3 rounded border">
                    <div className="flex items-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="20px"
                        viewBox="0 -960 960 960"
                        width="20px"
                        fill="#1E3A8A"
                        className="mr-2"
                      >
                        <path d="M360-240h240q17 0 28.5-11.5T640-280q0-17-11.5-28.5T600-320H360q-17 0-28.5 11.5T320-280q0 17 11.5 28.5T360-240Zm0-160h240q17 0 28.5-11.5T640-440q0-17-11.5-28.5T600-480H360q-17 0-28.5 11.5T320-440q0 17 11.5 28.5T360-400ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h287q16 0 30.5 6t25.5 17l194 194q11 11 17 25.5t6 30.5v447q0 33-23.5 56.5T720-80H240Zm280-560v-160H240v640h480v-440H560q-17 0-28.5-11.5T520-640ZM240-800v200-200 640-640Z" />
                      </svg>
                      <span className="text-sm truncate max-w-[200px]">
                        {formData.answerFile.name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, answerFile: null }))
                      }
                      className="text-red-500 hover:text-red-700"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="20px"
                        viewBox="0 -960 960 960"
                        width="20px"
                        fill="currentColor"
                      >
                        <path d="m336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Z" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Comment Section */}
            <div className="space-y-2">
              <label
                htmlFor="comment"
                className="block text-sm font-medium text-gray-700"
              >
                Komentar
              </label>
              <textarea
                id="comment"
                value={formData.comment}
                onChange={handleFormChange}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A] text-sm"
                placeholder="Tambahkan catatan untuk pengajar..."
                rows={4}
                required
              />
            </div>

            {/* Submit Button */}
            <div className="flex space-x-4">
              <Button
                text="Kirim"
                type="submit"
                className="bg-[#1E3A8A] text-white px-4 py-2 rounded-lg shadow-md hover:bg-[#152A66] transition duration-200 ease-in-out"
              />
            </div>
          </form>

          {/* Status Messages */}
          {status.error && <p className="text-red-500 mt-4">{status.error}</p>}
          {status.success && (
            <p className="text-green-500 mt-4">{status.success}</p>
          )}
        </div>
      </div>

      {/* Modal Konfirmasi Upload */}
      <Modal
        title="Konfirmasi Upload"
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      >
        <div className="mt-4">
          <div className="bg-yellow-50 p-4 rounded-lg mb-4">
            <div className="flex">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="20px"
                fill="#D97706"
                className="mr-2"
              >
                <path d="M480-280q17 0 28.5-11.5T520-320q0-17-11.5-28.5T480-360q-17 0-28.5 11.5T440-320q0 17 11.5 28.5T480-280Zm-40-160h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
              </svg>
              <p className="text-sm text-yellow-700">
                Perhatian: Anda tidak dapat lagi mengubah tugas yang Anda
                kerjakan setelah menekan tombol Konfirmasi.
              </p>
            </div>
          </div>
          <div className="flex justify-end space-x-3 pt-2">
            <Button
              text="Batal"
              theme="tertiary"
              onClick={() => setIsModalOpen(false)}
            />
            <Button
              text="Konfirmasi"
              onClick={handlePostSubmitTask}
              className="bg-[#1E3A8A] hover:bg-[#152A66]"
            />
          </div>
        </div>
      </Modal>

      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
};

export default StudentClassroomTaskDetailPage;
