"use client";
import {
  postAdminLearningPath,
} from "@/app/api/admin/learning-path";
import Button from "@/app/component/general/Button";
import ImageSelector from "@/app/component/general/ImageSelector";
import Input from "@/app/component/general/Input";
import React, { useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const DashboardTambahLearningPathPage = () => {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [image, setImage] = useState("");
  const [backgroundImage, setBackgroundImage] = useState("");
  const [author, setAuthor] = useState("");
  const [urlTrailer, setUrlTrailer] = useState("");
  const [category, setCategory] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBackgroundModalOpen, setIsBackgroundModalOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [backgroundImageUrl, setBackgroundImageUrl] = useState("");

  const handlePostLearningPath = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await postAdminLearningPath(
        name,
        description,
        image,
        null,
        shortDescription || null,
        backgroundImage || null,
        author || null,
        urlTrailer || null,
        category || null
      );
      toast.success(getApiSuccessMessage(response, "Berhasil tambah learning path"));
      window.location.href = "./";
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Gagal tambah learning path"));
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
      <form onSubmit={handlePostLearningPath}>
        <div className="grid grid-cols-2 gap-x-4">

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

        <div className="text-end mt-4">
          <Button text="Tambah Learning Path" type="submit" />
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
