import { useState } from "react";
import { toast } from "react-toastify";
import { getApiErrorMessage } from "@/app/lib/apiErrors";
import { removeCourse } from "../services/courseListService";

export function useCourseDelete(refresh: () => Promise<void>) {
  const [courseId, setCourseId] = useState(0);
  const [courseTitle, setCourseTitle] = useState("");
  const [confirmText, setConfirmText] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const open = (id: number, title: string) => {
    setConfirmText("");
    setIsOpen(true);
    setCourseId(id);
    setCourseTitle(title);
  };

  const close = () => setIsOpen(false);

  const confirm = async () => {
    try {
      toast.success(await removeCourse(courseId));
      setIsOpen(false);
      await refresh();
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Gagal menghapus kursus"));
      setIsOpen(false);
    }
  };

  return { isOpen, courseTitle, confirmText, setConfirmText, open, close, confirm };
}
