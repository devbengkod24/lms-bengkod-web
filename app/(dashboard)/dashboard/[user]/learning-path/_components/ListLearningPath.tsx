import Image from "next/image";
import Link from "next/link";

const ListLearningPath = ({ allLearningPath, onClickArchive, userRole }) => {
  const isSuperadmin = userRole === "superadmin";
  const isAdmin = userRole === "admin";

  return (
    <div className="overflow-x-auto bg-white rounded-[12px] shadow-sm border border-gray-200">
      <table className="min-w-full text-sm">
        <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
          <tr className="text-center">
            <th className="px-6 py-4 text-left font-medium w-16">No</th>
            <th className="px-6 py-4 text-left font-medium min-w-[120px]">
              Gambar
            </th>
            <th className="px-6 py-4 text-left font-medium min-w-[200px]">
              Learning Path
            </th>
            <th className="px-6 py-4 text-left font-medium min-w-[300px]">
              Deskripsi
            </th>
            <th className="px-6 py-4 text-center font-medium min-w-[120px]">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody>
          {allLearningPath && allLearningPath.data ? (
            allLearningPath.data.map((learningPath, index) => (
              <tr
                key={index}
                className="border-b border-gray-100 hover:bg-gray-50 transition-colors duration-200"
              >
                <td className="px-6 py-4 text-[#888888] w-16">{index + 1}</td>
                <td className="px-6 py-4 min-w-[120px]">
                  <Image
                    src={learningPath.image}
                    alt={learningPath.name}
                    width={150}
                    height={96}
                    className="max-w-24 rounded-[6px] object-cover"
                  />
                </td>
                <td className="px-6 py-4 min-w-[200px]">
                  <div className="text-xs flex flex-col gap-1">
                    <p className="font-semibold text-[#1E3A8A] whitespace-normal break-words">
                      {learningPath.name}
                    </p>
                  </div>
                </td>
                <td className="px-6 py-4 text-[#888888] min-w-[300px] whitespace-normal break-words">
                  {learningPath.short_description}
                </td>
                <td className="px-6 py-4 min-w-[120px]">
                  <div className="flex gap-1 justify-center flex-row">
                    {/* Tombol Lihat */}
                    <Link
                      href={`learning-path/${learningPath.id}`}
                      className="bg-[#1E3A8A] hover:bg-[#152A66] p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-[#1E3A8A]/50 focus:outline-none"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="16px"
                        viewBox="0 0 24 24"
                        width="16px"
                        className="fill-white"
                      >
                        <path d="M0 0h24v24H0V0z" fill="none" />
                        <path d="M12 4C7 4 2.73 7.11 1 11.5 2.73 15.89 7 19 12 19s9.27-3.11 11-7.5C21.27 7.11 17 4 12 4zm0 12.5c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                      </svg>
                    </Link>

                    {/* Tombol Edit */}
                    <Link
                      href={`learning-path/${learningPath.id}/edit`}
                      className="bg-yellow-500 hover:bg-yellow-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-yellow-500/50 focus:outline-none"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="16px"
                        viewBox="0 0 24 24"
                        width="16px"
                        className="fill-white"
                      >
                        <path d="M0 0h24v24H0V0z" fill="none" />
                        <path d="M3 17.46v3.04c0 .28.22.5.5.5h3.04c.13 0 .26-.05.35-.15L17.81 9.94l-3.75-3.75L3.15 17.1c-.1.1-.15.22-.15.36zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
                      </svg>
                    </Link>

                    {/* Tombol Arsipkan — hanya superadmin */}
                    {isSuperadmin && (
                      <button
                        onClick={() =>
                          onClickArchive(learningPath.id, learningPath.name)
                        }
                        title="Arsipkan"
                        className="bg-gray-500 hover:bg-gray-600 p-2 rounded-[6px] transition-all duration-300 hover:scale-105 focus:ring-2 focus:ring-gray-400/50 focus:outline-none"
                      >
                        {/* Icon archive/box */}
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          height="16px"
                          viewBox="0 -960 960 960"
                          width="16px"
                          className="fill-white"
                        >
                          <path d="M200-120q-33 0-56.5-23.5T120-200v-499q0-14 4.5-27t13.5-24l50-61q11-14 27.5-21.5T248-840h464q18 0 34.5 7.5T774-811l50 61q9 11 12.5 24t3.5 27v499q0 33-23.5 56.5T760-120H200Zm16-600h528l-34-40H250l-34 40Zm-16 80v400h560v-400H200Zm280 320 160-160-56-56-64 64v-168h-80v168l-64-64-56 56 160 160Zm-280 80h560-560Z" />
                        </svg>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="px-6 py-8 text-center text-[#888888]">
                <div className="flex flex-col items-center gap-2">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="48"
                    width="48"
                    viewBox="0 -960 960 960"
                    className="opacity-30 fill-current"
                  >
                    <path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-600h80v-120h-80v120Z" />
                  </svg>
                  <p>Tidak ada learning path tersedia</p>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ListLearningPath;
