"use client";

import Image from "next/image";
import { useDiscussionReplies } from "../hooks/useDiscussionReplies";
import DiscussionReplyForm from "./DiscussionReplyForm";

const DiscussionReply = ({ isOpen, idCourse, idDiscussion }) => {
  const { replies, error, refresh } = useDiscussionReplies(idCourse, idDiscussion, isOpen);

  return (
    <div className="mt-4 border-l-2">
      {isOpen && (
        <div className="mt-4 space-y-4">
          {error && <div role="alert" className="px-6 text-sm text-danger">{error} <button type="button" onClick={refresh} className="underline">Coba lagi</button></div>}
          {!error && !replies && <p role="status" className="px-6 text-sm text-muted">Memuat balasan…</p>}
          {!error && replies?.length === 0 && <p className="px-6 text-sm text-muted">Belum ada balasan.</p>}
          {replies
            ?.slice()
            .reverse()
            .map((reply, index) => (
              <div
                key={reply.id || index}
                className="flex gap-3 pl-6 border-gray-200"
              >
                <Image
                  src={reply.user?.image || "/images/default-avatar.png"}
                  alt="User Avatar"
                  width={32}
                  height={32}
                  className="rounded-full h-8 w-8 flex-shrink-0"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-1">
                    <h4 className="font-medium text-md">{reply.user?.name}</h4>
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
            onReplySubmit={refresh}
          />
        </div>
      )}
    </div>
  );
};
export default DiscussionReply;
