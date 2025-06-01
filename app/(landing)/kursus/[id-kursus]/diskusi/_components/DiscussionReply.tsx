import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { getDiscussionReply } from "@/app/api/student/course";
import DiscussionReplyForm from "./DiscussionReplyForm";

const DiscussionReply = ({ isOpen, idCourse, idDiscussion }) => {
  const [replies, setReplies] = useState([
    {
      id: 0,
      user_id: 0,
      user: {
        name: "",
        role: "",
        image: "",
      },
      comment_reply: "",
      images: [],
      created_ago: "",
      created_at: "",
      updated_at: "",
    },
  ]);
  const fetchReplies = async () => {
    try {
      const response = await getDiscussionReply(idCourse, idDiscussion);
      setReplies(response.data);
    } catch (error) {
      console.error("Error fetching replies:", error);
    }
  };

  useEffect(() => {
    fetchReplies();
  }, [isOpen]);

  return (
    <div className="mt-4 border-l-2">
      {isOpen && (
        <div className="mt-4 space-y-4">
          {replies
            ?.slice()
            .reverse()
            .map((reply, index) => (
              <div
                key={reply.id || index}
                className="flex gap-3 pl-6 border-gray-200"
              >
                <Image
                  src={reply.user.image}
                  alt="User Avatar"
                  width={32}
                  height={32}
                  className="rounded-full h-8 w-8 flex-shrink-0"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-1">
                    <h4 className="font-medium text-md">{reply.user.name}</h4>
                    <span className="text-sm text-gray-500">
                      {reply.created_ago}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{reply.comment_reply}</p>
                  {reply.images && (
                    <div className="flex gap-2 mt-2">
                      {reply.images.map((image, index) => (
                        <div key={index} className="relative">
                          <Image
                            width={200}
                            height={200}
                            src={image}
                            alt={`Reply Image ${index + 1}`}
                            className="w-16 h-16 object-cover rounded-md cursor-pointer"
                            onClick={() => window.open(image, "_blank")}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

          {/* Reply Input */}
          <DiscussionReplyForm
            idCourse={idCourse}
            idDiscussion={idDiscussion}
            onReplySubmit={fetchReplies}
          />
        </div>
      )}
    </div>
  );
};
export default DiscussionReply;
