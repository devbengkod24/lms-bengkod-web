import type { AssignmentStudent } from "../../types/assignmentGrading";

interface AssignmentTableProps {
  students: AssignmentStudent[];
  currentPage: number;
  itemsPerPage: number;
  handleDetailClick: (submissionId: number) => void;
}

function getStatusBadge(status: string | null) {
  if (!status || status === "NOT_SUBMITTED") {
    return <span className="text-gray-400">-</span>;
  }
  if (status === "PENDING_GRADING") {
    return (
      <span className="px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">
        Perlu Dinilai
      </span>
    );
  }
  if (status === "GRADED") {
    return (
      <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
        Selesai
      </span>
    );
  }
  if (status === "SUBMITTED") {
    return (
      <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
        Submitted
      </span>
    );
  }
  return <span className="text-gray-400">-</span>;
}

export function AssignmentTable({ students, currentPage, itemsPerPage, handleDetailClick }: AssignmentTableProps) {
  return (
    <div className="bg-white rounded-[12px] shadow-sm border border-gray-200 overflow-x-auto">
      <table className="w-full text-sm text-left rtl:text-right text-neutral3">
        <thead className="bg-[#F0F5FE] text-[#1E3A8A]">
          <tr>
            <th scope="col" className="px-6 py-4 font-semibold">No</th>
            <th scope="col" className="px-6 py-4 font-semibold">Nama Mahasiswa</th>
            <th scope="col" className="px-6 py-4 font-semibold">Status</th>
            <th scope="col" className="px-6 py-4 font-semibold">Tanggal Submit</th>
            <th scope="col" className="px-6 py-4 font-semibold">Nilai</th>
            <th scope="col" className="px-6 py-4 font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody>
          {students.length > 0 ? (
            students.map((sub, index) => (
              <tr key={sub.student_id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4 text-neutral2">
                  {(currentPage - 1) * itemsPerPage + index + 1}
                </td>
                <td className="px-6 py-4">
                  <div className="font-medium text-neutral1">{sub.student_name || "-"}</div>
                </td>
                <td className="px-6 py-4">
                  {getStatusBadge(sub.status)}
                </td>
                <td className="px-6 py-4 text-neutral2">
                  {(sub.updated_at || sub.submitted_at)
                    ? new Date(sub.updated_at || sub.submitted_at).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : "-"}
                </td>
                <td className="px-6 py-4">
                  {sub.total_score != null ? (
                    <span className="font-semibold text-neutral1">
                      {Number(sub.total_score)} / 100
                    </span>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="px-6 py-4">
                  {sub.id ? (
                    <button
                      onClick={() => handleDetailClick(sub.id)}
                      className="px-3 py-1.5 bg-primary1 text-white rounded-md text-sm hover:bg-primary2 transition-all"
                    >
                      Detail
                    </button>
                  ) : (
                    <span className="text-gray-400 text-sm">-</span>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={6} className="text-center py-8 text-neutral3">
                Belum ada data mahasiswa
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
