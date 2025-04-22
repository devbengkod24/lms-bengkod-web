"use client";
import {
  createDiscussion,
  getDiscussions,
  getListArticles2,
} from "@/app/api/student/course";
import TextArea from "@/app/component/general/TextArea";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ClassFormData, Discussion } from "@/app/interface/Kelas";
import { toast, ToastContainer } from "react-toastify";
import { createClassroom } from "@/app/api/dosen/api-kelas/tambah-kelas/post-kelas";

const DiskusiPage = () => {
  const params = useParams<{ "id-kursus": string }>();
  const idClassroom = params["id-kursus"];

  const router = useRouter();
  const searchParams = new URLSearchParams(window.location.search);
  const articleParams = searchParams.get("article");

  Cookies.set("current_classroom_id", idClassroom);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const [articles, setArticles] = useState({
    id: 0,
    title: "",
    sections: [
      {
        id: 0,
        name: "",
        sort_order: 0,
        articles: [
          {
            id: 0,
            title: "",
            sort_order: 0,
          },
          {
            id: 0,
            title: "",
            sort_order: 0,
          },
        ],
      },
    ],
  });

  const [discussions, setDiscussions] = useState([
    {
      id: 0,
      course_id: 0,
      article_id: 0,
      student_id: 0,
      student: {
        name: "",
      },
      pinned: null,
      title: "",
      comment: "",
      images: null,
      created_ago: "",
      created_at: "",
      updated_at: "",
    },
  ]);

  const [selectedArticle, setSelectedArticle] = useState("");
  const [discussionTitle, setDiscussionsTitle] = useState("");
  const [discussionComment, setDiscussionsComment] = useState("");

  const [formData, setFormData] = useState<Discussion>({
    article_id: undefined,
    title: undefined,
    comment: undefined,
  });

  const handleDiscussionTitle = async (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const value = event.target.value;
    setDiscussionsTitle(value);
    setFormData((prevData) => ({
      ...prevData,
      title: value,
    }));
  };

  const handleDiscussionComment = async (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const value = event.target.value;
    setDiscussionsComment(value);
    setFormData((prevData) => ({
      ...prevData,
      comment: value,
    }));
  };

  const handleSelectArticle = async (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const selectedValue = event.target.value;
    setSelectedArticle(selectedValue);

    const params = new URLSearchParams(window.location.search);
    params.set("article", selectedValue);
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}?${params.toString()}`
    );
    setSelectedArticle(selectedValue);

    setFormData((prevData) => ({
      ...prevData,
      article_id: parseInt(selectedValue),
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.article_id) {
      console.error("ID dosen tidak boleh kosong");
      toast.error("Pilih dosen sebelum menyimpan.");
      return;
    }

    try {
      await createDiscussion(parseInt(idClassroom), formData);
      toast.success("Berhasil menambahkan kelas.");
      setFormData({
        article_id: undefined,
        title: undefined,
        comment: undefined,
      });
      setDiscussionsTitle("");
      setDiscussionsComment("");
      fetchData(selectedArticle);
    } catch (error) {
      console.error("Gagal menyimpan data:", error);
      toast.error("Gagal menyimpan data.");
    }
  };

  const fetchData = async (selectedArticle) => {
    // Get Articles
    const responseArticles = await getListArticles2(parseInt(idClassroom));
    setArticles(responseArticles.data);

    // Get Discussions
    const responseDiscussions = await getDiscussions(
      parseInt(idClassroom),
      selectedArticle
    );
    setDiscussions(responseDiscussions.data);
  };

  useEffect(() => {
    try {
      fetchData(selectedArticle);
      setSelectedArticle(articleParams);
      setFormData((prevData) => ({
        ...prevData,
        article_id: parseInt(articleParams),
      }));
      setIsLoading(false);
    } catch (err) {
      setError("Failed to load data. Please try again.");
      setIsLoading(false);
    }
  }, [idClassroom, selectedArticle]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 lg:gap-x-4 gap-y-2 md:gap-y-4 lg:gap-y-6">
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg md:col-span-2" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
        <div className="w-full min-h-36 bg-neutral5 animate-pulse rounded-lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top navigation */}
      <div className="container mx-auto px-4 py-4 flex justify-between items-center">
        <div className="flex items-center">
          <Image
            src="/placeholder.svg?height=40&width=40"
            alt="Bengkel Koding Logo"
            width={40}
            height={40}
            className="mr-2"
          />
          <h1 className="text-lg font-bold hidden sm:block">Bengkel Koding</h1>
        </div>
        <div>
          <Image
            src="/placeholder.svg?height=40&width=40"
            alt="User Avatar"
            width={40}
            height={40}
            className="rounded-full"
          />
        </div>
      </div>

      {/* Back button */}
      <div className="container mx-auto px-4 py-2">
        <Link href="#" className="flex items-center text-sm font-medium">
          <span className="mr-2">←</span> Kembali
        </Link>
      </div>

      {/* Main content */}
      <div className="container mx-auto px-4 py-4">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {/* Left sidebar */}
          <div className="md:col-span-1 space-y-4">
            {/* Sort options */}
            <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm">
              <h2 className="font-medium mb-3">Urutkan berdasarkan</h2>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <div className="relative flex items-center">
                    <input
                      type="radio"
                      id="terbaru"
                      name="sort"
                      value="terbaru"
                      defaultChecked
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
                    />
                    <label
                      htmlFor="terbaru"
                      className="ml-2 text-sm font-medium text-gray-900"
                    >
                      Terbaru
                    </label>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="relative flex items-center">
                    <input
                      type="radio"
                      id="paling-banyak-terbantu"
                      name="sort"
                      value="paling-banyak-terbantu"
                      className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
                    />
                    <label
                      htmlFor="paling-banyak-terbantu"
                      className="ml-2 text-sm font-medium text-gray-900"
                    >
                      Paling banyak terbantu
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Popular tags */}
            <div className="bg-white p-4 md:p-6 rounded-lg shadow-sm">
              <h2 className="font-medium mb-3">Tagar populer</h2>
              <div className="flex flex-wrap gap-2">
                <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                  #contoh
                </span>
                <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                  #contoh
                </span>
                <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                  #contohlagideh
                </span>
                <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                  #contohkeempat
                </span>
                <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                  #contohkelima
                </span>
              </div>
            </div>
          </div>

          {/* Main content area */}
          <div className="md:col-span-2 lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              {/* Search and filter */}
              <div className="p-4 border-b">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-grow">
                    <input
                      type="text"
                      placeholder="Cari judul diskusi"
                      className="w-full h-10 px-3 pr-10 text-sm border border-gray-300 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <button className="absolute inset-y-0 right-0 flex items-center px-2 m-1 rounded-[8px] text-white bg-[#1E3A8A] ">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-search"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                    </button>
                  </div>
                  <div className="w-full sm:w-48">
                    <select
                      className="w-full h-10 px-3 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                      onChange={handleSelectArticle}
                      value={selectedArticle}
                    >
                      <option value="" disabled>
                        Pilih Artikel
                      </option>
                      {articles.sections.map((sections) =>
                        sections.articles.map((article) => (
                          <option key={article.id} value={article.id}>
                            {article.title}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>
              </div>

              {/* Create discussion */}
              <div className="p-4 border-b">
                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <input
                      type="text"
                      value={discussionTitle}
                      onChange={handleDiscussionTitle}
                      placeholder="Tuliskan judul diskusimu"
                      className="w-full h-10 px-3 mb-2 text-sm focus:border-l-4 focus:border-[#1E3A8A] font-semibold focus:outline-none focus:px-2"
                    />
                    <TextArea
                      value={discussionComment}
                      onChange={handleDiscussionComment}
                      placeholder={
                        "Diskusikan ide atau masalah yang kamu hadapi"
                      }
                      autoResize={true}
                      minRows={3}
                      maxRows={10}
                    />
                  </div>

                  <div className="flex flex-col items-start gap-3 sm:gap-4">
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <span>Tambahkan tagar:</span>
                      <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                        #contoh
                      </span>
                      <span className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded border border-orange-200">
                        + Tagar
                      </span>
                    </div>

                    <div className="flex flex-row items-center gap-3 w-full  justify-between mt-3 bg-[#F7F9FA]">
                      <div className="flex gap-1">
                        <button className="p-2 text-gray-500 rounded-md hover:bg-gray-100">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="lucide lucide-smile"
                          >
                            <circle cx="12" cy="12" r="10" />
                            <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                            <line x1="9" x2="9.01" y1="9" y2="9" />
                            <line x1="15" x2="15.01" y1="9" y2="9" />
                          </svg>
                        </button>
                        <button className="p-2 text-gray-500 rounded-md hover:bg-gray-100">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="lucide lucide-image"
                          >
                            <rect
                              width="18"
                              height="18"
                              x="3"
                              y="3"
                              rx="2"
                              ry="2"
                            />
                            <circle cx="9" cy="9" r="2" />
                            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                          </svg>
                        </button>
                        <button className="p-2 text-gray-500 rounded-md hover:bg-gray-100">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="lucide lucide-link"
                          >
                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                          </svg>
                        </button>
                      </div>
                      <button className="px-4 py-2 text-sm font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                        Post
                      </button>
                    </div>
                  </div>
                </form>
              </div>

              {/* Discussion list */}
              <div>
                <h2 className="p-4 font-medium text-lg">DISKUSI</h2>

                {/* Discussion items */}
                {discussions.map((discussion) => (
                  <DiscussionItem data={discussion} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function DiscussionItem({ data }) {
  return (
    <div className="p-4 border-t">
      <div className="flex gap-3">
        <Image
          src="/placeholder.svg?height=48&width=48"
          alt="User Avatar"
          width={48}
          height={48}
          className="rounded-full h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-0 sm:gap-1">
            <h3 className="font-medium text-sm sm:text-base truncate">
              {data.student.name}
            </h3>
            <div className="text-xs sm:text-sm text-gray-500 flex items-center">
              <span className="hidden sm:inline mx-1">•</span>
              <span>{data.created_ago}</span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mb-1">Mahasiswa</p>

          <h4 className="font-medium text-sm sm:text-base mb-1">
            {data.title}
          </h4>
          <p className="text-xs sm:text-sm text-gray-700 mb-3 line-clamp-3 sm:line-clamp-2">
            {data.comment}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              <span className="bg-gray-100 text-gray-800 text-xs px-2 py-0.5 rounded">
                #contoh
              </span>
              <span className="bg-gray-100 text-gray-800 text-xs px-2 py-0.5 rounded">
                #contoh
              </span>
              <span className="bg-gray-100 text-gray-800 text-xs px-2 py-0.5 rounded">
                #contoh
              </span>
            </div>
            <div className="flex gap-4 text-xs sm:text-sm">
              <button className="flex items-center gap-1 text-gray-500">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-message-square"
                >
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                </svg>
                <span>21 Pembahasan</span>
              </button>
              <button className="flex items-center gap-1 text-gray-500">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-thumbs-up"
                >
                  <path d="M7 10v12" />
                  <path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2h0a3.13 3.13 0 0 1 3 3.88Z" />
                </svg>
                <span>102 Terbantu</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DiskusiPage;
