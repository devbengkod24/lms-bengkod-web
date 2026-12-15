import type { AbsenceListProps } from "../types";
import { getStatusLabel } from "../utils/absence";

export function AbsenceMobileList({ filteredData, filteredStatus, openModalForApproval, openModalForRejection }: AbsenceListProps) {
  return (
    <div className="flex flex-col gap-4">
      {filteredData.length > 0 ? (
        filteredData.map((izin) => (
          <div
            key={izin.id}
            className="bg-white p-4 rounded-lg shadow-md"
          >
            <div className="info mt-2">
              <div className="flex justify-end pb-2 rounded-lg">
                <p
                  className={`text-right p-2 ${izin.approve_status == 1
                      ? "bg-orange-500"
                      : izin.approve_status == 2
                        ? "bg-green-500"
                        : izin.approve_status == 3
                          ? "bg-red-500"
                          : ""
                    } rounded-lg font-medium text-white`}
                >
                  {izin.approve_status_label}
                </p>
              </div>
              <div className="profil flex gap-5 pb-2 w-full  border-b-2">
                <div className="foto w-10 h-10 bg-blue-200 rounded-full"></div>
                <div className="flex flex-col">
                  <p>{izin.student?.name}</p>
                  <p>{izin.student?.identity_code}</p>
                </div>
              </div>

              <div className="info-detail py-2">
                <p>
                  <strong>Kelas:</strong>{" "}
                  {izin.presence?.classroom_name}
                </p>
                <p>
                  <strong>Pertemuan:</strong> {izin.presence.id}
                </p>
                <p>
                  <strong>Keterangan:</strong> {izin.notes}
                </p>

                <p>
                  <strong>Pesan:</strong> {izin.approve_note}
                </p>
              </div>
            </div>

            <div className="flex  justify-between items-center gap-2">
              <p className="font-medium text-xs">
                {izin.approve_changed_at_formatted}
              </p>
              <div className="flex gap-2 items-center mt-2">
                {izin.attachment && (
                  <a
                    href={izin.attachment}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-[#1E3A8A] p-1.5 rounded-md hover:bg-[#152A66] transition-all ease-in-out duration-150 inline-flex items-center justify-center"
                    title="Buka Dokumen"
                  >
                    <svg
                      fill="none"
                      aria-hidden="true"
                      className="w-4 h-4 flex-shrink-0"
                      viewBox="0 0 20 21"
                    >
                      <g clipPath="url(#clip0_3173_1381)">
                        <path
                          fill="#fff"
                          d="M5.024.5c-.688 0-1.25.563-1.25 1.25v17.5c0 .688.562 1.25 1.25 1.25h12.5c.687 0 1.25-.563 1.25-1.25V5.5l-5-5h-8.75z"
                        />
                        <path
                          fill="#fff"
                          d="M15.024 5.5h3.75l-5-5v3.75c0 .688.562 1.25 1.25 1.25z"
                        />
                      </g>
                    </svg>
                  </a>
                )}
                <button
                  onClick={() =>
                    openModalForApproval(izin.presence?.id, izin.id)
                  }
                  className="block bg-green-500 p-1 rounded-md fill-white hover:bg-green-600 transition-all ease-in-out duration-150"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="18px"
                    viewBox="0 0 24 24"
                    width="18px"
                  >
                    <path
                      d="M0 0h24v24H0V0zm0 0h24v24H0V0z"
                      fill="none"
                    />
                    <path d="M13.12 2.06 7.58 7.6c-.37.37-.58.88-.58 1.41V19c0 1.1.9 2 2 2h9c.8 0 1.52-.48 1.84-1.21l3.26-7.61C23.94 10.2 22.49 8 20.34 8h-5.65l.95-4.58c.1-.5-.05-1.01-.41-1.37-.59-.58-1.53-.58-2.11.01zM3 21c1.1 0 2-.9 2-2v-8c0-1.1-.9-2-2-2s-2 .9-2 2v8c0 1.1.9 2 2 2z" />
                  </svg>
                </button>
                <button
                  onClick={() =>
                    openModalForRejection(izin.presence?.id, izin.id)
                  }
                  className="block bg-red2 p-1 rounded-md fill-white hover:bg-red1 transition-all ease-in-out duration-150"
                >
                  <span className="sr-only">EditFormKelas</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="18px"
                    viewBox="0 0 24 24"
                    width="18px"
                  >
                    <path
                      d="M0 0h24v24H0V0zm0 0h24v24H0V0z"
                      fill="none"
                    />
                    <path d="m10.88 21.94 5.53-5.54c.37-.37.58-.88.58-1.41V5c0-1.1-.9-2-2-2H6c-.8 0-1.52.48-1.83 1.21L.91 11.82C.06 13.8 1.51 16 3.66 16h5.65l-.95 4.58c-.1.5.05 1.01.41 1.37.59.58 1.53.58 2.11-.01zM21 3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2s2-.9 2-2V5c0-1.1-.9-2-2-2z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="bg-white rounded-lg shadow-md px-6 py-8 flex flex-col items-center gap-2 text-[#888888]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="48"
            width="48"
            viewBox="0 -960 960 960"
            className="opacity-30 fill-current"
          >
            <path d="M160-80q-33 0-56.5-23.5T80-160v-440q0-33 23.5-56.5T160-680h200v-120q0-33 23.5-56.5T440-880h80q33 0 56.5 23.5T600-800v120h200q33 0 56.5 23.5T880-600v440q0 33-23.5 56.5T800-80H160Zm280-600h80v-120h-80v120Z" />
          </svg>
          <p>{`Data ${getStatusLabel(filteredStatus)} kosong`}</p>
        </div>

      )}
    </div>
  );
}
