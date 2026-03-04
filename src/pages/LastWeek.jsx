import "./LastWeek.css";
import Sidebar from "../pages/Sidebar";
import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";

import { Line } from "react-chartjs-2";
import { Chart as ChartJS } from "chart.js/auto";

export default function LastWeek() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const userId = auth.currentUser?.uid;

  const fetchLastWeekData = async () => {
    if (!userId) return;
    setLoading(true);

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const q = query(
      collection(db, "sensorData"),
      where("userId", "==", userId),
      where("timestamp", ">=", weekAgo),
      orderBy("timestamp", "asc")
    );

    const snap = await getDocs(q);
    const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setData(list);
    setLoading(false);
  };

  useEffect(() => {
    fetchLastWeekData();
  }, []);

  const toLabels = () =>
    data.map((d) =>
      d.timestamp?.toDate()?.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      })
    );

  // Chart generator
  const chartData = (field, label, color) => ({
    labels: toLabels(),
    datasets: [
      {
        label,
        data: data.map((d) => d[field]),
        borderColor: color,
        borderWidth: 2,
        tension: 0.3,
      },
    ],
  });

  return (
    <div className="dashboard-layout">
      <Sidebar isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <div className="page-container">
          <div className="topbar">
            <button className="menu-btn" onClick={() => setSidebarOpen(true)}>
              ☰
            </button>
            <h2>Last Week Sensor Data</h2>
          </div>

          {loading ? (
            <p className="loading">Loading past week data...</p>
          ) : data.length === 0 ? (
            <p className="loading">No data available for last 7 days.</p>
          ) : (
            <div className="charts-grid">
              <div className="chart-card">
                <Line data={chartData("kneeAngle", "Knee Movement", "#1e744f")} />
              </div>

              <div className="chart-card">
                <Line data={chartData("muscleActivity", "Muscle Activity (EMG)", "#2196f3")} />
              </div>

              <div className="chart-card">
                <Line data={chartData("legBend", "Leg Bending Angle", "#ff9800")} />
              </div>

              <div className="chart-card">
                <Line data={chartData("force", "Force Sensor", "#9c27b0")} />
              </div>

              <div className="chart-card">
                <Line data={chartData("heartRate", "Heart Rate", "#f44336")} />
              </div>

              <div className="chart-card">
                <Line data={chartData("spo2", "SpO₂", "#00bfa5")} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
