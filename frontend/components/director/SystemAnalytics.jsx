"use client"
import { mockBranches } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"

export default function SystemAnalytics() {
  const months = ["Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"]
  const revenueData = months.map(() => 3000000 + Math.random() * 2000000)
  const maxRevenue = Math.max(...revenueData)

  const topServices = [
    { name: "Khám bệnh", revenue: 2800000, count: 156 },
    { name: "Tiêm chủng", revenue: 2400000, count: 142 },
    { name: "Bán hàng", revenue: 2100000, count: 189 },
    { name: "Tư vấn", revenue: 1500000, count: 98 },
  ]

  const branchComparison = mockBranches.map((branch, idx) => ({
    name: branch.TenChiNhanh,
    revenue: 2500000 + Math.random() * 3000000,
    growth: (5 + Math.random() * 15).toFixed(1),
  }))

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-foreground">Phân tích chi tiết hệ thống</h2>

      {/* Revenue Trend */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-6">Xu hướng doanh thu 6 tháng</h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          {months.map((month, idx) => (
            <div key={idx} className="space-y-2">
              <div className="bg-primary rounded-lg" style={{ height: `${(revenueData[idx] / maxRevenue) * 150}px` }} />
              <p className="text-xs text-center text-muted-foreground">{month}</p>
              <p className="text-xs text-center font-semibold text-foreground">{formatCurrency(revenueData[idx])}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Top Services */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-6">Top dịch vụ có doanh thu cao</h3>
        <div className="space-y-4">
          {topServices.map((service, idx) => (
            <div key={idx} className="border-b border-border pb-4 last:border-b-0 last:pb-0">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="font-semibold text-foreground">{service.name}</h4>
                  <p className="text-sm text-muted-foreground">{service.count} lần sử dụng</p>
                </div>
                <p className="text-xl font-bold text-primary">{formatCurrency(service.revenue)}</p>
              </div>
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                <div className="bg-primary h-full" style={{ width: `${(service.revenue / 3000000) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Branch Comparison */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-6">So sánh hiệu suất chi nhánh</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {branchComparison.map((branch, idx) => (
            <div key={idx} className="bg-muted rounded-lg p-4">
              <div className="flex justify-between items-start mb-3">
                <h4 className="font-semibold text-foreground">{branch.name}</h4>
                <span className="bg-success text-white text-xs px-2 py-1 rounded">+{branch.growth}%</span>
              </div>
              <p className="text-lg font-bold text-primary">{formatCurrency(branch.revenue)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Satisfaction */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Tỷ lệ hài lòng chung</h3>
          <p className="text-4xl font-bold text-primary">94.2%</p>
          <div className="mt-3 w-full bg-muted rounded-full h-3 overflow-hidden">
            <div className="bg-success h-full" style={{ width: "94.2%" }} />
          </div>
        </div>
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Tỷ lệ khách quay lại</h3>
          <p className="text-4xl font-bold text-success">87.5%</p>
          <div className="mt-3 w-full bg-muted rounded-full h-3 overflow-hidden">
            <div className="bg-success h-full" style={{ width: "87.5%" }} />
          </div>
        </div>
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Tỷ lệ chốt gói</h3>
          <p className="text-4xl font-bold text-accent">72.3%</p>
          <div className="mt-3 w-full bg-muted rounded-full h-3 overflow-hidden">
            <div className="bg-accent h-full" style={{ width: "72.3%" }} />
          </div>
        </div>
      </div>
    </div>
  )
}
