"use client"
import { useState } from "react"
import FormField from "@/components/common/FormField"
import { mockCustomers } from "@/lib/mockData"

export default function PersonalInfoUpdate({ user }) {
  const [formData, setFormData] = useState(user || mockCustomers[0])
  const [saved, setSaved] = useState(false)

  const handleUpdate = (e) => {
    e.preventDefault()
    console.log("[Customer] Updating personal info:", formData)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Cập nhật thông tin cá nhân</h2>
        {saved && <span className="text-success font-semibold">✓ Đã lưu</span>}
      </div>

      <form onSubmit={handleUpdate} className="bg-card rounded-lg shadow-md p-6 border border-border space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Họ tên"
            name="HoTen"
            value={formData.HoTen}
            onChange={(e) => setFormData({ ...formData, HoTen: e.target.value })}
            placeholder="Nhập họ tên"
            required
          />
          <FormField
            label="Giới tính"
            name="GioiTinh"
            type="select"
            value={formData.GioiTinh}
            onChange={(e) => setFormData({ ...formData, GioiTinh: e.target.value })}
            options={[
              { value: "Nam", label: "Nam" },
              { value: "Nữ", label: "Nữ" },
              { value: "Khác", label: "Khác" },
            ]}
            required
          />
          <FormField
            label="Ngày sinh"
            name="NgaySinh"
            type="date"
            value={formData.NgaySinh}
            onChange={(e) => setFormData({ ...formData, NgaySinh: e.target.value })}
            required
          />
          <FormField
            label="Số điện thoại"
            name="SoDienThoai"
            value={formData.SoDienThoai}
            onChange={(e) => setFormData({ ...formData, SoDienThoai: e.target.value })}
            placeholder="Nhập số điện thoại"
            required
          />
          <FormField
            label="Email"
            name="Email"
            type="email"
            value={formData.Email}
            onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
            placeholder="Nhập email"
            required
          />
          <FormField
            label="CCCD"
            name="CCCD"
            value={formData.CCCD}
            onChange={(e) => setFormData({ ...formData, CCCD: e.target.value })}
            placeholder="Nhập CCCD"
            required
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition font-medium"
          >
            Lưu thay đổi
          </button>
          <button
            type="button"
            className="flex-1 py-2 bg-muted text-foreground rounded-lg hover:opacity-80 transition font-medium"
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  )
}
