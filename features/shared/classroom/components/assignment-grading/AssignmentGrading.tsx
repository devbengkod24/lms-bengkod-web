"use client";

import "react-toastify/dist/ReactToastify.css";
import { ToastContainer } from "react-toastify";
import Pagination from "@/features/shared/components/PaginationCustom";
import Button from "@/features/shared/components/Button";
import { useAssignmentGrading } from "../../hooks/useAssignmentGrading";
import { AssistantAssignmentGrading } from "./AssistantAssignmentGrading";
import { AssignmentTable } from "./AssignmentTable";

export function AssignmentGrading() {
  const model = useAssignmentGrading();
  if (model.assistant) {
    return <AssistantAssignmentGrading key={model.classroomId + "-" + model.assignmentId} model={model} />;
  }

  const {
    students, itemsPerPage, currentPage, totalPages, setCurrentPage,
    isDownloading, handleSearchChange, handleDownloadAllFile, handleDetailClick,
  } = model;

  return (
    <div className="overflow-auto">
      <label className="sr-only">Search</label>
      <div className="flex justify-between my-4">
        <div className="md:relative ml-2 mb-2">
          <div className="hidden md:absolute inset-y-0 left-0 rtl:inset-r-0 rtl:right-0 md:flex items-center ps-3 pointer-events-none">
            <svg
              className="w-5 h-5 text-neutral3"
              aria-hidden="true"
              fill="currentColor"
              viewBox="0 0 20 20"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <input
            type="text"
            id="table-search"
            onChange={handleSearchChange}
            className="block w-[200px] lg:w-[300px] p-2 ps-2 md:ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
            placeholder="Cari Mahasiswa"
          />
        </div>

        <div className="flex items-center">
          <Button
            text="Download Semua File"
            onClick={handleDownloadAllFile}
            className="py-2"
            disabled={isDownloading}
          />
          {isDownloading && (
            <div className="flex items-center ml-4">
              <div className="h-4 w-4 bg-blue-600 rounded-full animate-bounce mr-1"></div>
              <div className="h-4 w-4 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.2s] mr-1"></div>
              <div className="h-4 w-4 bg-blue-600 rounded-full animate-bounce [animation-delay:-0.4s]"></div>
            </div>
          )}
        </div>
      </div>

      <AssignmentTable
        students={students}
        currentPage={currentPage}
        itemsPerPage={itemsPerPage}
        handleDetailClick={handleDetailClick}
      />
      <Pagination
        totalPages={totalPages}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
      <ToastContainer />
    </div>
  );
}
