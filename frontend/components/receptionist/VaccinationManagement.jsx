"use client"
import { useState, useEffect, useCallback } from "react"
import DataTable from "@/components/common/DataTable"
import { formatCurrency } from "@/lib/utils"

export default function VaccinationManagement() {
  const [vaccines, setVaccines] = useState([])
  const [packages, setPackages] = useState([])
  const [loadingVaccines, setLoadingVaccines] = useState(true)
  const [loadingPackages, setLoadingPackages] = useState(true)

  // 1. Hàm lấy danh sách Vắc xin (Theo chi nhánh)
  const fetchVaccines = useCallback(async () => {
    setLoadingVaccines(true)
    try {
      const userStr = localStorage.getItem("user")
      if (!userStr) return
      const user = JSON.parse(userStr)
      const branchId = (user.MaChiNhanh || user.id || "").trim()

      const res = await fetch(`http://localhost:5000/api/reception/${branchId}/vaccines`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        }
      })
      const data = await res.json()
      if (data.success) {
        setVaccines(data.data)
      }
    } catch (error) {
      console.error("Lỗi lấy vắc xin:", error)
    } finally {
      setLoadingVaccines(false)
    }
  }, [])

  // 2. Hàm lấy danh sách Gói tiêm phòng
  const fetchPackages = useCallback(async () => {
    setLoadingPackages(true)
    try {
      const res = await fetch(`http://localhost:5000/api/reception/vaccine-packages`, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        }
      })
      const data = await res.json()
      if (data.success) {
        setPackages(data.data)
      }
    } catch (error) {
      console.error("Lỗi lấy gói tiêm:", error)
    } finally {
      setLoadingPackages(false)
    }
  }, [])

  useEffect(() => {
    fetchVaccines()
    fetchPackages()
  }, [fetchVaccines, fetchPackages])

  // Cấu hình cột cho Vắc xin lẻ
  const vaccineColumns = [
    { key: "MaVacXin", label: "Mã Vắc xin" },
    { key: "TenVacXin", label: "Tên vắc xin" },
    { key: "GiaBanVacXin", label: "Giá bán", render: (v) => formatCurrency(v) },
    {
      key: "SoLuongTonKho",
      label: "Tồn kho",
      render: (v) => (
          <span className={v <= 5 ? "text-destructive font-bold" : "text-success"}>
          {v} liều
        </span>
      )
    },
    { key: "GhiChu", label: "Ghi chú" },
  ]

  // Cấu hình cột cho Gói tiêm phòng
  const packageColumns = [
    { key: "MaGoiTiem", label: "Mã gói" },
    { key: "TenGoi", label: "Tên gói tiêm" },
    { key: "ThoiHanThang", label: "Thời hạn (Tháng)", render: (v) => `${v} tháng` },
    { key: "UuDai", label: "Ưu đãi", render: (v) => <span className="text-primary font-semibold">{v}</span> },
  ]

  return (
      <div className="space-y-10">
        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-foreground">Quản lý vắc xin lẻ</h2>
            <button onClick={fetchVaccines} className="text-sm bg-secondary px-3 py-1 rounded">Làm mới</button>
          </div>
          <DataTable
              columns={vaccineColumns}
              data={vaccines}
              title="Danh sách vắc xin tại chi nhánh"
              loading={loadingVaccines}
              searchable
              paginated
          />
        </section>

        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-foreground">Gói tiêm phòng ưu đãi</h2>
            <button onClick={fetchPackages} className="text-sm bg-secondary px-3 py-1 rounded">Làm mới</button>
          </div>
          <DataTable
              columns={packageColumns}
              data={packages}
              title="Các gói tiêm phòng hệ thống"
              loading={loadingPackages}
              searchable
              paginated
          />
        </section>
      </div>
  )
}