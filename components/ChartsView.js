"use client";

import { Bar } from "react-chartjs-2";
import "chart.js/auto";

export default function ChartsView({ data }) {
  const labels = data.map(d => d.project);
  const segments = data.map(d => d.completed);

  return (
    <div className="chart">
      <Bar
        data={{
          labels,
          datasets: [
            {
              label: "Completed Segments",
              data: segments
            }
          ]
        }}
      />
    </div>
  );
}
