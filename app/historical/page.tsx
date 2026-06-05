
"use client";

import { useEffect, useMemo, useState } from "react";
import Navbar from "@/components/Navbar";
import { database } from "../../lib/firebase";
import { ref, onValue } from "firebase/database";
import { remove, get } from "firebase/database";

// Import Recharts components
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type SensorData = {
  temperature: number;
  humidity: number;
  heat: number;
  ammonia: number;
  time?: string;
  date?: string;
};  

export default function HistoricalPage() {
  const [records, setRecords] = useState<SensorData[]>([]);
  const [filtered, setFiltered] = useState<SensorData[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState("temperature");

  // Set default date to today on mount
  useEffect(() => {
    setSelectedDate(new Date().toISOString().split("T")[0]);
  }, []);

// Fetch data from Firebase
useEffect(() => {
  const sensorRef = ref(database, "/sensorsLogs");

  return onValue(sensorRef, (snapshot) => {
    const data = snapshot.val();

    if (!data) {
      setRecords([]);
      setLoading(false);
      return;
    }

    const loaded: SensorData[] = Object.values(data)
      .filter((item: any) => item)
      .map((item: any) => ({
        temperature: Number(item.temperature ?? 0),
        humidity: Number(item.humidity ?? 0),
        heat: Number(item.heat ?? 0),
        ammonia: Number(item.ammonia ?? 0),
        time: item.time ?? "00:00:00",
        date: item.date ?? "",
      }));

    const sorted = loaded.sort((a, b) =>
      (b.time || "").localeCompare(a.time || "")
    );

    setRecords(sorted);
    setLoading(false);
  });
}, []);

  // Filter data when date changes
  useEffect(() => {
    if (!selectedDate) return;
    setFiltered(records.filter((r) => r.date === selectedDate));
  }, [selectedDate, records]);

  // Prepare data for charts (Sorted Chronologically: Oldest to Newest)
const chartData = useMemo(() => {
  return [...filtered]
    .filter((item) => item?.time)
    .sort((a, b) =>
      (a.time || "").localeCompare(b.time || "")
    );
}, [filtered]);

  const deleteByDate = async () => {
    if (!selectedDate) return alert("No date selected");

    const confirmDelete = confirm(
      `Are you sure you want to delete all records for ${selectedDate}?`
    );

    if (!confirmDelete) return;

    const sensorRef = ref(database, "/sensorsLogs");

    const snapshot = await get(sensorRef);
    const data = snapshot.val();

    if (!data) return alert("No data found");

    let deletedCount = 0;

    Object.entries(data).forEach(([key, value]: any) => {
      if (value.date === selectedDate) {
        remove(ref(database, `/sensorsLogs/${key}`));
        deletedCount++;
      }
    });

    alert(`Deleted ${deletedCount} records for ${selectedDate}`);
  };

  const exportCSV = () => {
    if (!filtered.length) return alert("No data to export");

    const headers = ["Date", "Time", "Temp", "Humidity", "Heat", "Ammonia"];

    const rows = filtered.map((r) => [
      r.date,
      r.time,
      r.temperature,
      r.humidity,
      r.heat,
      r.ammonia,
    ]);

    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `sensor-${selectedDate}.csv`;
    a.click();
  };

  // Custom Tooltip Component
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="customTooltip">
          <p className="tooltipTime">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.name}: {entry.value}
              {entry.name === "Ammonia" ? " ppm" : entry.name === "Humidity" ? "%" : "°C"}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="page">
      <Navbar />

      <div className="container">
        {/* HERO HEADER */}
        <div className="hero">
          <div className="heroGradient"></div>
          <div className="heroInfo">
            <div className="pageTitle">
              <div className="titleIcon">📊</div>
              <h1>Sensor History</h1>
            </div>
            <p className="heroSubtitle">Complete environmental monitoring dashboard</p>
          </div>
          
          <div className="controlsPanel">
            <div className="datePicker">
              <label htmlFor="dateInput">📅 Select Date</label>
              <input
                id="dateInput"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
            <button onClick={exportCSV} className="exportBtn">
              <span>⬇</span> Export CSV
            </button>

            <button onClick={deleteByDate} className="deleteBtn">
              🗑 Delete Date Data
            </button>
          </div>
        </div>

        {/* CHARTS SECTION */}
        <div className="dataSection">
          <div className="sectionHeader">
            <h2>📈 Historical Trends</h2>
            <div className="recordCount">
              {loading ? "Loading..." : `${chartData.length} records`}
            </div>
          </div>
        
        <div className="tabNav">
  <button
    className={selectedTab === "temperature" ? "activeTab" : ""}
    onClick={() => setSelectedTab("temperature")}
  >
    🌡 Temperature
  </button>

  <button
    className={selectedTab === "humidity" ? "activeTab" : ""}
    onClick={() => setSelectedTab("humidity")}
  >
    💧 Humidity
  </button>

  <button
    className={selectedTab === "heat" ? "activeTab" : ""}
    onClick={() => setSelectedTab("heat")}
  >
    🔥 Heat
  </button>

  <button
    className={selectedTab === "ammonia" ? "activeTab" : ""}
    onClick={() => setSelectedTab("ammonia")}
  >
    ☠️ Ammonia
  </button>
</div>

          {loading ? (
            <div className="loadingState">
              <div className="loadingSpinner"></div>
              <p>Fetching sensor data...</p>
            </div>
          ) : chartData.length === 0 ? (
            <div className="emptyState">
              <div className="emptyIcon">📊</div>
              <p>No data found for selected date</p>
              <p className="emptySubtext">Try selecting a different date</p>
            </div>
          ) : (
           <div className="chartsGrid">
  {selectedTab === "temperature" && (
    <div className="chartCard">
      <h3>Temperature</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis unit="°C" />
          <Tooltip />
          <Line type="monotone" dataKey="temperature" stroke="#ef4444" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )}

  {selectedTab === "humidity" && (
    <div className="chartCard">
      <h3>Humidity</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis unit="%" />
          <Tooltip />
          <Line type="monotone" dataKey="humidity" stroke="#3b82f6" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )}

  {selectedTab === "heat" && (
    <div className="chartCard">
      <h3>Heat</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis unit="°C" />
          <Tooltip />
          <Line type="monotone" dataKey="heat" stroke="#f97316" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )}

  {selectedTab === "ammonia" && (
    <div className="chartCard">
      <h3>Ammonia</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis unit="ppm" />
          <Tooltip />
          <Line type="monotone" dataKey="ammonia" stroke="#8b5cf6" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )}
</div>
          )}
        </div>
      </div>

      <style jsx>{`
        .tabNav {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
          flex-wrap: wrap;
        }

        .tabNav button {
          padding: 10px 18px;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 700;
          background: #e5e7eb;
          transition: 0.3s;
        }

        .tabNav button:hover {
          transform: translateY(-2px);
        }

        .activeTab {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          box-shadow: 0 10px 20px rgba(16, 185, 129, 0.3);
        }
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          padding: 0;
          overflow-x: hidden;
        }

        .page {
          min-height: 100vh;
          padding-top: 80px;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: 
            linear-gradient(135deg, #10b981 0%, #059669 25%, #047857 50%, #065f46 75%, #064e3b 100%);
          background-attachment: fixed;
          overflow-x: hidden;
          position: relative;
        }

        .page::before {
          content: '';
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: 
            radial-gradient(circle at 20% 20%, rgba(16, 185, 129, 0.4) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(5, 150, 105, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 40% 60%, rgba(34, 197, 94, 0.2) 0%, transparent 50%);
          pointer-events: none;
          z-index: 0;
        }

        .container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 20px 40px 20px;
          position: relative;
          z-index: 1;
        }

        .hero {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(30px);
          border-radius: 24px;
          padding: 32px;
          margin-bottom: 32px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.6);
        }

        .heroGradient {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.1));
          border-radius: 24px;
          z-index: 0;
          pointer-events: none;
        }

        .heroInfo {
          position: relative;
          z-index: 1;
        }

        .pageTitle {
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 8px;
        }

        .titleIcon {
          font-size: 32px;
        }

        h1 {
          font-size: 36px;
          font-weight: 900;
          background: linear-gradient(135deg, #064e3b, #047857, #059669);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin: 0;
          letter-spacing: -0.02em;
        }

        .heroSubtitle {
          color: #6b7280;
          font-size: 18px;
          margin: 0 0 32px 0;
          font-weight: 500;
        }

        .controlsPanel {
          display: flex;
          gap: 16px;
          align-items: end;
          flex-wrap: wrap;
          position: relative;
          z-index: 1;
        }

        .datePicker {
          display: flex;
          flex-direction: column;
          gap: 6px;
          min-width: 220px;
        }

        .datePicker label {
          font-weight: 600;
          color: #374151;
          font-size: 14px;
        }

        .datePicker input {
          padding: 12px 16px;
          border: 2px solid #d1d5db;
          border-radius: 16px;
          font-size: 16px;
          background: white;
          transition: all 0.3s ease;
          width: 100%;
          max-width: 220px;
          cursor: pointer;
        }

        .datePicker input:focus {
          outline: none;
          border-color: #10b981;
          box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.2);
          transform: translateY(-1px);
        }

        .exportBtn {
          background: linear-gradient(135deg, #10b981 0%, #059669 50%, #047857 100%);
          color: white;
          padding: 14px 24px;
          border-radius: 16px;
          border: none;
          font-weight: 700;
          font-size: 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 10px 25px rgba(16, 185, 129, 0.4);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          flex-shrink: 0;
        }

        .exportBtn::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
          transition: left 0.5s;
        }

        .exportBtn:hover::before {
          left: 100%;
        }

        .exportBtn:hover {
          transform: translateY(-3px);
          box-shadow: 0 20px 40px rgba(16, 185, 129, 0.6);
        }

        .deleteBtn {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          padding: 14px 24px;
          border-radius: 16px;
          border: none;
          font-weight: 700;
          font-size: 16px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          box-shadow: 0 10px 25px rgba(239, 68, 68, 0.4);
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          flex-shrink: 0;
        }

                .deleteBtn::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255,255,255,0.3),
            transparent
          );
          transition: left 0.5s;
        }

        .deleteBtn:hover::before {
          left: 100%;
        }

        .deleteBtn:hover {
          transform: translateY(-3px);
          box-shadow: 0 20px 40px rgba(239, 68, 68, 0.6);
        }

        .dataSection {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(30px);
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.2);
          border: 1px solid rgba(255, 255, 255, 0.6);
        }

        .sectionHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
          flex-wrap: wrap;
          gap: 12px;
        }

        .sectionHeader h2 {
          margin: 0;
          font-size: 28px;
          font-weight: 800;
          color: #064e3b;
        }

        .recordCount {
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          padding: 10px 18px;
          border-radius: 999px;
          font-weight: 700;
          font-size: 14px;
          box-shadow: 0 8px 20px rgba(16, 185, 129, 0.3);
        }

        .loadingState,
        .emptyState {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 350px;
          text-align: center;
        }

        .loadingSpinner {
          width: 60px;
          height: 60px;
          border: 5px solid #d1fae5;
          border-top: 5px solid #10b981;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 20px;
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        .emptyIcon {
          font-size: 72px;
          margin-bottom: 16px;
        }

        .emptyState p {
          margin: 4px 0;
          color: #374151;
          font-size: 18px;
        }

        .emptySubtext {
          color: #9ca3af !important;
          font-size: 15px !important;
        }

        .chartsGrid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
          gap: 24px;
        }

        .chartCard {
          background: white;
          border-radius: 20px;
          padding: 24px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.08);
          border: 1px solid #e5e7eb;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .chartCard::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 5px;
          background: linear-gradient(
            90deg,
            #10b981,
            #059669,
            #047857
          );
        }

        .chartCard:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 45px rgba(0,0,0,0.12);
        }

        .chartHeader {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .chartIcon {
          font-size: 24px;
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ecfdf5;
          border-radius: 12px;
        }

        .chartHeader h3 {
          margin: 0;
          color: #064e3b;
          font-size: 20px;
          font-weight: 700;
        }

        .chartContainer {
          width: 100%;
          height: 250px;
        }

        .customTooltip {
          background: rgba(255,255,255,0.98);
          border-radius: 12px;
          padding: 12px 16px;
          border: 1px solid #e5e7eb;
          box-shadow: 0 8px 25px rgba(0,0,0,0.12);
        }

        .tooltipTime {
          font-weight: 700;
          color: #064e3b;
          margin-bottom: 8px;
        }

        @media (max-width: 1024px) {
          .chartsGrid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .container {
            padding: 0 12px 30px;
          }

          .hero,
          .dataSection {
            padding: 20px;
          }

          h1 {
            font-size: 28px;
          }

          .heroSubtitle {
            font-size: 15px;
          }

          .controlsPanel {
            flex-direction: column;
            align-items: stretch;
          }

          .datePicker {
            width: 100%;
          }

          .datePicker input {
            max-width: 100%;
          }

          .exportBtn,
          .deleteBtn {
            width: 100%;
            justify-content: center;
          }

          .chartsGrid {
            grid-template-columns: 1fr;
            gap: 18px;
          }

          .chartCard {
            padding: 18px;
          }

          .sectionHeader {
            flex-direction: column;
            align-items: flex-start;
          }
        }

        @media (max-width: 480px) {
          .pageTitle {
            flex-direction: column;
            align-items: flex-start;
          }

          .titleIcon {
            font-size: 28px;
          }

          h1 {
            font-size: 24px;
          }

          .chartHeader h3 {
            font-size: 18px;
          }
        }
      `}</style>
    </div>
  );
}