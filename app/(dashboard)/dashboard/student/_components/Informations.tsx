import { getStudentInformations } from "@/app/api/student/dashboard";
import { useEffect, useRef, useState } from "react";

const Informations = ({ onLoadStart, onLoadEnd }) => {
  const hasFetched = useRef(false);
  const [informations, setInformations] = useState([
    {
      id: 158,
      title: "Pergantian jadwal pertemuan selanjutnya senin 14.00 3",
      description: "Hari senin 14.00 WIB",
      name_classroom: "Wafiq EXPERT 1",
      created_at: "2025-05-12 16:51:14",
    },
  ]);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const fetchData = async () => {
      onLoadStart();
      try {
        const responseInformations = await getStudentInformations();
        setInformations(responseInformations.data);
      } catch (error) {
        console.error("Error fetching informations:", error);
      }
      onLoadEnd();
    };
    fetchData();
  }, [onLoadStart, onLoadEnd]);

  return (
    <div className="w-full">
      <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px] w-fit">
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M6.96484 16.9641H2.96484C1.86026 16.9641 0.964837 16.0686 0.964844 14.9641L0.964921 2.9641C0.964928 1.85954 1.86036 0.964111 2.96492 0.964111H11.9651C13.0697 0.964111 13.9651 1.85954 13.9651 2.96411V6.96411M4.46516 4.96411H10.4652M4.46516 7.96411H10.4652M4.46516 10.9641H7.46516M9.96501 14.2066L14.2076 9.96399L17.0361 12.7924L12.7934 17.0351H9.96501V14.2066Z"
            stroke="white"
            strokeWidth="1.66667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Informations
      </h3>
      <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
        {/* Information Item */}
        {informations?.length ? (
          informations?.map((information, index) => (
            <div
              key={index}
              className="flex flex-col gap-2 p-3 mb-3 border rounded-lg hover:shadow-md transition-all duration-300 bg-white"
            >
              <div className="flex justify-between items-start gap-2">
                <span className="text-xs text-blue1 font-medium px-2 py-1 bg-blue-50 rounded-md">
                  {information.name_classroom}
                </span>
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {new Date(information.created_at).toLocaleDateString(
                    "id-ID",
                    {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    },
                  )}
                </span>
              </div>
              <p className="font-semibold text-sm text-gray-800">
                {information.title}
              </p>
              <p className="text-sm text-gray-600 leading-relaxed break-words">
                {information.description
                  .split(/(\bhttps?:\/\/\S+\b|\bwww\.\S+\b)/)
                  .map((part, i) => {
                    // Check if this part matches a URL pattern
                    if (/^(https?:\/\/|www\.)\S+$/.test(part)) {
                      const url = part.startsWith("www.")
                        ? `https://${part}`
                        : part;
                      return (
                        <a
                          key={i}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-xs hover:underline inline-flex items-center gap-1 break-all"
                        >
                          {part}
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M10 6H6C4.89543 6 4 6.89543 4 8V18C4 19.1046 4.89543 20 6 20H16C17.1046 20 18 19.1046 18 18V14M14 4H20M20 4V10M20 4L10 14"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </a>
                      );
                    }
                    return part;
                  })}
              </p>
            </div>
          ))
        ) : (
          <div className="text-gray-500 italic">Belum ada informasi.</div>
        )}
      </div>
    </div>
  );
};
export default Informations;