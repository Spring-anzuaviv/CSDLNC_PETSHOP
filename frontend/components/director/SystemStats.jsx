"use client"
import { useEffect, useState } from "react"
import { formatCurrency } from "@/lib/utils"

export default function SystemStats() {
  const [systemOverview, setSystemOverview] = useState(null)
  const [branchStats, setBranchStats] = useState([])

  useEffect(() => {
    // Lấy thống kê toàn hệ thống
    fetch("http://localhost:5000/api/company/overview-stats")
      .then(res => res.json())
      .then(data => setSystemOverview(data))
      .catch(err => console.error(err))

    // Lấy thống kê tất cả chi nhánh
    fetch("http://localhost:5000/api/company/branches-stats") // giả sử endpoint trả mảng recordset
      .then(res => res.json())
      .then(data => setBranchStats(data.recordset || []))
      .catch(err => console.error(err))
  }, [])

  if (!systemOverview || branchStats.length === 0) {
    return <p>Đang tải dữ liệu...</p>
  }

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-foreground">Thống kê hệ thống toàn công ty</h2>

      {/* System Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-primary text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng chi nhánh</p>
          <p className="text-2xl font-bold mt-2">{systemOverview.SoChiNhanh}</p>
        </div>
        <div className="bg-success text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng nhân viên</p>
          <p className="text-3xl font-bold mt-2">{systemOverview.TongNhanVien}</p>
        </div>
        <div className="bg-accent text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng khách hàng</p>
          <p className="text-3xl font-bold mt-2">{systemOverview.TongKhachHang}</p>
        </div>
        <div className="bg-warning text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng thú cưng</p>
          <p className="text-3xl font-bold mt-2">{systemOverview.TongThuCung}</p>
        </div>
        <div className="bg-destructive text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Số phiếu dịch vụ</p>
          <p className="text-3xl font-bold mt-2">{systemOverview.SoPhieuDichVu}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm opacity-80">Số hóa đơn</p>
          <p className="font-semibold text-foreground">{systemOverview.SoHoaDon}</p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm opacity-80">Phiếu/Hóa đơn TB</p>
          <p className="font-semibold text-foreground">{systemOverview.SoPhieuTrungBinh_HoaDon}</p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm opacity-80">Trung bình đánh giá NV</p>
          <p className="font-semibold text-foreground">{systemOverview.TrungBinhDanhGiaNhanVien}</p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm opacity-80">Trung bình đánh giá phiếu</p>
          <p className="font-semibold text-foreground">{systemOverview.TrungBinhDanhGiaPhieu}</p>
        </div>
      </div>

      {/* Branch Performance */}
      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-6">Hiệu suất chi nhánh</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {branchStats.map((branch, idx) => (
            <div key={idx} className="border border-border rounded-lg p-4">
              <h4 className="font-semibold text-foreground mb-4">{branch.TenChiNhanh}</h4>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Nhân viên:</span>
                  <span className="font-semibold text-foreground">{branch.SoNhanVien}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Số phiếu dịch vụ:</span>
                  <span className="font-semibold text-foreground">{branch.SoPhieuDichVu}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Số hóa đơn:</span>
                  <span className="font-semibold text-foreground">{branch.SoHoaDon}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Phiếu/Hóa đơn TB:</span>
                  <span className="font-semibold text-foreground">{branch.SoDichVu_HoaDonTB}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tỷ lệ đánh giá NV (%):</span>
                  <span className="font-semibold text-foreground">{branch.TyLeDanhGiaNhanVien}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tỷ lệ đánh giá phiếu (%):</span>
                  <span className="font-semibold text-foreground">{branch.TyLeDanhGiaPhieu}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
