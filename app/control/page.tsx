"use client";

import Navbar from "@/components/Navbar";
import { useState, useEffect } from "react";
import { Fan, Lightbulb, Sun, Zap, Settings, ThermometerSun, Droplets, Leaf } from "lucide-react";
import { database } from "@/lib/firebase";
import { ref, set, onValue, update } from "firebase/database";


export default function ControlPanel() {
  const [fan1, setFan1] = useState(false);
  const [heater, setHeater] = useState(false);
  const [light, setLight] = useState(false);
  const [autoMode, setAutoMode] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
   const [ws, setWs] = useState<WebSocket | null>(null);
   const [isSynced, setIsSynced] = useState(false);

 useEffect(() => {
  const stateRef = ref(database, "deviceState");

  const unsubscribe = onValue(stateRef, (snapshot) => {
    const data = snapshot.val();

    console.log("DEVICE STATE FROM FIREBASE:", data);

    if (!data) {
      setIsSynced(true);
      return;
    }

    setFan1(!!data.fan1);
    setHeater(!!data.heater);
    setLight(!!data.light);
    setAutoMode(!!data.autoMode);

    setIsSynced(true);
  });

  return () => unsubscribe();
}, []);


useEffect(() => {
 const socket = new WebSocket("wss://quailsense-websocket.onrender.com");

  socket.onopen = () => {
    console.log("WebSocket connected");
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    console.log("FROM ESP:", data);
  };

  setWs(socket);

  return () => socket.close();
}, []);


  useEffect(() => {
  if (!autoMode) {
    setFan1(false);
    setHeater(false);
    setLight(false);
  }
}, [autoMode]);

const updateDevice = (key: string, value: boolean) => {
  if (!ws || ws.readyState !== WebSocket.OPEN) {
    console.log("WS NOT CONNECTED");
    return;
  }

  ws.send(JSON.stringify({
    from: "dashboard",
    [key]: value
  }));

  // ✅ ADD THIS HERE (inside updateDevice)
  // 🔥 ALWAYS UPDATE FULL PATH SAFELY
  // ✅ FIXED FIREBASE UPDATE
  const deviceRef = ref(database, `deviceState/${key}`);
  set(deviceRef, value);
};
  const toggleAuto = () => {

    const newValue=!autoMode;

    setAutoMode(newValue);

    if(ws && ws.readyState===WebSocket.OPEN){

        ws.send(JSON.stringify({

            from:"dashboard",
            autoMode:newValue

        }));

    }
     // 🔥 Firebase UPDATE (THIS WAS MISSING)
  const autoRef = ref(database, "deviceState/autoMode");
  set(autoRef, newValue);

};

  const devices = [
    { id: 'fan1', name: 'Fan', zone: 'Zone A', Icon: Fan, color: '#10b981', active: fan1, setter: setFan1 },
    { id: 'heater', name: 'Heater', zone: 'Zone B', Icon: Sun, color: '#f59e0b', active: heater, setter: setHeater },
    { id: 'light', name: 'Grow Light', zone: 'Full Spectrum', Icon: Lightbulb, color: '#22c55e', active: light, setter: setLight }
  ];

if (!isSynced) {
  return (
    <div style={{ padding: 40, fontSize: 18 }}>
      Syncing device state...
    </div>
  );
}
  return (
    <div className="page">
      <Navbar />
      
      <div className="container">
        {/* HEADER - NOW WHITE */}
        <div className="header" data-loaded={isLoaded}>
          <div className="headerOrb">
            <div className="orbGlow">
              <Zap className="headerIcon" />
            </div>
          </div>
          <div className="headerContent">
            <h1 className="gradientText">
              <span>Farm</span> 
              <span className="highlight">Control</span>
              <span>Panel</span>
            </h1>
            <p>Smart Farm Management System</p>
            <div className="headerStats">
              
            </div>
          </div>
        </div>

        {/* STATUS BAR */}
        <div className="statusBar">
          <div className="statusItem live">
            <Zap className="statusIcon" />
            <span>Live Control</span>
            <div className="pulse" />
          </div>
          <div className={`statusItem ${autoMode ? 'autoActive' : 'manualActive'}`}>
            <Settings className="statusIcon" />
            <span>{autoMode ? '🤖 AUTO MODE' : '✋ MANUAL MODE'}</span>
          </div>
        </div>

        {/* AUTO MODE TOGGLE - NOW WHITE */}
        <div className="autoToggle">
          <div className="autoInfo">
            <div className="autoTitle">Smart Automation</div>
            <div className="autoSubtitle">AI analyzes sensors 24/7</div>
          </div>
          <button 
            className={`masterToggle ${autoMode ? "active" : ""}`} 
            onClick={toggleAuto}
          >
            <span className="toggleTrack" />
            <span className="toggleKnob" />
            <span className="toggleLabel">{autoMode ? 'OFF' : 'ON'}</span>
          </button>
        </div>

        {/* CONTROL GRID - WHOLE WHITE CARDS */}
        <div className="grid">
          {devices.map(({ id, name, zone, Icon, color, active, setter }, index) => {
            const DeviceIcon = Icon;
            return (
              <div 
                key={id}
                className="controlCard"
                style={{ 
                  '--card-delay': `${index * 0.1}s`,
                  '--card-color': color,
                  '--device-color': color
                } as React.CSSProperties}
              >
                <div className="cardGradient" />
                
                <div className="cardHeader">
                  <div className="deviceOrb">
                    <DeviceIcon className="deviceIcon" size={28} />
                  </div>
                  <div className={`statusOrb ${active ? 'active' : ''}`} />
                </div>
                
                <div className="cardContent">
                  <h3>{name}</h3>
                  <p className="zoneLabel">{zone}</p>
                </div>

                <button
                  disabled={autoMode}
                  className={`powerBtn ${active ? "active" : ""} ${autoMode ? "disabled" : ""}`}
                  onClick={() => {
                    const val = !active;
                    setter(val);
                    updateDevice(id, val);
                  }}
                >
                  <div className="btnLayers">
                    <span className="btnShine" />
                    <span className="btnCore">
                      <span className="btnText">{active ? 'OFF' : 'ON'}</span>
                    </span>
                  </div>
                  <div className="btnRipple" />
                </button>

                <div className={`modeBadge ${autoMode ? "auto" : "manual"}`}>
                  {autoMode ? '🤖 Auto' : '✋ Manual'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        :root {
          --glass-bg: rgba(37, 243, 9, 0.95);
          --glass-border: rgba(86, 224, 31, 0.8);
          --primary-green: #10b981;
          --green-light: rgba(16, 185, 129, 0.2);
          --green-lighter: rgba(16, 185, 129, 0.1);
          --green-dark: #065f46;
          --glow-green: 0 0 24px rgba(16, 185, 129, 0.4);
          --white-card: rgb(136, 252, 4);
          --white-text: rgba(30, 41, 59, 0.95);
          --card-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.1);
        }

        .page {
          min-height: 100vh;
          padding-top: 90px;
          background: white;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          position: relative;
          overflow-x: hidden;
        }

        .page::before {
          content: '';
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: 6px;
          background: linear-gradient(90deg, var(--primary-green), #22c55e, #16a34a, var(--green-dark));
          z-index: 1000;
          box-shadow: 0 2px 8px rgba(16, 185, 129, 0.5);
        }

        .page::after {
          content: '';
          position: fixed;
          inset: 0;
          background-image: 
            radial-gradient(circle at 20% 80%, rgba(34, 197, 94, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(16, 185, 129, 0.08) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(5, 150, 105, 0.06) 0%, transparent 50%);
          pointer-events: none;
          z-index: 1;
        }

        .container {
          max-width: 1280px;
          margin: 0 auto;
          padding: 0 24px 60px;
          position: relative;
          z-index: 2;
        }

        /* HEADER - FULL WHITE */
        .header {
          display: flex;
          align-items: center;
          gap: 32px;
          margin-bottom: 40px;
          background: var(--white-card);
          backdrop-filter: blur(24px);
          padding: 36px 44px;
          border-radius: 32px;
          border: 2px solid rgba(255, 255, 255, 0.9);
          box-shadow: var(--card-shadow), 0 0 32px rgba(16, 185, 129, 0.3);
          opacity: 0;
          transform: translateY(40px);
          animation: slideInUp 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }

        .header[data-loaded="true"] {
          animation-duration: 0.6s;
        }

        @keyframes slideInUp {
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .headerOrb {
          width: 84px;
          height: 84px;
          border-radius: 50%;
          background: linear-gradient(135deg, #f8fafc, #f1f5f9);
          backdrop-filter: blur(20px);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--glow-green);
          border: 2px solid rgba(255, 255, 255, 0.9);
        }

        .orbGlow {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary-green), #22c55e);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 28px rgba(16, 185, 129, 0.8);
        }

        .headerIcon {
          width: 30px;
          height: 30px;
          color: white;
        }

        .headerContent h1 {
          margin: 0 0 8px 0;
          font-size: clamp(34px, 5vw, 50px);
          font-weight: 800;
          line-height: 1.1;
          letter-spacing: -1px;
          color: var(--white-text);
        }

        .gradientText span {
          background: linear-gradient(135deg, #1e293b, #334155);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .gradientText .highlight {
          background: linear-gradient(135deg, #0f172a, #1e293b);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .headerContent p {
          margin: 0 0 20px 0;
          font-size: 18px;
          color: #475569;
          font-weight: 500;
        }

        .headerStats {
          display: flex;
          gap: 24px;
        }

        .statItem {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 14px 24px;
          background: rgba(248, 250, 252, 0.8);
          backdrop-filter: blur(16px);
          border-radius: 28px;
          border: 1px solid rgba(226, 232, 240, 0.8);
          font-size: 15px;
          font-weight: 600;
          color: var(--green-dark);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
          backdrop-filter: blur(12px);
        }

        .statItem:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15), var(--glow-green);
          background: rgba(255, 255, 255, 0.9);
        }

        .statusBar {
          display: flex;
          gap: 20px;
          margin-bottom: 40px;
        }

        .statusItem {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 18px 28px;
          background: var(--white-card);
          backdrop-filter: blur(24px);
          border-radius: 28px;
          border: 2px solid rgba(255, 255, 255, 0.8);
          font-size: 15px;
          font-weight: 600;
          color: #1e293b;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
          position: relative;
          overflow: hidden;
          transition: all 0.3s ease;
        }

        .statusItem:hover {
          transform: translateY(-2px);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.15), var(--glow-green);
        }

        /* AUTO TOGGLE - FULL WHITE */
        .autoToggle {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: var(--white-card);
          backdrop-filter: blur(24px);
          padding: 32px 40px;
          border-radius: 32px;
          margin-bottom: 40px;
          border: 2px solid rgba(255, 255, 255, 0.9);
          box-shadow: var(--card-shadow), 0 0 24px rgba(16, 185, 129, 0.2);
          opacity: 0;
          transform: translateY(30px);
          animation: slideInUp 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) 0.2s forwards;
        }

        .autoInfo .autoTitle {
          font-size: 24px;
          font-weight: 800;
          color: var(--white-text);
          margin-bottom: 4px;
        }

        .autoSubtitle {
          font-size: 16px;
          color: #64748b;
          font-weight: 500;
        }

        .masterToggle {
          position: relative;
          width: 88px;
          height: 44px;
          background: #f8fafc;
          border-radius: 999px;
          border: 2px solid #e2e8f0;
          cursor: pointer;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          overflow: hidden;
          display: flex;
          align-items: center;
          padding: 0 10px;
          gap: 14px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
        }

        .masterToggle:hover {
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12), var(--glow-green);
        }

        .masterToggle.active {
          background: linear-gradient(135deg, var(--primary-green), #22c55e);
          border-color: rgba(255, 255, 255, 0.9);
          box-shadow: var(--glow-green), 0 8px 28px rgba(16, 185, 129, 0.4);
        }

        .toggleTrack {
          position: absolute;
          inset: 4px;
          border-radius: 999px;
          background: rgba(16, 185, 129, 0.2);
          transition: all 0.4s ease;
        }

        .masterToggle.active .toggleTrack {
          background: rgba(255, 255, 255, 0.3);
        }

        .toggleKnob {
          width: 32px;
          height: 32px;
          background: white;
          border-radius: 50%;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          z-index: 2;
          border: 2px solid rgba(255, 255, 255, 0.9);
        }

        .masterToggle.active .toggleKnob {
          background: white;
          transform: translateX(40px);
        }

        .toggleLabel {
          font-size: 13px;
          font-weight: 700;
          color: #64748b;
          z-index: 2;
          transition: color 0.3s ease;
        }

        .masterToggle.active .toggleLabel {
          color: white;
        }

        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
          gap: 32px;
          width: 100%;
        }

        /* CONTROL CARDS - FULL WHITE */
        .controlCard {
          background: var(--white-card) !important;
          backdrop-filter: blur(20px);
          border-radius: 32px;
          padding: 40px 32px;
          text-align: center;
          border: 2px solid rgba(255, 255, 255, 0.9);
          box-shadow: 
            0 32px 80px rgba(0, 0, 0, 0.12),
            0 0 40px rgba(16, 185, 129, 0.15),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          position: relative;
          overflow: hidden;
          opacity: 0;
          transform: translateY(40px) scale(0.95);
          animation: cardEnter var(--card-delay, 0s) 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .controlCard::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, var(--primary-green), #22c55e, var(--green-dark));
          opacity: 1;
          z-index: 10;
        }

        .controlCard:hover {
          transform: translateY(-12px) scale(1.02);
          box-shadow: 
            0 48px 100px rgba(0, 0, 0, 0.2),
            0 0 60px rgba(16, 185, 129, 0.3),
            inset 0 1px 0 rgba(255, 255, 255, 1);
          border-color: rgba(255, 255, 255, 1);
        }

        @keyframes cardEnter {
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .cardGradient {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 50% 20%, var(--card-color) 0%, transparent 70%);
          opacity: 0.06;
          z-index: 0;
        }

        .cardHeader {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 16px;
          margin-bottom: 24px;
          position: relative;
          z-index: 2;
        }

        .deviceOrb {
          width: 68px;
          height: 68px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--device-color), transparent);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 28px var(--device-color);
          transition: all 0.4s ease;
          border: 3px solid rgba(255, 255, 255, 0.9);
        }

        .deviceIcon {
          color: white;
          filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.2));
        }

        .statusOrb {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: #ef4444;
          box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.8);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }

        .statusOrb.active {
          background: linear-gradient(135deg, var(--primary-green), #22c55e);
          box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.5), 0 0 20px rgba(16, 185, 129, 0.6);
          animation: statusPulse 2s infinite;
        }

        @keyframes statusPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }

        .cardContent h3 {
          margin: 0 0 6px 0;
          font-size: 26px;
          font-weight: 800;
          color: #1f2937;
          letter-spacing: -0.5px;
        }

        .zoneLabel {
          margin: 0;
          font-size: 15px;
          color: #6b7280;
          font-weight: 500;
        }

        .powerBtn {
          position: relative;
          width: 100%;
          height: 72px;
          border-radius: 24px;
          border: 2px solid #e5e7eb;
          cursor: pointer;
          margin: 28px 0 24px;
          overflow: hidden;
          z-index: 2;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          background: white;
          box-shadow: 0 12px 32px rgba(0, 0, 0, 0.08);
          font-weight: 800;
        }

        .powerBtn:hover:not(.disabled) {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 0 20px 48px rgba(16, 185, 129, 0.2);
          border-color: var(--primary-green);
        }

        .powerBtn.active {
          background: linear-gradient(135deg, var(--primary-green), #22c55e);
          border-color: var(--primary-green);
          box-shadow: 0 20px 56px rgba(16, 185, 129, 0.4);
          transform: translateY(-4px);
        }

        .powerBtn.active .btnText {
          color: green;
        }

        .powerBtn.disabled {
          opacity: 0.6;
          cursor: not-allowed;
          background: #f9fafb;
          color: #9ca3af;
        }

        .btnLayers {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btnShine {
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent);
          transition: left 0.6s;
        }

        .powerBtn:hover:not(.disabled) .btnShine,
        .powerBtn.active .btnShine {
          left: 100%;
        }

        .btnCore {
          position: relative;
          z-index: 2;
        }

        .btnText {
          font-size: 18px;
          font-weight: 800;
          letter-spacing: 1px;
          color: #374151;
          transition: color 0.3s ease;
          position: relative;
          z-index: 3;
        }

        .btnRipple {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.5);
          transform: scale(0);
          animation: ripple 0.6s linear;
          pointer-events: none;
        }

        @keyframes ripple {
          to {
            transform: scale(4);
            opacity: 0;
          }
        }

        .modeBadge {
          padding: 10px 24px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          position: relative;
          z-index: 2;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        }

        .modeBadge.manual {
          background: rgba(16, 185, 129, 0.12);
          color: var(--primary-green);
          border: 1px solid rgba(16, 185, 129, 0.3);
        }

        .modeBadge.auto {
          background: rgba(34, 197, 94, 0.15);
          color: #16a34a;
          border: 1px solid rgba(34, 197, 94, 0.4);
          animation: autoPulse 2s infinite;
        }

        @keyframes autoPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
          50% { box-shadow: 0 0 0 8px rgba(16, 185, 129, 0); }
        }

        @media (max-width: 1024px) {
          .grid {
            grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
            gap: 28px;
          }
        }

        @media (max-width: 768px) {
          .container {
            padding: 0 20px 40px;
          }
          
          .header {
            flex-direction: column;
            gap: 28px;
            text-align: center;
            padding: 32px;
          }
          
          .headerStats {
            justify-content: center;
            flex-wrap: wrap;
            gap: 16px;
          }
          
          .statusBar {
            flex-direction: column;
            gap: 16px;
          }
          
          .autoToggle {
            flex-direction: column;
            gap: 24px;
            text-align: center;
          }
          
          .grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
        }

        @media (max-width: 480px) {
          .controlCard {
            padding: 32px 24px;
          }
          
          .headerStats {
            gap: 12px;
          }
          
          .statItem {
            padding: 10px 16px;
            font-size: 14px;
          }
        }
      `}</style>
    </div>
  );
}