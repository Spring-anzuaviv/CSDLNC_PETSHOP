"use client";
import { useState, useEffect } from "react";
import { formatCurrency } from "@/lib/utils";

export default function RevenueByPeriod() {
  const [period, setPeriod] = useState("thang"); // mặc định "thang"
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [branchData, setBranchData] = useState([]);

  // Khoảng thời gian
  const periods = {
    tuan: { label: "Theo tuần" },
    thang: { label: "Theo tháng" },
    quy: { label: "Theo quý" },
  };

  // Lấy danh sách chi nhánh
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/branches");
        const data = await res.json();
        setBranches(data.data || data); // nếu API trả về { data: [...] }
      } catch (error) {
        console.error("Lỗi khi lấy chi nhánh:", error);
      }
    };
    fetchBranches();
  }, []);

  // Lấy doanh thu từ API
  useEffect(() => {
    const fetchRevenue = async () => {
      try {
        const branchParam = selectedBranch === "all" ? null : selectedBranch;
        console.log("Fetching revenue for:", { period, branchParam });
        const res = await fetch(
          `http://localhost:5000/api/company/revenue/by-time-range?timeRange=${period}&year=${new Date().getFullYear()}&branchId=${
            branchParam || ""
          }`
        );
        const data = await res.json();
        const formattedData = data.map((item) => {
          const name =
            period === "thang"
              ? `Tháng ${item.Thang}`
              : period === "tuan"
              ? `Tuần ${item.Tuan}`
              : `Quý ${item.Quy}`;
          return { name, revenue: item.DoanhThu };
        });
        setBranchData(formattedData);
      } catch (error) {
        console.error("Lỗi khi lấy doanh thu:", error);
        setBranchData([]);
      }
    };
    fetchRevenue();
  }, [period, selectedBranch]);

  const maxRevenue =
    branchData.length > 0 ? Math.max(...branchData.map((d) => d.revenue)) : 0;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Thống kê doanh thu</h2>

      <div className="flex gap-4">
        {/* Chọn khoảng thời gian */}
        <div className="flex-1">
          <label className="block text-sm font-medium text-foreground mb-2">
            Khoảng thời gian
          </label>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="w-full px-4 py-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="tuan">Theo tuần</option>
            <option value="thang">Theo tháng</option>
            <option value="quy">Theo quý</option>
          </select>
        </div>

        {/* Chọn chi nhánh */}
        <div className="flex-1">
          <label className="block text-sm font-medium text-foreground mb-2">
            Chi nhánh
          </label>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="w-full px-4 py-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Tất cả chi nhánh</option>
            {branches.map((b) => (
              <option key={b.MaChiNhanh} value={b.MaChiNhanh}>
                {b.TenChiNhanh}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-6">
          Doanh thu {periods[period].label}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {branchData.map((item, idx) => (
            <div key={idx} className="space-y-2">
              <div
                className="bg-primary rounded-lg"
                style={{
                  height: `${
                    maxRevenue ? (item.revenue / maxRevenue) * 200 : 0
                  }px`,
                }}
              />
              <p className="text-xs text-center text-foreground font-medium">
                {item.name}
              </p>
              <p className="text-xs text-center text-muted-foreground">
                {formatCurrency(item.revenue)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
