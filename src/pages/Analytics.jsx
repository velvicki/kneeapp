import "./Analytics.css";
import Sidebar from "../pages/Sidebar";
import { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import "chart.js/auto";

export default function Analytics() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [dataSet, setDataSet] = useState({
    labels: [],
    knee: [],
    emg: [],
    leg: [],
    force: [],
  });

  const [fullscreenChart, setFullscreenChart] = useState(null);

  /* ------------------------------------------------
     Generate Fake Data
  ------------------------------------------------ */
  const generateFakeData = (start, end) => {
    let labels = [];
    let knee = [];
    let emg = [];
    let leg = [];
    let force = [];

    let current = new Date(start);
    const last = new Date(end);

    while (current <= last) {
      labels.push(current.toLocaleDateString());

      knee.push(40 + Math.random() * 70);
      emg.push(30 + Math.random() * 70);
      leg.push(50 + Math.random() * 80);
      force.push(10 + Math.random() * 40);

      current.setDate(current.getDate() + 1);
    }

    setDataSet({ labels, knee, emg, leg, force });
  };

  /* ------------------------------------------------
     Quick Filters
  ------------------------------------------------ */
  const last7Days = () => {
    const today = new Date();
    const past = new Date();
    past.setDate(today.getDate() - 6);

    setFromDate(past.toISOString().split("T")[0]);
    setToDate(today.toISOString().split("T")[0]);

    generateFakeData(past, today);
  };

  const last30Days = () => {
    const today = new Date();
    const past = new Date();
    past.setDate(today.getDate() - 29);

    setFromDate(past.toISOString().split("T")[0]);
    setToDate(today.toISOString().split("T")[0]);

    generateFakeData(past, today);
  };

  const applyFilter = () => {
    if (!fromDate || !toDate) return;
    generateFakeData(new Date(fromDate), new Date(toDate));
  };

  useEffect(() => {
    last7Days();
  }, []);

  /* ------------------------------------------------
     Chart Creator
  ------------------------------------------------ */
  const createChart = (label, data, color) => ({
    labels: dataSet.labels,
    datasets: [
      {
        label,
        data,
        borderColor: color,
        backgroundColor: color + "33",
        borderWidth: 2,
        tension: 0.4,
        fill: true,
      },
    ],
  });

  const chartOptions = {
    responsive: true,
    animation: false,
    plugins: {
      legend: { display: true },
    },
  };

  const charts = [
    { title: "Knee Movement (°)", data: dataSet.knee, color: "#0d9488" },
    { title: "Muscle Activity (%)", data: dataSet.emg, color: "#3b82f6" },
    { title: "Leg Bending (°)", data: dataSet.leg, color: "#f97316" },
    { title: "Force (N)", data: dataSet.force, color: "#9333ea" },
  ];

  return (
    <div className="dashboard-layout">
      <Sidebar isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <div className="dashboard-container">

          {/* TOP BAR */}
          <div className="topbar page-container">
            <button className="menu-btn" onClick={() => setSidebarOpen(true)}>☰</button>
            <h2>Analytics</h2>
          </div>

          {/* DATE FILTER */}
          <div className="filter-section page-container">
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} />
            <span>→</span>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} />
            <button onClick={applyFilter}>Apply</button>
          </div>

          {/* QUICK FILTERS */}
          <div className="quick-filters page-container">
            <button onClick={last7Days}>Last 7 Days</button>
            <button onClick={last30Days}>Last 30 Days</button>
          </div>

          {/* CHARTS GRID */}
          <div className="charts-grid page-container">
            {charts.map((chart, index) => (
              <div
                key={index}
                className="chart-card clickable"
                onClick={() => setFullscreenChart(chart)}
              >
                <Line
                  data={createChart(chart.title, chart.data, chart.color)}
                  options={chartOptions}
                />
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* FULLSCREEN MODAL */}
      {fullscreenChart && (
        <div className="fullscreen-overlay" onClick={() => setFullscreenChart(null)}>
          <div className="fullscreen-chart" onClick={(e) => e.stopPropagation()}>
            <button className="close-btn" onClick={() => setFullscreenChart(null)}>✖</button>
            <Line
              data={createChart(
                fullscreenChart.title,
                fullscreenChart.data,
                fullscreenChart.color
              )}
              options={{ ...chartOptions, maintainAspectRatio: false }}
            />
          </div>
        </div>
      )}
    </div>
  );
}