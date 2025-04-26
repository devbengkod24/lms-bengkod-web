import { CountdownTimer } from "../../general/CountDown";

export const FooterExam = ({
  isResult = false,
  handlePrevious = null,
  handleNext = null,
  setShowPopUp = null,
  pageParams = null,
  examContent = null,
}) => {
  return (
    <div
      className={`border-t p-4 flex items-center ${
        !isResult ? "justify-between" : "justify-center"
      }`}
    >
      {!isResult && (
        <button
          onClick={handlePrevious}
          className="flex justify-center items-center h-10 w-40 text-gray-600 hover:text-gray-900"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clip-path="url(#clip0_757_790)">
              <path
                d="M10.6667 3.33325V12.6666L3.33341 7.99992L10.6667 3.33325Z"
                fill="#888888"
              />
            </g>
            <defs>
              <clipPath id="clip0_757_790">
                <rect
                  width="16"
                  height="16"
                  fill="white"
                  transform="matrix(-1 0 0 1 16 0)"
                />
              </clipPath>
            </defs>
          </svg>
          Sebelumnya
        </button>
      )}
      <div className="font-medium">Ujian Akhir</div>

      {!isResult &&
        (examContent.exams.last_page != pageParams ? (
          <button
            onClick={handleNext}
            className="flex justify-center items-center h-10 w-40 text-gray-600 hover:text-gray-900"
          >
            Selanjutnya
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <g clip-path="url(#clip0_757_1029)">
                <path
                  d="M5.33325 3.33325V12.6666L12.6666 7.99992L5.33325 3.33325Z"
                  fill="#888888"
                />
              </g>
              <defs>
                <clipPath id="clip0_757_1029">
                  <rect width="16" height="16" fill="white" />
                </clipPath>
              </defs>
            </svg>
          </button>
        ) : (
          <button
            onClick={() => setShowPopUp(true)}
            className="flex justify-center items-center text-white h-10 w-40 rounded-[8px] bg-[#1e3a8a]"
          >
            Selesai
          </button>
        ))}
    </div>
  );
};
