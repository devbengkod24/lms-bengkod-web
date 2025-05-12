// components/ScoreGauge.tsx
import React, { useState, useEffect } from "react";
import dynamic from "next/dynamic";

// Define the prop types
interface ScoreGaugeProps {
  score?: number;
  correct?: number;
  total?: number;
}

// Dynamically import ApexCharts to avoid SSR issues
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

const ScoreGauge: React.FC<ScoreGaugeProps> = ({
  score = 94,
  correct = 16,
  total = 20,
}) => {
  // State to handle client-side rendering
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const options: ApexCharts.ApexOptions = {
    chart: {
      type: "radialBar",
      height: 350,
      fontFamily: "Inter, sans-serif",
    },
    plotOptions: {
      radialBar: {
        hollow: {
          size: "70%",
        },
        track: {
          background: "#f2f2f2",
        },
        dataLabels: {
          name: {
            offsetY: 20,
            show: true,
            color: "#888",
            fontSize: "14px",
          },
          value: {
            color: "#1e3a8a",
            fontSize: "46px",
            fontWeight: "600",
            show: true,
            offsetY: -20,
          },
          total: {
            show: true,
            label: "Jawaban benar",
            color: "#888",
            fontSize: "14px",
            formatter: function () {
              return `${correct}/${total}`;
            },
          },
        },
      },
    },
    fill: {
      colors: ["#1e3a8a"],
    },
    labels: [""],
  };

  const series = [score];

  return (
    <>
      {mounted && (
        <Chart
          options={options}
          series={series}
          type="radialBar"
          height={350}
        />
      )}
    </>
  );
};

export default ScoreGauge;
