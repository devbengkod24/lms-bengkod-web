"use client";

import Image from "next/image";
import { useState } from "react";

interface CoverProps {
  name: string;
  image?: string | null;
  background?: string | null;
  variant?: "card" | "detail" | "course";
}

export function LearningPathCover({ name, image, background, variant = "card" }: CoverProps) {
  const [failed, setFailed] = useState<string[]>([]);
  const source = [image?.trim(), background?.trim()].find(
    src => src && /^(https?:\/\/|\/(?!\/))/.test(src) && !failed.includes(src)
  );
  const fallback = variant === "course" ? "/img/kursus-image-1.png"
    : /computer vision/i.test(name) ? "/img/bg-profile-robot.jpg"
    : /data science/i.test(name) ? "/img/landing-nav-learningpath.png" : "/img/h6-1.png";

  return (
    <div className={`relative w-full overflow-hidden bg-navy50 ${variant === "card" ? "aspect-[5/2]" : "aspect-video rounded-lg"}`}>
      <Image src={fallback} alt="" fill unoptimized className="object-cover" />
      {source && <Image key={source} src={source} alt="" fill unoptimized className="object-cover"
        onError={() => setFailed(previous => [...previous, source])} />}
    </div>
  );
}
