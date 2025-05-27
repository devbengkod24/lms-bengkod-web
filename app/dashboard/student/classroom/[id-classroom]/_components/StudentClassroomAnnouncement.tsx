const StudentClassroomAnnouncement = ({ announcement }) => {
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
            {/* <div className="flex flex-row text-sm text-[#888888] gap-4">
              <span className="flex flex-row gap-2">
                Oleh
                <span className="font-bold">Adhitya Nugraha S.Kom, M.CS</span>
              </span>
              <span>25 Februari 2025 13:45 WIB</span>
            </div> */}
          </div>
        ))}
      </div>
    </section>
  );
};

export default StudentClassroomAnnouncement;
