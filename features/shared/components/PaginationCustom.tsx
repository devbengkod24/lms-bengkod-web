import React from "react";

interface PaginationProps {
  totalPages: number;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize?: number;
  setPageSize?: (size: number) => void;
  pageSizeOptions?: number[];
}

const Pagination: React.FC<PaginationProps> = ({
  totalPages,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  pageSizeOptions = [10, 25, 50],
}) => {
  const pageNumbersToShow = 3; // Number of pages to display at once

  const getPaginationArray = () => {
    const pages = [];
    const half = Math.floor(pageNumbersToShow / 2);

    if (totalPages <= pageNumbersToShow) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= half + 1) {
        for (let i = 1; i <= pageNumbersToShow; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      } else if (currentPage >= totalPages - half) {
        pages.push(1);
        pages.push("...");
        for (let i = totalPages - pageNumbersToShow + 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("...");
        for (let i = currentPage - half; i <= currentPage + half; i++) {
          pages.push(i);
        }
        pages.push("...");
        pages.push(totalPages);
      }
    }
    return pages;
  };

  const paginationArray = getPaginationArray();

  return (
    <nav
      className="flex items-center flex-column flex-wrap md:flex-row justify-between pt-2"
      aria-label="Table navigation"
    >
      {totalPages > 0 && (
        <>
          <div className="flex items-center gap-3 mb-2 md:mb-0">
            <span className="text-xs font-normal text-neutral3">
              Menampilkan halaman {currentPage} dari {totalPages}
            </span>
            {setPageSize && (
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-neutral4 rounded-md py-1 px-2 text-xs text-neutral1 bg-white hover:border-primary1 focus:outline-none focus:ring-2 focus:ring-primary5 cursor-pointer shadow-sm"
              >
                {pageSizeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    Show {opt} items
                  </option>
                ))}
              </select>
            )}
          </div>
          <ul className="inline-flex -space-x-px rtl:space-x-reverse text-xs h-7 ms-12">
            <li>
              <button
                type="button"
                aria-label="Halaman sebelumnya"
                onClick={() => setCurrentPage(Math.max(currentPage - 1, 1))}
                className="flex items-center justify-center w-7 h-7 ms-0 leading-tight text-neutral3 bg-white border border-gray-300 rounded-s-lg hover:bg-gray-100 hover:text-neutral2 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={currentPage === 1}
              >
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            </li>

            {paginationArray.map((page, index) => (
              <li key={index}>
                {typeof page === "string" ? (
                  <span className="flex items-center justify-center px-2 h-7 leading-tight text-neutral3 bg-white border-gray-300 text-xs">
                    ...
                  </span>
                ) : (
                  <button
                    onClick={() => setCurrentPage(page)}
                    className={`flex items-center justify-center px-2 h-7 leading-tight ${
                      currentPage === page
                        ? "text-blue-600 bg-blue-50 border-blue-300 text-xs"
                        : "text-neutral3 bg-white border-gray-300 hover:bg-gray-100 hover:text-neutral2 text-xs"
                    }`}
                  >
                    {page}
                  </button>
                )}
              </li>
            ))}

            <li>
              <button
                type="button"
                aria-label="Halaman berikutnya"
                onClick={() =>
                  setCurrentPage(Math.min(currentPage + 1, totalPages))
                }
                className="flex items-center justify-center w-7 h-7 leading-tight text-neutral3 bg-white border border-gray-300 rounded-e-lg hover:bg-gray-100 hover:text-neutral2 text-xs disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={currentPage === totalPages}
              >
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>
            </li>
          </ul>
        </>
      )}
    </nav>
  );
};

export default Pagination;
