"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { database } from "../../lib/firebase";
import { ref, onValue } from "firebase/database";
import { remove, get, child } from "firebase/database";

type SensorData = {
  temperature: number;
  humidity: number;
  heat_index: number;
  nh3: number;
  time: string;
  date: string;
};

export default function HistoricalPage() {
  const [records, setRecords] = useState<SensorData[]>([]);
  const [filtered, setFiltered] = useState<SensorData[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSelectedDate(new Date().toISOString().split("T")[0]);
  }, []);

  useEffect(() => {
    const sensorRef = ref(database, "/sensorsLogs");

    return onValue(sensorRef, (snapshot) => {
      const data = snapshot.val();

      if (!data) {
        setRecords([]);
        setLoading(false);
        return;
      }

      const loaded: SensorData[] = Object.values(data);
      const sorted = loaded.sort((a, b) => (a.time < b.time ? 1 : -1));

      setRecords(sorted);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!selectedDate) return;
    setFiltered(records.filter((r) => r.date === selectedDate));
  }, [selectedDate, records]);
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
      r.heat_index,
      r.nh3,
    ]);

    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `sensor-${selectedDate}.csv`;
    a.click();
  };

  const getAmmoniaStatus = (ammonia: number) => {
    if (ammonia > 10) return { text: "DANGER", color: "#ef4444" };
    if (ammonia > 6) return { text: "WARNING", color: "#f59e0b" };
    return { text: "SAFE", color: "#10b981" };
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

        {/* DATA TABLE */}
        <div className="dataSection">
          <div className="sectionHeader">
            <h2>📈 Historical Readings</h2>
            <div className="recordCount">
              {loading ? "Loading..." : `${filtered.length} records`}
            </div>
          </div>

          {loading ? (
            <div className="loadingState">
              <div className="loadingSpinner"></div>
              <p>Fetching sensor data...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="emptyState">
              <div className="emptyIcon">📊</div>
              <p>No data found for selected date</p>
              <p className="emptySubtext">Try selecting a different date</p>
            </div>
          ) : (
            <div className="recordsGrid">
              {filtered.map((r, i) => {
                const status = getAmmoniaStatus(r.nh3);
                return (
                  <div key={i} className="recordCard">
                    <div className="recordHeader">
                      <div className="recordNumber">#{i + 1}</div>
                      <div className="recordTime">{r.time}</div>
                    </div>
                    
                    <div className="metricsGrid">
                      <div className="metric">
                        <div className="metricIcon">🌡️</div>
                        <div className="metricValue">{r.temperature}°C</div>
                        <div className="metricLabel">Temperature</div>
                      </div>
                      
                      <div className="metric">
                        <div className="metricIcon">💧</div>
                        <div className="metricValue">{r.humidity}%</div>
                        <div className="metricLabel">Humidity</div>
                      </div>
                      
                      <div className="metric">
                        <div className="metricIcon">🔥</div>
                        <div className="metricValue">{r.heat_index}°C</div>
                        <div className="metricLabel">Heat</div>
                      </div>
                      
                      <div className="metric ammoniaMetric">
                        <div className="metricIcon">☠️</div>
                        <div className="metricValue">{r.nh3} ppm</div>
                        <div className="metricLabel">Ammonia</div>
                        <span 
                          className="statusTag"
                          style={{ 
                            backgroundColor: status.color,
                            color: status.text === "DANGER" ? "white" : "#1f2937"
                          }}
                        >
                          {status.text}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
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
          /* 🟢 GREEN THEMED BACKGROUND */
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
          /* 🟢 GREEN RADIAL OVERLAYS */
          background: 
            radial-gradient(circle at 20% 20%, rgba(16, 185, 129, 0.4) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(5, 150, 105, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 40% 60%, rgba(34, 197, 94, 0.2) 0%, transparent 50%);
          pointer-events: none;
          z-index: 0;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 20px;
          position: relative;
          z-index: 1;
        }

        /* HERO HEADER - WHITE GLASS */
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
          /* 🟢 SUBTLE GREEN GLOW */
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
          /* 🟢 DARK GREEN GRADIENT TEXT */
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
          /* 🟢 VIBRANT GREEN BUTTON */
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

        /* DATA SECTION - WHITE GLASS */
        .dataSection {
          background: rgba(255, 255, 255, 0.97);
          backdrop-filter: blur(30px);
          border-radius: 24px;
          padding: 32px;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          border: 1px solid rgba(255, 255, 255, 0.8);
        }

        .sectionHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 28px;
          flex-wrap: wrap;
          gap: 16px;
        }

        .sectionHeader h2 {
          font-size: 28px;
          font-weight: 900;
          /* 🟢 GREEN TEXT */
          background: linear-gradient(135deg, #064e3b, #047857);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin: 0;
          flex-shrink: 0;
        }

        .recordCount {
          /* 🟢 GREEN BADGE */
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          padding: 8px 20px;
          border-radius: 20px;
          font-weight: 700;
          font-size: 16px;
          flex-shrink: 0;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
        }

        /* RECORDS GRID */
        .recordsGrid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 20px;
        }

        .recordCard {
          background: rgba(255, 255, 255, 0.9);
          padding: 24px;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.9);
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .recordCard:hover {
          transform: translateY(-8px);
          box-shadow: 0 25px 50px rgba(16, 185, 129, 0.2);
          border-color: rgba(16, 185, 129, 0.3);
        }

        .recordHeader {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 2px solid rgba(16, 185, 129, 0.2);
        }

        .recordNumber {
          /* 🟢 NUMBER BADGE */
          background: linear-gradient(135deg, #10b981, #059669);
          color: white;
          padding: 8px 16px;
          border-radius: 16px;
          font-weight: 800;
          font-size: 14px;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
        }

        .recordTime {
          font-weight: 700;
          color: #1e293b;
          font-size: 16px;
        }

        .metricsGrid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }

        .metric {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 16px 12px;
          border-radius: 16px;
          background: rgba(255, 255, 255, 0.7);
          transition: all 0.3s ease;
          border: 1px solid rgba(255, 255, 255, 0.5);
          backdrop-filter: blur(10px);
        }

        .metric:hover {
          background: rgba(255, 255, 255, 0.95);
          transform: scale(1.05);
          box-shadow: 0 8px 25px rgba(16, 185, 129, 0.2);
          border-color: rgba(16, 185, 129, 0.3);
        }

        .metricIcon {
          font-size: 24px;
          margin-bottom: 8px;
        }

        .metricValue {
          font-size: 24px;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 4px;
        }

        .metricLabel {
          color: #374151;
          font-size: 14px;
          font-weight: 600;
        }

        .ammoniaMetric {
          position: relative;
        }

        .statusTag {
          position: absolute;
          top: -8px;
          right: -8px;
          padding: 4px 12px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 800;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }

        /* EMPTY & LOADING STATES */
        .loadingState, .emptyState {
          text-align: center;
          padding: 60px 20px;
          color: #374151;
        }

        .loadingSpinner {
          width: 60px;
          height: 60px;
          /* 🟢 GREEN SPINNER */
          border: 4px solid rgba(16, 185, 129, 0.3);
          border-top: 4px solid #10b981;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 24px;
        }

        .emptyIcon {
          font-size: 64px;
          margin-bottom: 20px;
          opacity: 0.6;
        }

        /* RESPONSIVE */
        @media (max-width: 768px) {
          .hero {
            padding: 24px;
            margin-bottom: 24px;
          }

          h1 {
            font-size: 28px;
          }

          .controlsPanel {
            flex-direction: column;
            align-items: stretch;
            gap: 12px;
          }

          .datePicker {
            min-width: auto;
          }

          .datePicker input {
            max-width: none;
          }

          .recordsGrid {
            grid-template-columns: 1fr;
            gap: 16px;
          }

          .metricsGrid {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .sectionHeader {
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
          }

          .container {
            padding: 0 16px;
          }
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @keyframes slideInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes slideInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}