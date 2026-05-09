import { useState, useEffect } from "react";
import axios from "axios";
import {
  Settings,
  Users,
  BarChart3,
  Ticket,
  Calendar,
  Clock,
  CircleDot
} from "lucide-react";
import "./admin.css";

const API =
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://laovip-lotto.onrender.com";

export default function Admin() {
  const [number, setNumber] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [balls, setBalls] = useState(["01", "02", "03", "04"]);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadHistory();

    // 👉 ใส่ค่า default วันนี้ (กันลืม)
    const today = new Date().toISOString().split("T")[0];
    setDate(today);
  }, []);

  const loadHistory = async () => {
    const res = await axios.get(API + "/api/history");
    setHistory(res.data || []);
  };

  const saveAll = async () => {
    if (!date || !number || !startTime || !endTime) {
      alert("❌ กรุณากรอกข้อมูลให้ครบ");
      return;
    }

    try {
      const res = await axios.post(API + "/api/admin/save-all", {
        date,
        number,
        balls,
        startTime,
        endTime
      });

      if (res.data.success) {
        alert("✅ บันทึกสำเร็จ");
        loadHistory();
      } else {
        alert("❌ บันทึกไม่สำเร็จ");
      }
    } catch (err) {
      alert("❌ Server error");
    }
  };

  const logout = () => {
    localStorage.removeItem("admin");
    window.location.href = "/login";
  };

  return (
    <div className="admin-container">

      {/* TOPBAR */}
      <div className="topbar">
        <div>🛡 Admin: <b>admin</b></div>
        <button className="logout-btn" onClick={logout}>
          ออกจากระบบ
        </button>
      </div>

      {/* DASHBOARD */}
      <div className="dashboard">
        <div className="menu-card">
          <Ticket className="icon red" />
          <span>ตั้งค่าหวย</span>
        </div>

        <div className="menu-card">
          <BarChart3 className="icon blue" />
          <span>ประวัติ</span>
        </div>

        <div className="menu-card">
          <Users className="icon green" />
          <span>ผู้ใช้งาน</span>
        </div>

        <div className="menu-card">
          <Settings className="icon purple" />
          <span>ระบบ</span>
        </div>
      </div>

      {/* FORM */}
      <div className="form-section">

        <div className="card">
          <h3><Ticket size={18}/> เลขรางวัล</h3>
          <input
            placeholder="12345"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
          />
        </div>

        <div className="card">
          <h3><Calendar size={18}/> วันที่</h3>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="card">
          <h3><Clock size={18}/> เวลา</h3>
          <div className="row">
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
        </div>

        <div className="card">
          <h3><CircleDot size={18}/> ลูกบอล</h3>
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

      </div>

      {/* SAVE */}
      <button className="save-btn" onClick={saveAll}>
        💾 บันทึกทั้งหมด
      </button>

      {/* HISTORY */}
      <div className="card">
        <h3><BarChart3 size={18}/> ประวัติย้อนหลัง</h3>

        <table className="history-table">
          <thead>
            <tr>
              <th>วันที่</th>
              <th>เลข</th>
              <th>ลูกบอล</th>
            </tr>
          </thead>

          <tbody>
            {history.length === 0 ? (
              <tr>
                <td colSpan="3">ยังไม่มีข้อมูล</td>
              </tr>
            ) : (
              history.map((h, i) => (
                <tr key={i}>
                  <td>{h.date}</td>
                  <td>{h.number}</td>
                  <td>{h.balls?.join(" - ")}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}