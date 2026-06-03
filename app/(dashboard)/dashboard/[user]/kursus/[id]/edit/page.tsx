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
import { Step, Stepper } from "@/app/component/general/Stepper";
import { getProfile } from "@/app/api/general";
import Cookies from "js-cookie";

const EditKursusPage = () => {
  const role_user = Cookies.get("user_role");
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

  const steps: Step[] = [
    { title: "Informasi Umum", description: "Informasi dasar kursus" },
    { title: "Detail Kursus", description: "Rincian teknsis dalam kursus" },
    { title: "Gambar Kursus", description: "Gambar utama dan latar belakang" },
    { title: "Deskripsi Kursus", description: "Ringkasan dan penjelasan" },
  ];
  const [currentStep, setCurrentStep] = useState(1);
  const handleNextStep = () => {
    setCurrentStep(currentStep + 1);
  };
  const handlePrevStep = () => {
    setCurrentStep(currentStep - 1);
  };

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
    option.name.toLowerCase().includes(searchTerm.toLowerCase()),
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

  const fetchProfile = async () => {
    try {
      const response = await getProfile();
      setCourse((prev) => ({
        ...prev,
        lecture_id: response.data.id,
        lecture_name: response.data.name,
      }));
    } catch (error) {
      console.error("Gagal mengambil data profile:", error);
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
    if (role_user === "lecture") {
      fetchProfile();
    } else {
      fetchSelectLecture();
    }
  }, [courseId]);

  const handlePutKursus = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate lecture_id before sending
    if (!course.lecture_id || course.lecture_id === 0) {
      toast.error("Silakan pilih dosen terlebih dahulu");
      return;
    }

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
        course.lecture_id,
      );
      toast.success("Successfully changed the course 😁");
      window.location.href = "./";
    } catch (error: any) {
      // Handle error response from API
      const errorData = error?.data?.meta?.error || error?.data?.error;
      if (typeof errorData === "object" && errorData !== null) {
        const errorFields = Object.keys(errorData);
        toast.error(
          `Field berikut wajib diisi: ${errorFields.join(", ")}`,
        );
      } else if (typeof errorData === "string") {
        toast.error(errorData);
      } else {
        toast.error("Gagal menyimpan kursus. Silakan coba lagi.");
      }
    }
  };

  return (
    <>
      <Stepper
        steps={steps}
        currentStep={currentStep}
        className="flex justify-center w-full"
      />

      <form onSubmit={handlePutKursus} className="max-w-7xl mt-6">
        {currentStep == 1 && (
          <>
            <div className="grid grid-cols-2 gap-x-4">
              <Input
                name="title"
                label="Title"
                type="text"
                value={course.title}
                onChange={(e) =>
                  setCourse({ ...course, title: e.target.value })
                }
                required
              />
              <Input
                name="author"
                label="Author"
                type="text"
                value={course.author}
                onChange={(e) =>
                  setCourse({ ...course, author: e.target.value })
                }
                required
              />
              {role_user != "lecture" && (
                <div className="block">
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
                            onClick={() =>
                              handleSelectDosen(option.id, option.name)
                            }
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
              )}
              <Input
                name="url-trailer"
                label="Trailer URL"
                type="text"
                value={course.url_trailer}
                onChange={(e) =>
                  setCourse({ ...course, url_trailer: e.target.value })
                }
              />
            </div>
          </>
        )}

        {currentStep == 2 && (
          <div className="grid grid-cols-2 gap-x-4">
            <Input
              name="tools"
              label="Tools (comma-separated)"
              type="text"
              value={course.tools}
              onChange={(e) => setCourse({ ...course, tools: e.target.value })}
            />
            <div>
              <label htmlFor="level" className="block text-neutral2">
                Level
              </label>
              <select
                id="level"
                value={course.level}
                onChange={(e) =>
                  setCourse({ ...course, level: e.target.value })
                }
                className="bg-white px-3 py-2 border rounded-md w-full"
              >
                <option value="Pemula">Pemula</option>
                <option value="Menengah">Menengah</option>
                <option value="Mahir">Mahir</option>
              </select>
            </div>
            <Input
              name="category"
              label="Category"
              type="text"
              value={course.category}
              onChange={(e) =>
                setCourse({ ...course, category: e.target.value })
              }
              required
            />
            <Input
              name="teaching-method"
              label="Teaching Method"
              type="text"
              value={course.teaching_method}
              onChange={(e) =>
                setCourse({ ...course, teaching_method: e.target.value })
              }
              required
            />
          </div>
        )}

        {currentStep == 3 && (
          <div className="grid grid-cols-2 gap-x-4 mb-4">
            <div>
              <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
                <div className="w-full">
                  <Input
                    name="image"
                    label="Image URL"
                    type="text"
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
                    name="background-image"
                    label="Background Image URL"
                    type="text"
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
        )}

        {currentStep == 4 && (
          <>
            <label className="block mb-4">
              <span className="text-gray-700">Brief Description</span>
              <textarea
                value={course.brief_description}
                onChange={(e) => {
                  const briefDescription = e.target.value.slice(0, 255);
                  setCourse((prev) => ({
                    ...prev,
                    brief_description: briefDescription,
                  }));
                }}
                maxLength={255}
                required
                className="block w-full px-3 py-2 border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm border-neutral4"
              />
              <div className="text-sm text-gray-500 mt-1 text-end">
                {255 - course.brief_description.length} characters remaining
              </div>
            </label>

            <div className="mb-4">
              <span className="text-gray-700">Description</span>
              <MarkdownEditor
                value={course.description}
                onChange={(value) =>
                  setCourse((prev) => ({ ...prev, description: value }))
                }
                className="h-60 w-full mt-1"
              />
            </div>
          </>
        )}

        <div className="flex justify-between mt-4">
          {currentStep > 1 && (
            <Button text="Kembali" type="button" onClick={handlePrevStep} />
          )}
          {currentStep < steps.length && (
            <>
              <div></div>
              <Button
                text="Selanjutnya"
                type="button"
                onClick={handleNextStep}
                // Optional: add validation per step if needed
              />
            </>
          )}
          {currentStep === steps.length && (
            <Button
              text="Simpan Perubahan"
              type="submit"
              // Optional: add disabled state if needed
            />
          )}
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
