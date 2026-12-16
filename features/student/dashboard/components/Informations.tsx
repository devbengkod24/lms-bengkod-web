interface InformationItem {
  id: number;
  classroom_id: number;
  title: string;
  description: string;
  created_at: string;
}

interface ClassroomOption {
  id: number;
  name: string;
}

interface InformationsProps {
  informations: InformationItem[];
  classrooms: ClassroomOption[];
}

const Informations = ({ informations, classrooms }: InformationsProps) => {
  const classroomMap = new Map(classrooms.map((c) => [c.id, c.name]));

  return (
    <section className="w-full rounded-xl border border-line bg-surface p-4">
      <h3 className="mb-3 inline-flex items-center gap-2 text-base font-semibold text-ink">
        <svg
          width="18"
          height="18"
          viewBox="0 0 18 18"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M6.96484 16.9641H2.96484C1.86026 16.9641 0.964837 16.0686 0.964844 14.9641L0.964921 2.9641C0.964928 1.85954 1.86036 0.964111 2.96492 0.964111H11.9651C13.0697 0.964111 13.9651 1.85954 13.9651 2.96411V6.96411M4.46516 4.96411H10.4652M4.46516 7.96411H10.4652M4.46516 10.9641H7.46516M9.96501 14.2066L14.2076 9.96399L17.0361 12.7924L12.7934 17.0351H9.96501V14.2066Z"
            stroke="currentColor"
            strokeWidth="1.66667"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Informasi Kelas
      </h3>
      <div className="space-y-2">
        {informations?.length ? (
          informations?.map((information, index) => {
            const classroomName = classroomMap.get(information.classroom_id) || `Kelas #${information.classroom_id}`;
            return (
              <div
                key={index}
                className="flex flex-col gap-2 rounded-lg border border-line bg-canvas p-3"
              >
                <div className="flex justify-between items-start gap-2">
                  <span className="text-xs text-blue1 font-medium px-2 py-1 bg-blue-50 rounded-md">
                    {classroomName}
                  </span>
                  <span className="text-xs text-gray-500 whitespace-nowrap">
                    {new Date(information.created_at).toLocaleDateString(
                      "id-ID",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      },
                    )}
                  </span>
                </div>
                <p className="font-semibold text-sm text-gray-800">
                  {information.title}
                </p>
                <p className="text-sm text-gray-600 leading-relaxed break-words">
                  {information.description
                    .split(/(\bhttps?:\/\/\S+\b|\bwww\.\S+\b)/)
                    .map((part, i) => {
                      if (/^(https?:\/\/|www\.)\S+$/.test(part)) {
                        const url = part.startsWith("www.")
                          ? `https://${part}`
                          : part;
                        return (
                          <a
                            key={i}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-xs hover:underline inline-flex items-center gap-1 break-all"
                          >
                            {part}
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M10 6H6C4.89543 6 4 6.89543 4 8V18C4 19.1046 4.89543 20 6 20H16C17.1046 20 18 19.1046 18 18V14M14 4H20M20 4V10M20 4L10 14"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </a>
                        );
                      }
                      return part;
                    })}
                </p>
              </div>
            );
          })
        ) : (
          <p className="text-sm text-muted-foreground">Belum ada informasi kelas.</p>
        )}
      </div>
    </section>
  );
};
export default Informations;
