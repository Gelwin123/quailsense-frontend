"use client";

import { useState, useEffect, useRef } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../lib/firebase";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const router = useRouter();
  const emailRef = useRef(null);

  useEffect(() => {
    if (emailRef.current) {
      emailRef.current.focus();
    }
  }, []);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    // Client-side validation
    if (password !== confirmPassword) {
      setError("Passwords don't match");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setIsLoading(false);
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setSuccess("Account created successfully! Redirecting to login...");
      setTimeout(() => router.push("/login"), 2000);
    } catch (err) {
      console.error("Signup Error:", err);
      switch (err.code) {
        case "auth/email-already-in-use":
          setError("This email is already registered.");
          break;
        case "auth/invalid-email":
          setError("Invalid email format.");
          break;
        case "auth/weak-password":
          setError("Password should be at least 6 characters.");
          break;
        default:
          setError("Signup failed. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-container">
      {/* Animated Background Grid - FIXED Z-INDEX */}
      <div className="bg-grid"></div>
      
      {/* Floating Quail Particles - FIXED Z-INDEX */}
      <div className="particles">
        <div className="particle" style={{ "--delay": "0s", "--size": "50px", left: "5%" }}></div>
        <div className="particle" style={{ "--delay": "-2s", "--size": "35px", right: "5%" }}></div>
        <div className="particle" style={{ "--delay": "-4s", "--size": "60px", left: "15%" }}></div>
        <div className="particle" style={{ "--delay": "-6s", "--size": "45px", right: "15%" }}></div>
        <div className="particle" style={{ "--delay": "-8s", "--size": "55px", left: "75%" }}></div>
      </div>

      {/* Main Card - HIGHER Z-INDEX */}
      <div className="signup-card">
        {/* Sparkle Effect Header */}
        <div className="card-header">
          <div className="sparkles">
            <span></span><span></span><span></span><span></span>
          </div>
          <div className="logo-container">
            <div className="logo-glow">
              <img src="/icon/quaillogo.png" alt="QuailSense Logo" className="logo" />
            </div>
          </div>
          <div className="title-group">
            <h1 className="brand-title">Join <span>QuailSense</span></h1>
            <p className="brand-subtitle">Create your quail farm account</p>
          </div>
        </div>

        {/* Form - FIXED Z-INDEX AND POINTER EVENTS */}
        <div className="card-body">
          {error && (
            <div className="error-message">
              <div className="error-glow"></div>
              <svg className="error-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
              </svg>
              {error}
            </div>
          )}

          {success && (
            <div className="success-message">
              <div className="success-glow"></div>
              <svg className="success-icon" viewBox="0 0 24 24" fill="currentColor">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
              {success}
            </div>
          )}

          <form onSubmit={handleSignup} className="signup-form">
            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <div className="input-wrapper">
                <div className="input-glow"></div>
                <svg className="input-icon" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                </svg>
                <input
                  ref={emailRef}
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <div className="input-glow"></div>
                <svg className="input-icon" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2 6c0-1.1.9-2 2-2h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6zm18 0L10 12l10 6V6z"/>
                </svg>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                  tabIndex={0}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <svg className="toggle-icon" viewBox="0 0 24 24" fill="currentColor">
                    {showPassword ? (
                      <path d="M12 7c.55 0 1 .45 1 1v5c0 .55-.45 1-1 1s-1-.45-1-1V8c0-.55.45-1 1-1zm0 9c.55 0 1-.45 1-1s-.45-1-1-1-.1.45-1 1 .45 1 1 1zm-6.38-2.38C5.03 14.72 5 14.39 5 14c0-.39.03-.72.26-1.02L3.98 11H1v2h2v-1.22l2.99-2.98C6.46 9.84 6.48 9.39 6.5 9c0-.39-.02-.84-.15-1.24L8.07 4.22C7.7 4.07 7.31 4 6.89 4c-.59 0-1.14.21-1.56.57L2.71 5.64C2.21 6.09 2 6.6 2 7.15v5.7c0 .55.21 1.06.59 1.41zM18.89 13.62l1.28-1.27c.32-.31.53-.72.53-1.18V11h-2v.22l-2.99 2.98c-.19.3-.33.65-.37 1.03.04.38.18.73.37 1.03l2.2 2.19c.04.04.07.09.11.13.04-.04.07-.09.11-.13l2.2-2.19c.32-.31.53-.72.53-1.18 0-.45-.21-.87-.53-1.18zM16 12c0-.55-.45-1-1-1h-1V8c0-.55-.45-1-1-1s-1 .45-1 1v5c0 .55.45 1 1 1h1c.55 0 1-.45 1-1z"/>
                    ) : (
                      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                    )}
                  </svg>
                </button>
              </div>
            </div>

            <div className="input-group">
              <label htmlFor="confirm-password">Confirm Password</label>
              <div className="input-wrapper">
                <div className="input-glow"></div>
                <svg className="input-icon" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2 6c0-1.1.9-2 2-2h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6zm18 0L10 12l10 6V6z"/>
                </svg>
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="input-field"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  disabled={isLoading}
                  tabIndex={0}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  <svg className="toggle-icon" viewBox="0 0 24 24" fill="currentColor">
                    {showConfirmPassword ? (
                      <path d="M12 7c.55 0 1 .45 1 1v5c0 .55-.45 1-1 1s-1-.45-1-1V8c0-.55.45-1 1-1zm0 9c.55 0 1-.45 1-1s-.45-1-1-1-.1.45-1 1 .45 1 1 1zm-6.38-2.38C5.03 14.72 5 14.39 5 14c0-.39.03-.72.26-1.02L3.98 11H1v2h2v-1.22l2.99-2.98C6.46 9.84 6.48 9.39 6.5 9c0-.39-.02-.84-.15-1.24L8.07 4.22C7.7 4.07 7.31 4 6.89 4c-.59 0-1.14.21-1.56.57L2.71 5.64C2.21 6.09 2 6.6 2 7.15v5.7c0 .55.21 1.06.59 1.41zM18.89 13.62l1.28-1.27c.32-.31.53-.72.53-1.18V11h-2v.22l-2.99 2.98c-.19.3-.33.65-.37 1.03.04.38.18.73.37 1.03l2.2 2.19c.04.04.07.09.11.13.04-.04.07-.09.11-.13l2.2-2.19c.32-.31.53-.72.53-1.18 0-.45-.21-.87-.53-1.18zM16 12c0-.55-.45-1-1-1h-1V8c0-.55-.45-1-1-1s-1 .45-1 1v5c0 .55.45 1 1 1h1c.55 0 1-.45 1-1z"/>
                    ) : (
                      <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                    )}
                  </svg>
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={`submit-btn ${isLoading ? 'loading' : ''}`}
              disabled={isLoading}
            >
              <div className="btn-glow"></div>
              {isLoading ? (
                <>
                  <svg className="spinner" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" pathLength="0" className="spinner-path"/>
                  </svg>
                  Creating Account...
                </>
              ) : (
                <>
                  <svg className="arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                  Create Account
                </>
              )}
            </button>
          </form>

          <div className="form-footer">
            <p>Already have an account? <a href="/login">Sign In</a></p>
          </div>
        </div>

        <div className="card-footer">
          <p>© {new Date().getFullYear()} QuailSense</p>
        </div>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          padding: 0;
        }

        .signup-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 1.5rem;
          position: relative;
          background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #a7f3d0 100%);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          overflow: hidden;
        }

        /* Background Grid - LOWEST Z-INDEX */
        .bg-grid {
          position: absolute;
          inset: 0;
          background-image: 
            linear-gradient(rgba(22, 163, 74, 0.02) 1px, transparent 1px),
            linear-gradient(90deg, rgba(22, 163, 74, 0.02) 1px, transparent 1px);
          background-size: 40px 40px;
          animation: gridMove 25s linear infinite;
          z-index: 1;
          pointer-events: none;
        }

        @keyframes gridMove {
          0% { transform: translate(0, 0); }
          100% { transform: translate(40px, 40px); }
        }

        /* Particles - LOW Z-INDEX */
        .particles {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 2;
        }

        .particle {
          position: absolute;
          top: 15vh;
          width: var(--size);
          height: var(--size);
          background: radial-gradient(circle, rgba(22, 163, 74, 0.25) 0%, transparent 70%);
          border-radius: 50%;
          animation: float 8s ease-in-out infinite var(--delay);
          filter: blur(0.8px);
        }

        @media (max-width: 768px) {
          .particle {
            display: none;
          }
        }

        @keyframes float {
          0%, 100% { 
            transform: translateY(0px) rotate(0deg) scale(1);
            opacity: 0.5;
          }
          33% { 
            transform: translateY(-25px) rotate(120deg) scale(1.05);
            opacity: 1;
          }
          66% { 
            transform: translateY(-12px) rotate(240deg) scale(0.95);
            opacity: 0.7;
          }
        }

        /* Main Card - HIGH Z-INDEX */
        .signup-card {
          position: relative;
          z-index: 100;
          width: 100%;
          max-width: 400px;
          background: rgba(255, 255, 255, 0.97);
          backdrop-filter: blur(25px);
          border-radius: 24px;
          box-shadow: 
            0 30px 60px -20px rgba(22, 163, 74, 0.25),
            0 0 0 1px rgba(255, 255, 255, 0.6),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
          overflow: hidden;
          animation: cardFloat 6s ease-in-out infinite;
        }

        @keyframes cardFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }

        .card-header {
          background: linear-gradient(135deg, #16a34a 0%, #22c55e 50%, #16a34a 100%);
          background-size: 200% 200%;
          animation: gradientShift 4s ease infinite;
          padding: 3rem 2rem 2.5rem;
          text-align: center;
          color: white;
          position: relative;
          overflow: hidden;
          z-index: 101;
        }

        @keyframes gradientShift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        .sparkles {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 100;
        }

        .sparkles span {
          position: absolute;
          width: 3px;
          height: 3px;
          background: rgba(255, 255, 255, 0.9);
          border-radius: 50%;
          animation: sparkle 2s linear infinite;
        }

        .sparkles span:nth-child(1) { top: 20%; left: 15%; animation-delay: 0s; }
        .sparkles span:nth-child(2) { top: 60%; right: 15%; animation-delay: -0.5s; }
        .sparkles span:nth-child(3) { bottom: 25%; left: 70%; animation-delay: -1s; }
        .sparkles span:nth-child(4) { top: 70%; left: 10%; animation-delay: -1.5s; }

        @keyframes sparkle {
          0%, 100% { transform: scale(0); opacity: 0; }
          50% { transform: scale(1); opacity: 1; }
        }

        .logo-container {
          margin-bottom: 2rem;
          position: relative;
          z-index: 102;
        }

        .logo-glow {
          width: 100px;
          height: 100px;
          margin: 0 auto;
          position: relative;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(255, 255, 255, 0.25) 0%, transparent 70%);
          backdrop-filter: blur(20px);
          border: 3px solid rgba(255, 255, 255, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 25px rgba(255, 255, 255, 0.6);
          animation: logoPulse 3s ease-in-out infinite;
        }

        @keyframes logoPulse {
          0%, 100% { box-shadow: 0 0 25px rgba(255, 255, 255, 0.6); }
          50% { box-shadow: 0 0 40px rgba(255, 255, 255, 0.9); }
        }

        .logo {
          width: 70px;
          height: 70px;
          object-fit: contain;
        }

        .brand-title {
          font-size: 2.1rem;
          font-weight: 800;
          margin: 0 0 0.5rem 0;
          letter-spacing: -0.02em;
        }

        .brand-title span {
          background: linear-gradient(45deg, #ffffff, rgba(255,255,255,0.9));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .brand-subtitle {
          margin: 0;
          font-size: 1rem;
          opacity: 0.95;
          font-weight: 500;
        }

        .card-body {
          padding: 2.5rem 2rem 2rem;
          position: relative;
          z-index: 103;
        }

        .error-message {
          position: relative;
          background: linear-gradient(135deg, #fef2f2 0%, #fecaca 100%);
          border: 2px solid #f87171;
          color: #dc2626;
          padding: 1.25rem 1.25rem 1.25rem 2rem;
          border-radius: 16px;
          margin-bottom: 1.75rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.95rem;
          font-weight: 500;
          box-shadow: 0 8px 25px rgba(248, 113, 113, 0.25);
          animation: errorPop 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          z-index: 104;
        }

        .success-message {
          position: relative;
          background: linear-gradient(135deg, #f0fdf4 0%, #bbf7d0 100%);
          border: 2px solid #16a34a;
          color: #166534;
          padding: 1.25rem 1.25rem 1.25rem 2rem;
          border-radius: 16px;
          margin-bottom: 1.75rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.95rem;
          font-weight: 500;
          box-shadow: 0 8px 25px rgba(22, 163, 74, 0.25);
          animation: successPop 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
          z-index: 104;
        }

        .error-glow, .success-glow {
          position: absolute;
          inset: -2px;
          border-radius: 16px;
          animation: glowPulse 2s ease-in-out infinite alternate;
          z-index: -1;
        }

        .error-glow {
          background: radial-gradient(circle, rgba(248, 113, 113, 0.25) 0%, transparent 70%);
        }

        .success-glow {
          background: radial-gradient(circle, rgba(22, 163, 74, 0.25) 0%, transparent 70%);
        }

        @keyframes errorPop {
          0% { transform: scale(0.95); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }

        @keyframes successPop {
          0% { transform: scale(0.95); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }

        @keyframes glowPulse {
          0% { opacity: 0.6; }
          100% { opacity: 1; }
        }

        .error-icon, .success-icon {
          width: 20px;
          height: 20px;
          flex-shrink: 0;
        }

        .input-group {
          margin-bottom: 2rem;
          position: relative;
          z-index: 105;
        }

        .input-group label {
          display: block;
          font-size: 0.9rem;
          font-weight: 700;
          color: #1f2937;
          margin-bottom: 1rem;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          background: rgba(255, 255, 255, 0.8);
          border: 2px solid rgba(22, 163, 74, 0.2);
          border-radius: 16px;
          padding: 1.25rem 1rem 1.25rem 1.5rem;
          backdrop-filter: blur(20px);
          transition: all 0.3s ease;
          z-index: 106;
          pointer-events: auto;
          gap: 0.75rem;
          max-width: 100%;
          overflow: hidden;
        }

        .input-glow {
          position: absolute;
          inset: 0;
          border-radius: 16px;
          background: radial-gradient(circle at 20% 50%, rgba(22, 163, 74, 0.08) 0%, transparent 50%);
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: -1;
          pointer-events: none;
        }

        .input-wrapper:hover {
          border-color: #16a34a;
          box-shadow: 0 12px 30px rgba(22, 163, 74, 0.15);
        }

        .input-wrapper:focus-within {
          border-color: #16a34a;
          background: rgba(255, 255, 255, 0.95);
          box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.15);
          transform: translateY(-2px);
        }

        .input-wrapper:focus-within .input-glow {
          opacity: 1;
        }

        .input-icon {
          width: 20px;
          height: 20px;
          color: #6b7280;
          flex-shrink: 0;
          transition: color 0.2s ease;
          pointer-events: none;
        }

        .input-wrapper:focus-within .input-icon {
          color: #16a34a;
        }

        .input-field {
          flex: 1;
          min-width: 0;
          border: none;
          background: transparent;
          font-size: 1rem;
          color: #111827;
          padding: 0.5rem 0;
          outline: none;
          font-weight: 500;
          z-index: 107;
          pointer-events: auto;
        }

        .input-field::placeholder {
          color: #9ca3af;
        }

        .input-field:focus {
          outline: none;
        }

        .password-toggle {
          position: relative;
          z-index: 108;
          background: rgba(22, 163, 74, 0.15);
          border: 1px solid rgba(22, 163, 74, 0.25);
          padding: 0.625rem 0.625rem;
          cursor: pointer;
          color: #16a34a;
          border-radius: 10px;
          transition: all 0.2s ease;
          flex-shrink: 0;
          pointer-events: auto;
          flex-basis: auto;
          max-width: 44px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .password-toggle:hover:not(:disabled) {
          background: #16a34a;
          color: white;
          transform: scale(1.03);
        }

        .password-toggle:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .toggle-icon {
          width: 18px;
          height: 18px;
          flex-shrink: 0;
        }

        .signup-form {
          position: relative;
          z-index: 105;
        }

        .submit-btn {
          position: relative;
          width: 100%;
          padding: 1.5rem 2rem;
          background: linear-gradient(135deg, #16a34a 0%, #22c55e 100%);
          color: white;
          border: none;
          border-radius: 16px;
          font-size: 1.05rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          box-shadow: 0 12px 30px rgba(22, 163, 74, 0.35);
          z-index: 106;
        }

        .btn-glow {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 30% 20%, rgba(255,255,255,0.3) 0%, transparent 50%);
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: -1;
          pointer-events: none;
        }

        .submit-btn:hover:not(:disabled) .btn-glow {
          opacity: 1;
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 20px 40px rgba(22, 163, 74, 0.45);
        }

        .arrow-icon {
          width: 20px;
          height: 20px;
          transition: transform 0.2s ease;
        }

        .submit-btn:hover .arrow-icon {
          transform: translateX(3px);
        }

        .submit-btn:disabled {
          background: #6ee7b7;
          cursor: not-allowed;
          transform: none;
        }

        .spinner {
          width: 20px;
          height: 20px;
        }

        .spinner-path {
          stroke-dasharray: 32;
          stroke-dashoffset: 32;
          animation: spin 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }

        @keyframes spin {
          to {
            stroke-dashoffset: 0;
          }
        }

        .form-footer {
          text-align: center;
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 1px solid #e2e8f0;
          z-index: 104;
        }

        .form-footer p {
          margin: 0;
          color: #6b7280;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .form-footer a {
          color: #16a34a;
          text-decoration: none;
          font-weight: 600;
        }

        .form-footer a:hover {
          text-decoration: underline;
        }

        .card-footer {
          padding: 1.5rem 2rem;
          text-align: center;
          color: #6b7280;
          font-size: 0.8rem;
          font-weight: 500;
          border-top: 1px solid #e2e8f0;
          background: rgba(248, 250, 252, 0.8);
          z-index: 103;
        }

        /* RESPONSIVE */
        @media (max-width: 480px) {
          .signup-container {
            padding: 1rem;
          }
          
          .signup-card {
            max-width: none;
            margin: 0;
          }
          
          .card-header {
            padding: 2.5rem 1.75rem 2rem;
          }
          
          .card-body {
            padding: 2rem 1.75rem 1.5rem;
          }
          
          .brand-title {
            font-size: 1.9rem;
          }
          
          .logo-glow {
            width: 90px;
            height: 90px;
          }
          
          .logo {
            width: 65px;
            height: 65px;
          }

          .input-wrapper {
            padding: 1rem 0.75rem 1rem 1.25rem;
            gap: 0.5rem;
          }
          
          .password-toggle {
            padding: 0.5rem;
            max-width: 40px;
            height: 36px;
          }
        }

        @media (max-width: 360px) {
          .input-wrapper {
            padding: 0.875rem 0.625rem 0.875rem 1.125rem;
          }
        }
      `}</style>
    </div>
  );
}