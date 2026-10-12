"use client";
import {
  postAdminLearningPath,
} from "@/app/api/admin/learning-path";
import { getDropdownPathCategories } from "@/app/api/pathCategory";
import { PathCategoryDropdownItem } from "@/app/interface/PathCategory";
import Button from "@/features/shared/components/Button";
import ImageSelector from "@/features/shared/components/ImageSelector";
import Input from "@/features/shared/components/Input";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

const DashboardTambahLearningPathPage = () => {
  const router = useRouter();
  const params = useParams();
  const userRole = (params?.user as string) || "admin";

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [image, setImage] = useState("");
  const [backgroundImage, setBackgroundImage] = useState("");
  const [author, setAuthor] = useState("");
  const [urlTrailer, setUrlTrailer] = useState("");
  const [category, setCategory] = useState("");
  const [pathCategoryId, setPathCategoryId] = useState<number | null>(null);
  const [categoryOptions, setCategoryOptions] = useState<PathCategoryDropdownItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBackgroundModalOpen, setIsBackgroundModalOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [backgroundImageUrl, setBackgroundImageUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getDropdownPathCategories();
        if (response && response.data) {
          setCategoryOptions(response.data);
        }
      } catch (error) {
        // silently fallback
      }
    };
    fetchCategories();
  }, []);

  const handlePostLearningPath = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const response = await postAdminLearningPath(
        name,
        description,
        image,
        null,
        shortDescription || null,
        backgroundImage || null,
        author || null,
        urlTrailer || null,
        category || null,
        pathCategoryId
      );
      toast.success(getApiSuccessMessage(response, "Berhasil tambah learning path"));
      setTimeout(() => {
        router.push(`/dashboard/${userRole}/learning-path`);
      }, 1000);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal tambah learning path"));
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* title */}
      <div className="mb-4">
        <p className="font-semibold text-neutral2 text-base">Tambah Data</p>
        <p className="text-neutral3 text-sm">Learning Path</p>
      </div>
      {/* form card */}
      <form onSubmit={handlePostLearningPath} className="w-full bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">

          {/* Kolom Kiri */}
          <div className="flex flex-col">
            <Input
              label="Name"
              type="text"
              name="name"
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
              <div className="w-full">
                <Input
                  label="Image URL"
                  type="text"
                  name="image"
                  value={imageUrl}
                  onChange={(e) => { setImage(e.target.value); setImageUrl(e.target.value); }}
                  required
                />
              </div>
              <Button
                className="mb-4 !py-[7px] w-full lg:w-1/2"
                text="Choose Image"
                type="button"
                onClick={() => setIsModalOpen(true)}
              />
            </div>
            <div className="mb-4">
              <label className="block text-md font-medium text-neutral2 mb-1">
                Kategori Learning Path
              </label>
              <select
                value={pathCategoryId || ""}
                onChange={(e) =>
                  setPathCategoryId(e.target.value ? Number(e.target.value) : null)
                }
                className="w-full p-2 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 text-sm bg-white"
              >
                <option value="">Pilih Kategori</option>
                {categoryOptions.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Short Description"
              type="text"
              name="short_description"
              onChange={(e) => setShortDescription(e.target.value)}
            />
            <Input
              label="Category"
              type="text"
              name="category"
              onChange={(e) => setCategory(e.target.value)}
            />
            <Input
              label="URL Trailer"
              type="text"
              name="url_trailer"
              onChange={(e) => setUrlTrailer(e.target.value)}
            />
          </div>

          {/* Kolom Kanan */}
          <div className="flex flex-col">
            <Input
              label="Author"
              type="text"
              name="author"
              onChange={(e) => setAuthor(e.target.value)}
            />
            <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
              <div className="w-full">
                <Input
                  label="Background Image URL"
                  type="text"
                  name="background_image"
                  value={backgroundImageUrl}
                  onChange={(e) => { setBackgroundImage(e.target.value); setBackgroundImageUrl(e.target.value); }}
                />
              </div>
              <Button
                className="mb-4 !py-[7px] w-full lg:w-1/2"
                text="Choose Image"
                type="button"
                onClick={() => setIsBackgroundModalOpen(true)}
              />
            </div>
            <div className="mb-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                name="description"
                onChange={(e) => setDescription(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={{ minHeight: "180px" }}
              />
            </div>
          </div>

        </div>

        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
          <Link
            href={`/dashboard/${userRole}/learning-path`}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
          >
            Batal
          </Link>
          <Button
            text={isSubmitting ? "Menyimpan..." : "Tambah Learning Path"}
            type="submit"
            disabled={isSubmitting}
          />
        </div>
      </form>

      {isModalOpen && (
        <ImageSelector
          onClose={function (): void {
            setIsModalOpen(false);
          }}
          onSelect={(img: {
            title: string;
            file: string;
            path_name: string;
            full_url: string;
          }) => {
            setImage(img.full_url);
            setImageUrl(img.full_url);
            setIsModalOpen(false);
          }}
        />
      )}
      {isBackgroundModalOpen && (
        <ImageSelector
          onClose={function (): void {
            setIsBackgroundModalOpen(false);
          }}
          onSelect={(img: {
            title: string;
            file: string;
            path_name: string;
            full_url: string;
          }) => {
            setBackgroundImage(img.full_url);
            setBackgroundImageUrl(img.full_url);
            setIsBackgroundModalOpen(false);
          }}
        />
      )}
      <ToastContainer />
    </>
  );
};

export default DashboardTambahLearningPathPage;
