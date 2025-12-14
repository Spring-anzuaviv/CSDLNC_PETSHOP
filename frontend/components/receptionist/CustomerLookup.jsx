"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import { mockCustomers } from "@/lib/mockData"

export default function CustomerLookup() {
  const [selectedCustomer, setSelectedCustomer] = useState(null)

  const columns = [
    { key: "HoTen", label: "Họ tên" },
    { key: "SoDienThoai", label: "Số điện thoại" },
    { key: "Email", label: "Email" },
    { key: "CCCD", label: "CCCD" },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Tra cứu khách hàng</h2>

      <DataTable
        columns={columns}
        data={mockCustomers}
        title="Danh sách khách hàng"
        searchable
        paginated
        onRowClick={(customer) => setSelectedCustomer(customer)}
      />

      {selectedCustomer && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-xl font-semibold text-foreground mb-4">Chi tiết khách hàng: {selectedCustomer.HoTen}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">ID Khách hàng</p>
              <p className="text-lg font-semibold text-foreground">{selectedCustomer.ID_KhachHang}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Họ tên</p>
              <p className="text-lg font-semibold text-foreground">{selectedCustomer.HoTen}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Số điện thoại</p>
              <p className="text-lg font-semibold text-foreground">{selectedCustomer.SoDienThoai}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Email</p>
              <p className="text-lg font-semibold text-foreground">{selectedCustomer.Email}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">CCCD</p>
              <p className="text-lg font-semibold text-foreground">{selectedCustomer.CCCD}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Giới tính</p>
              <p className="text-lg font-semibold text-foreground">{selectedCustomer.GioiTinh}</p>
            </div>
          </div>
          <button
            onClick={() => setSelectedCustomer(null)}
            className="mt-4 px-4 py-2 bg-muted text-foreground rounded-lg hover:opacity-80 transition"
          >
            Đóng
          </button>
        </div>
      )}
    </div>
  )
}
