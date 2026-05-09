import { useEffect, useState } from "react";
import axios from "axios";
import "./home.css";

const API =
  window.location.hostname === "localhost"
    ? "http://localhost:5000"
    : "https://laovip-lotto.onrender.com";

export default function Home() {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);

  const [displayNumber, setDisplayNumber] = useState("00000");
  const [finalNumber, setFinalNumber] = useState("00000");
  const [displayBalls, setDisplayBalls] = useState(["01","02","03","04"]);

  useEffect(() => {
    fetchData();

    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [lotteryRes, historyRes, ballsRes] = await Promise.all([
        axios.get(API + "/api/lottery"),
        axios.get(API + "/api/history"),
        axios.get(API + "/api/balls"),
      ]);

      const lotto = lotteryRes.data;
      const balls = ballsRes.data;

      setData(lotto);
      setHistory(historyRes.data || []);

      // =====================
      // WAITING
      // =====================
      if (lotto.status === "waiting") {
        setDisplayNumber("00000");
        setFinalNumber("00000");
        setDisplayBalls(["01","02","03","04"]);
      }

      // =====================
      // BALL RUNNING
      // =====================
      else if (lotto.status === "ball-running") {
        setDisplayNumber("00000");
        setFinalNumber("00000");

        // 🔄 สุ่มลูกบอล
        let temp = [];
        while (temp.length < 4) {
          let n = Math.floor(Math.random() * 40) + 1;
          let s = n.toString().padStart(2, "0");
          if (!temp.includes(s)) temp.push(s);
        }
        setDisplayBalls(temp);
      }

      // =====================
      // NUMBER RUNNING (🔥 จุดสำคัญ)
      // =====================
      else if (lotto.status === "number-running") {
        setFinalNumber("00000");

        // 🎱 ใช้ลูกบอลจริงทันที
        if (balls?.values) {
          setDisplayBalls(balls.values);
        }
      }

      // =====================
      // STOPPED
      // =====================
      else if (lotto.status === "stopped") {
        const num = lotto.number || "00000";

        setDisplayNumber(num);
        setFinalNumber(num);

        if (balls?.values) {
          setDisplayBalls(balls.values);
        }
      }

    } catch (err) {
      console.log("❌ API ERROR:", err.message);
    }
  };

  // 🎰 เลขหมุน
  useEffect(() => {
    if (!data) return;

    if (data.status === "number-running") {
      const spin = setInterval(() => {
        const random = Math.floor(Math.random() * 99999)
          .toString()
          .padStart(5, "0");

        setDisplayNumber(random);
      }, 80);

      return () => clearInterval(spin);
    }
  }, [data]);

  if (!data) return <div>ກຳລັງໂຫຼດ...</div>;

  return (
    <div className="container">

      <div className="header-img">
        <img src="/ads.png" alt="banner" />
      </div>

      <div className="main">

        <div className="content">

          <h3>
            ລາວ ວີໄອພີ (LAO-VIP) ງວດປະຈຳວັນທີ່ {
              data.date
                ? data.date.split("-").reverse().join("/")
                : "-"
            }
          </h3>

          <div className="big-number">{displayNumber}</div>

          <p className="center">ເລກ 4 ນາມສັດ</p>

          <div className="balls">
            {displayBalls.map((b, i) => (
              <div key={i} className="ball">{b}</div>
            ))}
          </div>

          <p className="center">
            ອອກຜົນລາງວັນ {data.endTime || "-"}
          </p>

          <table className="result-table">
            <tbody>
              <tr><td>ເລກ 5 ຕົວ</td><td>{finalNumber}</td></tr>
              <tr><td>ເລກ 4 ຕົວ</td><td>{finalNumber.slice(1)}</td></tr>
              <tr><td>ເລກ 3 ຕົວ</td><td>{finalNumber.slice(2)}</td></tr>
              <tr><td>ເລກ 2 ຕົວເທິງ</td><td>{finalNumber.slice(3)}</td></tr>
              <tr><td>ເລກ 2 ຕົວລຸ່ມ</td><td>{finalNumber.slice(0,2)}</td></tr>
            </tbody>
          </table>

          <h3>ປະຫວັດ</h3>

          <table className="history-table">
            <thead>
              <tr>
                <th>ງວດວັນທີ່</th>
                <th>ເລກ5 ຕົວ</th>
                <th>ເລກ 3 ຕົວ</th>
                <th>ເລກ 2 ຕົວ</th>
                <th>ເລກ 4 ນາມສັດ</th>
              </tr>
            </thead>

            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan="5">ຍັງບໍ່ມີຂໍ້ມູນ</td>
                </tr>
              ) : (
                history.map((h, i) => (
                  <tr key={i}>
                    <td>{h.date}</td>
                    <td>{h.number}</td>
                    <td>{h.number.slice(2)}</td>
                    <td>{h.number.slice(3)}</td>
                    <td>{h.balls?.join(" - ")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

        </div>

        <div className="sidebar">
          <img src="/ads2.png" />
          <img src="/ads3.png" />
          <img src="/ads4.png" />
          <img src="/ads5.png" />
        </div>

      </div>

      <div className="footer">
        Copyright 2026 © ລາວວີໄອພີ(LAO-VIP)
      </div>
    </div>
  );
}