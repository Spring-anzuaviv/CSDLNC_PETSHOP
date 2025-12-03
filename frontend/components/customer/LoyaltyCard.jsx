"use client"
import { mockMemberCards } from "@/lib/mockData"

export default function LoyaltyCard() {
  const card = mockMemberCards[0]

  const tiers = [
    { name: "Bạc", minPoints: 0, benefits: "Giảm 5%" },
    { name: "Vàng", minPoints: 100, benefits: "Giảm 10% + Quà tặng" },
    { name: "Bạch kim", minPoints: 500, benefits: "Giảm 15% + Ưu tiên" },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Thẻ hội viên & Điểm loyalty</h2>

      {/* Membership Card */}
      <div className="bg-gradient-to-br from-primary to-primary-dark text-white rounded-2xl p-8 shadow-xl">
        <div className="flex justify-between items-start mb-8">
          <div>
            <p className="text-sm opacity-80">Hạng hội viên</p>
            <h3 className="text-4xl font-bold">{card.Cap}</h3>
          </div>
          <span className="text-4xl">💎</span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm opacity-80">Điểm tích lũy</p>
            <p className="text-2xl font-bold">{card.DiemLoyalty} pts</p>
          </div>
          <div>
            <p className="text-sm opacity-80">Chỉ tiêu năm</p>
            <p className="text-2xl font-bold">{card.ChiTieuTrenNam.toLocaleString("vi-VN")}</p>
          </div>
        </div>

        <div className="mt-6 text-sm opacity-80">ID: {card.ID_The}</div>
      </div>

      {/* Tier Information */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-4">Các hạng hội viên</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {tiers.map((tier, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-lg border-2 transition ${
                tier.name === card.Cap ? "border-accent bg-accent/10" : "border-border bg-muted"
              }`}
            >
              <h4 className="font-semibold text-foreground mb-2">{tier.name}</h4>
              <p className="text-sm text-muted-foreground mb-3">Từ {tier.minPoints} điểm</p>
              <p className="text-sm text-success font-medium">{tier.benefits}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Progress to next tier */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-4">Tiến độ nâng hạng</h3>
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span>Điểm hiện tại: {card.DiemLoyalty}</span>
            <span>Cần: 500 (để Bạch kim)</span>
          </div>
          <div className="w-full bg-muted rounded-full h-4 overflow-hidden">
            <div className="bg-primary h-full transition-all" style={{ width: `${(card.DiemLoyalty / 500) * 100}%` }} />
          </div>
        </div>
        <p className="text-sm text-muted-foreground">Còn {500 - card.DiemLoyalty} điểm để đạt hạng Bạch kim</p>
      </div>
    </div>
  )
}
