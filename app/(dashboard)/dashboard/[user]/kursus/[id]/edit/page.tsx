"use client";
import React, { useEffect, useRef, useState } from "react";
import Input from "@/app/component/general/Input";
import Button from "@/app/component/general/Button";
import MarkdownEditor from "@uiw/react-markdown-editor";
import { getAdminCourse, putAdminCourses } from "@/app/api/admin/course";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { SelectLecture } from "@/app/interface/SelectData";
import { getSelectLecture } from "@/app/api/kelas";
import InputBasic from "@/app/component/general/InputBasic";
import ImageSelector from "@/app/component/general/ImageSelector";

const EditKursusPage = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const url = usePathname();
  const segments = url.split("/"); // Split the URL by '/'
  const courseId = segments[segments.indexOf("kursus") + 1];
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedImageTarget, setSelectedImageTarget] = useState<
    "image" | "background" | null
  >(null);

  const [course, setCourse] = useState({
    id: 0,
    title: "",
    image: "",
    background_image: "",
    author: "",
    url_trailer: "",
    description: "",
    brief_description: "",
    tools: "",
    teaching_method: "",
    level: "",
    category: "",
    lecture_name: "",
    lecture_id: 0,
  });
  const [isValidDomainImage, setIsValidDomainImage] = useState(true);
  const [errorLoadingImage, setErrorLoadingImage] = useState(false);
  const [isValidDomainBackground, setIsValidDomainBackground] = useState(true);
  const [errorLoadingBackground, setErrorLoadingBackground] = useState(false);

  const [selectLectureApi, setSelectLectureApi] = useState<SelectLecture[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const defaultImage = "/img/default-kursus/gambar-kosong.png";
  const errorImage = "/img/default-kursus/gambar-rusak.png";
  const urlNotValidImage = "/img/default-kursus/gambar-url-tidak-valid.png";

  // Allowed domains from environment variable
  const allowedDomains = process.env.NEXT_PUBLIC_IMAGE_DOMAINS.split(",");

  const validateDomain = (url) => {
    try {
      const domain = new URL(url).hostname;
      return allowedDomains.includes(domain);
    } catch {
      return false;
    }
  };

  // Fungsi untuk menangani perubahan pada input pencarian dosen
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    console.log("Search Term:", value);
    setSearchTerm(value);
    setIsDropdownOpen(true);
  };

  const handleSelectDosen = (dosenId: number, dosenName: string) => {
    // Jika dalam mode tambah, perbarui formData

    setCourse((prev) => ({ ...prev, lecture_id: dosenId }));
    setSearchTerm(dosenName); // Mengubah nama dosen pada input pencarian
    setIsDropdownOpen(false); // Tutup dropdown setelah dipilih
  };

  // Filter dosen berdasarkan pencarian
  const filteredDosenOptions = selectLectureApi.filter((option) =>
    option.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleImageChange = (e) => {
    const url = e.target.value;
    setCourse({ ...course, image: url });
    setIsValidDomainImage(validateDomain(url));
    setErrorLoadingImage(false);
  };

  const handleBackgroundImageChange = (e) => {
    const url = e.target.value;
    setCourse({ ...course, background_image: url });
    setIsValidDomainBackground(validateDomain(url));
    setErrorLoadingBackground(false);
  };

  const fetchSelectLecture = async () => {
    try {
      const response = await getSelectLecture();
      setSelectLectureApi(response.data);
    } catch (error) {
      console.error("Gagal mengambil data dosen:", error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Response courses
        const responseCourse = await getAdminCourse(courseId);
        setCourse(responseCourse.data);
        setSearchTerm(responseCourse.data.lecture_name);
        setIsLoading(false);
      } catch (err) {
        setError("Failed to load data. Please try again.");
        setIsLoading(false);
      }
    };
    fetchData();
    fetchSelectLecture();
  }, [courseId]);

  const handlePutKursus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await putAdminCourses(
        courseId,
        course.image,
        course.background_image,
        course.title,
        course.author,
        course.url_trailer,
        course.description,
        course.brief_description,
        course.tools,
        course.teaching_method,
        course.level,
        course.category,
        course.lecture_id
      );
      toast.success("Successfully changed the course 😁");
      window.location.href = "./";
    } catch (error: any) {
      toast.error(`Failed to change the course 😔: ${error.message}`);
    }
  };

  return (
    <>
      <form onSubmit={handlePutKursus} className="max-w-7xl">
        <div className="grid grid-cols-3 gap-x-4">
          <Input
            label="Title"
            type="text"
            name="title"
            value={course.title}
            onChange={(e) => setCourse({ ...course, title: e.target.value })}
            required
          />
          <Input
            label="Author"
            type="text"
            name="author"
            value={course.author}
            onChange={(e) => setCourse({ ...course, author: e.target.value })}
            required
          />
          <Input
            label="Trailer URL"
            type="text"
            name="url_trailer"
            value={course.url_trailer}
            onChange={(e) =>
              setCourse({ ...course, url_trailer: e.target.value })
            }
          />
        </div>
        <div className="grid grid-cols-4 gap-x-4">
          <div className="block col-span-4" ref={dropdownRef}>
            <InputBasic
              type="text"
              label="Cari Dosen"
              name="searchDosen"
              value={searchTerm}
              onChange={handleSearchChange}
              onFocus={() => setIsDropdownOpen(true)}
            />

            {isDropdownOpen && (
              <div className="absolute z-10 w-[90%] sm:w-[40%] mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
                {filteredDosenOptions.length > 0 ? (
                  filteredDosenOptions.map((option) => (
                    <div
                      key={option.id}
                      className="cursor-pointer p-2 hover:bg-gray-100"
                      onClick={() => handleSelectDosen(option.id, option.name)}
                    >
                      {option.name}
                    </div>
                  ))
                ) : (
                  <div className="p-2 text-gray-500">
                    Tidak ada dosen yang cocok
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="grid grid-cols-4 gap-x-4">
          <Input
            label="Tools (comma-separated)"
            type="text"
            name="tools"
            value={course.tools}
            onChange={(e) => setCourse({ ...course, tools: e.target.value })}
          />
          <div className="mb-4">
            <label htmlFor="level" className="block text-neutral2">
              Level
            </label>
            <select
              name="level"
              id="level"
              className="mt-0.5 bg-white h-max block w-full px-3 py-2 border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm border-neutral4"
              value={course.level}
              onChange={(e) => setCourse({ ...course, level: e.target.value })}
            >
              <option value="Pemula">Pemula</option>
              <option value="Menegah">Menegah</option>
              <option value="Mahir">Mahir</option>
            </select>
          </div>
          <Input
            label="Category"
            type="text"
            name="category"
            value={course.category}
            onChange={(e) => setCourse({ ...course, category: e.target.value })}
          />
          <Input
            label="Teaching Method"
            type="text"
            name="teaching_method"
            value={course.teaching_method}
            onChange={(e) =>
              setCourse({ ...course, teaching_method: e.target.value })
            }
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-x-4 mb-4">
          <div>
            <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
              <div className="w-full">
                <Input
                  label="Image URL"
                  type="text"
                  name="image"
                  value={course.image}
                  onChange={handleImageChange}
                  required
                />
              </div>
              <Button
                className="mb-4 !py-[7px] w-full lg:w-1/2"
                text="Choose Image"
                type="button"
                onClick={() => {
                  setIsModalOpen(true);
                  setSelectedImageTarget("image");
                }}
              />
            </div>
            <div className="border p-4 rounded-md">
              {course.image === "" ? (
                <Image
                  src={defaultImage}
                  alt="Default preview"
                  width={800}
                  height={500}
                />
              ) : !isValidDomainImage ? (
                <Image
                  src={urlNotValidImage}
                  alt="URL Not Valid"
                  width={800}
                  height={500}
                />
              ) : errorLoadingImage ? (
                <Image
                  src={errorImage}
                  alt="Error preview"
                  width={800}
                  height={500}
                />
              ) : (
                <Image
                  src={course.image}
                  alt="Preview"
                  width={800}
                  height={500}
                  onError={() => setErrorLoadingImage(true)}
                />
              )}
            </div>
          </div>
          <div>
            <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
              <div className="w-full">
                <Input
                  label="Background Image URL"
                  type="text"
                  name="background_image"
                  value={course.background_image}
                  onChange={handleBackgroundImageChange}
                  required
                />
              </div>
              <Button
                className="mb-4 !py-[7px] w-full lg:w-1/2"
                text="Choose Image"
                type="button"
                onClick={() => {
                  setIsModalOpen(true);
                  setSelectedImageTarget("background");
                }}
              />
            </div>
            <div className="border p-4 rounded-md">
              {course.background_image === "" ? (
                <Image
                  src={defaultImage}
                  alt="Default preview"
                  width={800}
                  height={500}
                />
              ) : !isValidDomainBackground ? (
                <Image
                  src={urlNotValidImage}
                  alt="URL Not Valid"
                  width={800}
                  height={500}
                />
              ) : errorLoadingBackground ? (
                <Image
                  src={errorImage}
                  alt="Error preview"
                  width={800}
                  height={500}
                />
              ) : (
                <Image
                  src={course.background_image}
                  alt="Preview"
                  width={800}
                  height={500}
                  onError={() => setErrorLoadingBackground(true)}
                />
              )}
            </div>
          </div>
        </div>

        <label className="block mb-4">
          <span className="text-gray-700">Brief Description</span>
          <textarea
            value={course.brief_description}
            onChange={(e) => {
              const briefDescription = e.target.value.slice(0, 255);
              setCourse((course) => ({
                ...course,
                brief_description: briefDescription,
              }));
            }}
            maxLength={255}
            required
            className="block w-full px-3 py-2 border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm border-neutral4"
          />
          <div className="text-sm text-gray-500 mt-1 text-end">
            {255 - (course?.brief_description?.length || 0)} characters
            remaining
          </div>
        </label>

        <div className="mb-4">
          <span className="text-gray-700">Description</span>
          <div className="h-60 w-full">
            <MarkdownEditor
              value={course.description}
              onChange={(value) =>
                setCourse((prev) => ({ ...prev, description: value }))
              }
              className="h-full mt-1"
            />
          </div>
        </div>

        <div className="text-end">
          <Button text="Edit Kursus" type="submit" />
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
            if (selectedImageTarget === "image") {
              setCourse({ ...course, image: url });
              setIsValidDomainImage(validateDomain(url));
              setErrorLoadingImage(false);
            } else {
              setCourse({ ...course, background_image: url });
              setIsValidDomainBackground(validateDomain(url));
              setErrorLoadingBackground(false);
            }
            setIsModalOpen(false);
          }}
        />
      )}
      <ToastContainer />
    </>
  );
};

export default EditKursusPage;
