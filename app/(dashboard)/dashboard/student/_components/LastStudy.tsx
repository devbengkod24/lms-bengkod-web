import { getLastStudys } from "@/app/api/student/dashboard";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { on } from "events";

const LastStudy = ({ onLoadStart, onLoadEnd }) => {
  const hasFetched = useRef(false);

  const [lastStudys, setLastStudys] = useState([
    {
      id: 0,
      title: "",
      image: "",
      progress: "",
      last_article: {
        id: 0,
        title: "",
      },
    },
  ]);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const fetchData = async () => {
      onLoadStart();
      try {
        const responseLastStudys = await getLastStudys();
        setLastStudys(responseLastStudys.data);
      } catch (error) {
        console.error("Error fetching last study sessions:", error);
      }
      onLoadEnd();
    };
    fetchData();
  }, [onLoadStart, onLoadEnd]);

  return (
    <div className="lg:w-2/5">
      <h3 className="inline-flex gap-2 bg-blue1 text-white items-center py-1 px-6 text-base rounded-t-[8px]">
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
            stroke-width="1.66667"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        Lanjutkan Belajar
      </h3>
      <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
        {/* Lanjut Belajar Item */}
        {lastStudys.slice(0, 4).map((lastStudy, index) => (
          <Link
            key={index}
            className="flex flex-row gap-2 m-2 p-1 border-b"
            href={
              "/kursus/" +
              lastStudy.id +
              "/artikel/" +
              lastStudy.last_article?.id
            }
          >
            <Image
              width={400}
              height={400}
              // src={lastStudy.image}
              src={
                lastStudy.image?.includes("hehe")
                  ? "/default.png"
                  : lastStudy.image || "/default.png"
              }
              className="bg-cover w-16 h-16 aspect-square object-cover rounded"
              alt=""
            />
            <div className="flex flex-col">
              <span className="text-md font-semibold">{lastStudy.title}</span>
              <p className="text-sm font-semibold text-blue1">
                {lastStudy.last_article?.title}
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
                    stroke-width="0.833333"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                <span className="text-sm">{lastStudy.progress}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default LastStudy;