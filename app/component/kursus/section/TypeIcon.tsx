type TypeIconSize = "xs" | "sm" | "md";

const SIZE_CLASSES: Record<TypeIconSize, { circle: string; icon: string; text: string }> = {
  xs: { circle: "w-4 h-4", icon: "w-2.5 h-2.5", text: "text-[10px] leading-none" },
  sm: { circle: "w-6 h-6", icon: "w-3 h-3", text: "text-xs" },
  md: { circle: "w-8 h-8", icon: "w-4 h-4", text: "text-sm" },
};

const TypeIcon = ({
  type,
  size = "sm",
}: {
  type: string | null | undefined;
  size?: TypeIconSize;
}) => {
  const t = type?.toUpperCase();
  const { circle, icon, text } = SIZE_CLASSES[size];

  if (t === "QUIZ") {
    return (
      <div
        className={`${circle} rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0`}
      >
        <span className={`${text} font-bold text-purple-500`}>?</span>
      </div>
    );
  }
  if (t === "ASSIGNMENT" || t === "TUGAS") {
    return (
      <div
        className={`${circle} rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className={`${icon} text-orange-500`}
        >
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
          <path d="M9 14l2 2 4-4" />
        </svg>
      </div>
    );
  }
  return (
    <div
      className={`${circle} rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className={`${icon} text-blue-500`}
      >
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    </div>
  );
};

export default TypeIcon;
