import { useState, useEffect } from "react";
import axios from "axios";
import "./admin.css";

export default function Admin() {

  const [number, setNumber] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [balls, setBalls] = useState(["01","02","03","04"]);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const res = await axios.get("http://localhost:5000/api/history");
    setHistory(res.data || []);
  };

  // ✅ บันทึกทั้งหมด
  const saveAll = async () => {
    if (!date || !number || !startTime || !endTime) {
      alert("กรอกข้อมูลให้ครบ");
      return;
    }

    await axios.post("http://localhost:5000/api/admin/save-all", {
      date,
      number,
      balls,
      startTime,
      endTime
    });

    alert("บันทึกสำเร็จ ✅");
    loadHistory();
  };

  // 🔐 logout
  const logout = () => {
    localStorage.removeItem("admin");
    window.location.href = "/login";
  };

  return (
    <div className="admin-container">

      {/* 🔝 TOPBAR */}
      <div className="topbar">
        <h2>⚙️ ADMIN PANEL</h2>
        <button className="logout" onClick={logout}>Logout</button>
      </div>

      {/* 🎰 เลข + วันที่ */}
      <div className="card">
        <h3>🎰 ตั้งค่าหวย</h3>

        <div className="row">
          <input
            placeholder="เลข 5 ตัว"
            value={number}
            onChange={e => setNumber(e.target.value)}
          />

          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>
      </div>

      {/* ⏱ เวลา */}
      <div className="card">
        <h3>⏱ เวลา</h3>

        <div className="row">
          <input
            type="time"
            value={startTime}
            onChange={e => setStartTime(e.target.value)}
          />

          <input
            type="time"
            value={endTime}
            onChange={e => setEndTime(e.target.value)}
          />
        </div>
      </div>

      {/* 🎱 ลูกบอล */}
      <div className="card">
        <h3>🎱 ลูกบอล</h3>

        <div className="row">
          {balls.map((b, i) => (
            <input
              key={i}
              value={b}
              onChange={(e) => {
                const arr = [...balls];
                arr[i] = e.target.value;
                setBalls(arr);
              }}
            />
          ))}
        </div>
      </div>

      {/* 💾 ปุ่ม */}
      <button onClick={saveAll} className="save-btn">
        💾 บันทึกทั้งหมด
      </button>

      {/* 📊 ประวัติ */}
      <div className="card">
        <h3>📊 ประวัติ</h3>

        <table className="history-table">
          <thead>
            <tr>
              <th>วันที่</th>
              <th>เลข</th>
              <th>ลูกบอล</th>
            </tr>
          </thead>

          <tbody>
            {history.map((h, i) => (
              <tr key={i}>
                <td>{h.date.split("-").reverse().join("/")}</td>
                <td>{h.number}</td>
                <td>{h.balls?.join(" - ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}