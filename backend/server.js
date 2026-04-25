const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

// ✅ path สำหรับ Render
const DB = __dirname + "/data/database.json";

// ✅ อ่าน DB แบบปลอดภัย
const readDB = () => {
  try {
    if (!fs.existsSync(DB)) {
      return {
        admin: { username: "admin", password: "1234" },
        current: { status: "waiting", number: "00000" },
        history: [],
        balls: { status: "waiting", values: ["01", "02", "03", "04"] },
        schedule: [],
      };
    }
    return JSON.parse(fs.readFileSync(DB));
  } catch (e) {
    console.log("❌ readDB error:", e);
    return {
      admin: { username: "admin", password: "1234" },
      current: { status: "waiting", number: "00000" },
      history: [],
      balls: { status: "waiting", values: ["01", "02", "03", "04"] },
      schedule: [],
    };
  }
};

// ✅ เขียน DB แบบกัน crash
const writeDB = (data) => {
  try {
    fs.writeFileSync(DB, JSON.stringify(data, null, 2));
  } catch (e) {
    console.log("❌ writeDB error:", e);
  }
};

// =====================
// 🕒 แปลงเวลา
// =====================
function parseTime(timeStr) {
  const [h, m] = timeStr.split(":");
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
}

// =====================
// 🎱 random ลูกบอล
// =====================
function randomBall() {
  return Math.floor(Math.random() * 40 + 1)
    .toString()
    .padStart(2, "0");
}

// =====================
// 🔥 AUTO SYSTEM
// =====================
function checkAndUpdate() {
  try {
    const db = readDB();
    const now = new Date();
    const today = now.toISOString().split("T")[0];

    const schedule = db.schedule.find((s) => s.date === today);

    if (!schedule) return;

    const start = parseTime(schedule.startTime);
    const end = parseTime(schedule.endTime);
    const middle = new Date(start.getTime() + (end - start) / 2);

    db.current.date = today;

    if (now < start) {
      db.current.status = "waiting";
      db.current.number = "00000";
      db.balls.status = "waiting";
    } else if (now >= start && now < middle) {
      db.current.status = "ball-running";
      db.balls.status = "running";
      db.current.number = "00000";
      db.balls.values = Array.from({ length: 4 }, () => randomBall());
    } else if (now >= middle && now < end) {
      db.current.status = "number-running";
      db.current.number = Math.floor(Math.random() * 99999)
        .toString()
        .padStart(5, "0");
    } else {
      db.current.status = "stopped";
      db.current.number = schedule.number;
      db.balls.values = schedule.balls;
      db.balls.status = "stopped";
    }

    writeDB(db);
  } catch (e) {
    console.log("❌ checkAndUpdate error:", e);
  }
}

// 🔥 ลดโหลด (สำคัญมาก)
setInterval(checkAndUpdate, 10000);

// =====================
// API
// =====================

app.get("/", (req, res) => {
  res.send("API RUNNING");
});

app.post("/api/admin/login", (req, res) => {
  const db = readDB();
  const { username, password } = req.body;

  if (
    username === db.admin.username &&
    password === db.admin.password
  ) {
    return res.json({ success: true });
  }

  res.json({ success: false });
});

app.get("/api/lottery", (req, res) => {
  res.json(readDB().current);
});

app.get("/api/history", (req, res) => {
  res.json(readDB().history);
});

app.get("/api/balls", (req, res) => {
  res.json(readDB().balls);
});

app.get("/api/schedule", (req, res) => {
  res.json(readDB().schedule);
});

app.post("/api/admin/save-all", (req, res) => {
  const db = readDB();

  const { date, number, balls, startTime, endTime } = req.body;

  db.schedule = db.schedule.filter((s) => s.date !== date);

  db.schedule.push({
    date,
    number,
    balls,
    startTime,
    endTime,
  });

  writeDB(db);

  res.json({ message: "saved" });
});

// =====================
// 🚀 PORT FIX
// =====================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("🚀 RUNNING on port " + PORT);
});