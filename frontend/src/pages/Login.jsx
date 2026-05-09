import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./login.css";

const API =
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://laovip-lotto.onrender.com";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const login = async () => {
    const res = await axios.post(API + "/api/admin/login", {
      username,
      password,
    });

    if (res.data.success) {
      localStorage.setItem("admin", "true");
      navigate("/admin");
    } else {
      alert("ລ໋ອກອິນບໍ່ຖືກ");
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h2>🔐 Admin Panel</h2>

        <input
          placeholder="Username"
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={login}>Login</button>
      </div>
    </div>
  );
}