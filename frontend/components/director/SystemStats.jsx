"use client"
import { mockBranches, mockEmployees, mockInvoices, mockPets, mockCustomers } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"

export default function SystemStats() {
  const totalRevenue = mockInvoices.reduce((sum, inv) => sum + (500000 - inv.KhuyenMai), 0) * mockBranches.length

  const branchStats = mockBranches.map((branch) => ({
    name: branch.TenChiNhanh,
    revenue: 3000000 + Math.random() * 2000000,
    employees: mockEmployees.filter((e) => e.ID_ChiNhanh === branch.ID_ChiNhanh).length,
    customers: mockCustomers.length,
    pets: mockPets.length,
  }))

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-foreground">Thống kê hệ thống toàn công ty</h2>

      {/* System Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-primary text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng doanh thu</p>
          <p className="text-2xl font-bold mt-2">{formatCurrency(totalRevenue)}</p>
        </div>
        <div className="bg-success text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Số chi nhánh</p>
          <p className="text-3xl font-bold mt-2">{mockBranches.length}</p>
        </div>
        <div className="bg-accent text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng nhân viên</p>
          <p className="text-3xl font-bold mt-2">{mockEmployees.length}</p>
        </div>
        <div className="bg-warning text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng khách hàng</p>
          <p className="text-3xl font-bold mt-2">{mockCustomers.length}</p>
        </div>
        <div className="bg-destructive text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng thú cưng</p>
          <p className="text-3xl font-bold mt-2">{mockPets.length}</p>
        </div>
      </div>

      {/* Branch Performance */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-6">Hiệu suất chi nhánh</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {branchStats.map((branch, idx) => (
            <div key={idx} className="border border-border rounded-lg p-4">
              <h4 className="font-semibold text-foreground mb-4">{branch.name}</h4>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Doanh thu:</span>
                  <span className="font-semibold text-foreground">{formatCurrency(branch.revenue)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Nhân viên:</span>
                  <span className="font-semibold text-foreground">{branch.employees}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Khách hàng:</span>
                  <span className="font-semibold text-foreground">{branch.customers}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Thú cưng:</span>
                  <span className="font-semibold text-foreground">{branch.pets}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Growth Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Tăng trưởng KH</h3>
          <p className="text-3xl font-bold text-success">+12.5%</p>
          <p className="text-xs text-muted-foreground mt-2">So với tháng trước</p>
        </div>
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Tăng trưởng doanh thu</h3>
          <p className="text-3xl font-bold text-primary">+8.3%</p>
          <p className="text-xs text-muted-foreground mt-2">So với tháng trước</p>
        </div>
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3">Tỷ lệ hài lòng</h3>
          <p className="text-3xl font-bold text-accent">94.2%</p>
          <p className="text-xs text-muted-foreground mt-2">Từ các đánh giá</p>
        </div>
      </div>
    </div>
  )
}
