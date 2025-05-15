/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import Image from "next/image";
import DiscussionReply from "./DiscussionReply";
import { postLikeDiscussion } from "@/app/api/student/course";

function DiscussionItem({ discussion, idCourse, afterLike }) {
  const [isShowReplies, setIsShowReplies] = useState(false);

  const handleClickLike = async (idDiscussion) => {
    try {
      await postLikeDiscussion(idDiscussion);
      afterLike();
    } catch (error) {
      console.error("Error liking discussion:", error);
    }
  };

  const [popupImage, setPopupImage] = useState<string | null>(null);

  return (
    <div className="p-4 border-t">
      <div className="flex flex-row gap-3">
        <Image
          src={discussion.student.image}
          alt="User Avatar"
          width={48}
          height={48}
          className="rounded-full h-10 w-10 sm:h-12 sm:w-12 flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-0 sm:gap-1">
            <h3 className="font-medium text-md sm:text-base truncate">
              {discussion.student.name}
            </h3>
            <div className="text-sm sm:text-md text-gray-500 flex items-center">
              <span className="hidden sm:inline mx-1">•</span>
              <span>{discussion.created_ago}</span>
            </div>
          </div>
          <p className="text-sm sm:text-md text-gray-500 mb-1">Mahasiswa</p>

          <h4 className="font-medium text-md sm:text-base mb-1">
            {discussion.title}
          </h4>
          <p className="text-sm sm:text-md text-gray-700 mb-3 line-clamp-3 sm:line-clamp-2">
            {discussion.comment}
          </p>
          <div className="flex flex-row gap-3">
            {discussion.images?.map((image, index) => (
              <div key={index} className="relative">
                <img
                  src={image.replace(
                    "https://bengkod-api-dev.rayhanashlikh.my.id/",
                    "https://devbengkod.natagw.my.id/"
                  )}
                  alt={`Reply Image ${index + 1}`}
                  className="w-16 h-16 object-cover rounded-md cursor-pointer"
                  onClick={() =>
                    setPopupImage(
                      image.replace(
                        "https://bengkod-api-dev.rayhanashlikh.my.id/",
                        "https://devbengkod.natagw.my.id/"
                      )
                    )
                  }
                />
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex gap-4 text-sm sm:text-md">
              <button
                onClick={() => setIsShowReplies(!isShowReplies)}
                className="flex items-center gap-1 text-gray-500"
              >
                {isShowReplies ? (
                  <>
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
                      className="lucide lucide-chevron-up"
                    >
                      <path d="m18 15-6-6-6 6" />
                    </svg>
                    <span>Sembunyikan</span>
                  </>
                ) : (
                  <>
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
                    <span>{discussion.number_of_replies} Balasan</span>
                  </>
                )}
              </button>
              <button
                onClick={() => handleClickLike(discussion.id)}
                className={`flex items-center gap-1 
                  ${
                    discussion.liked_by_user ? "text-blue-700" : "text-gray-500"
                  }
                `}
              >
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
                <span>{discussion.number_of_likes} Terbantu</span>
              </button>
            </div>
          </div>
          {/* Replies Section */}
          <DiscussionReply
            isOpen={isShowReplies}
            idCourse={idCourse}
            idDiscussion={discussion.id}
          />
        </div>
      </div>
      {popupImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setPopupImage(null)}
        >
          <img src={popupImage} alt="Popup" className="max-w-full max-h-full" />
        </div>
      )}
    </div>
  );
}

export default DiscussionItem;
