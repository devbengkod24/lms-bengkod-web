import React, { useState, useRef, useEffect } from "react";
import { getSelectAssistant } from "@/app/api/kelas";

interface Assistant {
  id: number;
  name: string;
  nim: string;
}

const EditFormKelas: React.FC = () => {
  const [selectedAssistants, setSelectedAssistants] = useState<Assistant[]>([]);
  const [assistantSearch, setAssistantSearch] = useState("");
  const [assistantResults, setAssistantResults] = useState<Assistant[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (assistantSearch.length > 2) {
        const searchValue = assistantSearch.trim();
        const searchNumber = Number(searchValue);
        if (Number.isNaN(searchNumber)) {
          setAssistantResults([]);
          setShowDropdown(false);
          return;
        }

        setLoading(true);
        try {
          const response = await getSelectAssistant(searchNumber);
          const data = response.data;
          const assistants = Array.isArray(data) ? data : data?.data || [];
          const filtered = assistants.filter(
            (a: Assistant) => !selectedAssistants.some((sa) => sa.id === a.id),
          );
          setAssistantResults(filtered);
          setShowDropdown(true);
        } catch {
          setAssistantResults([]);
        } finally {
          setLoading(false);
        }
      } else {
        setAssistantResults([]);
        setShowDropdown(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [assistantSearch, selectedAssistants]);

  const handleAddAssistant = (assistant: Assistant) => {
    setSelectedAssistants([...selectedAssistants, assistant]);
    setAssistantSearch("");
    setAssistantResults([]);
    setShowDropdown(false);
  };

  const handleRemoveAssistant = (id: number) => {
    setSelectedAssistants(selectedAssistants.filter((a) => a.id !== id));
  };

  const getAvatarInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <div>
      <div className="grid mt-4 gap-4 grid-cols-6">
        <div className="col-span-3">
          <label
            htmlFor="kelas"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            Nama Kelas
          </label>
          <input
            type="text"
            name="kelas"
            id="kelas"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5"
            placeholder="Masukan nama kelas"
          />
        </div>
        <div className="col-span-3">
          <label
            htmlFor="Dosen"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            Dosen
          </label>
          <input
            type="text"
            name="Dosen"
            id="Dosen"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5"
            placeholder="Masukkan Dosen"
          />
        </div>
        <div className="col-span-3">
          <label
            htmlFor="room"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            Kelas
          </label>
          <input
            type="text"
            name="room"
            id="room"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5"
            placeholder="Masukkan Kelas"
          />
        </div>
        <div className="col-span-3">
          <label
            htmlFor="days"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            Hari
          </label>
          <select
            id="days"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5"
          >
            <option>Senin</option>
            <option>Selasa</option>
            <option>Rabu</option>
            <option>Kamis</option>
            <option>Jumat</option>
            <option>Sabtu</option>
            <option>Minggu</option>
          </select>
        </div>
        <div className="col-span-3">
          <label
            htmlFor="Jam"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            Jam
          </label>
          <input
            type="text"
            name="Jam"
            id="Jam"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5"
            placeholder="Masukkan Jam"
          />
        </div>
        <div className="col-span-3">
          <label
            htmlFor="Kuota"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            Kuota
          </label>
          <input
            type="text"
            name="Kuota"
            id="Kuota"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5"
            placeholder="Masukkan Kuota"
          />
        </div>
        <div className="col-span-3">
          <label
            htmlFor="Terisi"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            Terisi
          </label>
          <input
            type="text"
            name="Terisi"
            id="Terisi"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-600 focus:border-primary-600 block w-full p-2.5"
            placeholder="Masukkan Jumlah Terisi"
          />
        </div>
        <div className="col-span-3">
          <label
            htmlFor="Deskripsi"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            Deskripsi
          </label>
          <textarea
            id="Deskripsi"
            name="Deskripsi"
            rows={4}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-[#1E3A8A]/30 focus:border-[#1E3A8A] block w-full p-2.5 max-h-[120px] resize-none"
            placeholder="Masukkan deskripsi kelas"
          />
        </div>
        <div className="col-span-3">
          <label
            htmlFor="assistant-search"
            className="block mb-2 text-sm font-medium text-gray-900"
          >
            Asisten Pengampu
          </label>
          <div className="relative" ref={searchRef}>
            <div className="relative">
              <input
                type="text"
                id="assistant-search"
                value={assistantSearch}
                onChange={(e) => setAssistantSearch(e.target.value)}
                placeholder="Cari asisten (nama/NIM)..."
                className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-2 focus:ring-[#1E3A8A]/30 focus:border-[#1E3A8A] block w-full p-2.5 pl-10"
              />
              <svg
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              {loading && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs">
                  ...
                </span>
              )}
            </div>

            {showDropdown && assistantResults.length > 0 && (
              <ul className="absolute z-10 bg-white border border-gray-200 rounded-lg shadow-lg mt-1 w-full max-h-48 overflow-auto">
                {assistantResults.map((assistant) => (
                  <li
                    key={assistant.id}
                    onClick={() => handleAddAssistant(assistant)}
                    className="flex items-center gap-3 px-4 py-2 cursor-pointer hover:bg-[#EEF2FF] transition"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {getAvatarInitials(assistant.name)}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {assistant.name}
                      </p>
                      <p className="text-xs text-gray-500">{assistant.nim}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {showDropdown &&
              assistantResults.length === 0 &&
              assistantSearch.length > 2 &&
              !loading && (
                <div className="absolute z-10 bg-white border border-gray-200 rounded-lg shadow-lg mt-1 w-full p-3 text-sm text-gray-500 text-center">
                  Tidak ada hasil
                </div>
              )}
          </div>

          {selectedAssistants.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {selectedAssistants.map((assistant) => (
                <div
                  key={assistant.id}
                  className="flex items-center gap-2 bg-[#EEF2FF] border border-[#C7D2FE] rounded-full px-3 py-1.5"
                >
                  <div className="w-6 h-6 rounded-full bg-[#1E3A8A] text-white flex items-center justify-center text-xs font-bold">
                    {getAvatarInitials(assistant.name)}
                  </div>
                  <div className="text-xs">
                    <span className="font-medium text-gray-900">
                      {assistant.name}
                    </span>
                    <span className="text-gray-500 ml-1">{assistant.nim}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveAssistant(assistant.id)}
                    className="ml-1 text-gray-400 hover:text-gray-700 font-bold"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <button className="bg-blue-500 mt-4 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
        Save
      </button>
    </div>
  );
};

export default EditFormKelas;
