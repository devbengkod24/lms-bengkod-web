"use client";

import { useRef, useState } from "react";
import { createDiscussionReply } from "../services/discussion";

export function useDiscussionReplyForm(idCourse: number, idDiscussion: number, onReplySubmit: () => void) {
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

        await createDiscussionReply(Number(idCourse), idDiscussion, formData);
        setReplyText("");
        setReplyImages([]);
        onReplySubmit();
      } catch (error) {

      }
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setReplyImages((prevImages) => [...prevImages, ...filesArray]);
    }
  };
  const handleEmojiClick = (emojiData: { emoji: string }) => {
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

  return { showEmoji, setShowEmoji, textareaRef, replyText, setReplyText, replyImages, removeImage, handleReplySubmit, handleImageUpload, handleEmojiClick };
}
