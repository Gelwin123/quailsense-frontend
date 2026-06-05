"use client";

import { useEffect, useState } from "react";
import { Sparklines, SparklinesLine } from "react-sparklines";
import Navbar from "@/components/Navbar";
import {
  Thermometer,
  Droplets,
  Wind,
  AlertTriangle,
  TrendingUp,
  Activity,
} from "lucide-react";

import { database } from "../../lib/firebase";
import { ref, onValue } from "firebase/database";

type SensorKey = "temperature" | "humidity" | "heat" | "ammonia";

interface GaugeProps {
  value: number;
  max?: number;
  label: string;
  unit: string;
  color: string;
  trend?: "up" | "down" | "stable";
  isMobile?: boolean;
}

const ModernGauge = ({
  value,
  max = 100,
  label,
  unit,
  color,
  trend = "stable",
  isMobile = false,
}: GaugeProps) => {
  const size = isMobile ? 120 : 180; // Smaller on mobile
  const stroke = isMobile ? 8 : 14;
  const radius = (size - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const center = size / 2;
  
  const arcFraction = 0.65;
  const visibleLength = circumference * arcFraction;
  const progress = Math.max(0, Math.min(value / max, 1));
  const dashOffset = visibleLength - progress * visibleLength;
  const rotation = 180;

  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: size * (isMobile ? 0.65 : 0.8),
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        margin: "0 auto",
        gap: isMobile ? "2px" : "6px",
      }}
    >
      <svg 
        width={size} 
        height={size * (isMobile ? 0.55 : 0.65)} 
        className="gauge-svg" 
        viewBox={`0 0 ${size} ${size * (isMobile ? 0.55 : 0.65)}`}
        style={{ maxWidth: "100%", height: "auto" }}
      >
        <defs>
          <linearGradient id="trackGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e0e7ff" />
            <stop offset="100%" stopColor="#c7d2fe" />
          </linearGradient>
          <linearGradient id={`progress-${label}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} />
            <stop offset="70%" stopColor={`${color}dd`} />
            <stop offset="100%" stopColor={`${color}aa`} />
          </linearGradient>
          <filter id="glow">
            <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor={color} floodOpacity="0.4" />
            <feDropShadow dx="0" dy="0" stdDeviation="8" floodColor={color} floodOpacity="0.2" />
          </filter>
        </defs>
        
        {/* Background track */}
        <g transform={`rotate(${rotation} ${center} ${center}) translate(0 -${center * 0.3})`}>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="url(#trackGradient)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${visibleLength} ${circumference}`}
            opacity="0.6"
          />
        </g>

        {/* Progress arc */}
        <g transform={`rotate(${rotation} ${center} ${center}) translate(0 -${center * 0.3})`}>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={`url(#progress-${label})`}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${visibleLength} ${circumference}`}
            strokeDashoffset={dashOffset}
            filter="url(#glow}"
            style={{ 
              transition: "all 1s cubic-bezier(0.4, 0, 0.2, 1)",
            }}
          />
        </g>

        {/* Trend indicator - Adjusted position for mobile */}
        <g transform={`translate(${center + (isMobile ? 18 : 35)}, ${size * (isMobile ? 0.32 : 0.42)})`}>
          <circle
            cx="0" cy="0" r={isMobile ? "8" : "14"}
            fill={trend === "up" ? "#10b981" : trend === "down" ? "#ef4444" : "#94a3b8"}
            stroke="white"
            strokeWidth="1.5"
          />
          {trend === "up" && (
            <path d="M 2 6 L 6 2 M 6 2 L 10 6" stroke="white" strokeWidth={isMobile ? "1" : "1.8"} strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          )}
          {trend === "down" && (
            <path d="M 2 2 L 6 6 M 6 6 L 10 2" stroke="white" strokeWidth={isMobile ? "1" : "1.8"} strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          )}
          {trend === "stable" && (
            <circle cx={isMobile ? "5" : "9"} cy={isMobile ? "5" : "9"} r={isMobile ? "1.5" : "2.5"} fill="white"/>
          )}
        </g>
      </svg>

      {/* Center digital display - Compact for mobile */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: isMobile ? "2px" : "6px",
          background: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(20px)",
          borderRadius: isMobile ? "8px" : "14px",
          border: "1px solid rgba(255,255,255,0.8)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
          padding: isMobile ? "4px 8px" : "8px 12px",
          fontFamily: "'Inter', sans-serif",
          minWidth: isMobile ? "65px" : "100px",
          maxWidth: "100%",
        }}
      >
        <div 
          style={{ 
            fontSize: isMobile ? "14px" : "20px", 
            fontWeight: "900", 
            background: `linear-gradient(135deg, ${color}, ${color}cc)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            lineHeight: 1 
          }}
        >
          {Math.round(value * 10) / 10}
        </div>
        <div 
          style={{ 
            fontSize: isMobile ? "12px" : "18px", 
            fontWeight: "800", 
            color: `${color}cc`,
            lineHeight: 1,
            whiteSpace: "nowrap"
          }}
        >
          {unit}
        </div>
      </div>
    </div>
  );
};

export default function DashboardPage() {
  const MAX = 12;

  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [data, setData] = useState<Record<SensorKey, number[]>>({
    temperature: Array(MAX).fill(0),
    humidity: Array(MAX).fill(0),
    heat: Array(MAX).fill(0),
    ammonia: Array(MAX).fill(0),
  });

  const [firebaseError, setFirebaseError] = useState<string | null>(null);
  const [ammoniaML, setAmmoniaML] = useState<number | null>(null);
  const [isMobile, setIsMobile] = useState(false);


    const [wsData, setWsData] = useState({
    temperature: 0,
    humidity: 0,
    heat_index: 0,
    nh3: 0,
  });

 
    useEffect(() => {
 const ws = new WebSocket("wss://quailsense-websocket.onrender.com");

  ws.onopen = () => {
    console.log("✅ Dashboard WebSocket connected");
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);

      console.log("📩 LIVE DATA:", data);

      setWsData({
        temperature: data.temperature ?? 0,
        humidity: data.humidity ?? 0,
        heat_index: data.heat_index ?? 0,
        nh3: data.nh3 ?? 0,
      });

      setLastUpdate(new Date());

      // OPTIONAL: also push into graph history
      setData((prev) => ({
        temperature: [...prev.temperature.slice(-11), data.temperature ?? 0],
        humidity: [...prev.humidity.slice(-11), data.humidity ?? 0],
        heat: [...prev.heat.slice(-11), data.heat_index ?? 0],
        ammonia: [...prev.ammonia.slice(-11), data.nh3 ?? 0],
      }));

    } catch (err) {
      console.log("WS parse error", err);
    }
  };

  ws.onerror = (err) => {
    console.log("❌ WS ERROR", err);
  };

  ws.onclose = () => {
    console.log("❌ WS CLOSED");
  };

  return () => ws.close();
}, []);
  // =======================
// 1. SENSOR DATA
// =======================
useEffect(() => {
  const sensorsRef = ref(database, "/sensors");

  const unsubscribe = onValue(sensorsRef, (snapshot) => {
    const values = snapshot.val();

    if (!values) {
      setFirebaseError("No data found at /sensors.");
      return;
    }

    setData((prev) => ({
      temperature: [...prev.temperature.slice(-MAX + 1), values.temperature ?? 0],
      humidity: [...prev.humidity.slice(-MAX + 1), values.humidity ?? 0],
      heat: [...prev.heat.slice(-MAX + 1), values.heat_index ?? values.heat ?? 0],
      ammonia: [...prev.ammonia.slice(-MAX + 1), values.nh3 ?? 0],
    }));

    setLastUpdate(new Date());
    setFirebaseError(null);
  });

  return () => unsubscribe();
}, []);


// =======================
// 2. ML DATA (PUT HERE)
// =======================
useEffect(() => {
  const mlRef = ref(database, "/ml_prediction");

  const unsubscribeML = onValue(mlRef, (snapshot) => {
    const values = snapshot.val();

    if (!values) return;

    setAmmoniaML(values.ammonia ?? 0);
  });

  return () => unsubscribeML();
}, []);
  const sensors: Record<
    SensorKey,
    { color: string; max: number; icon: typeof Thermometer; unit: string }
  > = {
    temperature: { 
      color: "#059669", 
      max: 50, 
      icon: Thermometer, 
      unit: "°C"
    },
    humidity: { 
      color: "#0ea5e9", 
      max: 100, 
      icon: Droplets, 
      unit: "%"
    },
    heat: { 
      color: "#dc2626", 
      max: 50, 
      icon: Wind, 
      unit: "°C"
    },
    ammonia: { 
      color: "#d97706", 
      max: 20, 
      icon: AlertTriangle, 
      unit: "ppm"
    },
  };

  const getTrend = (key: SensorKey): GaugeProps["trend"] => {
    const values = data[key];
    if (values.length < 3) return "stable";
    const recent = values.slice(-3);
    const diff = recent[recent.length - 1] - recent[0];
    return diff > 1 ? "up" : diff < -1 ? "down" : "stable";
  };

 const tempCurrent = wsData.temperature ?? data.temperature.at(-1) ?? 0;
const humCurrent = wsData.humidity ?? data.humidity.at(-1) ?? 0;
const heatCurrent = wsData.heat_index ?? data.heat.at(-1) ?? 0;
const ammoniaCurrent = wsData.nh3 ?? data.ammonia.at(-1) ?? 0;

  const now = new Date();
  const isDisconnected = !lastUpdate || now.getTime() - lastUpdate.getTime() > 10000;

  let message = "Environment stable 🟢";
  let warning = false;
  let severity = "success";
  let action = "";

  if (isDisconnected) {
    message = "Sensor disconnected 🔴";
    action = "Check ESP32 connection";
    warning = true;
    severity = "error";
  } else if (heatCurrent > 40 || ammoniaCurrent > 10) {
    message = "CRITICAL ALERT! 🚨";
    action = "Emergency ventilation NOW";
    warning = true;
    severity = "critical";
  } else if (tempCurrent < 26) {
    message = "Heat stress detected 🔥";
    action = "Activate cooling system";
    warning = true;
    severity = "warning";
  } else if (ammoniaCurrent > 25) {
    message = "Ammonia rising ⚠️";
    action = "Increase ventilation";
    warning = true;
    severity = "warning";
  }

  return (
    <div className="dashboard">
      <Navbar />
      
      <div className="hero">
        <div className="hero-content">
          <div className="hero-badge">Live Poultry Monitoring</div>
          <h1 className="hero-title">
            Smart <span className="gradient-text">Quail Poultry Farm</span> Dashboard
          </h1>
          <div className="status-bar">
            <div className={`status-dot ${severity}`}></div>
            <span>Last update: {lastUpdate ? lastUpdate.toLocaleTimeString() : "Never"}</span>
          </div>
        </div>
      </div>

      <div className={`insight-card ${severity}`}>
        <div className="insight-header">
          <Activity size={20} />
          <h2>AI Environment Analysis</h2>
        </div>
        
        <div className="insight-content">
          <div className="ml-prediction">
            <span>🤖 ML Ammonia Prediction:</span>
            <div className="ml-value">
              {ammoniaML !== null ? `${ammoniaML.toFixed(2)} ppm` : "⏳ Calculating..."}
            </div>
          </div>
          
          <div className="alert-message">{message}</div>
          
          {action && (
            <div className="action-card">
              <span>🎯 Recommended Action</span>
              <strong>{action}</strong>
            </div>
          )}
        </div>
      </div>

      <div className="gauges-grid">
        {isMobile ? (
          <>
            <div className="mobile-gauge-row">
              <div className="gauge-container" style={{ "--delay": "0s" } as React.CSSProperties}>
                <div className="sensor-title">Temperature</div>
                <ModernGauge
                  value={tempCurrent}
                  max={sensors.temperature.max}
                  label="temperature"
                  unit={sensors.temperature.unit}
                  color={sensors.temperature.color}
                  trend={getTrend("temperature")}
                  isMobile={true}
                />
                <div className="sparkline-container">
                  <Sparklines data={data.temperature} limit={MAX} height={30} width={90}>
                    <SparklinesLine color={sensors.temperature.color} style={{ fill: "none", strokeWidth: 2 }} />
                  </Sparklines>
                </div>
              </div>

              <div className="gauge-container" style={{ "--delay": "0.1s" } as React.CSSProperties}>
                <div className="sensor-title">Humidity</div>
                <ModernGauge
                  value={humCurrent}
                  max={sensors.humidity.max}
                  label="humidity"
                  unit={sensors.humidity.unit}
                  color={sensors.humidity.color}
                  trend={getTrend("humidity")}
                  isMobile={true}
                />
                <div className="sparkline-container">
                  <Sparklines data={data.humidity} limit={MAX} height={30} width={90}>
                    <SparklinesLine color={sensors.humidity.color} style={{ fill: "none", strokeWidth: 2 }} />
                  </Sparklines>
                </div>
              </div>
            </div>

            <div className="mobile-gauge-row">
              <div className="gauge-container" style={{ "--delay": "0.2s" } as React.CSSProperties}>
                <div className="sensor-title">Heat Index</div>
                <ModernGauge
                  value={heatCurrent}
                  max={sensors.heat.max}
                  label="heat"
                  unit={sensors.heat.unit}
                  color={sensors.heat.color}
                  trend={getTrend("heat")}
                  isMobile={true}
                />
                <div className="sparkline-container">
                  <Sparklines data={data.heat} limit={MAX} height={30} width={90}>
                    <SparklinesLine color={sensors.heat.color} style={{ fill: "none", strokeWidth: 2 }} />
                  </Sparklines>
                </div>
              </div>

              <div className="gauge-container" style={{ "--delay": "0.3s" } as React.CSSProperties}>
                <div className="sensor-title">Ammonia</div>
                <ModernGauge
                  value={ammoniaCurrent}
                  max={sensors.ammonia.max}
                  label="ammonia"
                  unit={sensors.ammonia.unit}
                  color={sensors.ammonia.color}
                  trend={getTrend("ammonia")}
                  isMobile={true}
                />
                <div className="sparkline-container">
                  <Sparklines data={data.ammonia} limit={MAX} height={30} width={90}>
                    <SparklinesLine color={sensors.ammonia.color} style={{ fill: "none", strokeWidth: 2 }} />
                  </Sparklines>
                </div>
              </div>
            </div>
          </>
        ) : (
          (["temperature", "humidity", "heat", "ammonia"] as SensorKey[]).map((key, index) => {
            const current = data[key].at(-1) ?? 0;
            const titles = {
              temperature: "Temperature",
              humidity: "Humidity", 
              heat: "Heat Index",
              ammonia: "Ammonia"
            };
            return (
              <div key={key} className="gauge-container" style={{ 
                "--delay": `${index * 0.1}s`,
                "--color": sensors[key].color 
              } as React.CSSProperties}>
                <div className="sensor-title">{titles[key as keyof typeof titles]}</div>
                <ModernGauge
                  value={current}
                  max={sensors[key].max}
                  label={key}
                  unit={sensors[key].unit}
                  color={sensors[key].color}
                  trend={getTrend(key)}
                />
                <div className="sparkline-container">
                  <Sparklines data={data[key]} limit={MAX} height={40} width={120}>
                    <SparklinesLine color={sensors[key].color} style={{ fill: "none", strokeWidth: 3 }} />
                  </Sparklines>
                </div>
              </div>
            );
          })
        )}
      </div>

      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        
        .dashboard {
          min-height: 100vh;
          background: linear-gradient(135deg, #10b981 0%, #34d399 50%, #f8fafc 100%);
          background-attachment: fixed;
          font-family: 'Inter', -apple-system, sans-serif;
          overflow-x: hidden;
          padding-bottom: 2rem;
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .hero {
          padding: 1.5rem 1rem 1rem;
          text-align: center;
        }
        .hero-content {
          max-width: 800px;
          margin: 0 auto;
        }
        .hero-badge {
          display: inline-block;
          background: rgba(255,255,255,0.9);
          backdrop-filter: blur(10px);
          padding: 0.5rem 1.5rem;
          border-radius: 50px;
          font-size: 0.875rem;
          font-weight: 600;
          color: #065f46;
          border: 1px solid rgba(16,185,129,0.3);
          margin-bottom: 1rem;
          animation: slideInDown 0.8s ease;
          box-shadow: 0 4px 20px rgba(16,185,129,0.2);
        }
        .hero-title {
          font-size: clamp(2rem, 5vw, 3.5rem);
          font-weight: 900;
          background: linear-gradient(135deg, #1e293b 0%, #334155 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin: 0;
          line-height: 1.1;
        }
        .gradient-text {
          background: linear-gradient(135deg, #059669, #10b981);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .status-bar {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          margin-top: 1.5rem;
          color: #475569;
          font-size: 0.95rem;
          font-weight: 500;
        }
        .status-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }
        .status-dot.success { background: #10b981; box-shadow: 0 0 20px rgba(16,185,129,0.6); }
        .status-dot.warning { background: #f59e0b; }
        .status-dot.error { background: #ef4444; }
        .status-dot.critical { background: #dc2626; box-shadow: 0 0 20px rgba(220,38,38,0.6); }

        .insight-card {
          margin: 0 1rem 1.5rem;
          padding: 1.25rem;
          border-radius: 20px;
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.8);
          background: rgba(255,255,255,0.95);
          box-shadow: 0 20px 40px -10px rgba(16,185,129,0.2);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          animation: slideInUp 0.8s ease-out 0.2s both;
          max-width: calc(100vw - 2rem);
        }
        .insight-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 25px 50px -12px rgba(16,185,129,0.3);
        }
        .insight-card.error,
        .insight-card.critical { 
          border-color: rgba(239,68,68,0.4);
          background: rgba(255,255,255,0.92);
          box-shadow: 0 20px 40px -10px rgba(239,68,68,0.2);
        }
        .insight-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        .insight-header h2 {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 700;
          color: #1e293b;
        }
        .ml-prediction {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          margin-bottom: 1rem;
        }
        .ml-prediction span {
          font-size: 0.8rem;
          color: #64748b;
        }
        .ml-value {
          font-size: 1.6rem;
          font-weight: 900;
          background: linear-gradient(135deg, #d97706, #f59e0b);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .alert-message {
          font-size: 1.2rem;
          font-weight: 700;
          margin-bottom: 0.75rem;
          color: #1e293b;
          text-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }
        .action-card {
          padding: 1rem;
          background: rgba(16,185,129,0.1);
          border-radius: 12px;
          border-left: 3px solid #10b981;
        }
        .action-card.error,
        .action-card.critical { 
          background: rgba(239,68,68,0.1);
          border-left-color: #ef4444; 
        }
        .action-card span {
          font-size: 0.75rem;
          color: #059669;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          font-weight: 500;
        }
        .action-card strong {
          display: block;
          font-size: 0.95rem;
          font-weight: 700;
          color: #1e293b;
          margin-top: 0.25rem;
        }

        .sensor-title {
          font-size: 0.9rem;
          font-weight: 800;
          color: #1e293b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: 0.5rem;
          text-align: center;
          background: linear-gradient(135deg, var(--color, #1e293b), var(--color, #334155) 70%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          width: 100%;
          padding: 0 4px;
          box-sizing: border-box;
        }

        .gauges-grid {
          display: grid;
          gap: 1rem;
          padding: 0 1rem 2rem;
          max-width: 100%;
          margin: 0 auto;
          box-sizing: border-box;
        }

        .mobile-gauge-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.75rem;
          width: 100%;
          max-width: calc(100vw - 2rem);
          margin: 0 auto;
        }

        .gauge-container {
          background: rgba(255,255,255,0.9);
          backdrop-filter: blur(20px);
          border-radius: 16px;
          padding: 1rem 0.75rem 1rem;
          border: 1px solid rgba(255,255,255,0.8);
          box-shadow: 0 15px 35px -8px rgba(16,185,129,0.15);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          opacity: 0;
          transform: translateY(30px);
          animation: slideInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) forwards;
          animation-delay: var(--delay);
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 100%;
          max-width: 100%;
          box-sizing: border-box;
          overflow: hidden;
        }
        .gauge-container:hover {
          transform: translateY(-8px) scale(1.01);
          box-shadow: 0 25px 50px -12px rgba(16,185,129,0.25);
          border-color: rgba(16,185,129,0.5);
        }
        .sparkline-container {
          margin-top: 0.75rem;
          padding: 0.5rem;
          background: rgba(248,250,252,0.8);
          border-radius: 10px;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(226,232,240,0.5);
          width: 100%;
          max-width: 110px;
          box-sizing: border-box;
        }

        @media (min-width: 769px) {
          .gauges-grid {
            grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
            gap: 1.5rem;
            padding: 0 2rem 3rem;
          }
          .mobile-gauge-row {
            display: none;
          }
          .insight-card {
            margin: 0 2rem 2rem;
            padding: 2rem;
            max-width: 800px;
            margin-left: auto;
            margin-right: auto;
          }
          .insight-header h2 {
            font-size: 1.25rem;
          }
          .ml-value {
            font-size: 2rem;
          }
          .alert-message {
            font-size: 1.5rem;
          }
          .gauge-container {
            padding: 2rem 1.5rem 1.5rem;
          }
          .sensor-title {
            font-size: 1.2rem;
            margin-bottom: 0.75rem;
          }
          .hero { padding: 2rem 2rem 1rem; }
        }

        @media (max-width: 480px) {
          .mobile-gauge-row { 
            gap: 0.5rem; 
            max-width: calc(100vw - 1.5rem);
          }
          .gauges-grid { padding: 0 0.5rem 1.5rem; }
          .insight-card { margin: 0 0.5rem 1rem; padding: 1rem; }
          .hero { padding: 1rem 0.5rem 0.5rem; }
          .sensor-title { font-size: 0.8rem; }
          .gauge-container { padding: 0.75rem 0.5rem 0.75rem; }
        }

        @keyframes slideInDown {
          from { opacity: 0; transform: translateY(-20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.3); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
}