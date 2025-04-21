"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import type { ApexOptions } from "apexcharts";

// Dynamically import ApexCharts to avoid SSR issues
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

// Define the props interface
interface AttendanceChartProps {
  // Data values
  data: number[];
  // Labels for each data segment
  labels: string[];
  // Colors for each segment
  colors?: string[];
  // Title to display in the center of the donut
  centerLabel?: string;
  // Value to display in the center of the donut (e.g., "50%")
  centerValue?: string;
  // Height of the chart
  height?: number;
  // Show the legend
  showLegend?: boolean;
  // Show the legend on selected place
  place?: string;
  // Custom class name
  className?: string;
}

export default function AttendanceChart({
  data,
  labels = ["complete", "incomplete"],
  colors = ["#1e3a8a", "#f59e0b"], // Default colors: blue, gold, red
  centerLabel = labels[0] || "",
  centerValue,
  height = 200,
  showLegend = true,
  place = "top",
  className = "",
}: AttendanceChartProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Calculate the value to display in the center if not provided
  const displayCenterValue = centerValue || `${data[0]}%`;

  // Chart options
  const options: ApexOptions = {
    chart: {
      type: "donut",
      height: height,
      fontFamily: "Inter, sans-serif",
    },
    colors: colors,
    labels: labels,
    legend: {
      show: false, // Disable the built-in ApexCharts legend
    },
    plotOptions: {
      pie: {
        donut: {
          size: "65%",
          labels: {
            show: true,
            name: {
              show: false,
            },
            value: {
              show: false,
              fontSize: `${Math.max(12, (height / 200) * 24)}px`,
              fontWeight: 600,
              formatter: (val) => val + "%",
            },
            total: {
              show: true,
              showAlways: true,
              label: centerLabel,
              fontSize: `${Math.max(10, (height / 200) * 16)}px`,
              fontWeight: 400,
              formatter: () => displayCenterValue,
            },
          },
        },
      },
    },
    dataLabels: {
      enabled: false,
    },
    responsive: [
      {
        breakpoint: 480,
        options: {
          chart: {
            height: 300,
          },
        },
      },
    ],
  };

  if (!mounted)
    return (
      <div className="h-[350px] flex items-center justify-center">
        Loading chart...
      </div>
    );

  if (place == "top") {
    return (
      <div
        className={`w-full max-w-md mx-auto bg-white rounded-lg shadow-sm  ${className}`}
      >
        <div className="p-6">
          {showLegend && (
            <div className="flex flex-wrap items-center justify-center gap-4 mb-4">
              {labels.map((label, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: colors[index] }}
                  ></div>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          )}
          {typeof window !== "undefined" && (
            <ReactApexChart
              options={options}
              series={data}
              type="donut"
              height={height}
            />
          )}
        </div>
      </div>
    );
  } else if (place == "right") {
    return (
      <div
        className={`relative w-full max-w-md mx-auto bg-white rounded-lg shadow-sm  ${className}`}
      >
        {showLegend && (
          <div className="flex flex-wrap items-center justify-center gap-4 mb-4">
            {labels.map((label, index) => (
              <div key={index} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ backgroundColor: colors[index] }}
                ></div>
                <span>{label}</span>
              </div>
            ))}
          </div>
        )}
        <div className="relative">
          <ReactApexChart
            options={options}
            series={data}
            type="donut"
            height={height}
          />
          <div
            className="absolute flex flex-col justify-center items-center"
            style={{
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)", // Centering
              fontSize: `${Math.max(10, (height / 200) * 30)}px`, // Dinamis
              fontWeight: 600,
            }}
          >
            <span>{displayCenterValue}</span>
          </div>
        </div>
      </div>
    );
  }
}
