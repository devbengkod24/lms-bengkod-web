import type { SectionPageState } from "../hooks/useSectionPage";

interface SectionToolbarProps {
  page: SectionPageState;
}

export function SectionToolbar({ page }: SectionToolbarProps) {
  const { handleOpenModal } = page;

  return (
    <div className="flex flex-column sm:flex-row flex-wrap space-y-4 sm:space-y-0 items-center justify-between pb-4">
      <p className="font-semibold text-lg">List Section</p>
      <div className="flex gap-2">
        <button
          onClick={handleOpenModal}
          className="cursor-pointer flex items-center gap-2 bg-primary1 text-white hover:bg-primary2 px-4 py-2 rounded-lg transition-all"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="20px"
            viewBox="0 0 24 24"
            width="20px"
            fill="white"
          >
            <path d="M0 0h24v24H0V0z" fill="none" />
            <path d="M18 13h-5v5c0 .55-.45 1-1 1s-1-.45-1-1v-5H6c-.55 0-1-.45-1-1s.45-1 1-1h5V6c0-.55.45-1 1-1s1 .45 1 1v5h5c.55 0 1 .45 1 1s-.45 1-1 1z" />
          </svg>
          <p>Section</p>
        </button>
      </div>
    </div>
  );
}
