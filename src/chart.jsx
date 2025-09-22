import { ArcElement, Chart as ChartJS, Legend, Tooltip } from "chart.js";
import { Pie } from "react-chartjs-2";

ChartJS.register(ArcElement, Tooltip, Legend);

/* const options = {
  plugins: {
    legend: {
      position: "right", // Positions the legend on the left
      align: "start", // Aligns the legend items to the start (top)
    },
  },
}; */

const options = {
  plugins: {
    legend: {
      position: "right",
      labels: {
        generateLabels: (chart) => {
          const dataset = chart.data.datasets[0];
          return chart.data.labels.map((label, i) => {
            const value = dataset.data[i];
            return {
              text: `${label}: ${value}`, // 👈 show label + amount
              fillStyle: dataset.backgroundColor[i],
              strokeStyle: dataset.backgroundColor[i],
              hidden: false,
              index: i,
              width: "100px",
            };
          });
        },
      },
    },
  },
};

export default function CategoryPieChart({ categoriesSums }) {
  const data = {
    labels: Object.keys(categoriesSums),
    datasets: [
      {
        label: "Amount per Category",
        data: Object.values(categoriesSums),
        backgroundColor: [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
        ],
        hoverOffset: 8,
      },
    ],
  };

  return <Pie data={data} options={options} />;
}
