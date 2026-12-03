"use client";
import {
  getAdminDetailLearningPath,
  putAdminLearningPath,
} from "@/app/api/admin/learning-path";
import { getDropdownPathCategories } from "@/app/api/pathCategory";
import { PathCategoryDropdownItem } from "@/app/interface/PathCategory";
import Button from "@/features/shared/components/Button";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import ImageSelector from "@/features/shared/components/ImageSelector";
import Input from "@/features/shared/components/Input";
import { useRegisterBreadcrumbLabel } from "@/features/admin/context/BreadcrumbLabelContext";
import { useParams, usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Link from "next/link";

const DashboardEditLearningPathPage = () => {
  const router = useRouter();
  const url = usePathname();
  const segments = url.split("/");
  const userRole = segments[2] || "admin";
  const learningPathId = Number(
    segments[segments.indexOf("learning-path") + 1]
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBackgroundModalOpen, setIsBackgroundModalOpen] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState<PathCategoryDropdownItem[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [learningPath, setLearningPath] = useState({
    name: "",
    description: "",
    short_description: "",
    image: "",
    background_image: "",
    author: "",
    url_trailer: "",
    category: "",
    type_path: "",
    path_category_id: null as number | null,
  });
  const [savedName, setSavedName] = useState("");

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

  useEffect(() => {
    // Get Detail Learning Path
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await getAdminDetailLearningPath(learningPathId);
        const data = response.data;
        setSavedName(data.name || "");
        setLearningPath({
          name: data.name || "",
          description: data.description || "",
          short_description: data.short_description || "",
          image: data.image || "",
          background_image: data.background_image || "",
          author: data.author || "",
          url_trailer: data.url_trailer || "",
          category: data.category || "",
          type_path: data.type_path || "",
          path_category_id: data.path_category?.id ?? data.path_category_id ?? null,
        });
      } catch (err) {
        toast.error(getApiErrorMessage(err, "Gagal memuat detail learning path"));
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [learningPathId]);

  useRegisterBreadcrumbLabel("learningPath", learningPathId, savedName || undefined);

  // Update Learning Path
  const handlePutLearningPath = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const response = await putAdminLearningPath(
        learningPathId,
        learningPath.name,
        learningPath.description,
        learningPath.image,
        learningPath.type_path || null,
        learningPath.short_description || null,
        learningPath.background_image || null,
        learningPath.author || null,
        learningPath.url_trailer || null,
        learningPath.category || null,
        learningPath.path_category_id
      );
      toast.success(getApiSuccessMessage(response, "Berhasil edit learning path"));
      setTimeout(() => {
        router.push(`/dashboard/${userRole}/learning-path/`);
      }, 1000);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal edit learning path"));
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* title */}
      <div className="mb-4">
        <p className="font-semibold text-neutral2 text-base">Edit Data</p>
        <p className="text-neutral3 text-sm">Learning Path</p>
      </div>
      {/* form card */}
      <form onSubmit={handlePutLearningPath} className="w-full bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        {isLoading ? (
          <div className="py-8 text-center text-gray-500">
            Memuat data learning path...
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">

              {/* Kolom Kiri */}
              <div className="flex flex-col">
                <Input
                  label="Name"
                  type="text"
                  name="name"
                  value={learningPath.name}
                  onChange={(e) =>
                    setLearningPath({ ...learningPath, name: e.target.value })
                  }
                  required
                />
                <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
                  <div className="w-full">
                    <Input
                      label="Image URL"
                      type="text"
                      name="image"
                      value={learningPath.image}
                      onChange={(e) =>
                        setLearningPath({ ...learningPath, image: e.target.value })
                      }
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
                  <label className="block text-sm font-medium text-neutral2 mb-1">
                    Kategori Learning Path
                  </label>
                  <select
                    value={learningPath.path_category_id || ""}
                    onChange={(e) =>
                      setLearningPath({
                        ...learningPath,
                        path_category_id: e.target.value ? Number(e.target.value) : null,
                      })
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
                  value={learningPath.short_description}
                  onChange={(e) =>
                    setLearningPath({ ...learningPath, short_description: e.target.value })
                  }
                />
                <Input
                  label="Category"
                  type="text"
                  name="category"
                  value={learningPath.category}
                  onChange={(e) =>
                    setLearningPath({ ...learningPath, category: e.target.value })
                  }
                />
                <Input
                  label="URL Trailer"
                  type="text"
                  name="url_trailer"
                  value={learningPath.url_trailer}
                  onChange={(e) =>
                    setLearningPath({ ...learningPath, url_trailer: e.target.value })
                  }
                />
              </div>

              {/* Kolom Kanan */}
              <div className="flex flex-col">
                <Input
                  label="Author"
                  type="text"
                  name="author"
                  value={learningPath.author}
                  onChange={(e) =>
                    setLearningPath({ ...learningPath, author: e.target.value })
                  }
                />
                <div className="flex flex-col lg:flex-row items-end gap-2 mb-2">
                  <div className="w-full">
                    <Input
                      label="Background Image URL"
                      type="text"
                      name="background_image"
                      value={learningPath.background_image}
                      onChange={(e) =>
                        setLearningPath({
                          ...learningPath,
                          background_image: e.target.value,
                        })
                      }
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
                    value={learningPath.description}
                    onChange={(e) =>
                      setLearningPath({
                        ...learningPath,
                        description: e.target.value,
                      })
                    }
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
                text={isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
                type="submit"
                disabled={isSubmitting}
              />
            </div>
          </>
        )}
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
            setLearningPath({ ...learningPath, image: img.full_url });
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
            setLearningPath({
              ...learningPath,
              background_image: img.full_url,
            });
            setIsBackgroundModalOpen(false);
          }}
        />
      )}
      <ToastContainer />
    </>
  );
};

export default DashboardEditLearningPathPage;
