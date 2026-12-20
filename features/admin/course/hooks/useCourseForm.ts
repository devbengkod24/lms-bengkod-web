import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useParams } from "next/navigation";
import { useDashboardRouteRole } from "@/app/lib/useDashboardRouteRole";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { loadCourseForm, loadLectureOptions, loadOwnLecture, saveCourse } from "../services/courseFormService";
import { courseFormError, emptyCourseForm, isAllowedImageUrl } from "../utils/courseForm";
import type { CourseFormValues } from "../types";
import { useLectureSearch } from "./useLectureSearch";

export function useCourseForm(editing: boolean) {
  const params = useParams();
  const courseId = editing ? String(params["id"]) : undefined;
  const userRole = useDashboardRouteRole();
  const role = Cookies.get("user_role");

  const [form, setForm] = useState<CourseFormValues>(emptyCourseForm);
  const [isLoading, setIsLoading] = useState(editing);
  const [courseTitle, setCourseTitle] = useState("");
  const [isValidImage, setIsValidImage] = useState(true);
  const [imageFailed, setImageFailed] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const lecture = useLectureSearch((id) => setForm((prev) => ({ ...prev, lecture_id: id })));

  // B9 (lama): halaman crash bila env tidak ada; akses literal agar Next menyisipkan nilainya.
  const allowedDomains = (process.env.NEXT_PUBLIC_IMAGE_DOMAINS as string).split(",");

  const setField = <K extends keyof CourseFormValues>(key: K, value: CourseFormValues[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const setImage = (url: string) => {
    setField("image", url);
    setIsValidImage(isAllowedImageUrl(url, allowedDomains));
    setImageFailed(false);
  };

  // Perilaku lama: galat memuat dosen dan profil ditelan; edit yang gagal dimuat tetap menampilkan form kosong.
  useEffect(() => {
    const fetchLectures = async () => {
      try {
        lecture.setOptions(await loadLectureOptions());
      } catch {
        //
      }
    };
    const fetchProfile = async () => {
      try {
        const own = await loadOwnLecture();
        setField("lecture_id", own.id);
        lecture.setSearchTerm(own.name);
      } catch {
        //
      }
    };
    const fetchCourse = async (id: string) => {
      try {
        const loaded = await loadCourseForm(id);
        setCourseTitle(loaded.title);
        setForm(loaded.values);
        lecture.setSearchTerm(loaded.lectureName);
        setIsLoading(false);
      } catch (error) {
        toast.error(getApiErrorMessage(error, "Gagal memuat data kursus. Silakan coba lagi."));
        setIsLoading(false);
      }
    };
    if (courseId !== undefined) {
      fetchCourse(courseId);
      if (role !== "lecture") fetchLectures();
    } else if (role === "lecture") {
      fetchProfile();
    } else {
      fetchLectures();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const error = courseFormError(editing, role, isValidImage, form.lecture_id);
    if (error) {
      toast.error(error);
      return;
    }
    try {
      toast.success(await saveCourse(form, courseId));
      window.location.href = editing ? `/dashboard/${userRole}/kursus` : "./";
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menyimpan kursus. Silakan coba lagi."));
    }
  };

  return {
    courseId, form, setField, isLoading, courseTitle, role, lecture, handleSubmit,
    image: {
      isValid: isValidImage,
      failed: imageFailed,
      markFailed: () => setImageFailed(true),
      onInput: (event: ChangeEvent<HTMLInputElement>) => setImage(event.target.value),
      isPickerOpen,
      openPicker: () => setIsPickerOpen(true),
      closePicker: () => setIsPickerOpen(false),
      pick: (url: string) => {
        setImage(url);
        setIsPickerOpen(false);
      },
    },
  };
}
