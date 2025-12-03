"use client"
import { useState } from "react"
import { theme } from "@/config/theme"
import { mockCustomers, mockMemberCards } from "@/lib/mockData"

export default function LoyaltyPointsManagement() {
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [points, setPoints] = useState(0)
  const [reason, setReason] = useState("Thanh toán hóa đơn")

  const handleAddPoints = () => {
    if (selectedCustomer && points > 0) {
      console.log("[PetClinic] Adding loyalty points:", {
        customerId: selectedCustomer,
        points,
        reason,
      })
      alert(`Đã cộng ${points} điểm cho khách hàng!`)
      setPoints(0)
      setSelectedCustomer(null)
    }
  }

  const customer = mockCustomers.find((c) => c.ID_KhachHang === selectedCustomer)
  const memberCard = mockMemberCards.find((m) => m.ID_KhachHang === selectedCustomer)

  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200 space-y-4">
      <h3 className="text-lg font-semibold" style={{ color: theme.colors.primary }}>
        Cộng điểm loyalty
      </h3>

      <div>
        <label className="block text-sm font-medium mb-2">Chọn khách hàng</label>
        <select
          value={selectedCustomer || ""}
          onChange={(e) => setSelectedCustomer(Number.parseInt(e.target.value))}
          className="w-full p-2 border border-gray-300 rounded-lg"
        >
          <option value="">-- Chọn khách hàng --</option>
          {mockCustomers.map((c) => (
            <option key={c.ID_KhachHang} value={c.ID_KhachHang}>
              {c.HoTen}
            </option>
          ))}
        </select>
      </div>

      {customer && memberCard && (
        <div className="bg-gray-50 p-3 rounded-lg">
          <p>
            <span className="font-medium">Tên khách:</span> {customer.HoTen}
          </p>
          <p>
            <span className="font-medium">Hạng:</span> {memberCard.Cap}
          </p>
          <p>
            <span className="font-medium">Điểm hiện tại:</span> {memberCard.DiemLoyalty}
          </p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-2">Lý do cộng điểm</label>
        <select
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
        >
          <option>Thanh toán hóa đơn</option>
          <option>Quán quân tháng</option>
          <option>Giới thiệu bạn</option>
          <option>Khác</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Số điểm cộng</label>
        <input
          type="number"
          value={points}
          onChange={(e) => setPoints(Number.parseInt(e.target.value) || 0)}
          className="w-full p-2 border border-gray-300 rounded-lg"
          min="0"
        />
      </div>

      <button
        onClick={handleAddPoints}
        disabled={!selectedCustomer || points <= 0}
        className="w-full py-2 rounded-lg text-white font-medium disabled:opacity-50"
        style={{ backgroundColor: theme.colors.success }}
      >
        Cộng điểm
      </button>
    </div>
  )
}
