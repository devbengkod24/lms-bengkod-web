"use client";
import React, { useEffect, useRef, useState } from "react";
import Input from "@/app/component/general/Input";
import Button from "@/app/component/general/Button";
import MarkdownEditor from "@uiw/react-markdown-editor";
import { getAdminCourse, putAdminCourses } from "@/app/api/admin/course";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useParams } from "next/navigation";
import Image from "next/image";
import { SelectLecture } from "@/app/interface/SelectData";
import { getSelectLecture } from "@/app/api/kelas";
import InputBasic from "@/app/component/general/InputBasic";
import ImageSelector from "@/app/component/general/ImageSelector";
import { getProfile } from "@/app/api/general";
import Cookies from "js-cookie";

interface KursusForm {
  title: string;
  description: string;
  image: string;
  tools: string;
  level: string;
  lecture_id: number;
}

const EditKursusPage = () => {
  const params = useParams();
  const courseId = String(params["id"]);
  const userRole = String(params["user"]);

  const role_user = Cookies.get("user_role");
  const [isLoading, setIsLoading] = useState(true);
  const [isValidDomainImage, setIsValidDomainImage] = useState(true);
  const [errorLoadingImage, setErrorLoadingImage] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState<KursusForm>({
    title: "",
    description: "",
    image: "",
    tools: "",
    level: "Pemula",
    lecture_id: 0,
  });

  const [selectLectureApi, setSelectLectureApi] = useState<SelectLecture[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const defaultImage = "/img/default-kursus/gambar-kosong.png";
  const errorImage = "/img/default-kursus/gambar-rusak.png";
  const urlNotValidImage = "/img/default-kursus/gambar-url-tidak-valid.png";

  const allowedDomains = process.env.NEXT_PUBLIC_IMAGE_DOMAINS.split(",");

  const validateDomain = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return allowedDomains.includes(domain);
    } catch {
      return false;
    }
  };

  const fetchSelectLecture = async () => {
    try {
      const response = await getSelectLecture();
      setSelectLectureApi(response.data);
    } catch (error) {
      console.error("Gagal mengambil data dosen:", error);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setIsDropdownOpen(true);
  };

  const handleSelectDosen = (dosenId: number, dosenName: string) => {
    setFormData((prev) => ({ ...prev, lecture_id: dosenId }));
    setSearchTerm(dosenName);
    setIsDropdownOpen(false);
  };

  const filteredDosenOptions = selectLectureApi.filter((option) =>
    option.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value;
    setFormData((prev) => ({ ...prev, image: url }));
    setIsValidDomainImage(validateDomain(url));
    setErrorLoadingImage(false);
  };

  const handlePutKursus = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValidDomainImage) {
      toast.error("Invalid image URL. Please use allowed domains.");
      return;
    }

    if (!formData.lecture_id || formData.lecture_id === 0) {
      toast.error("Silakan pilih dosen terlebih dahulu");
      return;
    }

    try {
      const response = await putAdminCourses(courseId, formData);
      const successMessage =
        response?.data?.meta?.message ||
        response?.data?.message ||
        "Successfully changed the course";
      toast.success(successMessage);
      window.location.href = `/dashboard/${userRole}/kursus`;
    } catch (error: any) {
      const headerMessage =
        error?.data?.meta?.message ||
        error?.data?.message ||
        error?.response?.data?.meta?.message;
      const errorData = error?.data?.meta?.error || error?.data?.error;
      const fieldMessages: string[] = [];
      if (errorData && typeof errorData === "object" && !Array.isArray(errorData)) {
        for (const [field, messages] of Object.entries(errorData)) {
          if (Array.isArray(messages)) {
            for (const msg of messages) {
              if (msg) fieldMessages.push(`${field}: ${msg}`);
            }
          } else if (typeof messages === "string" && messages) {
            fieldMessages.push(`${field}: ${messages}`);
          }
        }
      }
      const composed = [headerMessage, ...fieldMessages].filter(Boolean).join("\n");
      if (composed) {
        toast.error(composed, { autoClose: 6000 });
      } else if (typeof errorData === "string") {
        toast.error(errorData);
      } else {
        toast.error("Gagal menyimpan kursus. Silakan coba lagi.");
      }
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const responseCourse = await getAdminCourse(courseId);
        const data = responseCourse.data;
        setFormData({
          title: data.title || "",
          description: data.description || "",
          image: data.image || "",
          tools: data.tools || "",
          level: data.level || "Pemula",
          lecture_id: data.lecture_id || 0,
        });
        setSearchTerm(data.lecture_name || "");
        setIsLoading(false);
      } catch (err) {
        toast.error("Gagal memuat data kursus. Silakan coba lagi.");
        setIsLoading(false);
      }
    };
    fetchData();
    if (role_user !== "lecture") {
      fetchSelectLecture();
    }
  }, [courseId]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-primary1 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <form onSubmit={handlePutKursus} className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 mb-4 items-stretch">
          {/* Left column: Title, Tools, Level, Lecture, Description */}
          <div className="flex flex-col gap-4 [&>div]:mb-0 min-w-0">
            <Input
              name="title"
              label="Title"
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              required
            />

            <Input
              name="tools"
              label="Tools (comma-separated)"
              type="text"
              value={formData.tools}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, tools: e.target.value }))
              }
            />

            <div>
              <label htmlFor="level" className="block text-neutral2">
                Level
              </label>
              <select
                id="level"
                value={formData.level}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, level: e.target.value }))
                }
                className="mt-1 bg-white px-3 py-2 border rounded-md w-full"
                required
              >
                <option value="Pemula">Pemula</option>
                <option value="Menengah">Menengah</option>
                <option value="Mahir">Mahir</option>
              </select>
            </div>

            {role_user !== "lecture" && (
              <div className="block relative" ref={dropdownRef}>
                <InputBasic
                  type="text"
                  label="Cari Dosen (Lecture)"
                  name="searchDosen"
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onFocus={() => setIsDropdownOpen(true)}
                />
                {isDropdownOpen && searchTerm && filteredDosenOptions.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
                    {filteredDosenOptions.map((option) => (
                      <div
                        key={option.id}
                        className="cursor-pointer p-2 hover:bg-gray-100"
                        onClick={() =>
                          handleSelectDosen(option.id, option.name)
                        }
                      >
                        {option.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex-1 flex flex-col min-w-0">
              <span className="text-gray-700 mb-1">Description</span>
              <MarkdownEditor
                value={formData.description}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, description: value }))
                }
                className="mt-1 flex-1 min-h-[150px]"
              />
            </div>
          </div>

          {/* Right column: Image URL + Button + Preview */}
          <div className="flex flex-col min-w-0">
            <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
              <div className="w-full lg:flex-1 min-w-0">
                <Input
                  name="image"
                  label="Image URL"
                  type="text"
                  value={formData.image}
                  onChange={handleImageChange}
                  required
                />
              </div>
              <Button
                className="mb-4 !py-[7px] w-full lg:w-auto"
                text="Choose Image"
                type="button"
                onClick={() => setIsModalOpen(true)}
              />
            </div>
            <div className="border rounded-md relative overflow-hidden w-full aspect-video bg-gray-50">
              {formData.image === "" ? (
                <Image
                  src={defaultImage}
                  alt="Default preview"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : !isValidDomainImage ? (
                <Image
                  src={urlNotValidImage}
                  alt="URL Not Valid"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : errorLoadingImage ? (
                <Image
                  src={errorImage}
                  alt="Error preview"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : (
                <Image
                  src={formData.image}
                  alt="Preview"
                  fill
                  className="object-cover object-center"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  onError={() => setErrorLoadingImage(true)}
                />
              )}
            </div>
          </div>
        </div>

        <div className="text-end">
          <Button text="Simpan Perubahan" type="submit" />
        </div>
      </form>

      {isModalOpen && (
        <ImageSelector
          onClose={() => setIsModalOpen(false)}
          onSelect={(img: {
            title: string;
            file: string;
            path_name: string;
            full_url: string;
          }) => {
            const url = img.full_url;
            setFormData((prev) => ({ ...prev, image: url }));
            setIsValidDomainImage(validateDomain(url));
            setErrorLoadingImage(false);
            setIsModalOpen(false);
          }}
        />
      )}
      <ToastContainer />
    </>
  );
};

export default EditKursusPage;
