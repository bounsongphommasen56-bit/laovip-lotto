const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

const DB = __dirname + "/data/database.json";

/* =====================
   📦 DB
===================== */
const readDB = () => {
  try {
    if (!fs.existsSync(DB)) {
      return {
        admin: { username: "admin", password: "1234" },
        current: { status: "waiting", number: "00000", date: "" },
        history: [],
        balls: { status: "waiting", values: ["01","02","03","04"] },
        schedule: []
      };
    }
    return JSON.parse(fs.readFileSync(DB));
  } catch {
    return {
      admin: { username: "admin", password: "1234" },
      current: { status: "waiting", number: "00000", date: "" },
      history: [],
      balls: { status: "waiting", values: ["01","02","03","04"] },
      schedule: []
    };
  }
};

const writeDB = (data) => {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2));
};

/* =====================
   🕒 TIME
===================== */
function getTodayLocal() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  const local = new Date(now.getTime() - offset);
  return local.toISOString().split("T")[0];
}

function parseTimeLocal(dateStr, timeStr) {
  const [y, mo, d] = dateStr.split("-");
  const [h, m] = timeStr.split(":");

  return new Date(
    Number(y),
    Number(mo) - 1,
    Number(d),
    Number(h),
    Number(m),
    0
  );
}

/* =====================
   🎱 RANDOM
===================== */
function randomBall() {
  return Math.floor(Math.random() * 40 + 1)
    .toString()
    .padStart(2, "0");
}

/* =====================
   🔥 CORE SYSTEM
===================== */
function runSystem() {
  const db = readDB();
  const now = new Date();
  const today = getTodayLocal();

  const s = db.schedule.find(x => x.date === today);

  if (!s) {
    db.current.status = "waiting";
    db.current.number = "00000";
    writeDB(db);
    return;
  }

  const start = parseTimeLocal(s.date, s.startTime);
  const end = parseTimeLocal(s.date, s.endTime);
  const middle = new Date(start.getTime() + (end - start) / 2);

  db.current.date = today;

  // =====================
  // BEFORE START
  // =====================
  if (now < start) {
    db.current.status = "waiting";
    db.current.number = "00000";
    db.balls.status = "waiting";
  }

  // =====================
  // BALL RUNNING
  // =====================
  else if (now >= start && now < middle) {
    db.current.status = "ball-running";
    db.current.number = "00000";
    db.balls.status = "running";

    // 🔥 สุ่มเฉพาะตอนนี้เท่านั้น
    db.balls.values = Array.from({ length: 4 }, () => randomBall());
  }

  // =====================
  // BALL STOP → ใช้ของจริงทันที
  // =====================
  else if (now >= middle && now < end) {
    db.current.status = "number-running";

    // 🎱 ลูกบอลหยุด = ของจริงทันที
    db.balls.values = s.balls;
    db.balls.status = "stopped";

    // 🎰 เลขยังหมุนต่อ
    db.current.number = Math.floor(Math.random() * 99999)
      .toString()
      .padStart(5, "0");
  }

  // =====================
  // FINAL RESULT
  // =====================
  else {
    db.current.status = "stopped";

    // 🔥 เอาค่าที่ตั้งไว้ล่าสุด
    db.current.number = s.number;
    db.balls.values = s.balls;
    db.balls.status = "stopped";
  }

  writeDB(db);
}

/* 🔁 RUN */
setInterval(runSystem, 2000);

/* =====================
   🧠 SAVE HISTORY (เที่ยงคืน)
===================== */
let lastSaved = null;

function saveHistoryAtMidnight() {
  const db = readDB();
  const now = new Date();

  const hour = now.getHours();
  const minute = now.getMinutes();

  const today = getTodayLocal();

  if (hour === 0 && minute === 0) {
    if (lastSaved === today) return;

    const current = db.current;

    if (current.status === "stopped") {
      db.history = db.history.filter(h => h.date !== current.date);

      db.history.push({
        date: current.date,
        number: current.number,
        balls: db.balls.values
      });

      console.log("✅ SAVE HISTORY:", current.date);
    }

    lastSaved = today;
    writeDB(db);
  }
}

setInterval(saveHistoryAtMidnight, 60000);

/* =====================
   API
===================== */

app.post("/api/admin/login", (req, res) => {
  const db = readDB();
  const { username, password } = req.body;

  if (username === db.admin.username && password === db.admin.password) {
    return res.json({ success: true });
  }

  res.json({ success: false });
});

app.get("/api/lottery", (req, res) => {
  const db = readDB();
  const today = db.current.date;
  const s = db.schedule.find(x => x.date === today);

  res.json({
    ...db.current,
    startTime: s?.startTime || "",
    endTime: s?.endTime || ""
  });
});

app.get("/api/history", (req, res) => {
  res.json(readDB().history);
});

app.get("/api/balls", (req, res) => {
  res.json(readDB().balls);
});

/* =====================
   SAVE
===================== */
app.post("/api/admin/save-all", (req, res) => {
  const db = readDB();
  const { date, number, balls, startTime, endTime } = req.body;

  if (!date || !number || !startTime || !endTime) {
    return res.json({ success: false });
  }

  db.schedule = db.schedule.filter(x => x.date !== date);

  db.schedule.push({
    date,
    number,
    balls,
    startTime,
    endTime
  });

  writeDB(db);

  res.json({ success: true });
});

/* ===================== */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("🚀 RUNNING on port " + PORT);
});