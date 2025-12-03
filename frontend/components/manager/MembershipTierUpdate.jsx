"use client"
import { useState } from "react"
import { mockMembershipStats } from "@/lib/mockData"

export default function MembershipTierUpdate() {
  const [loading, setLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(null)

  const handleAutoUpdate = () => {
    setLoading(true)
    console.log("[PetClinic] Auto-updating membership tiers based on spending...")
    setTimeout(() => {
      setLoading(false)
      setLastUpdate(new Date().toLocaleString("vi-VN"))
      alert("Đã cập nhật hạng hội viên cho tất cả khách hàng!")
    }, 2000)
  }

  return (
    <div className="bg-card rounded-lg p-6 border border-border space-y-4 shadow-md">
      <h3 className="text-lg font-semibold text-foreground">Cập nhật hạng hội viên</h3>

      <p className="text-sm text-muted-foreground">
        Hệ thống sẽ tự động xét duyệt database và cập nhật hạng cho tất cả khách hàng dựa trên chi tiêu năm nay.
      </p>

      <button
        onClick={handleAutoUpdate}
        disabled={loading}
        className="w-full py-2 rounded-lg text-white font-medium transition bg-primary hover:bg-primary-dark disabled:opacity-50"
      >
        {loading ? "Đang cập nhật..." : "Cập nhật hạng hội viên"}
      </button>

      {lastUpdate && (
        <div className="bg-success/10 p-3 rounded-lg border border-success">
          <p className="text-sm text-success font-medium">Lần cập nhật cuối: {lastUpdate}</p>
        </div>
      )}

      <div className="border-t border-border pt-4">
        <h4 className="font-semibold text-foreground mb-3">Thống kê hội viên</h4>
        <div className="space-y-2">
          {mockMembershipStats.map((stat, idx) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-muted rounded-lg">
              <span className="font-medium text-foreground">{stat.Cap}</span>
              <div className="text-right">
                <p className="text-sm text-foreground font-semibold">{stat.SoHoiVien} thành viên</p>
                <p className="text-xs text-muted-foreground">Tăng {stat.TyLeThang}% tháng này</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
