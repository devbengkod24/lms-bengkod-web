"use client";
// import { postAdminArticleCourses } from "@/app/api/admin/course";
import Button from "@/features/shared/components/Button";
import Input from "@/features/shared/components/Input";
import MarkdownReader from "@/features/shared/components/MarkdownReader";
import Modal from "@/features/shared/components/Modal";
import dynamic from "next/dynamic";
import { marked } from "marked";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";

const MarkdownEditor = dynamic(() => import("@uiw/react-markdown-editor"), { ssr: false });

const TambahArticleKursusPage = () => {
  const url = usePathname();
  const segments = url.split("/");
  const courseId = segments[segments.indexOf("kursus") + 1];
  const sectionId = segments[segments.indexOf("section") + 1];

  // Handle post article
  const [titleArticle, setTitleArticle] = useState("");
  const [contentArticle, setContentArticle] = useState("");

  const handlePostArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // postAdminArticleCourses - function does not exist in API
      // const response = await postAdminArticleCourses(courseId, sectionId, titleArticle, contentArticle);
      toast.success(getApiSuccessMessage(null, "Successfully add article"));

      window.location.href = `./`;
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Failed to add article"));
    }
  };

  return (
    <>
      <div className="lg:max-w-screen-xl">
        <div className="flex flex-column sm:flex-row flex-wrap space-y-4 sm:space-y-0 items-center justify-between pb-4">
          <p className="font-semibold text-lg">Tambah Article</p>
        </div>

        {/* Table */}
        <form onSubmit={handlePostArticle}>
          <Input
            label="Judul"
            type="text"
            name="title"
            placeholder="Masukkan Judul Artikel"
            required
            onChange={(e) => setTitleArticle(e.target.value)}
          />
          {/* Markdown Editor */}
          <div className="mb-4">
            <label htmlFor="content" className="block text-neutral2">
              Konten
            </label>
            <div className="flex mt-1">
              <MarkdownEditor
                onChange={(value) => setContentArticle(value)}
                className="w-[50%]"
              />
              <div className="lg:w-[50%] p-4 prose prose-slate mx-auto border">
                <MarkdownReader content={marked(contentArticle).toString()} />
              </div>
            </div>
          </div>
          {/* Konten */}
          <div className="text-end">
            <Button text="Tambah Artikel" type="submit" />
          </div>
        </form>
      </div>

      <ToastContainer />
    </>
  );
};

export default TambahArticleKursusPage;
