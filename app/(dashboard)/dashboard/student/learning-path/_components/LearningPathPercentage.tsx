import AttendanceChart from "@/features/shared/components/AttendanceChart";

const LearningPathPercentage = () => {
  const topicData = {
    data: [50, 30, 10, 10],
    labels: ["Code", "Data", "Jaringan", "Desain"],
    colors: ["#1E3A8A", "#566BA7", "#8F9CC4", "#C7CEE2"],
  };

  return (
    <div className="lg:col-span-2 lg:order-2 mb-4 lg:mb-0">
      <div>
        <h3 className="inline-flex gap-1 md:gap-2 bg-blue1 text-white items-center py-1 px-3 md:px-6 text-md md:text-base rounded-t-[8px]">
          <svg
            className="w-4 h-4 md:w-[18px] md:h-[18px]"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M6.96484 16.9641H2.96484C1.86026 16.9641 0.964837 16.0686 0.964844 14.9641L0.964921 2.9641C0.964928 1.85954 1.86036 0.964111 2.96492 0.964111H11.9651C13.0697 0.964111 13.9651 1.85954 13.9651 2.96411V6.96411M4.46516 4.96411H10.4652M4.46516 7.96411H10.4652M4.46516 10.9641H7.46516M9.96501 14.2066L14.2076 9.96399L17.0361 12.7924L12.7934 17.0351H9.96501V14.2066Z"
              stroke="white"
              strokeWidth="1.66667"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Topik
        </h3>
        <div className="p-2 border rounded-b-[12px] rounded-tr-[12px]">
          <AttendanceChart
            data={topicData.data}
            labels={topicData.labels}
            colors={topicData.colors}
            place="right"
          />
        </div>
      </div>
    </div>
  );
};
export default LearningPathPercentage;
