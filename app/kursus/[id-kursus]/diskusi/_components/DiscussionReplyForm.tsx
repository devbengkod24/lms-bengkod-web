import { createDiscussionReply } from "@/app/api/student/course";
import { useRef, useState } from "react";
import Image from "next/image";
import EmojiPicker from "emoji-picker-react";

const DiscussionReplyForm = ({ idCourse, idDiscussion, onReplySubmit }) => {
  const [showEmoji, setShowEmoji] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [replyText, setReplyText] = useState("");
  const [replyImages, setReplyImages] = useState<File[]>([]);

  const removeImage = (index: number) => {
    setReplyImages((prevImages) => prevImages.filter((_, i) => i !== index));
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (replyText.trim() || replyImages.length > 0) {
      const formData = new FormData();
      formData.append("discussion_id", idDiscussion.toString());
      formData.append("comment_reply", replyText);

      replyImages.forEach((image, index) => {
        formData.append(`images[${index}]`, image);
      });

      try {
        console.log("Reply submitted:", formData);
        await createDiscussionReply(Number(idCourse), idDiscussion, formData);
        setReplyText("");
        setReplyImages([]);
        onReplySubmit();
      } catch (error) {
        console.error("Failed to submit reply:", error);
      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setReplyImages((prevImages) => [...prevImages, ...filesArray]);
    }
  };
  const handleEmojiClick = (emojiData: any) => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const newText =
      replyText.substring(0, start) +
      emojiData.emoji +
      replyText.substring(end);

    setReplyText(newText);

    // Setelah insert, kita pindahkan kursor setelah emoji
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd =
        start + emojiData.emoji.length;
    }, 0);
  };

  return (
    <>
      <form
        onSubmit={handleReplySubmit}
        className="flex flex-col gap-3 mt-4 pl-6"
      >
        <textarea
          ref={textareaRef}
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="Tulis balasanmu..."
          className="w-full p-2 text-md border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={2}
        />
        <div className="flex flex-wrap gap-2">
          {replyImages.map((image, index) => (
            <div key={index} className="relative">
              <Image
                width={200}
                height={200}
                src={URL.createObjectURL(image)}
                alt="Preview"
                className="w-16 h-16 object-cover rounded-md"
              />
              <button
                type="button"
                onClick={() => removeImage(index)}
                className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-sm"
              >
                ×
              </button>
            </div>
          ))}
          <div className="flex flex-row items-center gap-3 w-full justify-between mt-3 bg-[#F7F9FA]">
            <div className="flex gap-1 relative">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setShowEmoji(!showEmoji);
                }}
                className="p-2 text-gray-500 rounded-md hover:bg-gray-100"
              >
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

              {showEmoji && (
                <div
                  className="absolute top-full left-0 z-10 mt-2 bg-white shadow-lg rounded-md"
                  onMouseDown={(e) => e.preventDefault()} // Prevents blur when clicking inside the emoji picker
                >
                  <EmojiPicker
                    autoFocusSearch={false}
                    onEmojiClick={handleEmojiClick}
                  />
                </div>
              )}

              <label
                htmlFor="upload-images"
                className="p-2 text-gray-500 rounded-md cursor-pointer"
              >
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
                  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                  <circle cx="9" cy="9" r="2" />
                  <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                </svg>
              </label>
              <input
                id="upload-images"
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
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
            <button className="px-4 py-2 text-md font-medium text-white bg-blue-700 rounded-md hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              Post
            </button>
          </div>
        </div>
      </form>
      {showEmoji && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setShowEmoji(false)}
        />
      )}
    </>
  );
};

export default DiscussionReplyForm;
