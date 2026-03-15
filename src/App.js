import React, { useState, useEffect } from "react";
import { ethers } from "ethers";
import * as snarkjs from "snarkjs";
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate } from "react-router-dom";

// --- Configuration ---
const contractAddress = "0x01A69092E058E69640e10fe2E5FCA32819452d6b"; 
const abi = [
  "function verifyProof(uint[2] pA, uint[2][2] pB, uint[2] pC, uint[2] pubSignals) public view returns (bool)"
];

// --- 1. Login Component ---
function Login({ setAuth }) {
  const [randomPassword, setRandomPassword] = useState("");
  const [userKey, setUserKey] = useState("");
  const [status, setStatus] = useState("");
  const navigate = useNavigate();

  const generateAndVerify = async () => {
    try {
      if (!window.ethereum) {
        setStatus("❌ Please install MetaMask!");
        return;
      }
      setStatus("⏳ Generating Proof...");
      
      const passwordHashHex = ethers.id(randomPassword); 
      const fieldLimit = window.BigInt("21888242871839275222246405745257275088548364400416034343698204186575808495617");
      const passwordInt = window.BigInt(passwordHashHex) % fieldLimit;

      const input = {
        passwordHash: passwordInt.toString(),
        secretKey: window.BigInt(userKey).toString(), 
      };

      const { proof, publicSignals } = await snarkjs.groth16.fullProve(
        input, "/password.wasm", "/password_final.zkey"
      );

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(contractAddress, abi, signer);

      const isValid = await contract.verifyProof(
        [proof.pi_a[0], proof.pi_a[1]], 
        [[proof.pi_b[0][1], proof.pi_b[0][0]], [proof.pi_b[1][1], proof.pi_b[1][0]]], 
        [proof.pi_c[0], proof.pi_c[1]], 
        publicSignals
      );

      if (isValid) {
        setStatus("✅ Access Granted!");
        setAuth(true); 
        setTimeout(() => navigate("/desktop"), 1500); 
      } else {
        setStatus("❌ Access Denied!");
      }
    } catch (error) {
      console.error(error);
      setStatus("❌ Verification failed.");
    }
  };

  // Input common style to hide text like a password but block eye-icon
  const inputStyle = {
    display: "block",
    width: "250px",
    padding: "12px",
    margin: "10px auto",
    borderRadius: "5px",
    border: "1px solid #444",
    backgroundColor: "#1e1e2e",
    color: "white",
    outline: "none",
    WebkitTextSecurity: "disc", // This hides text with dots like password but NO eye icon
    MozTextSecurity: "disc",
  };

  return (
    <div style={{ height: "100vh", display: "flex", justifyContent: "center", alignItems: "center", backgroundColor: "#1e1e2e", color: "white", fontFamily: "Segoe UI, sans-serif" }}>
      <div style={{ padding: "40px", backgroundColor: "#2b2b3b", borderRadius: "15px", textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,0.5)" }}>
        <h2 style={{ marginBottom: "20px" }}>ZKP System Login</h2>
        
        {/* Using autocomplete="off" and custom style to prevent browser popups */}
        <input 
          type="text" 
          placeholder="Random Password" 
          autoComplete="off"
          value={randomPassword} 
          onChange={(e) => setRandomPassword(e.target.value)} 
          style={inputStyle}
        />
        
        <input 
          type="text" 
          placeholder="Secret Key" 
          autoComplete="off"
          value={userKey} 
          onChange={(e) => setUserKey(e.target.value)} 
          style={inputStyle}
        />

        <button 
          onClick={generateAndVerify} 
          style={{ marginTop: "15px", padding: "12px 28px", backgroundColor: "#0078D7", color: "white", border: "none", borderRadius: "5px", cursor: "pointer", fontWeight: "600" }}
        >
          Unlock System
        </button>
        <p style={{ marginTop: "20px", color: status.includes("✅") ? "#4CAF50" : "#ffa500" }}>{status}</p>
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
        <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
          <TaskbarIcon img="/start.png" width="24" />
          <div style={{ 
            backgroundColor: "rgba(255,255,255,0.15)", borderRadius: "20px", display: "flex", alignItems: "center", padding: "0 15px", height: "32px", width: "180px", marginLeft: "5px"
          }}>
            <img src="/search.png" width="16" alt="search" style={{ opacity: 0.8 }} />
            <span style={{ color: "white", fontSize: "13px", marginLeft: "10px", opacity: 0.7 }}>Search</span>
          </div>
        </div>

        <div style={{ flex: 1 }}></div>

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