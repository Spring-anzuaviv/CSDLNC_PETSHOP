"use client"
import { useState } from "react"
import { roles } from "@/lib/auth"

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [selectedRole, setSelectedRole] = useState(roles.CUSTOMER)

  const handleLogin = (e) => {
    e.preventDefault()
    console.log("[Login] Attempting login with:", { username, selectedRole })

    // Mock login
    const user = {
      ID_NhanVien: Math.floor(Math.random() * 1000),
      TenDangNhap: username,
      role: selectedRole,
      HoTen: username,
      ID_ChiNhanh: 1,
    }

    onLogin(user)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="bg-white rounded-2xl shadow-2xl p-12 w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary flex items-center justify-center">
            <span className="text-3xl">🐾</span>
          </div>
          <h1 className="text-3xl font-bold text-primary mb-2">PetCare</h1>
          <p className="text-muted-foreground">Hệ thống quản lý phòng khám thú cưng</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-6">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Tên đăng nhập</label>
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
            <label className="block text-sm font-medium text-foreground mb-2">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
              required
            />
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Chọn vai trò</label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
            >
              <option value={roles.CUSTOMER}>👤 Khách hàng</option>
              <option value={roles.RECEPTIONIST}>📋 Tiếp tân / Bán hàng</option>
              <option value={roles.VETERINARIAN}>👨‍⚕️ Bác sĩ thú y</option>
              <option value={roles.MANAGER}>📊 Quản lý chi nhánh</option>
              <option value={roles.DIRECTOR}>🎯 Giám đốc công ty</option>
            </select>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="w-full py-3 bg-primary hover:bg-primary-dark text-white font-semibold rounded-lg transition duration-300 transform hover:scale-105"
          >
            Đăng nhập
          </button>
        </form>

        {/* Demo Info */}
        <div className="mt-8 pt-6 border-t border-border">
          <p className="text-xs text-muted-foreground text-center mb-3">Demo: Nhập bất kỳ tên đăng nhập nào</p>
          <div className="space-y-2 text-xs text-muted-foreground">
            <p>🔐 Mật khẩu: bất kỳ (demo)</p>
            <p>📌 Chọn vai trò để xem giao diện khác nhau</p>
          </div>
        </div>
      </div>
    </div>
  )
}
