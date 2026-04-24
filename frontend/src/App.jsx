import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import Login from "./pages/Login";

// 🔐 guard
function PrivateRoute({ children }) {
  const isLogin = localStorage.getItem("admin");
  return isLogin ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        {/* 🔐 login */}
        <Route path="/login" element={<Login />} />

        {/* 🔒 admin ต้อง login ก่อน */}
        <Route
          path="/admin"
          element={
            <PrivateRoute>
              <Admin />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}