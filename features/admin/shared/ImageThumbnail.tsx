"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

interface Props {
  src?: string | null;
  alt?: string;
  fallback?: ReactNode;
}

export function ImageThumbnail({ src, alt = "", fallback = null }: Props) {
  const [failed, setFailed] = useState("");
  if (!src || failed === src || !/^(https?:\/\/|blob:|\/(?!\/))/i.test(src)) return <>{fallback}</>;
  return <Image src={src} alt={alt} fill unoptimized onError={() => setFailed(src)} className="object-cover" />;
}
