"use client"
import { useState } from "react"
import { mockDiscountVouchers, mockMembershipStats } from "@/lib/mockData"

export default function DiscountVoucherGift() {
  const [selectedTier, setSelectedTier] = useState("Vàng")
  const [loading, setLoading] = useState(false)

  const voucher = mockDiscountVouchers.find((v) => v.Cap === selectedTier)
  const tierStats = mockMembershipStats.find((s) => s.Cap === selectedTier)

  const handleGiftVouchers = () => {
    setLoading(true)
    console.log("[PetClinic] Gifting vouchers to tier:", selectedTier, "Count:", tierStats?.SoHoiVien)
    setTimeout(() => {
      setLoading(false)
      alert(`Đã tặng phiếu giảm giá cho ${tierStats?.SoHoiVien} khách hàng hạng ${selectedTier}!`)
    }, 1500)
  }

  return (
    <div className="bg-card rounded-lg p-6 border border-border space-y-4 shadow-md">
      <h3 className="text-lg font-semibold text-foreground">Tặng phiếu giảm giá theo hạng hội viên</h3>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Chọn hạng hội viên</label>
        <select
          value={selectedTier}
          onChange={(e) => setSelectedTier(e.target.value)}
          className="w-full px-4 py-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="Vàng">Vàng</option>
          <option value="Bạc">Bạc</option>
          <option value="Vàng kim">Vàng kim</option>
        </select>
      </div>

      {voucher && (
        <div className="bg-amber-50 p-4 rounded-lg border-2 border-accent">
          <p className="font-semibold text-foreground mb-2">{voucher.MoTa}</p>
          <p className="text-lg font-bold text-accent">Giảm {voucher.GiaTriGiam.toLocaleString()} VNĐ</p>
        </div>
      )}

      {tierStats && (
        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
          <p className="text-sm text-foreground">
            <span className="font-medium">Số khách hàng hạng {selectedTier}:</span> {tierStats.SoHoiVien}
          </p>
          <p className="text-sm text-muted-foreground">Sẽ tặng {tierStats.SoHoiVien} phiếu giảm giá</p>
        </div>
      )}

      <button
        onClick={handleGiftVouchers}
        disabled={loading}
        className="w-full py-2 rounded-lg text-white font-medium transition bg-success hover:bg-green-600 disabled:opacity-50"
      >
        {loading ? "Đang xử lý..." : "Tặng phiếu giảm giá"}
      </button>
    </div>
  )
}
