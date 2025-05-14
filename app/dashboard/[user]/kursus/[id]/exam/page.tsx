"use client";

import React, { useEffect, useState } from "react";

import Button from "@/app/component/general/Button";
import Modal from "@/app/component/general/Modal";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  getAdminFinalExamCourses,
  postAdminFinalExamCoursess,
  putAdminFinalExamCourses,
  deleteAdminFinalExamCourses,
  postAdminFinalExamCoursesByExcel,
  exportAdminFinalExamTemplate,
} from "@/app/api/admin/course";
import { usePathname } from "next/navigation";

// Define the API response format
type ApiAnswer = {
  id: number;
  answer: string;
};

type ApiQuestion = {
  id: number;
  question: string;
  answer_true_id: number;
  answer_true: string;
  answers: ApiAnswer[];
};

// Define the format for POST/PUT requests
type ExamQuestionRequest = {
  id?: number;
  question: string;
  answer: string;
  opsi_1: string;
  opsi_2: string;
  opsi_3: string;
};

// Internal question format for UI state
type ExamQuestion = {
  id: number;
  question: string;
  answer: string;
  opsi_1: string;
  opsi_2: string;
  opsi_3: string;
};

// Initial empty form state
const emptyFormData = {
  question: "",
  options: ["", "", "", ""],
  correctOptionIndex: 0,
};

const FinalExamPage = () => {
  const url = usePathname();
  const segments = url.split("/"); // Split the URL by '/'
  const courseId = segments[segments.indexOf("kursus") + 1];

  const [examQuestions, setExamQuestions] = useState<ExamQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [expandedId, setExpandedId] = useState<number | null>(null);

  const [isAddingNew, setIsAddingNew] = useState(false);

  const [formData, setFormData] = useState(emptyFormData);

  const [questionIdToDelete, setQuestionIdToDelete] = useState<number | null>(
    null
  );

  const [searchQuery, setSearchQuery] = useState("");

  const [fileInputRef, setFileInputRef] = useState<
    React.RefObject<HTMLInputElement>
  >(React.createRef());

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [isModalOpenDelete, setIsModalOpenDelete] = useState(false);

  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const filteredQuestions = examQuestions.filter((question) => {
    const query = searchQuery.toLowerCase();
    return (
      question.question.toLowerCase().includes(query) ||
      question.answer.toLowerCase().includes(query) ||
      question.opsi_1.toLowerCase().includes(query) ||
      question.opsi_2.toLowerCase().includes(query) ||
      question.opsi_3.toLowerCase().includes(query)
    );
  });

  const handleQuestionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setFormData((prev) => ({
      ...prev,
      question: e.target.value,
    }));
  };

  const handleOptionChange = (index: number, value: string) => {
    const newOptions = [...formData.options];
    newOptions[index] = value;
    setFormData((prev) => ({
      ...prev,
      options: newOptions,
    }));
  };

  const handleCorrectOptionChange = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      correctOptionIndex: index,
    }));
  };

  const toggleExpand = (id: number) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      const question = examQuestions.find((q) => q.id === id);
      if (question) {
        setFormData({
          question: question.question,
          options: [
            question.answer,
            question.opsi_1,
            question.opsi_2,
            question.opsi_3,
          ],
          correctOptionIndex: 0,
        });
      }
    }
  };

  const toggleAddNew = () => {
    setIsAddingNew(!isAddingNew);
    setExpandedId(null);
    setFormData(emptyFormData);
  };

  const handleAddQuestion = async () => {
    if (!formData.question) {
      toast.error("Please enter a question");
      return;
    }

    if (formData.options.some((option) => !option.trim())) {
      toast.error("Please fill in all options");
      return;
    }

    try {
      const { correctOptionIndex, options } = formData;
      const correctAnswer = options[correctOptionIndex];

      const remainingOptions = options.filter(
        (_, index) => index !== correctOptionIndex
      );

      const newQuestion: ExamQuestionRequest = {
        question: formData.question,
        answer: correctAnswer,
        opsi_1: remainingOptions[0] || "",
        opsi_2: remainingOptions[1] || "",
        opsi_3: remainingOptions[2] || "",
      };

      await postAdminFinalExamCoursess(Number(courseId), newQuestion);
      await fetchFinalExam();
      toast.success("Question added successfully");
    } catch (error) {
      console.error("Error posting final exam question:", error.message);
      toast.error("Failed to add question. Please try again.");
    }

    setFormData(emptyFormData);
    setIsAddingNew(false);
  };

  const handleUpdateQuestion = async (id: number) => {
    if (!formData.question) {
      toast.error("Please enter a question");
      return;
    }

    if (formData.options.some((option) => !option.trim())) {
      toast.error("Please fill in all options");
      return;
    }

    try {
      const { correctOptionIndex, options } = formData;
      const correctAnswer = options[correctOptionIndex];

      const remainingOptions = options.filter(
        (_, index) => index !== correctOptionIndex
      );

      const updatedQuestion: ExamQuestionRequest = {
        question: formData.question,
        answer: correctAnswer,
        opsi_1: remainingOptions[0] || "",
        opsi_2: remainingOptions[1] || "",
        opsi_3: remainingOptions[2] || "",
      };

      await putAdminFinalExamCourses(Number(courseId), id, updatedQuestion);
      await fetchFinalExam();

      toast.success("Question updated successfully");
    } catch (error) {
      console.error("Error updating final exam question:", error.message);
      toast.error("Failed to update question. Please try again.");
    }
    setExpandedId(null);
  };

  const handleOpenDeleteModal = (id: number) => {
    setQuestionIdToDelete(id);
    setIsModalOpenDelete(true);
  };

  const handleCloseDeleteModal = () => {
    setIsModalOpenDelete(false);
    setQuestionIdToDelete(null);
  };

  const handleDeleteQuestion = async () => {
    if (questionIdToDelete === null) return;

    try {
      await deleteAdminFinalExamCourses(Number(courseId), questionIdToDelete);
      await fetchFinalExam();

      handleCloseDeleteModal();
      toast.success("Question deleted successfully");
    } catch (error) {
      console.error("Error deleting final exam question:", error.message);
      toast.error("Failed to delete question. Please try again.");
    }
  };

  const handleOpenImportModal = () => {
    setIsImportModalOpen(true);
    setSelectedFile(null);
  };

  const handleCloseImportModal = () => {
    setIsImportModalOpen(false);
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validExcelTypes = [
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel.sheet.macroEnabled.12",
    ];

    if (!validExcelTypes.includes(file.type)) {
      toast.error("Please select a valid Excel file (.xls, .xlsx)");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    setSelectedFile(file);
  };

  const handleFileUpload = async () => {
    if (!selectedFile) return;

    try {
      await postAdminFinalExamCoursesByExcel(Number(courseId), {
        file: selectedFile,
      });
      await fetchFinalExam();
      toast.success("Excel file uploaded successfully");
    } catch (error) {
      if (error.status == 400) {
        toast.error(error.data.error);
      } else {
        toast.error("Failed to upload Excel file. Please try again.");
        console.error("Error uploading Excel file:", error.message);
      }
    }

    handleCloseImportModal();
  };

  const convertApiToInternalFormat = (
    apiQuestions: ApiQuestion[]
  ): ExamQuestion[] => {
    return apiQuestions.map((q) => {
      const otherAnswers = q.answers.filter((a) => a.id !== q.answer_true_id);

      return {
        id: q.id,
        question: q.question,
        answer: q.answer_true,
        opsi_1: otherAnswers[0]?.answer || "",
        opsi_2: otherAnswers[1]?.answer || "",
        opsi_3: otherAnswers[2]?.answer || "",
      };
    });
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await exportAdminFinalExamTemplate();
      // response is a Blob (Excel file or similar)
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `template_final_exam.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exporting grades and attendance:", error);
    }
  };

  const fetchFinalExam = async () => {
    setIsLoading(true);
    try {
      const response = await getAdminFinalExamCourses(Number(courseId));

      const internalFormat = convertApiToInternalFormat(response.data);
      setExamQuestions(internalFormat);
    } catch (error) {
      if (
        error.status === 400 &&
        error.data.error.includes("Tidak ada soal untuk course ID")
      ) {
        setExamQuestions([]);
      } else {
        console.error("Error fetching final exam questions:", error.message);
        toast.error("Failed to load questions. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFinalExam();
  }, [courseId]);

  const renderOptionInput = (
    index: number,
    value: string,
    isCorrect: boolean,
    questionId?: number
  ) => {
    // Dynamically assign labels so the selected correct answer is always "Answer"
    // and the rest are "Opt 1", "Opt 2", "Opt 3" in order
    const getOptionLabels = (correctIndex: number) => {
      const labels = ["Opt 1", "Opt 2", "Opt 3", "Opt 4"];
      // Remove the correct label from its original place
      labels.splice(correctIndex, 1);
      // Insert "Answer" at the correctIndex
      labels.splice(correctIndex, 0, "Answer");
      return labels;
    };

    const optionLabels = getOptionLabels(formData.correctOptionIndex);
    const inputId = questionId
      ? `option-${questionId}-${index}`
      : `new-option-${index}`;

    return (
      <div className="mb-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleCorrectOptionChange(index)}
            className={`flex-shrink-0 w-16 h-10 rounded-md flex items-center justify-center transition-colors ${
              isCorrect
                ? "bg-primary1 text-white ring-2 ring-primary1 ring-offset-2"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
            aria-label={
              isCorrect
                ? "Selected as correct answer"
                : "Select as correct answer"
            }
          >
            {optionLabels[index]}
          </button>
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 ${
                  isCorrect
                    ? "border-primary1 focus:ring-primary1 bg-primary1/5"
                    : "border-gray-300 focus:ring-gray-400"
                }`}
                value={value}
                onChange={(e) => handleOptionChange(index, e.target.value)}
                placeholder={`Option ${optionLabels[index]}`}
              />
              {isCorrect && (
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-medium text-primary1">
                  Correct Answer
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="p-6 border-b">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-gray-800">
              Final Exam Questions
            </h1>
            <div className="flex flex-wrap gap-2">
              <Button
                text={"Import Excel"}
                className={`!bg-green-600`}
                onClick={handleOpenImportModal}
              />
              <Button
                text={"Download Template"}
                className={`!bg-blue-600`}
                onClick={handleDownloadTemplate}
              />
              <Button
                text={
                  isAddingNew ? (
                    <>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                      </svg>
                      <span>Cancel</span>
                    </>
                  ) : (
                    <>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                      </svg>
                      <span>Add Question</span>
                    </>
                  )
                }
                className={`flex items-center gap-2 ${
                  isAddingNew ? "bg-gray-500" : "bg-primary1"
                }`}
                onClick={toggleAddNew}
              />
            </div>
          </div>
        </div>

        {/* Search bar */}
        <div className="p-4 border-b">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-gray-400"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
            <input
              type="search"
              id="search"
              className="block w-full p-2 pl-10 text-sm border border-gray-300 rounded-lg bg-gray-50 focus:ring-primary1 focus:border-primary1"
              placeholder="Search questions, answers, or options..."
              value={searchQuery}
              onChange={handleSearchChange}
            />
            {searchQuery && (
              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center pr-3"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-gray-500 hover:text-gray-700"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Add new question form */}
        {isAddingNew && (
          <div className="p-6 border-b bg-gray-50">
            <h2 className="text-lg font-semibold mb-4">Add New Question</h2>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="question"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Question
                </label>
                <textarea
                  id="question"
                  name="question"
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary1"
                  value={formData.question}
                  onChange={handleQuestionChange}
                  placeholder="Enter the question"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700">
                    Options
                  </label>
                  <span className="text-xs text-gray-500">
                    Click on A, B, C, or D to mark as correct answer
                  </span>
                </div>
                <div className="space-y-3">
                  {formData.options.map((option, index) =>
                    renderOptionInput(
                      index,
                      option,
                      index === formData.correctOptionIndex
                    )
                  )}
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  text="Add Question"
                  className="flex items-center gap-2"
                  onClick={handleAddQuestion}
                />
              </div>
            </div>
          </div>
        )}

        {/* Questions table */}
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary1 border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
            <p className="mt-2 text-gray-600">Loading questions...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-700">
              <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                <tr>
                  <th scope="col" className="px-6 py-3 w-16">
                    No
                  </th>
                  <th scope="col" className="px-6 py-3">
                    Question
                  </th>
                  <th scope="col" className="px-6 py-3 w-24">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredQuestions.length > 0 ? (
                  filteredQuestions.map((question, index) => (
                    <React.Fragment key={question.id}>
                      <tr className="bg-white border-b hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                          {index + 1}
                        </td>
                        <td className="px-6 py-4">{question.question}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => toggleExpand(question.id)}
                              className="p-1 rounded-md text-gray-500 hover:bg-gray-200 transition-colors"
                              aria-label={
                                expandedId === question.id
                                  ? "Collapse"
                                  : "Expand"
                              }
                            >
                              {expandedId === question.id ? (
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="20"
                                  height="20"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <polyline points="18 15 12 9 6 15"></polyline>
                                </svg>
                              ) : (
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  width="20"
                                  height="20"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <polyline points="6 9 12 15 18 9"></polyline>
                                </svg>
                              )}
                            </button>
                            <button
                              onClick={() => handleOpenDeleteModal(question.id)}
                              className="p-1 rounded-md text-red-500 hover:bg-red-100 transition-colors"
                              aria-label="Delete"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                <line x1="10" y1="11" x2="10" y2="17"></line>
                                <line x1="14" y1="11" x2="14" y2="17"></line>
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                      {expandedId === question.id && (
                        <tr className="bg-gray-50">
                          <td colSpan={3} className="px-6 py-4">
                            <div className="p-4 bg-gray-50 rounded-lg border">
                              <h3 className="text-sm font-semibold mb-3">
                                Edit Question
                              </h3>
                              <div className="space-y-4">
                                <div>
                                  <label
                                    htmlFor={`question-${question.id}`}
                                    className="block text-sm font-medium text-gray-700 mb-1"
                                  >
                                    Question
                                  </label>
                                  <textarea
                                    id={`question-${question.id}`}
                                    name="question"
                                    rows={2}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary1"
                                    value={formData.question}
                                    onChange={handleQuestionChange}
                                  />
                                </div>

                                <div>
                                  <div className="flex items-center justify-between mb-3">
                                    <label className="block text-sm font-medium text-gray-700">
                                      Options
                                    </label>
                                    <span className="text-xs text-gray-500">
                                      Click on A, B, C, or D to mark as correct
                                      answer
                                    </span>
                                  </div>
                                  <div className="space-y-3">
                                    {formData.options.map((option, index) =>
                                      renderOptionInput(
                                        index,
                                        option,
                                        index === formData.correctOptionIndex,
                                        question.id
                                      )
                                    )}
                                  </div>
                                </div>

                                <div className="flex justify-end">
                                  <Button
                                    className="flex items-center gap-2"
                                    onClick={() =>
                                      handleUpdateQuestion(question.id)
                                    }
                                    text={
                                      <>
                                        <svg
                                          xmlns="http://www.w3.org/2000/svg"
                                          width="16"
                                          height="16"
                                          viewBox="0 0 24 24"
                                          fill="none"
                                          stroke="currentColor"
                                          strokeWidth="2"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          className="inline-block mr-1"
                                        >
                                          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                                          <polyline points="17 21 17 13 7 13 7 21"></polyline>
                                          <polyline points="7 3 7 8 15 8"></polyline>
                                        </svg>
                                        Update Question
                                      </>
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                ) : (
                  <tr className="bg-white border-b">
                    <td
                      colSpan={3}
                      className="px-6 py-10 text-center text-gray-500"
                    >
                      {examQuestions.length === 0
                        ? "No questions yet. Click 'Add Question' to create your first question."
                        : "No questions found matching your search. Try a different search term."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete Question Modal */}
      <Modal
        title="Delete Question"
        isOpen={isModalOpenDelete}
        onClose={handleCloseDeleteModal}
      >
        <div className="mt-4">
          <p className="mb-4">Are you sure you want to delete this question?</p>
          <Button
            text="Delete Question"
            className="w-full"
            onClick={handleDeleteQuestion}
          />
        </div>
      </Modal>

      {/* Import Excel Modal */}
      <Modal
        title="Import Excel"
        isOpen={isImportModalOpen}
        onClose={handleCloseImportModal}
      >
        <div className="mt-4 space-y-4">
          <p className="text-sm text-gray-600">
            Please select an Excel file (.xls or .xlsx) containing your exam
            questions.
          </p>

          {!selectedFile ? (
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mx-auto text-gray-400 mb-2"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="12" y1="18" x2="12" y2="12"></line>
                <line x1="9" y1="15" x2="15" y2="15"></line>
              </svg>

              <p className="text-sm font-medium text-gray-700">
                Click to select a file
              </p>
              <p className="text-xs text-gray-500 mt-1">or drag and drop</p>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelection}
                accept=".xls,.xlsx"
                className="hidden"
              />
            </div>
          ) : (
            <div className="border-2 border-gray-300 rounded-lg p-4">
              <div className="flex items-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-green-600 mr-3"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="16" y1="13" x2="8" y2="13"></line>
                  <line x1="16" y1="17" x2="8" y2="17"></line>
                  <line x1="10" y1="9" x2="8" y2="9"></line>
                </svg>
                <div className="flex-1 truncate">
                  <p className="text-sm font-medium text-gray-700 truncate">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {(selectedFile.size / 1024).toFixed(2)} KB •{" "}
                    {selectedFile.type}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  className="ml-2 p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 mt-4">
            <Button
              text="Cancel"
              className="bg-gray-200 text-gray-800 hover:bg-gray-300"
              onClick={handleCloseImportModal}
            />
            {selectedFile && (
              <Button
                text="Import"
                className="!bg-green-600"
                onClick={handleFileUpload}
              />
            )}
          </div>
        </div>
      </Modal>

      <ToastContainer position="top-right" />
    </div>
  );
};

export default FinalExamPage;
