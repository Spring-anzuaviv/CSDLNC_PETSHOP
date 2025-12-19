"use client";
import { mockInvoices } from "@/lib/mockData";
import { formatCurrency } from "@/lib/utils";
import { useState, useEffect } from "react";

export default function RevenueDashboard({ branchId }) {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [summary, setSummary] = useState(null);
  const [revenueByService, setRevenueByService] = useState([]);
  const [monthlyTrend, setMonthlyTrend] = useState([]);

  useEffect(() => {
    fetch(
      `http://localhost:5000/api/branches/${branchId}/revenue/summary?month=${month}&year=${year}`
    )
      .then((res) => res.json())
      .then((data) => setSummary(data));

    fetch(
      `http://localhost:5000/api/branches/${branchId}/revenue/by-service?month=${month}&year=${year}`
    )
      .then((res) => res.json())
      .then((data) => setRevenueByService(data));

    fetch(`http://localhost:5000/api/branches/${branchId}/revenue/6months`)
      .then((res) => res.json())
      .then((data) => setMonthlyTrend(data));
  }, [branchId, month, year]);

  return (
    <div className="space-y-8">
      {/* Time Filter */}
      <div className="flex flex-wrap gap-4 items-center">
        <div>
          <label className="text-sm text-muted-foreground">Tháng</label>
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="m-2 p-2 border rounded"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
              <option key={m} value={m}>
                Tháng {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm text-muted-foreground">Năm</label>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="m-2 p-2 border rounded"
          >
            {[2023, 2024, 2025].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>
      <h2 className="text-2xl font-bold text-foreground">
        Báo cáo doanh thu chi nhánh
      </h2>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-primary text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng doanh thu</p>
          <p className="text-3xl font-bold mt-2">
            {summary && formatCurrency(summary.TongDoanhThu)}
          </p>
        </div>

        <div className="bg-success text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Số hóa đơn</p>
          <p className="text-3xl font-bold mt-2">{summary?.SoPhieu}</p>
        </div>

        <div className="bg-warning text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Trung bình / hóa đơn</p>
          <p className="text-3xl font-bold mt-2">
            {summary && formatCurrency(summary.TrungBinhMoiPhieu)}
          </p>
        </div>
      </div>

      {/* Revenue by Service */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold mb-6">
          Doanh thu theo dịch vụ – {month}/{year}
        </h3>

        {revenueByService.map((s, idx) => {
          const max = Math.max(...revenueByService.map((x) => x.TongDoanhThu));
          const percent = max ? (s.TongDoanhThu / max) * 100 : 0;

          return (
            <div key={idx} className="space-y-2">
              <div className="flex justify-between">
                <span className="font-medium">{s.LoaiDichVu}</span>
                <span className="text-sm">
                  {formatCurrency(s.TongDoanhThu)}
                </span>
              </div>

              <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                <div
                  className="bg-primary h-full"
                  style={{ width: `${percent}%` }}
                />
              </div>

              <p className="text-xs text-muted-foreground">
                {s.SoLuongPhieu} phiếu
              </p>
            </div>
          );
        })}
      </div>

      {/* Monthly Trend */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold mb-4">
          Xu hướng doanh thu 6 tháng gần nhất
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {monthlyTrend.map((m, idx) => {
            const max = Math.max(...monthlyTrend.map((x) => x.TongDoanhThu));
            const height = max ? (m.TongDoanhThu / max) * 120 : 0;

            return (
              <div key={idx} className="space-y-2 text-center">
                <div
                  className="bg-primary rounded-lg mx-auto"
                  style={{ height: `${height}px`, width: "24px" }}
                />
                <p className="text-xs">
                  {m.Thang}/{m.Nam}
                </p>
                <p className="text-xs font-semibold">
                  {formatCurrency(m.TongDoanhThu)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
