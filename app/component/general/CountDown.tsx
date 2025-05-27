import { CountdownProps } from "@/app/interface/Exam";
import { useEffect, useState } from "react";

export const CountdownTimer = ({
  datetime,
  durationMinutes,
}: CountdownProps) => {
  const [remainingTime, setRemainingTime] = useState<number>(0);

  const getParsedDate = (dateStr: string) => {
    if (!dateStr.includes("T")) {
      return new Date(dateStr.replace(" ", "T"));
    }
    return new Date(dateStr);
  };

  useEffect(() => {
    const startTime = getParsedDate(datetime).getTime();
    const durationMillis = durationMinutes * 60 * 1000;
    const target = startTime + durationMillis;

    const updateCountdown = () => {
      const now = new Date().getTime();
      const diff = Math.max(0, Math.floor((target - now) / 1000));
      setRemainingTime(diff);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [datetime, durationMinutes]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div>
      <p>
        <span>{Math.floor(remainingTime / 60)}</span>
        <span>m</span>
        <span>{` `}</span>
        {remainingTime % 60}
        <span>s</span>
      </p>
    </div>
  );
};
