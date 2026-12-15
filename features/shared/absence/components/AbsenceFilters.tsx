import { useState, type ChangeEvent } from "react";

const StatusFilterDropdown = ({
  onFilterChange,
}: {
  onFilterChange: (status: string) => void;
}) => {
  const [selectedStatus, setSelectedStatus] = useState<string>("semua");

  const handleStatusChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setSelectedStatus(value);
    onFilterChange(value);
  };

  return (
    <select
      value={selectedStatus}
      onChange={handleStatusChange}
      className="w-full  p-2 pl-3 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
    >
      <option value="semua">Semua Status</option>
      <option value="menunggu">Menunggu</option>
      <option value="approved">Diterima</option>
      <option value="rejected">Ditolak</option>
    </select>
  );
};

interface Props {
  handleSearchChange: (event: ChangeEvent<HTMLInputElement>) => void;
  handleFilterChange: (status: string) => void;
}

export function AbsenceFilters({ handleSearchChange, handleFilterChange }: Props) {
  return (
    <div className="flex flex-col w-full md:flex-row sm:justify-between items-center gap-2">
      <div className="grid grid-cols-2 gap-3 w-full md:w-auto">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center ps-3 pointer-events-none">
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
              ></path>
            </svg>
          </div>
          <input
            type="text"
            id="table-search"
            onChange={handleSearchChange}
            className="block w-full md:w-[300px] p-2 ps-10 border border-neutral4 rounded-md text-neutral1 focus:outline-none focus:ring-4 focus:ring-primary5 focus:border-primary1 sm:text-sm"
            placeholder="Cari Mahasiswa"
          />
        </div>
        <StatusFilterDropdown onFilterChange={handleFilterChange} />
      </div>
    </div>
  );
}
