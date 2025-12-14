"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import { mockProducts, mockBranches } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"

export default function Products() {
  const [selectedBranch, setSelectedBranch] = useState(1)

  const columns = [
    { key: "TenHang", label: "Tên sản phẩm" },
    { key: "PhanLoaiHang", label: "Phân loại" },
    { key: "GiaBan", label: "Giá", render: (v) => formatCurrency(v) },
    { key: "Mota", label: "Mô tả" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-4">Danh sách sản phẩm</h2>

        <div className="mb-6">
          <label className="block text-sm font-medium text-foreground mb-2">Chọn chi nhánh để xem tồn kho</label>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(Number.parseInt(e.target.value))}
            className="px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            {mockBranches.map((branch) => (
              <option key={branch.ID_ChiNhanh} value={branch.ID_ChiNhanh}>
                {branch.TenChiNhanh}
              </option>
            ))}
          </select>
        </div>
      </div>

      <DataTable columns={columns} data={mockProducts} title="Sản phẩm có sẵn" searchable paginated />
    </div>
  )
}
