"use client";

import { Student } from "@/app/interface/DetailSesi";
import Modal from "@/features/shared/components/Modal";

interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  searchStudentTerm: string;
  setSearchStudentTerm: (term: string) => void;
  studentSearchResults: Student[];
  selectedStudent: Student | null;
  setSelectedStudent: (student: Student | null) => void;
  onSearchChange: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  onAdd: () => Promise<void>;
}

export default function AddStudentModal({
  isOpen,
  onClose,
  searchStudentTerm,
  setSearchStudentTerm,
  studentSearchResults,
  selectedStudent,
  setSelectedStudent,
  onSearchChange,
  onAdd,
}: AddStudentModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Tambah Mahasiswa ke Kelas">
      <div className="py-4">
        <label htmlFor="search-student" className="block mb-2 font-medium">Cari Mahasiswa</label>
        <div className="relative">
          <input id="search-student" type="text" className="w-full border rounded-md p-2 mb-2" placeholder="Nama/NIM Mahasiswa..." value={searchStudentTerm} onChange={onSearchChange} autoComplete="off" />
          {studentSearchResults.length > 0 && !selectedStudent && (
            <ul className="absolute z-20 left-0 right-0 border rounded bg-white max-h-48 overflow-auto shadow-lg">
              {studentSearchResults.map((student) => (
                <li
                  key={student.id}
                  className="px-4 py-2 cursor-pointer hover:bg-primary1 hover:text-white flex items-center gap-2"
                  onClick={() => {
                    setSelectedStudent(student);
                    setSearchStudentTerm(student.name);
                  }}
                >
                  {student.identity_code ? (
                    <>
                      <span className="font-mono font-semibold text-sm bg-blue-50 text-blue-800 px-2 py-0.5 rounded border border-blue-100">
                        {student.identity_code}
                      </span>
                      <span className="text-gray-400">•</span>
                      <span>{student.name}</span>
                    </>
                  ) : (
                    <span>{student.name}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex justify-end mt-4 gap-2">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded-md">Kembali</button>
          <button onClick={onAdd} className="px-4 py-2 bg-primary1 text-white rounded-md" disabled={!selectedStudent}>Tambah</button>
        </div>
      </div>
    </Modal>
  );
}
