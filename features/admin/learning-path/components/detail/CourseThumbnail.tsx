"use client";

import Image from "next/image";
import { useState } from "react";

export function CourseThumbnail({ src }: { src?: string }) {
  const [failed, setFailed] = useState("");
  if (!src || failed === src || !/^(https?:\/\/|\/(?!\/))/i.test(src)) return null;
  return <Image src={src} alt="" fill unoptimized onError={() => setFailed(src)} className="object-cover" />;
}
