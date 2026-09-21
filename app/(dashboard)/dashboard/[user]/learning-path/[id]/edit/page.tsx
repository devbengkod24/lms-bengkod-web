"use client";
import {
  getAdminDetailLearningPath,
  putAdminLearningPath,
} from "@/app/api/admin/learning-path";
import Button from "@/app/component/general/Button";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import ImageSelector from "@/app/component/general/ImageSelector";
import Input from "@/app/component/general/Input";
import { LearningPathData } from "@/app/interface/dashboard/admin/LearningPath";
import { useRegisterBreadcrumbLabel } from "@/app/component/dashboard/admin/BreadcrumbLabelContext";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const DashboardEditLearningPathPage = () => {
  const url = usePathname();
  const segments = url.split("/");
  const userRole = segments[2];
  const learningPathId = Number(
    segments[segments.indexOf("learning-path") + 1]
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBackgroundModalOpen, setIsBackgroundModalOpen] = useState(false);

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
  });

  useEffect(() => {
    // Get Detail Learning Path
    const fetchData = async () => {
      try {
        // Response
        const response = await getAdminDetailLearningPath(learningPathId);
        const data = response.data;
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
        });
      } catch (err) {
        
      }
    };
    fetchData();
  }, [learningPathId]);

  useRegisterBreadcrumbLabel(learningPathId, learningPath.name || undefined);

  // Update Learning Path
  const handlePutLearningPath = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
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
        learningPath.category || null
      );
      toast.success(getApiSuccessMessage(response, "Berhasil edit learning path"));
      window.location.href = `/dashboard/${userRole}/learning-path/`;
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal edit learning path"));
    }
  };

  return (
    <>
      {/* title */}
      <div className="mb-4">
        <p className="font-semibold text-neutral2 text-base">Edit Data</p>
        <p className="text-neutral3 text-sm">Learning Path</p>
      </div>
      {/* form */}
      <form onSubmit={handlePutLearningPath}>
        <div className="grid grid-cols-2 gap-x-4">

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
                    setLearningPath({ ...learningPath, background_image: e.target.value })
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
                  setLearningPath({ ...learningPath, description: e.target.value })
                }
                className="flex-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={{ minHeight: "180px" }}
              />
            </div>
          </div>

        </div>

        <div className="text-end mt-4">
          <Button text="Edit Learning Path" type="submit" />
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
            setLearningPath({ ...learningPath, image: img.full_url });
            setIsModalOpen(false);
          }}
        />
      )}
      {isBackgroundModalOpen && (
        <ImageSelector
          onClose={() => setIsBackgroundModalOpen(false)}
          onSelect={(img: {
            title: string;
            file: string;
            path_name: string;
            full_url: string;
          }) => {
            setLearningPath({ ...learningPath, background_image: img.full_url });
            setIsBackgroundModalOpen(false);
          }}
        />
      )}
      <ToastContainer />
    </>
  );
};

export default DashboardEditLearningPathPage;
