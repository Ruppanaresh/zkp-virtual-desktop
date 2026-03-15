import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import * as snarkjs from "snarkjs";
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate } from "react-router-dom";

// --- 1. Login Component ---
function Login({ setAuth }) {
  const [randomPassword, setRandomPassword] = useState("");
  const [userKey, setUserKey] = useState("");
  const [status, setStatus] = useState("");
  const navigate = useNavigate();

  const generateAndVerify = async () => {
    try {
      setStatus("⏳ Verifying...");
      // ... (nee patha ZKP verification logic ikkada untundi)
      // Ikkada dummy success for testing, nuvvu nee patha contract logic ni ikkada unchuko
      setAuth(true); 
      navigate("/desktop");
    } catch (e) { setStatus("❌ Error"); }
  };

  return (
    <div style={{ height: "100vh", display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "#1e1e2e", color: "white" }}>
      <div style={{ padding: "40px", backgroundColor: "#2b2b3b", borderRadius: "15px", textAlign: "center" }}>
        <h2>ZKP System Login</h2>
        <input type="text" placeholder="Password" value={randomPassword} onChange={(e) => setRandomPassword(e.target.value)} style={{ display: "block", margin: "10px auto", padding: "10px", width: "250px" }} />
        <input type="password" placeholder="Secret Key" value={userKey} onChange={(e) => setUserKey(e.target.value)} style={{ display: "block", margin: "10px auto", padding: "10px", width: "250px" }} />
        <button onClick={generateAndVerify} style={{ padding: "10px 20px", cursor: "pointer", backgroundColor: "#0078D7", color: "white", border: "none" }}>Unlock</button>
        <p>{status}</p>
      </div>
    </div>
  );
}

// --- 2. Virtual Desktop Component ---
function VirtualDesktop() {
  const [time, setTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [date, setDate] = useState(new Date().toLocaleDateString());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setDate(new Date().toLocaleDateString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ 
      height: "100vh", width: "100vw",
      backgroundImage: `url('/windows_wallpaper.jpg')`, 
      backgroundSize: "cover", backgroundPosition: 'center',
      position: "relative", fontFamily: "Segoe UI, sans-serif", overflow: "hidden"
    }}>
      
      {/* Desktop Icons - 2 Columns layout */}
      <div style={{ padding: "20px", display: "flex", flexDirection: "column", flexWrap: "wrap", height: "90vh", alignContent: "flex-start", gap: "10px" }}>
        <DesktopIcon img="/pc.png" label="My PC" />
        <DesktopIcon img="/folder.png" label="ZKP Project" />
        <DesktopIcon img="/bin.png" label="Recycle Bin" />
        <DesktopIcon img="/chrome.png" label="Google Chrome" />
        <DesktopIcon img="/edge.png" label="Microsoft Edge" />
        <DesktopIcon img="/explorer.png" label="File Explorer" />
        <DesktopIcon img="/whatsapp.png" label="WhatsApp" />
        <DesktopIcon img="/vscode.png" label="VS Code" />
      </div>

      {/* Taskbar */}
      <div style={{ 
        position: "absolute", bottom: 0, width: "100%", height: "48px", 
        backgroundColor: "rgba(20, 20, 20, 0.85)", display: "flex", alignItems: "center", padding: "0 10px", backdropFilter: "blur(15px)", borderTop: "1px solid rgba(255,255,255,0.1)"
      }}>
        
        {/* Windows Start & Search */}
        <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
          <TaskbarIcon img="/start.png" width="24" />
          <div style={{ 
            backgroundColor: "rgba(255,255,255,0.15)", borderRadius: "20px", display: "flex", alignItems: "center", padding: "0 15px", height: "32px", width: "180px", marginLeft: "5px"
          }}>
            <img src="/search.png" width="16" alt="search" style={{ opacity: 0.8 }} />
            <span style={{ color: "white", fontSize: "13px", marginLeft: "10px", opacity: 0.7 }}>Search</span>
          </div>
        </div>

        {/* Center Icons (Optional, common in Win 11) */}
        <div style={{ flex: 1 }}></div>

        {/* Right Side Tray Area */}
        <div style={{ display: "flex", alignItems: "center", gap: "15px", color: "white", fontSize: "12px", paddingRight: "10px" }}>
          <img src="/volume.png" width="18" alt="vol" style={{ opacity: 0.9 }} />
          <span>ENG</span>
          <div style={{ textAlign: "right", cursor: "default" }}>
            <div>{time}</div>
            <div>{date}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DesktopIcon({ img, label }) {
  return (
    <div style={{ textAlign: "center", width: "90px", padding: "10px", cursor: "pointer", borderRadius: "5px" }} 
         onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'} 
         onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
      <img src={img} width="45" alt={label} onError={(e) => e.target.src="https://cdn-icons-png.flaticon.com/512/1243/1243924.png"} />
      <p style={{ color: "white", fontSize: "12px", marginTop: "5px", textShadow: "1px 1px 3px black" }}>{label}</p>
    </div>
  );
}

function TaskbarIcon({ img, width }) {
  return (
    <div style={{ width: "40px", height: "40px", display: "flex", justifyContent: "center", alignItems: "center", cursor: "pointer", borderRadius: "4px" }} 
         onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'} 
         onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
      <img src={img} width={width} alt="icon" />
    </div>
  );
}

export default function App() {
  const [isAuth, setIsAuth] = useState(false);
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login setAuth={setIsAuth} />} />
        <Route path="/desktop" element={isAuth ? <VirtualDesktop /> : <Navigate to="/" />} />
      </Routes>
    </Router>
  );
}