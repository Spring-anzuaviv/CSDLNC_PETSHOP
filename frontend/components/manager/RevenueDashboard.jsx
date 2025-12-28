"use client";
import { formatCurrency } from "@/lib/utils";
import { useState, useEffect } from "react";
import DataTable from "@/components/common/DataTable";
export default function RevenueDashboard({ branchId }) {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  // const [summary, setSummary] = useState(null);
  const [revenueByService, setRevenueByService] = useState([]);
  const [monthlyTrend, setMonthlyTrend] = useState([]);

  const [doctorStats, setDoctorStats] = useState({
    tiemPhong: [],
    khamBenh: [],
  });
  const [productStats, setProductStats] = useState([]);
  const [medicineStats, setMedicineStats] = useState([]);
  const [vaccineStats, setVaccineStats] = useState([]);

  useEffect(() => {
    if (!branchId) return;

    // 1. Summary
    // fetch(
    //   `http://localhost:5000/api/branches/${branchId}/revenue/summary?month=${month}&year=${year}`
    // )
    //   .then((res) => res.json())
    //   .then((data) => setSummary(data));

    // 2. Revenue by service
    fetch(
      `http://localhost:5000/api/branches/${branchId}/revenue/by-service?month=${month}&year=${year}`
    )
      .then((res) => res.json())
      .then((data) => setRevenueByService(data));

    // 3. Monthly trend
    fetch(`http://localhost:5000/api/branches/${branchId}/revenue/6months`)
      .then((res) => res.json())
      .then((data) => setMonthlyTrend(data));

    // 4. Doctor revenue stats
    fetch(
      `http://localhost:5000/api/branches/${branchId}/doctor-revenue-stats?month=${month}&year=${year}`
    )
      .then((res) => res.json())
      .then((data) => {
        setDoctorStats({
          tiemPhong: data.tiemPhongStats.map((s) => ({
            BacSi: s.HoTenBacSi,
            SoLuotTiem: s.SoLuotTiem,
            DoanhThu: s.DoanhThu,
          })),
          khamBenh: data.khamBenhStats.map((s) => ({
            BacSi: s.HoTenBacSi,
            SoLuotKham: s.SoLuotKham,
            DoanhThu: s.DoanhThu,
          })),
        });
      });

    // 5. Product, Medicine, Vaccine stats
    fetch(
      `http://localhost:5000/api/branches/${branchId}/product-revenue-stats?month=${month}&year=${year}`
    )
      .then((res) => res.json())
      .then((data) => {
        setProductStats(
          data.productStats.map((p) => ({
            SanPham: p.TenHang,
            SoLuong: p.SoLuongBan,
            DoanhThu: p.DoanhThu,
          }))
        );
        setMedicineStats(
          data.medicineStats.map((p) => ({
            SanPham: p.TenThuoc,
            SoLuong: p.SoLuongBan,
            DoanhThu: p.DoanhThu,
          }))
        );
        setVaccineStats(
          data.vaccineStats.map((p) => ({
            SanPham: p.TenVacXin,
            SoLuong: p.SoLuongBan,
            DoanhThu: p.DoanhThu,
          }))
        );
      });
  }, [branchId, month, year]);

  const doctorTiemPhongColumns = [
    { key: "BacSi", label: "Bác sĩ" },
    { key: "SoLuotTiem", label: "Số lượt tiêm phòng" },
    { key: "DoanhThu", label: "Doanh thu" },
  ];

  const doctorKhamColumns = [
    { key: "BacSi", label: "Bác sĩ" },
    { key: "SoLuotKham", label: "Số lượt khám" },
    { key: "DoanhThu", label: "Doanh thu" },
  ];

  const productColumns = [
    { key: "SanPham", label: "Sản phẩm" },
    { key: "SoLuong", label: "Số lượng bán" },
    { key: "DoanhThu", label: "Doanh thu" },
  ];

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

      {/* Key Metrics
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
      </div> */}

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

      {/* Doctor Vaccination Stats */}
      <DataTable
        title={`Doanh thu tiêm phòng bác sĩ – ${month}/${year}`}
        columns={doctorTiemPhongColumns}
        data={doctorStats.tiemPhong}
        searchable={false}
        paginated
        pageSize={10}
      />

      {/* Doctor Consultation Stats */}
      <DataTable
        title={`Doanh thu khám bệnh bác sĩ – ${month}/${year}`}
        columns={doctorKhamColumns}
        data={doctorStats.khamBenh}
        searchable={false}
        paginated
        pageSize={10}
      />

      {/* Product Revenue Table */}
      <DataTable
        title={`Doanh thu sản phẩm – ${month}/${year}`}
        columns={productColumns}
        data={productStats}
        searchable={false}
        paginated
        pageSize={10}
      />

      {/* Medicine Revenue Table */}
      <DataTable
        title={`Doanh thu thuốc – ${month}/${year}`}
        columns={productColumns}
        data={medicineStats}
        searchable={false}
        paginated
        pageSize={10}
      />

      {/* Vaccine Revenue Table */}
      <DataTable
        title={`Doanh thu vắc xin – ${month}/${year}`}
        columns={productColumns}
        data={vaccineStats}
        searchable={false}
        paginated
        pageSize={10}
      />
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
