"use client";
import {
  createDiscussion,
  getDiscussions,
  getListArticles2,
} from "@/app/api/student/course";
import TextArea from "@/app/component/general/TextArea";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import { useParams } from "next/navigation";
import { Discussion } from "@/app/interface/Kelas";
import "react-toastify/dist/ReactToastify.css";
import { toast, ToastContainer } from "react-toastify";
import { getApiErrorMessage, getApiSuccessMessage } from "@/app/lib/apiErrors";
import EmojiPicker from "emoji-picker-react";
import StudentHeader from "@/app/component/dashboard/student/Header";
import Nav from "@/app/component/dashboard/admin/Nav";
import DiscussionItem from "./_components/Discussionitem";

const DiskusiPage = () => {
  let user_role = Cookies.get("user_role");
  const params = useParams<{ "id-kursus": string }>();
  const idCourse = params["id-kursus"];
  const searchParams = new URLSearchParams(window.location.search);
  const articleParams = searchParams.get("article");

  Cookies.set("current_classroom_id", idCourse);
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

  const [showEmoji, setShowEmoji] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState("");
  const [discussionTitle, setDiscussionsTitle] = useState("");
  const [discussionComment, setDiscussionsComment] = useState("");
  const [discussionCommentImages, setDiscussionsCommentImages] = useState([]);

  const [formData, setFormData] = useState({
    article_id: undefined,
    title: undefined,
    comment: undefined,
  });

  const handleDiscussionTitle = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const value = event.target.value;
    setDiscussionsTitle(value);
    setFormData((prevData) => ({
      ...prevData,
      title: value,
    }));
  };

  const handleDiscussionComment = async (
    event: React.ChangeEvent<HTMLTextAreaElement>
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
      console.error("ID artikel tidak boleh kosong");
      toast.error("Pilih artikel sebelum menyimpan.");
      return;
    }

    try {
      const form: Discussion = {
        article_id: formData.article_id!,
        title: formData.title || "",
        comment: formData.comment || "",
        images: discussionCommentImages,
      };

      const response = await createDiscussion(parseInt(idCourse), form);
      toast.success(getApiSuccessMessage(response, "Berhasil menambahkan diskusi."));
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
      toast.error(getApiErrorMessage(error, "Gagal menyimpan diskusi."));
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setDiscussionsCommentImages((prevImages) => [
        ...prevImages,
        ...filesArray,
      ]);
    }
  };

  const handleEmojiClick = (emojiData: any) => {
    setDiscussionsComment((prev) => prev + emojiData.emoji);
  };

  const removeImage = (index: number) => {
    setDiscussionsCommentImages((prevImages) =>
      prevImages.filter((_, i) => i !== index)
    );
  };

  const fetchData = async (selectedArticle) => {
    // Get Articles
    try {
      const responseArticles = await getListArticles2(parseInt(idCourse));
      setArticles(responseArticles.data);
    } catch (error) {
      console.error("Error fetching articles:", error);
    }

    // Get Discussions
    try {
      const responseDiscussions = await getDiscussions(
        parseInt(idCourse),
        selectedArticle
      );
      setDiscussions(responseDiscussions.data);
    } catch (error) {
      console.log("Error fetching discussions:", error);
    }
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
  }, [idCourse, selectedArticle]);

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

      {user_role === "student" ? (
        <StudentHeader />
      ) : (
        <div className="mb-10">
          <Nav
            open={false}
            setOpen={function (isOpen: boolean): void {
              throw new Error("Function not implemented.");
            }}
          />
        </div>
      )}

      {/* Back button */}
      <div className="container mx-auto px-4 py-2">
        <Link href="#" className="flex items-center text-md font-medium">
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
              <h3 className="font-medium mb-3">Urutkan berdasarkan</h3>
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
                      className="ml-2 text-md font-medium text-gray-900"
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
                      className="ml-2 text-md font-medium text-gray-900"
                    >
                      Paling banyak terbantu
                    </label>
                  </div>
                </div>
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
                      className="w-full h-10 px-3 pr-10 text-md border border-gray-300 rounded-[8px] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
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
                      className="w-full h-10 px-3 text-md border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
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
                      className="w-full h-10 px-3 mb-2 text-md focus:border-l-4 focus:border-[#1E3A8A] font-semibold focus:outline-none focus:px-2"
                    />
                    <TextArea
                      // ref={textareaRef}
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

                  <div className="flex flex-wrap gap-2">
                    {discussionCommentImages.map((image, index) => (
                      <div key={index} className="relative">
                        <img
                          src={URL.createObjectURL(image)}
                          alt="Preview"
                          className="w-16 h-16 object-cover rounded-md"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-sm"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <div className="flex flex-row items-center gap-3 w-full  justify-between mt-3 bg-[#F7F9FA]">
                      <div className="flex gap-1 relative">
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            setShowEmoji(!showEmoji);
                          }}
                          className="p-2 text-gray-500 rounded-md hover:bg-gray-100"
                        >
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

                        {showEmoji && (
                          <div
                            className="absolute top-full left-0 z-10 mt-2 bg-white shadow-lg rounded-md"
                            onMouseDown={(e) => e.preventDefault()} // Prevents blur when clicking inside the emoji picker
                          >
                            <EmojiPicker
                              autoFocusSearch={false}
                              onEmojiClick={handleEmojiClick}
                            />
                          </div>
                        )}

                        <label
                          htmlFor="upload-images"
                          className="p-2 text-gray-500 rounded-md cursor-pointer"
                        >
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
                        </label>
                        <input
                          id="upload-images"
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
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

                      <button className="px-4 py-2 text-md font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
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
                {discussions.map((discussion, index) => (
                  <DiscussionItem
                    key={index}
                    discussion={discussion}
                    idCourse={idCourse}
                    afterLike={() => fetchData(selectedArticle)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default DiskusiPage;
