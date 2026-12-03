"use client";

import React, { useRef, useEffect } from "react";

interface TextAreaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  autoResize?: boolean;
  minRows?: number;
  maxRows?: number;
}

const TextArea: React.FC<TextAreaProps> = ({
  autoResize = true,
  minRows = 3,
  maxRows = 10,
  ...props
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (autoResize && textareaRef.current) {
      const handleResize = () => {
        const textarea = textareaRef.current!;
        textarea.style.height = "auto";

        // Menyesuaikan tinggi dengan konten yang ada
        const scrollHeight = textarea.scrollHeight;

        // Mengatur batasan maxRows jika diberikan
        const maxHeight = maxRows ? maxRows * 24 : scrollHeight; // 24px = approx height of a single row
        textarea.style.height = `${Math.min(scrollHeight, maxHeight)}px`;
      };

      handleResize(); // Initial adjustment
      textareaRef.current.addEventListener("input", handleResize);

      return () => {
        textareaRef.current?.removeEventListener("input", handleResize);
      };
    }
  }, [autoResize, maxRows]);

  return (
    <textarea
      ref={textareaRef}
      className="w-full px-3 mb-2 text-sm focus:border-l-4 focus:border-[#1E3A8A] focus:outline-none focus:px-2 resize-none overflow-hidden"
      rows={minRows}
      {...props}
    />
  );
};

export default TextArea;
