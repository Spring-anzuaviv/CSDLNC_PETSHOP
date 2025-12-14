"use client"
import { useState } from "react"

export default function MembershipRegistration({ customerId, onSuccess }) {
  const [formData, setFormData] = useState({
    Cap: "Vàng",
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setLoading(true)
    console.log("[PetClinic] Registering membership:", { customerId, ...formData })
    setTimeout(() => {
      setLoading(false)
      onSuccess?.()
      alert("Đăng ký hội viên thành công!")
    }, 500)
  }

  return (
    <div className="bg-card rounded-lg p-6 border border-border shadow-md">
      <h3 className="text-xl font-semibold text-foreground mb-4">Đăng ký hội viên</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-sm font-medium text-foreground mb-2">Chọn hạng hội viên</label>
          <select
            value={formData.Cap}
            onChange={(e) => setFormData({ ...formData, Cap: e.target.value })}
            className="w-full px-4 py-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="Vàng">Hạng Vàng - 2,000,000 VNĐ/năm</option>
            <option value="Bạc">Hạng Bạc - 5,000,000 VNĐ/năm</option>
            <option value="Vàng kim">Hạng Vàng Kim - 10,000,000 VNĐ/năm</option>
          </select>
        </div>
        <p className="text-sm text-muted-foreground mb-4">
          Lợi ích: Được tích lũy điểm loyalty, giảm giá dịch vụ, ưu tiên đặt lịch hẹn
        </p>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 rounded-lg text-white font-medium transition bg-primary hover:bg-primary-dark disabled:opacity-50"
        >
          {loading ? "Đang xử lý..." : "Đăng ký hội viên"}
        </button>
      </form>
    </div>
  )
}
