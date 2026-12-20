"use client";
import {
  getAdminDropdownCourses,
  getAdminDropdownStudents,
} from "@/app/api/admin/dropdown-select/dropdown";
import {
  getAdminDetailFeedback,
  putAdminFeedback,
} from "@/app/api/admin/feedback";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { usePathname } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";

export function useFeedbackEdit() {
  const url = usePathname();
  const parts = url.split("/");
  const feedbackId = Number(parts[parts.length - 2]);

  const [feedback, setFeedback] = useState({
    id: 0,
    course_id: 0,
    student_id: 0,
    course_title: "",
    student_name: "",
    rating: 0,
    comment: "",
    created_at: "",
  });

  const [searchStudent, setSearchStudent] = useState("");

  useEffect(() => {
    // Fetch feedback details on mount
    fetchDetailFeedback();
  }, []);

  useEffect(() => {
    // Update searchStudent when feedback.student_name changes
    setSearchStudent(feedback.student_name || "");
  }, [feedback.student_name]);

  const [studentList, setStudentList] = useState([
    {
      id: 0,
      identity_code: "",
      name: "",
      is_active: false,
    },
  ]);

  const [courseList, setCourseList] = useState([
    {
      id: 0,
      title: "",
    },
  ]);

  const fetchDetailFeedback = async () => {
    try {
      const response = await getAdminDetailFeedback(feedbackId);

      setFeedback(response.data);
    } catch (error) {

    }
  };

  const [isStudentDropdownOpen, setIsStudentDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const fetchStudentList = async () => {
    try {
      const response = await getAdminDropdownStudents(searchStudent);

      setStudentList(response.data);
    } catch (error) {

    }
  };

  const fetchCourseList = async () => {
    try {
      const response = await getAdminDropdownCourses();

      setCourseList(response.data);
    } catch (error) {

    }
  };

  useEffect(() => {
    fetchStudentList();
    fetchCourseList();
  }, []);

  // Filter student berdasarkan pencarian
  const filteredStudent = studentList.filter((option) =>
    option.name.toLowerCase().includes(searchStudent.toLowerCase())
  );
  // Fungsi untuk menangani perubahan pada input pencarian student
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    setSearchStudent(value);
    setIsStudentDropdownOpen(true);
  };
  // Fungsi untuk memilih student
  const handleSelectStudent = (studentId: number, studentName: string) => {
    setFeedback({
      ...feedback,
      student_id: studentId,
    });
    setSearchStudent(studentName);
    setIsStudentDropdownOpen(false);
  };

  const handlePutFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await putAdminFeedback(
        feedbackId,
        feedback.course_id,
        feedback.student_id,
        feedback.rating,
        feedback.comment
      );
      toast.success(getApiSuccessMessage(response, "Berhasil edit feedback"));
      window.location.href = "./../";
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal edit feedback"));
    }
  };

  return {
    feedback, setFeedback, handlePutFeedback, dropdownRef, searchStudent, handleSearchChange,
    setIsStudentDropdownOpen, isStudentDropdownOpen, filteredStudent, handleSelectStudent, courseList,
  };
}
