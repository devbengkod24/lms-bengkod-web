"use client";
import React, { useEffect, useRef, useState } from "react";
import Input from "@/app/component/general/Input";
import Button from "@/app/component/general/Button";
import MarkdownEditor from "@uiw/react-markdown-editor";
import { postAdminCourses } from "@/app/api/admin/course";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Image from "next/image";
import InputBasic from "@/app/component/general/InputBasic";
import { SelectLecture } from "@/app/interface/SelectData";
import { getSelectLecture } from "@/app/api/kelas";
import ImageSelector from "@/app/component/general/ImageSelector";

const TambahKursusPage = () => {
  const [image, setImage] = useState("");
  const [backgroundImage, setBackgroundImage] = useState("");
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [urlTrailer, setUrlTrailer] = useState("");
  const [description, setDescription] = useState("");
  const [briefDescription, setBriefDescription] = useState("");
  const [tools, setTools] = useState("");
  const [teachingMethod, setTeachingMethod] = useState("");
  const [level, setLevel] = useState("Pemula");
  const [category, setCategory] = useState("");
  const [lectureId, setLectureId] = useState(0);
  const [isValidDomainImage, setIsValidDomainImage] = useState(true);
  const [errorLoadingImage, setErrorLoadingImage] = useState(false);
  const [isValidDomainBackground, setIsValidDomainBackground] = useState(true);
  const [errorLoadingBackground, setErrorLoadingBackground] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedImageTarget, setSelectedImageTarget] = useState<
    "image" | "background" | null
  >(null);
  const [imageUrl, setImageUrl] = useState("");
  const [backgroundImageUrl, setBackgroundImageUrl] = useState("");

  const [selectLectureApi, setSelectLectureApi] = useState<SelectLecture[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const defaultImage = "/img/default-kursus/gambar-kosong.png";
  const errorImage = "/img/default-kursus/gambar-rusak.png";
  const urlNotValidImage = "/img/default-kursus/gambar-url-tidak-valid.png";

  // Allowed domains from environment variable
  const allowedDomains = process.env.NEXT_PUBLIC_IMAGE_DOMAINS.split(",");

  const fetchSelectLecture = async () => {
    try {
      const response = await getSelectLecture();
      setSelectLectureApi(response.data);
    } catch (error) {
      console.error("Gagal mengambil data dosen:", error);
    }
  };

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

    setLectureId(dosenId), setSearchTerm(dosenName); // Mengubah nama dosen pada input pencarian
    setIsDropdownOpen(false); // Tutup dropdown setelah dipilih
  };

  // Filter dosen berdasarkan pencarian
  const filteredDosenOptions = selectLectureApi.filter((option) =>
    option.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleImageChange = (e) => {
    const url = e.target.value;
    setImageUrl(url);
    setImage(url);
    setIsValidDomainImage(validateDomain(url));
    setErrorLoadingImage(false);
  };

  const handleBackgroundImageChange = (e) => {
    const url = e.target.value;
    setBackgroundImageUrl(url);
    setBackgroundImage(url);
    setIsValidDomainBackground(validateDomain(url));
    setErrorLoadingBackground(false);
  };

  const handlePostKursus = async (e) => {
    e.preventDefault();

    // Validation: check that both images are from allowed domains
    if (!isValidDomainImage || !isValidDomainBackground) {
      toast.error(
        "Invalid image URL or background URL. Please use allowed domains."
      );
      return;
    }

    try {
      await postAdminCourses(
        image,
        backgroundImage,
        title,
        author,
        urlTrailer,
        description,
        briefDescription,
        tools,
        teachingMethod,
        level,
        category,
        lectureId
      );
      toast.success("Berhasil tambah kursus");
      window.location.href = "./";
    } catch (error) {
      toast.error(`Gagal tambah kursus: ${error.message}`);
    }
  };

  useEffect(() => {
    fetchSelectLecture();
  }, []);

  return (
    <>
      <form onSubmit={handlePostKursus} className="max-w-7xl">
        <div className="grid grid-cols-3 gap-x-4">
          <Input
            name="title"
            label="Title"
            type="text"
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            name="author"
            label="Author"
            type="text"
            onChange={(e) => setAuthor(e.target.value)}
            required
          />
          <Input
            name="url-trailer"
            label="Trailer URL"
            type="text"
            onChange={(e) => setUrlTrailer(e.target.value)}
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
            name="tools"
            label="Tools (comma-separated)"
            type="text"
            onChange={(e) => setTools(e.target.value)}
          />
          <div>
            <label htmlFor="level" className="block text-neutral2">
              Level
            </label>
            <select
              id="level"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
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
            onChange={(e) => setCategory(e.target.value)}
          />
          <Input
            name="teaching-method"
            label="Teaching Method"
            type="text"
            onChange={(e) => setTeachingMethod(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-x-4 mb-4">
          <div>
            <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
              <div className="w-full">
                <Input
                  name="image"
                  label="Image URL"
                  type="text"
                  value={imageUrl}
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
              {image === "" ? (
                <Image
                  src={defaultImage}
                  alt="Default preview"
                  width={800}
                  height={500}
                />
              ) : !isValidDomainImage && !image.startsWith("data:") ? (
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
                  src={image}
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
                  value={backgroundImageUrl}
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
              {backgroundImage === "" ? (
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
                  src={backgroundImage}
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
            onChange={(e) => {
              const value = e.target.value.slice(0, 255);
              setBriefDescription(value);
            }}
            maxLength={255}
            required
            className="block w-full px-3 py-2 border rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm border-neutral4"
          />
          <div className="text-sm text-gray-500 mt-1 text-end">
            {255 - briefDescription.length} characters remaining
          </div>
        </label>

        <div className="mb-4">
          <span className="text-gray-700">Description</span>
          <MarkdownEditor
            onChange={(content) => setDescription(content)}
            className="h-60 w-full mt-1"
          />
        </div>

        <div className="text-end">
          <Button text="Tambah Kursus" type="submit" />
        </div>
      </form>

      {isModalOpen && (
        <ImageSelector
          onClose={function (): void {
            setIsModalOpen(false);
          }}
          onSelect={function (img: {
            title: string;
            file: string;
            path_name: string;
            full_url: string;
          }): void {
            const url = img.full_url;
            if (selectedImageTarget === "image") {
              setImageUrl(url);
              setImage(url);
              setIsValidDomainImage(validateDomain(url));
              setErrorLoadingImage(false);
            } else {
              setBackgroundImageUrl(url);
              setBackgroundImage(url);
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

export default TambahKursusPage;
