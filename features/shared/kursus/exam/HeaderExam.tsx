import { CountdownTimer } from "@/features/shared/components/CountDown";

export const HeaderExam = ({
  isResult = false,
  examTitle = null,
  examStartTime = null,
  examDuration = null,
}) => {
  return (
    <div className="border-b">
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <h3 className="font-medium">{examTitle}</h3>
        </div>
        {!isResult && (
          <div className="text-blue-800 font-bold text-xl">
            <CountdownTimer
              datetime={examStartTime}
              durationMinutes={examDuration}
            />
          </div>
        )}
      </div>
    </div>
  );
};
