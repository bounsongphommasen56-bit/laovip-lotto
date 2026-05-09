import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import Login from "./pages/Login";

// 🔐 guard
function PrivateRoute({ children }) {
  const isLogin = localStorage.getItem("admin");

  // ถ้าไม่มี login → ไป login
  if (!isLogin) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* 🏠 หน้าแรก */}
        <Route path="/" element={<Home />} />

        {/* 🔐 login */}
        <Route path="/login" element={<Login />} />

        {/* 🔒 admin */}
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <Admin />
            </PrivateRoute>
          }
        />

        {/* ❌ กัน path มั่ว */}
        <Route path="*" element={<Navigate to="/" />} />

      </Routes>
    </BrowserRouter>
  );
}