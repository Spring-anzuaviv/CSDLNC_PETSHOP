"use client"
import { useState } from "react"
import { mockMembershipStats } from "@/lib/mockData"

export default function CreateDiscountVoucher() {
  const [formData, setFormData] = useState({
    Cap: "Vàng",
    MucGiam: "",
    MoTa: "",
  })
  const [submitted, setSubmitted] = useState(false)
  const [showGiftOption, setShowGiftOption] = useState(false)
  const [giftedMembers, setGiftedMembers] = useState(null)

  const selectedTierStats = mockMembershipStats.find((s) => s.Cap === formData.Cap)

  const handleSubmit = (e) => {
    e.preventDefault()
    const membersCount = showGiftOption ? selectedTierStats?.SoHoiVien || 0 : 0

    console.log("[Manager] Creating discount voucher:", {
      ...formData,
      isGiftingToMembers: showGiftOption,
      membersToGift: membersCount,
      schema: "KHUYENMAI(ID_KhuyenMai, MucGiam, TrangThai, ID_HoaDon, ID_KhachHang)",
    })

    setGiftedMembers(membersCount)
    setSubmitted(true)
    setTimeout(() => {
      setFormData({ Cap: "Vàng", MucGiam: "", MoTa: "" })
      setShowGiftOption(false)
      setGiftedMembers(null)
      setSubmitted(false)
    }, 2000)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-card rounded-lg p-6 border border-border space-y-4 shadow-md">
      <h3 className="text-lg font-semibold text-foreground">Tạo phiếu giảm giá / Khuyến mại</h3>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Hạng hội viên</label>
        <select
          value={formData.Cap}
          onChange={(e) => setFormData({ ...formData, Cap: e.target.value })}
          className="w-full px-4 py-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="Vàng">Vàng</option>
          <option value="Bạc">Bạc</option>
          <option value="Vàng kim">Vàng kim</option>
        </select>
      </div>

      {selectedTierStats && (
        <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
          <p className="text-sm text-muted-foreground">
            Có <span className="font-semibold text-foreground">{selectedTierStats.SoHoiVien}</span> khách hàng hạng{" "}
            <span className="font-semibold">{formData.Cap}</span>
          </p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Mức giảm (VNĐ)</label>
        <input
          type="number"
          value={formData.MucGiam}
          onChange={(e) => setFormData({ ...formData, MucGiam: e.target.value })}
          className="w-full px-4 py-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Nhập mức giảm"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Mô tả khuyến mại</label>
        <textarea
          value={formData.MoTa}
          onChange={(e) => setFormData({ ...formData, MoTa: e.target.value })}
          className="w-full px-4 py-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          rows="3"
          placeholder="Mô tả điều kiện sử dụng phiếu giảm giá..."
        />
      </div>

      <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
        <input
          type="checkbox"
          id="giftVouchers"
          checked={showGiftOption}
          onChange={(e) => setShowGiftOption(e.target.checked)}
          className="w-4 h-4"
        />
        <label htmlFor="giftVouchers" className="text-sm font-medium text-foreground cursor-pointer">
          Tặng phiếu cho tất cả hội viên hạng {formData.Cap}
        </label>
      </div>

      {showGiftOption && selectedTierStats && (
        <div className="bg-green-50 dark:bg-green-950 p-3 rounded-lg border border-green-200">
          <p className="text-sm text-foreground font-medium">
            Sẽ tặng cho <span className="font-bold text-success">{selectedTierStats.SoHoiVien}</span> hội viên
          </p>
        </div>
      )}

      {giftedMembers && (
        <div className="bg-success/10 border border-success rounded-lg p-3">
          <p className="text-sm text-success font-medium">✓ Đã tặng phiếu cho {giftedMembers} hội viên</p>
        </div>
      )}

      <button
        type="submit"
        disabled={!formData.MucGiam || !formData.MoTa}
        className="w-full py-2 rounded-lg text-white font-medium transition bg-success hover:bg-green-600 disabled:opacity-50"
      >
        {submitted ? "Đã tạo!" : "Tạo phiếu giảm giá"}
      </button>
    </form>
  )
}
