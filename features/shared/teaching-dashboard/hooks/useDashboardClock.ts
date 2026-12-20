import { useEffect, useState } from "react";

const DAYS_ID = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function getGreeting(h: number) {
  if (h >= 4 && h < 11) return "Selamat Pagi";
  if (h >= 11 && h < 15) return "Selamat Siang";
  if (h >= 15 && h < 18) return "Selamat Sore";
  return "Selamat Malam";
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function useDashboardClock() {
  const [clock, setClock] = useState({ time: "00:00", date: "—", greeting: "Selamat Datang" });
  useEffect(() => {
    function tick() {
      const now = new Date();
      const h = now.getHours();
      setClock({
        time: `${pad(h)}:${pad(now.getMinutes())}`,
        date: `${DAYS_ID[now.getDay()]}, ${now.getDate()} ${MONTHS_ID[now.getMonth()]} ${now.getFullYear()}`,
        greeting: getGreeting(h),
      });
    }
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);
  return clock;
}
