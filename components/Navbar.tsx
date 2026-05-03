"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { Home, BarChart3, Settings, User, LogOut, ChevronDown } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);

  const router = useRouter();

  useEffect(() => {
    return onAuthStateChanged(auth, setUser);
  }, []);

  const logout = async () => {
    await signOut(auth);
    router.push("/login");
  };

  return (
    <>
      {/* NAVBAR */}
      <nav className="nav">
        {/* LOGO */}
        <div className="logo">
          <div className="logo-icon">
            <img src="/icon/quaillogo.png" alt="QuailSense" />
          </div>
          <span className="logo-text">QuailSense</span>
        </div>

        {/* DESKTOP LINKS */}
        <div className="links">
          <a href="/dashboard" className="nav-link">
            <Home size={18} />
            <span>Dashboard</span>
          </a>

          <a href="/historical" className="nav-link">
            <BarChart3 size={18} />
            <span>Historical</span>
          </a>

          <a href="/control" className="nav-link">
            <Settings size={18} />
            <span>Control Panel</span>
          </a>

          <button className="profile-btn" onClick={() => setOpen(!open)}>
            <User size={18} />
            <span>{user?.email?.split('@')[0] || 'Guest'}</span>
            <ChevronDown size={16} className={`chevron ${open ? 'rotate-180' : ''}`} />
          </button>

          {open && (
            <div className="dropdown">
              <div className="dropdown-header">
                <User size={20} />
                <div>
                  <p className="email">{user?.email || "Not logged in"}</p>
                  <p className="user-id">ID: {user?.uid?.slice(0, 8) || 'N/A'}</p>
                </div>
              </div>
              <button onClick={logout} className="logout-btn">
                <LogOut size={18} />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* HAMBURGER */}
        <button
          className={`burger ${mobileOpen ? "open" : ""}`}
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </nav>

      {/* MOBILE MENU */}
      {mobileOpen && (
        <>
          <div
            className="overlay"
            onClick={() => setMobileOpen(false)}
          />

          <div className="mobile-menu">
            <div className="mobile-header">
              <User size={24} />
              <div>
                <p className="mobile-email">{user?.email || "Guest"}</p>
                <p className="mobile-status">Active</p>
              </div>
            </div>

            <a href="/dashboard" className="mobile-link" onClick={() => setMobileOpen(false)}>
              <Home size={20} />
              <span>Dashboard</span>
            </a>

            <a href="/historical" className="mobile-link" onClick={() => setMobileOpen(false)}>
              <BarChart3 size={20} />
              <span>Historical</span>
            </a>

            <a href="/control" className="mobile-link" onClick={() => setMobileOpen(false)}>
              <Settings size={20} />
              <span>Control Panel</span>
            </a>

            <button onClick={logout} className="mobile-logout">
              <LogOut size={20} />
              <span>Sign Out</span>
            </button>
          </div>
        </>
      )}

      {/* ================= ENHANCED CSS ================= */}
      <style jsx>{`
        :global(body, html) {
          margin: 0;
          padding: 0;
          width: 100%;
          overflow-x: hidden;
        }

        * {
          box-sizing: border-box;
        }

        .nav {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 70px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          background: linear-gradient(135deg, rgba(4,120,87,0.98) 0%, rgba(6,182,99,0.95) 100%);
          backdrop-filter: blur(20px) saturate(180%);
          border-bottom: 1px solid rgba(255,255,255,0.1);
          z-index: 9999;
          box-shadow: 
            0 8px 32px rgba(4,120,87,0.3),
            0 2px 8px rgba(0,0,0,0.1);
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          transition: transform 0.2s ease;
        }

        .logo:hover {
          transform: scale(1.02);
        }

        .logo-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: rgba(255,255,255,0.15);
          display: flex;
          align-items: center;
          justify-content: center;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.2);
        }

        .logo-icon img {
          height: 32px;
          width: 32px;
        }

        .logo-text {
          font-size: 20px;
          font-weight: 900;
          background: linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.5px;
        }

        .links {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 600;
          color: rgba(255,255,255,0.9);
          text-decoration: none;
          background: rgba(255,255,255,0.08);
          border: 1px solid rgba(255,255,255,0.12);
          backdrop-filter: blur(10px);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }

        .nav-link:hover {
          background: rgba(255,255,255,0.15);
          border-color: rgba(255,255,255,0.3);
          transform: translateY(-2px);
          color: white;
          box-shadow: 0 8px 25px rgba(4,120,87,0.3);
        }

        .nav-link::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transition: left 0.5s;
        }

        .nav-link:hover::before {
          left: 100%;
        }

        .profile-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 600;
          color: white;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.2);
          backdrop-filter: blur(10px);
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .profile-btn:hover {
          background: rgba(255,255,255,0.2);
          border-color: rgba(255,255,255,0.4);
          transform: translateY(-1px);
        }

        .chevron {
          transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* DROPDOWN */
        .dropdown {
          position: absolute;
          top: 80px;
          right: 24px;
          min-width: 280px;
          background: rgba(255,255,255,0.98);
          backdrop-filter: blur(20px);
          border-radius: 20px;
          padding: 20px;
          box-shadow: 
            0 25px 50px rgba(0,0,0,0.25),
            0 0 0 1px rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.2);
          animation: slideDown 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .dropdown-header {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(0,0,0,0.08);
          margin-bottom: 16px;
        }

        .email {
          font-weight: 700;
          font-size: 15px;
          color: #047857;
          margin: 0;
        }

        .user-id {
          font-size: 12px;
          color: #6b7280;
          margin: 0;
          font-weight: 500;
        }

        .logout-btn {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          border-radius: 12px;
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          border: none;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .logout-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 10px 25px rgba(239,68,68,0.4);
        }

        /* HAMBURGER */
        .burger {
          display: none;
          width: 48px;
          height: 48px;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 4px;
          background: rgba(255,255,255,0.15);
          border: 1px solid rgba(255,255,255,0.2);
          border-radius: 14px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          backdrop-filter: blur(10px);
        }

        .burger:hover {
          background: rgba(255,255,255,0.25);
          transform: scale(1.05);
        }

        .burger span {
          width: 24px;
          height: 3px;
          background: white;
          border-radius: 3px;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }

        .burger.open span:nth-child(1) {
          transform: translateY(9px) rotate(45deg);
        }

        .burger.open span:nth-child(2) {
          opacity: 0;
          transform: scale(0);
        }

        .burger.open span:nth-child(3) {
          transform: translateY(-9px) rotate(-45deg);
        }

        /* MOBILE */
        .overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          backdrop-filter: blur(4px);
          z-index: 9998;
          animation: fadeIn 0.2s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .mobile-menu {
          position: fixed;
          top: 70px;
          right: 16px;
          width: 280px;
          max-width: 90vw;
          background: rgba(255,255,255,0.98);
          backdrop-filter: blur(24px);
          border-radius: 24px;
          padding: 24px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          z-index: 9999;
          box-shadow: 
            0 30px 60px rgba(0,0,0,0.3),
            0 0 0 1px rgba(255,255,255,0.2);
          border: 1px solid rgba(255,255,255,0.2);
          animation: slideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }

        .mobile-header {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 16px 0;
          border-bottom: 1px solid rgba(0,0,0,0.08);
          margin-bottom: 8px;
        }

        .mobile-email {
          font-weight: 700;
          font-size: 16px;
          color: #047857;
          margin: 0;
        }

        .mobile-status {
          font-size: 13px;
          color: #6b7280;
          margin: 0;
          font-weight: 500;
        }

        .mobile-link {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 16px;
          background: rgba(4,120,87,0.05);
          border-radius: 16px;
          text-decoration: none;
          color: #1f2937;
          font-weight: 600;
          font-size: 15px;
          transition: all 0.3s ease;
          border: 1px solid transparent;
        }

        .mobile-link:hover {
          background: rgba(4,120,87,0.1);
          border-color: rgba(4,120,87,0.2);
          transform: translateX(4px);
        }

        .mobile-logout {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 16px;
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
          border: none;
          border-radius: 16px;
          font-weight: 600;
          font-size: 15px;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 8px;
        }

        .mobile-logout:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 30px rgba(239,68,68,0.4);
        }

        @media (max-width: 768px) {
          .nav {
            padding: 0 20px;
          }
          
          .links {
            display: none;
          }

          .burger {
            display: flex;
          }
        }

        @media (max-width: 480px) {
          .nav {
            padding: 0 16px;
            height: 65px;
          }
          
          .logo-icon {
            width: 38px;
            height: 38px;
          }
          
          .logo-icon img {
            height: 28px;
            width: 28px;
          }
        }
      `}</style>
    </>
  );
}