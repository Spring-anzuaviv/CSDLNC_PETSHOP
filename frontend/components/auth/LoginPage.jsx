"use client";
import { useState } from "react";
import { loginUser } from "@/lib/auth";

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState("");
  const [loading, setLoading] = useState(false);

  const [popup, setPopup] = useState({
    visible: false,
    message: "",
    type: "error", // sau này nếu muốn success/warning thì mở rộng
  });
  const showPopup = (message, type = "error") => {
    setPopup({ visible: true, message, type });

    // Tự tắt sau 3 giây
    setTimeout(() => {
      setPopup((prev) => ({ ...prev, visible: false }));
    }, 3000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setErrorField("");
    setLoading(true);

    try {
      const user = await loginUser(username, password); // gọi backend thật
      if (onLogin) onLogin(user);
    } catch (err) {
      console.error("[Login] Lỗi đăng nhập:", err);
      const message =
        err.message || "Đăng nhập thất bại, vui lòng kiểm tra lại thông tin";
      setError(message);
      showPopup(message, "error");
    } finally {
      setLoading(false);
    }
    // Mock login
    // const user = {
    //   ID_NhanVien: Math.floor(Math.random() * 1000),
    //   TenDangNhap: username,
    //   role: selectedRole,
    //   HoTen: username,
    //   ID_ChiNhanh: 1,
    // };

    //onLogin(user);
  };

  return (
    <>
      {/* ✅ POPUP: overlay trên màn hình */}
      {popup.visible && (
        <div className="fixed inset-0 flex items-start justify-center z-50 pointer-events-none">
          <div className="mt-10 px-4">
            <div
              className={`pointer-events-auto px-4 py-3 rounded-lg shadow-xl text-sm font-medium text-white
              ${
                popup.type === "error"
                  ? "bg-red-500"
                  : popup.type === "success"
                  ? "bg-green-500"
                  : "bg-slate-600"
              }`}
            >
              {popup.message}
            </div>
          </div>
        </div>
      )}

      {/* PHẦN FORM CŨ */}
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-2xl shadow-2xl p-12 w-full max-w-md">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary flex items-center justify-center">
              <span className="text-3xl">🐾</span>
            </div>
            <h1 className="text-3xl font-bold text-primary mb-2">PetCare</h1>
            <p className="text-muted-foreground">
              Hệ thống quản lý phòng khám thú cưng
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Tên đăng nhập
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Nhập tên đăng nhập"
                className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                required
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Mật khẩu
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Nhập mật khẩu"
                className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                required
              />
            </div>

            {/* Nút Đăng nhập */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-primary hover:bg-primary-dark disabled:opacity-60 text-white font-semibold rounded-lg transition duration-300 transform hover:scale-105"
            >
              {loading ? "Đang đăng nhập..." : "Đăng nhập"}
            </button>

            {/* Lỗi dưới form (nếu muốn giữ) */}
            {error && (
              <p className="mt-2 text-sm text-red-600 text-center">{error}</p>
            )}
          </form>
        </div>
      </div>
    </>
  );
}
