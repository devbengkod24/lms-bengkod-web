"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Breadcrumb from "@/app/component/general/Breadcrumb";
import Button from "@/app/component/general/Button";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  getStudentAssignmentDetail,
  getStudentAssignmentDetail2,
  postSubmitTask,
  postUploadTask,
} from "@/app/api/student/dashboard";
import AssignmentModalUploadConfirm from "./_components/AssignmentModalUploadConfirm";
import AssignmentUploadForm from "./_components/AssignmentUploadForm";
import AssignmentTaskInfo from "./_components/AssignmentTaskInfo";

const allowedFileTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "text/x-python", // Untuk file .py
  "application/x-ipynb+json", // Untuk file .ipynb (standar)
  "application/json", // Beberapa server mungkin menganggap .ipynb sebagai JSON
];

const POLLING_INTERVAL = 30000; // 30 seconds

const StudentClassroomTaskDetailPage = () => {
  const params = useParams();
  const idClassroom = Number(params["id-classroom"]);
  const idAssignment = Number(params["id-assignment"]);

  const [assignment, setAssignment] = useState({
    id: 0,
    title: "",
    type: "",
    description: "",
    start_time: "",
    deadline: "",
    question_file: "",
    is_uploaded: false,
    tasks: [
      {
        id: 0,
        score: 0,
        is_submitted: false,
        answer_file: "",
        comment: "",
      },
    ],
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

  const fetchAssignmentDetail = useCallback(async () => {
    try {
      const response = await getStudentAssignmentDetail2(
        Number(idClassroom),
        Number(idAssignment),
      );
      setAssignment(response.data);
    } catch (error) {
      if (error.data.error === "Assignment not found") {
        // router.back();
        console.log("Assignment not found");
      } else {
        setStatus((prev) => ({ ...prev, error: error.message }));
      }
    }
    setStatus((prev) => ({ ...prev, loading: false }));
  }, [idClassroom, idAssignment]);

  //   Polling mechanism
  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchAssignmentDetail();
    }, POLLING_INTERVAL);

    return () => clearInterval(intervalId); // Clear the interval when the component unmounts
  }, [fetchAssignmentDetail]);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    fetchAssignmentDetail();
  }, [idAssignment, fetchAssignmentDetail]);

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
        error: "Please fill all builder_fields",
        success: null,
      });
      return;
    }

    try {
      await postUploadTask(
        String(idClassroom),
        String(idAssignment),
        answerFile,
        comment,
      );
      setStatus({
        loading: false,
        error: null,
        success: "File uploaded successfully",
      });
      toast.success("Berhasil upload tugas!");
      fetchAssignmentDetail();
      setUploadForm(false);
      setFormData({ answerFile: null, comment: "" });
    } catch (error) {
      toast.error(error.data?.error?.answer_file[0] || "Gagal upload tugas!");
      setUploadForm(false);
    }
  };

  const handlePostSubmitTask = async () => {
    try {
      const response = await postSubmitTask(idClassroom, idAssignment);
      setStatus({
        loading: false,
        error: null,
        success: "Berhasil konfirmasi upload tugas!",
      });
      setIsModalOpen(false);
      toast.success("Berhasil konfirmasi upload tugas!");
      fetchAssignmentDetail();
    } catch (error) {
      setStatus({
        loading: false,
        error: error.message || "Gagal konfirmasi upload tugas!",
        success: null,
      });
    }
  };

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

      {/* Task Title and Description */}
      <AssignmentTaskInfo assignment={assignment} />

      <div className="pt-4 lg:pt-6">
        {/* Upload Form Toggle */}
        {!assignment.tasks?.[0]?.is_submitted && (
          <div className={`mt-8 flex gap-2`}>
            <Button
              text={
                uploadForm
                  ? "Cancel"
                  : assignment.is_uploaded
                    ? "Edit Tugas"
                    : "Upload Tugas"
              }
              onClick={toggleUploadForm}
              className={`relative px-4 py-2 rounded-lg text-white transition-all duration-300 ${
                uploadForm
                  ? "bg-red-500 hover:bg-red-600"
                  : "bg-yellow-600 hover:bg-yellow-700"
              }`}
            />
            <Button
              text="Konfirmasi Upload"
              onClick={() => setIsModalOpen(true)}
              className={`${
                assignment.is_uploaded
                  ? "block font-semibold bg-green-600 hover:bg-green-700 focus:ring-green-100"
                  : "hidden"
              }`}
            />
          </div>
        )}

        {/* Upload Form */}
        <AssignmentUploadForm
          uploadForm={uploadForm}
          formData={formData}
          onChange={handleFormChange}
          status={status}
          setFormData={setFormData}
          onSubmit={handleSubmit}
        />
      </div>

      {/* Modal Konfirmasi Upload */}
      <AssignmentModalUploadConfirm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handlePostSubmitTask}
      />

      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
};

export default StudentClassroomTaskDetailPage;
