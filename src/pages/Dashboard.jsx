import "./Dashboard.css";
import Sidebar from "../pages/Sidebar";
import { useState, useEffect } from "react";

import { Line } from "react-chartjs-2";
import "chart.js/auto";

import { rtdb } from "../firebase";
import { ref, onValue } from "firebase/database";

import profilePic from "../assets/profile.jpg"; 

export default function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Live sensor data from ESP32
  const [sensorData, setSensorData] = useState({
    knee: 0,
    emg: 0,
    leg: 0,
    force: 0,
    hr: 0,
    spo2: 0,
  });

  // Alerts
  const [alerts, setAlerts] = useState([]);

  // Graph data
  const [graphData, setGraphData] = useState({
    labels: [],
    knee: [],
    emg: [],
    leg: [],
    force: [],
    hr: [],
    spo2: [],
  });

  // Your REAL ESP32-user UID
  const ESP32_UID = "dVqMm6AN7CNuwvdIeHfR7JanCup1";

  /* -------------------------------------------------
     1️⃣  READ REAL-TIME SENSOR DATA FROM RTDB
  ------------------------------------------------- */
  useEffect(() => {
    const path = `liveData/${ESP32_UID}`;
    console.log("Listening to:", path);

    const dataRef = ref(rtdb, path);

    const unsub = onValue(dataRef, (snap) => {
      if (!snap.exists()) {
        console.log("No live data");
        return;
      }

      const data = snap.val();
      console.log("LIVE DATA:", data);

      setSensorData(data);

      // Add to graphs
      setGraphData((prev) => ({
        labels: [...prev.labels, ""].slice(-20),
        knee: [...prev.knee, data.knee].slice(-20),
        emg: [...prev.emg, data.emg].slice(-20),
        leg: [...prev.leg, data.leg].slice(-20),
        force: [...prev.force, data.force].slice(-20),
        hr: [...prev.hr, data.hr].slice(-20),
        spo2: [...prev.spo2, data.spo2].slice(-20),
      }));

      // Alerts
      let tempAlerts = [];

      if (data.hr > 120 || data.hr < 50)
        tempAlerts.push("⚠️ Critical Heart Rate!");

      if (data.spo2 < 95)
        tempAlerts.push("⚠️ Low SpO₂ detected!");

      if (data.force > 40)
        tempAlerts.push("⚠️ High pressure on knee!");

      if (data.emg > 80)
        tempAlerts.push("⚠️ High muscle activity!");

      if (data.knee > 100)
        tempAlerts.push("⚠️ Excessive Knee Angle!");

      if (data.leg > 110)
        tempAlerts.push("⚠️ Excessive Leg Flexion!");

      setAlerts(tempAlerts);
    });

    return () => unsub();
  }, []);

  /* -------------------------------------------------
     2️⃣  CHART CREATOR
  ------------------------------------------------- */
  const createChart = (label, data, color) => ({
    labels: graphData.labels,
    datasets: [
      {
        label,
        data,
        borderColor: color,
        backgroundColor: color + "33",
        borderWidth: 2,
        tension: 0.3,
        fill: true,
      },
    ],
  });

  return (
    <div className="dashboard-layout">
      <Sidebar isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />

      <div className="dashboard-main">
        <div className="dashboard-container">

          {/* Top Bar */}
          <div className="topbar page-container">
            <button className="menu-btn" onClick={() => setSidebarOpen(true)}>☰</button>
            <h2 className="app-title">Knee Monitoring System</h2>

            <div className="profile-box">
              <img src={profilePic} className="profile-img" alt="profile" />
              <div>
                <h4 className="profile-name">Vignesh</h4>
                <p className="profile-role">Active User</p>
              </div>
            </div>
          </div>

          {/* MAIN CONTENT */}
          <div className="content-section page-container">

            {/* ALERTS */}
            {alerts.length > 0 && (
              <div className="alert-box">
                {alerts.map((a, i) => (
                  <div key={i} className="alert-item">{a}</div>
                ))}
              </div>
            )}

            {/* CARDS */}
            <div className="cards-grid">

              <div className={`card ${sensorData.knee > 100 ? "danger" : ""}`}>
                <h3>Knee Movement</h3>
                <p className="value-text">{sensorData.knee}°</p>
              </div>

              <div className={`card ${sensorData.emg > 80 ? "danger" : ""}`}>
                <h3>Muscle Activity</h3>
                <p className="value-text">{sensorData.emg}%</p>
              </div>

              <div className={`card ${sensorData.leg > 110 ? "danger" : ""}`}>
                <h3>Leg Bending</h3>
                <p className="value-text">{sensorData.leg}°</p>
              </div>

              <div className={`card ${sensorData.force > 40 ? "danger" : ""}`}>
                <h3>Force Sensor</h3>
                <p className="value-text">{sensorData.force} N</p>
              </div>

              
            </div>

            {/* REAL-TIME GRAPHS */}
            <h2 className="graph-title">Real-Time Trends</h2>

            <div className="charts-grid">
              <div className="chart-card"><Line data={createChart("Knee Movement (°)", graphData.knee, "#0d9488")} /></div>
              <div className="chart-card"><Line data={createChart("Muscle Activity (%)", graphData.emg, "#3b82f6")} /></div>
              <div className="chart-card"><Line data={createChart("Leg Bending (°)", graphData.leg, "#f97316")} /></div>
              <div className="chart-card"><Line data={createChart("Force (N)", graphData.force, "#9333ea")} /></div>
   
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
