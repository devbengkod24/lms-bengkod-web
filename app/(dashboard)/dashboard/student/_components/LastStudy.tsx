"use client";
import Image from "next/image";
import Cookies from "js-cookie";

interface LastStudyItem {
  id: number;
  title: string;
  image: string | null;
  read_count: number;
  total_articles: number;
  last_sub_section_id: number | null;
  last_sub_section_title: string | null;
  classroom_id: number | null;
}

const LastStudy = ({ lastStudys }: { lastStudys: LastStudyItem[] }) => {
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
        Lanjutkan Kursus
      </h3>
      <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
        {lastStudys.slice(0, 4).map((lastStudy, index) => {
          const href = lastStudy.last_sub_section_id
            ? `/kursus/${lastStudy.id}/sub-section/${lastStudy.last_sub_section_id}`
            : `/kursus/${lastStudy.id}`;

          const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
            if (lastStudy.classroom_id) {
              Cookies.set("current_classroom_id", String(lastStudy.classroom_id), { path: "/" });
            }
          };

          return (
            <a
              key={index}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleClick}
              className="flex flex-row gap-2 m-2 p-1 border-b"
            >
            <Image
              width={400}
              height={400}
              src={
                lastStudy.image?.includes("hehe")
                  ? "/img/kursus-image-1.png"
                  : lastStudy.image || "/img/kursus-image-1.png"
              }
              className="bg-cover w-16 h-16 aspect-square object-cover rounded flex-shrink-0"
              alt=""
            />
            <div className="flex flex-col min-w-0">
              <span className="text-md font-semibold truncate">{lastStudy.title}</span>
              <p className="text-sm font-semibold text-blue1 truncate">
                {lastStudy.last_sub_section_title || "Mulai pelajari kursus"}
              </p>
              <div className="flex flex-row gap-1 items-center">
                <svg
                  width="13"
                  height="10"
                  viewBox="0 0 10 8"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M7.44581 2.33991L4.48754 5.29819C4.13576 5.64996 3.56543 5.64996 3.21366 5.29819C2.86115 4.94568 2.862 4.37389 3.21555 4.02243L5.5096 1.74192L6.08572 1.1658C6.78669 0.464829 7.9232 0.464829 8.62417 1.1658C9.32514 1.86678 9.32514 3.00328 8.62417 3.70425L8.05672 4.27171L5.90609 6.42233C4.79362 7.58116 3.10795 7.75748 1.92936 6.62604C0.765209 5.50845 0.962529 3.83293 2.13961 2.65585L4.28176 0.513367"
                    stroke="black"
                    strokeWidth="0.833333"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="text-sm">
                  {lastStudy.read_count} / {lastStudy.total_articles} artikel
                </span>
              </div>
            </div>
            </a>
          );
        })}
        {lastStudys.length === 0 && (
          <div className="text-gray-500 italic p-4 text-sm text-center">
            Belum ada course yang sedang dipelajari
          </div>
        )}
      </div>
    </div>
  );
};

export default LastStudy;
