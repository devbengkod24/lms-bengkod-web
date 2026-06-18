const StudentClassroomAnnouncement = ({ announcement }) => {
  if (!announcement || announcement.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-10 text-center">
        <svg
          className="w-12 h-12 text-gray-300 mb-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
          />
        </svg>
        <p className="text-sm text-gray-400">Belum ada pengumuman</p>
      </div>
    );
  }

  return (
    <section>
      {/* List Pengumuman */}
      <div className="flex flex-col gap-2">
        {/* Pengumuman Item */}
        {announcement.map((item, index) => (
          <div key={index} className="flex flex-col gap-2 border-b p-4">
            <p className="text-[#1E3A8A] font-bold text-md">{item.title}</p>
            <p className="text-sm">
              {item.description.split(/(https?:\/\/[^\s]+)/g).map((part, idx) =>
                /^https?:\/\/[^\s]+$/.test(part) ? (
                  <a
                    key={idx}
                    href={part}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline break-all"
                  >
                    {part}
                  </a>
                ) : (
                  part
                )
              )}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

export default StudentClassroomAnnouncement;
