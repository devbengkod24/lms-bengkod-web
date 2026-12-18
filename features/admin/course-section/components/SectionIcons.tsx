export const ChevronIcon = ({ expanded }: { expanded: boolean }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="7"
    height="12"
    viewBox="0 0 7 12"
    fill="none"
    className={`transition-transform duration-200 ${expanded ? "rotate-90" : ""}`}
  >
    <path
      d="M1 1L6 6L1 11"
      stroke="black"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const DragHandle = () => (
  <span className="cursor-grab text-gray-400 hover:text-gray-600">⠿</span>
);
