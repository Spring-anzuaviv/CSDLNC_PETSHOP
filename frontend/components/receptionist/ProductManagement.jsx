"use client"
import DataTable from "@/components/common/DataTable"
import { mockProducts, mockVaccines } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"

export default function ProductManagement() {
  const productColumns = [
    { key: "TenHang", label: "Tên sản phẩm" },
    { key: "PhanLoaiHang", label: "Phân loại" },
    { key: "GiaBan", label: "Giá bán", render: (v) => formatCurrency(v) },
    { key: "Mota", label: "Mô tả" },
  ]

  const vaccineColumns = [
    { key: "TenVacXin", label: "Tên vắc xin" },
    { key: "NgaySanXuat", label: "Ngày sản xuất" },
    { key: "GiaBanVacXin", label: "Giá", render: (v) => formatCurrency(v) },
    { key: "GhiChu", label: "Ghi chú" },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-6">Quản lý sản phẩm</h2>
        <DataTable columns={productColumns} data={mockProducts} title="Sản phẩm bán lẻ" searchable paginated />
      </div>

      <div>
        <h2 className="text-2xl font-bold text-foreground mb-6">Quản lý vắc xin</h2>
        <DataTable columns={vaccineColumns} data={mockVaccines} title="Danh sách vắc xin" searchable paginated />
      </div>
    </div>
  )
}
