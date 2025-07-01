"use client";
import {
  getAdminDetailLearningPath,
  putAdminLearningPath,
  putAdminLearningPath2,
} from "@/app/api/admin/learning-path";
import Button from "@/app/component/general/Button";
import ImageSelector from "@/app/component/general/ImageSelector";
import Input from "@/app/component/general/Input";
import { LearningPathData } from "@/app/interface/dashboard/admin/LearningPath";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const DashboardEditLearningPathPage = () => {
  const url = usePathname();
  const segments = url.split("/");
  const learningPathId = Number(
    segments[segments.indexOf("learning-path") + 1]
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [learningPath, setLearningPath] = useState({
    name: "",
    description: "",
    image: "",
    type_path: "",
  });

  useEffect(() => {
    // Get Detail Learning Path
    const fetchData = async () => {
      try {
        // Response
        const response = await getAdminDetailLearningPath(learningPathId);
        setLearningPath(response.data);
      } catch (err) {
        console.error("Failed to load data. Please try again.");
      }
    };
    fetchData();
  }, [learningPathId]);

  // Update Learning Path
  const handlePutLearningPath = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await putAdminLearningPath2(
        learningPathId,
        learningPath.name,
        learningPath.description,
        learningPath.image,
        learningPath.type_path
      );
      toast.success("Berhasil edit learning path");
      window.location.href = "./";
    } catch (error: any) {
      toast.error(`Gagal edit learning path 😔: ${error.message}`);
    }
  };

  return (
    <>
      {/* title */}
      <div className="mb-4">
        <p className="font-semibold text-neutral2 text-base">Tambah Data</p>
        <p className="text-neutral3 text-sm">Learning Path</p>
      </div>
      {/* form */}
      <form onSubmit={handlePutLearningPath} className="max-w-5xl">
        <div className="grid grid-cols-2 gap-x-4">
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
              onClick={() => {
                setIsModalOpen(true);
              }}
            />
          </div>
        </div>
        <Input
          label="Description"
          type="text"
          name="description"
          value={learningPath.description}
          onChange={(e) =>
            setLearningPath({ ...learningPath, description: e.target.value })
          }
        />
        <div className="mb-4">
          <label className="text-sm text-neutral2 font-semibold mb-2">
            Tipe Learning Path
          </label>
          <select
            className="w-full h-10 border border-neutral3 rounded-md px-3 text-sm"
            value={learningPath.type_path}
            onChange={(e) =>
              setLearningPath({ ...learningPath, type_path: e.target.value })
            }
          >
            <option value="free">Free</option>
            <option value="premium">Premium</option>
          </select>
        </div>

        <div className="text-end">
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
            // setImageUrl(img.full_url);
            setIsModalOpen(false);
          }}
        />
      )}
      <ToastContainer />
    </>
  );
};

export default DashboardEditLearningPathPage;
