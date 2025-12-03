"use client"
import { useState } from "react"
import { mockBranches } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"

export default function RevenueByPeriod() {
  const [period, setPeriod] = useState("month")
  const [selectedBranch, setSelectedBranch] = useState("all")

  const periods = {
    week: {
      label: "Theo tuần",
      data: [
        { name: "Tuần 1", revenue: 2100000 },
        { name: "Tuần 2", revenue: 2500000 },
        { name: "Tuần 3", revenue: 1900000 },
        { name: "Tuần 4", revenue: 2800000 },
      ],
    },
    month: {
      label: "Theo tháng",
      data: [
        { name: "Tháng 7", revenue: 8500000 },
        { name: "Tháng 8", revenue: 9200000 },
        { name: "Tháng 9", revenue: 7800000 },
        { name: "Tháng 10", revenue: 9800000 },
        { name: "Tháng 11", revenue: 10200000 },
        { name: "Tháng 12", revenue: 11500000 },
      ],
    },
    quarter: {
      label: "Theo quý",
      data: [
        { name: "Quý 1", revenue: 24000000 },
        { name: "Quý 2", revenue: 27500000 },
        { name: "Quý 3", revenue: 31200000 },
      ],
    },
  }

  const data = periods[period].data
  const maxRevenue = Math.max(...data.map((d) => d.revenue))

  const branchData =
    selectedBranch === "all"
      ? data
      : data.map((d) => ({
          ...d,
          revenue: d.revenue * (Math.random() * 0.5 + 0.75),
        }))

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Thống kê doanh thu</h2>

      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-foreground mb-2">Khoảng thời gian</label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="w-full px-4 py-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="week">Theo tuần</option>
            <option value="month">Theo tháng</option>
            <option value="quarter">Theo quý</option>
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-sm font-medium text-foreground mb-2">Chi nhánh</label>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="w-full px-4 py-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Tất cả chi nhánh</option>
            {mockBranches.map((b) => (
              <option key={b.ID_ChiNhanh} value={b.ID_ChiNhanh}>
                {b.TenChiNhanh}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-6">Doanh thu {periods[period].label}</h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {branchData.map((item, idx) => (
            <div key={idx} className="space-y-2">
              <div className="bg-primary rounded-lg" style={{ height: `${(item.revenue / maxRevenue) * 200}px` }} />
              <p className="text-xs text-center text-foreground font-medium">{item.name}</p>
              <p className="text-xs text-center text-muted-foreground">{formatCurrency(item.revenue)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <p className="text-sm text-muted-foreground mb-2">Tổng doanh thu</p>
          <p className="text-3xl font-bold text-primary">
            {formatCurrency(branchData.reduce((sum, d) => sum + d.revenue, 0))}
          </p>
        </div>
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <p className="text-sm text-muted-foreground mb-2">Doanh thu trung bình</p>
          <p className="text-3xl font-bold text-accent">
            {formatCurrency(Math.round(branchData.reduce((sum, d) => sum + d.revenue, 0) / branchData.length))}
          </p>
        </div>
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <p className="text-sm text-muted-foreground mb-2">Doanh thu cao nhất</p>
          <p className="text-3xl font-bold text-success">
            {formatCurrency(Math.max(...branchData.map((d) => d.revenue)))}
          </p>
        </div>
      </div>
    </div>
  )
}
