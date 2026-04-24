import { useState } from "react";
import axios from "axios";
import "./admin.css";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const login = async () => {
    try {
      const res = await axios.post("http://localhost:5000/api/admin/login", {
        username,
        password
      });

      if (res.data.success) {
        localStorage.setItem("admin", "true");

        // ✅ ใช้ replace ดีกว่า
        window.location.replace("/admin");
      } else {
        alert("ລ໋ອກອິນບໍ່ຖືກ");
      }
    } catch (err) {
      alert("Server error");
      console.log(err);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>🔐 Admin Login</h2>

        <input
          placeholder="Username"
          onChange={e => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          onChange={e => setPassword(e.target.value)}
        />

        <button onClick={login}>Login</button>
      </div>
    </div>
  );
}