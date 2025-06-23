import Link from "next/link";

const AssignmentTaskInfo = ({ assignment }) => {
  function calculateTimeDifference(deadline, startTime) {
    const deadlineDate = new Date(deadline);
    const startTimeDate = new Date(startTime);
    const diffInMs = deadlineDate.getTime() - startTimeDate.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const diffInHours = Math.floor(
      (diffInMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)
    );
    const diffInMinutes = Math.floor(
      (diffInMs % (1000 * 60 * 60)) / (1000 * 60)
    );

    let result = "";
    if (diffInDays > 0) result += `${diffInDays} Hari `;
    if (diffInHours > 0) result += `${diffInHours} Jam `;
    if (diffInMinutes > 0 && diffInDays === 0)
      result += `${diffInMinutes} Menit `;
    result += "Lagi";

    return result.trim();
  }

  function formatDate(dateString) {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function getFileNameFromUrl(url) {
    if (!url) {
      return "";
    }
    const parts = url.split("/");
    return parts[parts.length - 1];
  }
  return (
    <>
      {/* Title */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="min-w-24 h-24 bg-[#ECF2FF] rounded-lg flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="48px"
            viewBox="0 -960 960 960"
            width="48px"
            fill="#1E3A8A"
          >
            <path d="M360-240h240q17 0 28.5-11.5T640-280q0-17-11.5-28.5T600-320H360q-17 0-28.5 11.5T320-280q0 17 11.5 28.5T360-240Zm0-160h240q17 0 28.5-11.5T640-440q0-17-11.5-28.5T600-480H360q-17 0-28.5 11.5T320-440q0 17 11.5 28.5T360-400ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h287q16 0 30.5 6t25.5 17l194 194q11 11 17 25.5t6 30.5v447q0 33-23.5 56.5T720-80H240Zm280-560v-160H240v640h480v-440H560q-17 0-28.5-11.5T520-640ZM240-800v200-200 640-640Z" />
          </svg>
        </div>

        <div className="w-full flex flex-col lg:flex-row justify-between items-start lg:items-center">
          <div>
            <h1 className="text-xl font-semibold text-neutral-800">
              {assignment.title}
            </h1>
            <div className="flex mt-1 gap-6">
              <p className="text-sm text-gray-500">
                Diberikan{" "}
                <span className="text-gray-700">
                  {formatDate(assignment.start_time)}
                </span>
              </p>
              <p className="text-sm text-gray-500">
                Deadline{" "}
                <span className="text-gray-700">
                  {formatDate(assignment.deadline)}
                </span>
              </p>
            </div>
          </div>
          <div className="h-max w-full lg:w-auto flex justify-between lg:justify-normal gap-6 bg-[#ECF2FF] p-4 rounded-lg mt-4 lg:mt-0">
            <div>
              <p className="text-sm mb-1">Status</p>
              {assignment.is_uploaded ? (
                assignment.tasks?.[0]?.is_submitted ? (
                  <div className="flex items-center bg-blue-100 border-2 border-dashed border-blue-500 text-blue-500 font-medium py-1 px-2 text-sm rounded-md">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="16px"
                      viewBox="0 -960 960 960"
                      width="16px"
                      fill="currentColor"
                      className="mr-1"
                    >
                      <path d="M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Zm-36 116 198-198-56-58-142 142-86-84-56 56 142 142Z" />
                    </svg>
                    <span>Sudah Dikonfirmasi</span>
                  </div>
                ) : (
                  <div className="flex items-center bg-green-100 border-2 border-dashed border-green-500 text-green-500 font-medium py-1 px-2 text-sm rounded-md">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="16px"
                      viewBox="0 -960 960 960"
                      width="16px"
                      fill="currentColor"
                      className="mr-1"
                    >
                      <path d="M480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Zm-36 116 198-198-56-58-142 142-86-84-56 56 142 142Z" />
                    </svg>
                    <span>Sudah dikumpulkan</span>
                  </div>
                )
              ) : (
                <div className="flex items-center bg-red-100 border-2 border-dashed border-red-500 text-red-500 font-medium py-1 px-2 text-sm rounded-md">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="16px"
                    viewBox="0 -960 960 960"
                    width="16px"
                    fill="currentColor"
                    className="mr-1"
                  >
                    <path d="M480-280q17 0 28.5-11.5T520-320q0-17-11.5-28.5T480-360q-17 0-28.5 11.5T440-320q0 17 11.5 28.5T480-280Zm-40-160h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" />
                  </svg>
                  <span>Belum dikumpulkan</span>
                </div>
              )}
            </div>
            <div>
              <p className="text-sm mb-1">Batas Waktu</p>
              <div className="flex items-center bg-red-100 border-2 border-red-500 text-red-500 font-medium py-1 px-2 text-sm rounded-md">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="16px"
                  viewBox="0 -960 960 960"
                  width="16px"
                  fill="currentColor"
                  className="mr-1"
                >
                  <path d="M480-120q-138 0-240.5-91.5T122-440h82q14 104 92.5 172T480-200q117 0 198.5-81.5T760-480q0-117-81.5-198.5T480-760q-69 0-129 32t-101 88h110v80H120v-240h80v94q51-64 124.5-99T480-840q75 0 140.5 28.5t114 77q48.5 48.5 77 114T840-480q0 75-28.5 140.5t-77 114q-48.5 48.5-114 77T480-120Zm112-192L440-464v-216h80v184l128 128-56 56Z" />
                </svg>
                <p>
                  {calculateTimeDifference(
                    assignment.deadline,
                    assignment.start_time
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Description and File Attachment */}
      <div className="mt-8">
        <h2 className="text-lg font-medium">Deskripsi</h2>
        <p className="text-gray-600 mt-2">{assignment.description}</p>

        {assignment.question_file && (
          <>
            <h2 className="text-lg font-medium mt-6">File Soal</h2>
            <div className="mt-2 w-full lg:max-w-md flex justify-between items-center p-3 border rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex gap-3 items-center">
                <div className="w-10 h-10 bg-[#1E3A8A]/20 text-[#1E3A8A] rounded-md flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="20px"
                    viewBox="0 -960 960 960"
                    width="20px"
                    fill="currentColor"
                  >
                    <path d="M360-240h240q17 0 28.5-11.5T640-280q0-17-11.5-28.5T600-320H360q-17 0-28.5 11.5T320-280q0 17 11.5 28.5T360-240Zm0-160h240q17 0 28.5-11.5T640-440q0-17-11.5-28.5T600-480H360q-17 0-28.5 11.5T320-440q0 17 11.5 28.5T360-400ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h287q16 0 30.5 6t25.5 17l194 194q11 11 17 25.5t6 30.5v447q0 33-23.5 56.5T720-80H240Zm280-560v-160H240v640h480v-440H560q-17 0-28.5-11.5T520-640ZM240-800v200-200 640-640Z" />
                  </svg>
                </div>
                <p className="max-w-60 text-sm truncate">
                  {getFileNameFromUrl(assignment.question_file)}
                </p>
              </div>
              <Link
                href={assignment.question_file}
                target="_blank"
                className="flex gap-1 items-center text-[#1E3A8A] hover:text-[#152A66] transition duration-200"
              >
                <span className="text-sm">View</span>
              </Link>
            </div>
          </>
        )}

        {assignment.tasks?.[0]?.answer_file && (
          <>
            <h2 className="text-lg font-medium mt-6">Jawaban Anda</h2>
            <p className="text-gray-600 mt-1">
              {assignment.tasks?.[0]?.comment}
            </p>
            <div className="mt-2 w-full lg:max-w-md flex justify-between items-center p-3 border rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
              <div className="flex gap-3 items-center">
                <div className="w-10 h-10 bg-green-500/20 text-green-500 rounded-md flex items-center justify-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="20px"
                    viewBox="0 -960 960 960"
                    width="20px"
                    fill="currentColor"
                  >
                    <path d="M360-240h240q17 0 28.5-11.5T640-280q0-17-11.5-28.5T600-320H360q-17 0-28.5 11.5T320-280q0 17 11.5 28.5T360-240Zm0-160h240q17 0 28.5-11.5T640-440q0-17-11.5-28.5T600-480H360q-17 0-28.5 11.5T320-440q0 17 11.5 28.5T360-400ZM240-80q-33 0-56.5-23.5T160-160v-640q0-33 23.5-56.5T240-880h287q16 0 30.5 6t25.5 17l194 194q11 11 17 25.5t6 30.5v447q0 33-23.5 56.5T720-80H240Zm280-560v-160H240v640h480v-440H560q-17 0-28.5-11.5T520-640ZM240-800v200-200 640-640Z" />
                  </svg>
                </div>
                <p className="max-w-60 text-sm truncate">
                  {getFileNameFromUrl(assignment.tasks?.[0]?.answer_file)}
                </p>
              </div>
              <Link
                href={assignment.tasks?.[0]?.answer_file}
                target="_blank"
                className="flex gap-1 items-center text-green-600 hover:text-green-700 transition duration-200"
              >
                <span className="text-sm">View</span>
              </Link>
            </div>
          </>
        )}
      </div>
    </>
  );
};
export default AssignmentTaskInfo;
