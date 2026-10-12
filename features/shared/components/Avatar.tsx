import React from "react";
import Image from "next/image";

interface AvatarProps {
  src?: string | null;
  name: string;
  alt?: string;
  // Container size in Tailwind (e.g. "w-10 h-10")
  size?: string;
  // Inner text size (e.g. "text-sm")
  textSize?: string;
  className?: string;
  // Passthrough to Next.js Image when src is provided
  width?: number;
  height?: number;
}

// Inisial: 2 huruf pertama dari 2 kata pertama nama.
// "Tri Yuliana" → "TY", "Adhitya Nugraha" → "AN", "Budi" → "BU".
export const getInitials = (name: string): string => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return words
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
};

const Avatar = ({
  src,
  name,
  alt,
  size = "w-10 h-10",
  textSize = "text-sm",
  className = "",
  width = 100,
  height = 100,
}: AvatarProps) => {
  const hasImage = typeof src === "string" && src.trim().length > 0;

  if (hasImage) {
    return (
      <div className={`${size} ${className} rounded-full overflow-hidden`}>
        <Image
          src={src as string}
          alt={alt || name || "Avatar"}
          width={width}
          height={height}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const initials = getInitials(name);
  const colorClass = "bg-blue-500";

  return (
    <div
      className={`${size} ${className} ${colorClass} rounded-full flex items-center justify-center text-white font-semibold shrink-0`}
      aria-label={alt || name || "Avatar"}
      role="img"
    >
      <span className={`${textSize} leading-none select-none`}>{initials}</span>
    </div>
  );
};

export default Avatar;