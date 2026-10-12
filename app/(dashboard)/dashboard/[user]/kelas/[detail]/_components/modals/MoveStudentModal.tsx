"use client";
import { Student } from "@/app/interface/DetailSesi";
import Modal from "@/features/shared/components/Modal";
import { toast } from "react-toastify";
import { getAllClassroom } from "@/app/api/kelas";
import { getApiErrorMessage } from "@/app/lib/apiErrors";

interface MoveStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentToMove: { student: Student; classroomId: number } | null;
  selectedClassroomId: number | null;
  setSelectedClassroomId: (id: number | null) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  classroomList: { id: number; name: string }[];
  setClassroomList: (list: { id: number; name: string }[]) => void;
  role_user: string | undefined;
  onConfirm: () => Promise<void>;
}

export default function MoveStudentModal({
  isOpen,
  onClose,
  studentToMove,
  selectedClassroomId,
  setSelectedClassroomId,
  searchTerm,
  setSearchTerm,
  classroomList,
  setClassroomList,
  role_user,
  onConfirm,
}: MoveStudentModalProps) {
  const handleSearch = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setSelectedClassroomId(null);
    if (e.target.value.length > 2) {
      try {
        const response = await getAllClassroom(e.target.value, 1, 4, role_user, "all", "latest", "all");
        const classrooms = Array.isArray(response.data)
          ? response.data.filter((c: any) => c.id !== studentToMove?.classroomId)
          : [];
        setClassroomList(classrooms);
      } catch (error: any) {
        toast.error(getApiErrorMessage(error, "Gagal memuat daftar kelas"));
      }
    } else {
      setClassroomList([]);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Pindahkan Mahasiswa ke Kelas Lain">
      <div className="py-4">
        <p>
          Pilih kelas tujuan untuk{" "}
          <span className="font-bold">{studentToMove?.student.name}</span>:
        </p>
        <div className="mt-3 relative">
          <input
            type="text"
            className="w-full border rounded-md p-2"
            placeholder="Cari kelas tujuan..."
            value={
              selectedClassroomId
                ? classroomList.find((c) => c.id === selectedClassroomId)?.name || searchTerm
                : searchTerm
            }
            onChange={handleSearch}
            disabled={!!selectedClassroomId}
          />
          {searchTerm && classroomList.length > 0 && !selectedClassroomId && (
            <ul className="absolute z-10 bg-white border w-full mt-1 rounded shadow max-h-48 overflow-auto">
              {classroomList.map((c) => (
                <li
                  key={c.id}
                  className="px-4 py-2 cursor-pointer hover:bg-primary1 hover:text-white"
                  onClick={() => {
                    setSelectedClassroomId(c.id);
                    setSearchTerm(c.name);
                  }}
                >
                  {c.name}
                </li>
              ))}
            </ul>
          )}
          {selectedClassroomId && (
            <button
              type="button"
              className="absolute right-2 top-2 text-gray-400 hover:text-gray-700"
              onClick={() => {
                setSelectedClassroomId(null);
                setSearchTerm("");
              }}
            >
              &times;
            </button>
          )}
        </div>
        <div className="flex justify-end mt-4 gap-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded-md">
            Kembali
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-yellow-600 text-white rounded-md"
            disabled={!selectedClassroomId}
          >
            Pindahkan
          </button>
        </div>
      </div>
    </Modal>
  );
}