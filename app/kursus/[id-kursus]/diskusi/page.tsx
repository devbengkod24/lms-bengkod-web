import TextArea from "@/app/component/general/TextArea";
import Image from "next/image";
import Link from "next/link";

const DiskusiPage = () => {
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
                    <select className="w-full h-10 px-3 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white">
                      <option value="" disabled selected>
                        Pilih Artikel
                      </option>
                      <option value="all">Semua Kursus</option>
                      <option value="javascript">JavaScript</option>
                      <option value="react">React</option>
                      <option value="nextjs">Next.js</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Create discussion */}
              <div className="p-4 border-b">
                <div className="mb-4">
                  <input
                    type="text"
                    placeholder="Tuliskan judul diskusimu"
                    className="w-full h-10 px-3 mb-2 text-sm focus:border-l-4 focus:border-[#1E3A8A] focus:outline-none focus:px-2"
                  />
                  <TextArea
                    placeholder={"Diskusikan ide atau masalah yang kamu hadapi"}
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
              </div>

              {/* Discussion list */}
              <div>
                <h2 className="p-4 font-medium text-lg">DISKUSI</h2>

                {/* Discussion items */}
                <DiscussionItem />
                <DiscussionItem />
                <DiscussionItem />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function DiscussionItem() {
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
              Nurudin Wafiq Mustaqim
            </h3>
            <div className="text-xs sm:text-sm text-gray-500 flex items-center">
              <span className="hidden sm:inline mx-1">•</span>
              <span>2 hari lalu</span>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mb-1">Mahasiswa</p>

          <h4 className="font-medium text-sm sm:text-base mb-1">
            Ini judulnya??
          </h4>
          <p className="text-xs sm:text-sm text-gray-700 mb-3 line-clamp-3 sm:line-clamp-2">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis
            sodales Lorem ipsum dolor sit amet, consectetur adipiscing elit.
            Duis sodales.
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
