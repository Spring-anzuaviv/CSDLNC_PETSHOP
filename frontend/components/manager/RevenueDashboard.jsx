"use client"
import { mockInvoices } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"

export default function RevenueDashboard({ branchId }) {
  const totalRevenue = mockInvoices.reduce((sum, inv) => sum + (500000 - inv.KhuyenMai), 0)
  const totalDiscount = mockInvoices.reduce((sum, inv) => sum + inv.KhuyenMai, 0)
  const avgInvoice = totalRevenue / mockInvoices.length

  const revenueByService = [
    { name: "Khám bệnh", revenue: 2000000, percentage: 35 },
    { name: "Tiêm chủng", revenue: 1800000, percentage: 31 },
    { name: "Bán hàng", revenue: 2200000, percentage: 34 },
  ]

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-foreground">Báo cáo doanh thu chi nhánh</h2>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-primary text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng doanh thu</p>
          <p className="text-3xl font-bold mt-2">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-success text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Số hóa đơn</p>
          <p className="text-3xl font-bold mt-2">{mockInvoices.length}</p>
        </div>
        <div className="bg-accent text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng khuyến mãi</p>
          <p className="text-3xl font-bold mt-2">{formatCurrency(totalDiscount)}</p>
        </div>
        <div className="bg-warning text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Trung bình/hóa đơn</p>
          <p className="text-3xl font-bold mt-2">{formatCurrency(avgInvoice)}</p>
        </div>
      </div>

      {/* Revenue by Service */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-6">Doanh thu theo dịch vụ</h3>
        <div className="space-y-4">
          {revenueByService.map((service, idx) => (
            <div key={idx} className="space-y-2">
              <div className="flex justify-between">
                <span className="font-medium text-foreground">{service.name}</span>
                <span className="text-sm text-muted-foreground">{formatCurrency(service.revenue)}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                <div className="bg-primary h-full" style={{ width: `${service.percentage}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-4">Xu hướng doanh thu 6 tháng</h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
          {["Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"].map((month, idx) => {
            const revenue = 3000000 + Math.random() * 2000000
            const maxRevenue = 5000000
            return (
              <div key={idx} className="space-y-2">
                <div className="bg-primary rounded-lg" style={{ height: `${(revenue / maxRevenue) * 100}px` }} />
                <p className="text-xs text-center text-muted-foreground">{month}</p>
                <p className="text-xs text-center font-semibold text-foreground">{formatCurrency(revenue)}</p>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
