import { useEffect, useState } from "react";
import axios from "axios";
import "./home.css";

export default function Home() {
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);

  const [displayNumber, setDisplayNumber] = useState("00000"); // 🔥 ตัวหมุน
  const [finalNumber, setFinalNumber] = useState("00000");     // 🔥 ตาราง (ห้ามหมุน)

  const [displayBalls, setDisplayBalls] = useState(["01","02","03","04"]);

  // =========================
  // 🔄 โหลดข้อมูล
  // =========================
  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/lottery");
      const his = await axios.get("http://localhost:5000/api/history");
      const ballRes = await axios.get("http://localhost:5000/api/balls");

      setData(res.data);
      setHistory(his.data || []);

      // 🔥 ก่อนเวลา
      if (res.data.status === "waiting") {
        setDisplayNumber("00000");
        setFinalNumber("00000");
        setDisplayBalls(["01","02","03","04"]);
      }

      // 🔥 ช่วงลูกบอลหมุน
      if (res.data.status === "ball-running") {
        setDisplayNumber("00000");   // สำคัญ
        setFinalNumber("00000");     // ตารางยัง 00000
      }

      // 🔥 ช่วงเลขหมุน
      if (res.data.status === "number-running") {
        setFinalNumber("00000");     // ตารางห้ามเปลี่ยน
      }

      // 🔥 จบ
      if (res.data.status === "stopped") {
        setDisplayNumber(res.data.number);
        setFinalNumber(res.data.number); // ค่อยโชจริง
        setDisplayBalls(ballRes.data.values);
      }

    } catch (err) {
      console.log(err);
    }
  };

  // =========================
  // 🎱 ลูกบอลหมุน
  // =========================
  useEffect(() => {
    if (!data) return;

    if (data.status === "ball-running") {
      const spin = setInterval(() => {
        let temp = [];
        while (temp.length < 4) {
          let n = Math.floor(Math.random() * 40) + 1;
          let s = n.toString().padStart(2, "0");
          if (!temp.includes(s)) temp.push(s);
        }
        setDisplayBalls(temp);
      }, 100);

      return () => clearInterval(spin);
    }

  }, [data]);

  // =========================
  // 🎰 เลขหมุน
  // =========================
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
               : ""
          }
        </h3>

          {/* 🔥 เลขใหญ่ (หมุนได้) */}
          <div className="big-number">{displayNumber}</div>

          <p className="center">ເລກ 4 ນາມສັດ</p>

          <div className="balls">
            {displayBalls.map((b, i) => (
              <div key={i} className="ball">{b}</div>
            ))}
          </div>

          <p className="center">
            ອອກຜົນລາງວັນ {data.endTime}
          </p>

          {/* 🔥 ตาราง (ห้ามหมุน) */}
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
              {history.map((h, i) => (
                <tr key={i}>
                  <td>{h.date}</td>
                  <td>{h.number}</td>
                  <td>{h.number.slice(2)}</td>
                  <td>{h.number.slice(3)}</td>
                  <td>{h.balls?.join(" - ")}</td>
                </tr>
              ))}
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

      <div className="footer">Copyright 2026 © ລາວວີໄອພີ(LAO-VIP)2.3.0.4</div>
    </div>
  );
}