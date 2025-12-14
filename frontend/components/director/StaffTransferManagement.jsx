"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { mockEmployees, mockBranches, mockStaffTransfers } from "@/lib/mockData"

export default function StaffTransferManagement() {
  const [showForm, setShowForm] = useState(false)
  const [transfers, setTransfers] = useState(mockStaffTransfers)
  const [formData, setFormData] = useState({
    ID_NhanVien: "",
    ID_ChiNhanhMoi: "",
    NgayDieuDong: "",
  })

  const handleTransfer = (e) => {
    e.preventDefault()
    console.log("[Director] Staff transfer:", formData)
    const employee = mockEmployees.find((e) => e.ID_NhanVien == formData.ID_NhanVien)
    const newTransfer = {
      ID_NhanVien: formData.ID_NhanVien,
      ID_ChiNhanhCu: employee?.ID_ChiNhanh,
      ID_ChiNhanhMoi: formData.ID_ChiNhanhMoi,
      NgayBatDau: formData.NgayDieuDong,
      HoTenNhanVien: employee?.HoTen,
      ChiNhanhCu: mockBranches.find((b) => b.ID_ChiNhanh === employee?.ID_ChiNhanh)?.TenChiNhanh,
      ChiNhanhMoi: mockBranches.find((b) => b.ID_ChiNhanh == formData.ID_ChiNhanhMoi)?.TenChiNhanh,
      TrangThai: "Chờ xác nhận",
    }
    setTransfers([newTransfer, ...transfers])
    setFormData({ ID_NhanVien: "", ID_ChiNhanhMoi: "", NgayDieuDong: "" })
    setShowForm(false)
  }

  const columns = [
    { key: "HoTenNhanVien", label: "Nhân viên" },
    { key: "ChiNhanhCu", label: "Chi nhánh cũ" },
    { key: "ChiNhanhMoi", label: "Chi nhánh mới" },
    { key: "NgayBatDau", label: "Ngày điều động" },
    { key: "TrangThai", label: "Trạng thái" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Quản lý điều động nhân viên</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition"
        >
          {showForm ? "❌ Hủy" : "➕ Tạo điều động"}
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-xl font-semibold text-foreground mb-4">Điều động nhân viên sang chi nhánh khác</h3>
          <form onSubmit={handleTransfer} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Chọn nhân viên"
              name="ID_NhanVien"
              type="select"
              value={formData.ID_NhanVien}
              onChange={(e) => setFormData({ ...formData, ID_NhanVien: e.target.value })}
              options={mockEmployees.map((e) => ({ value: e.ID_NhanVien, label: `${e.HoTen} (${e.ChucVu})` }))}
              required
            />
            <FormField
              label="Điều động đến chi nhánh"
              name="ID_ChiNhanhMoi"
              type="select"
              value={formData.ID_ChiNhanhMoi}
              onChange={(e) => setFormData({ ...formData, ID_ChiNhanhMoi: e.target.value })}
              options={mockBranches.map((b) => ({ value: b.ID_ChiNhanh, label: b.TenChiNhanh }))}
              required
            />
            <FormField
              label="Ngày điều động"
              name="NgayDieuDong"
              type="date"
              value={formData.NgayDieuDong}
              onChange={(e) => setFormData({ ...formData, NgayDieuDong: e.target.value })}
              required
            />
            <div className="col-span-full flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition"
              >
                Xác nhận điều động
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 py-2 bg-muted text-foreground rounded-lg hover:opacity-80 transition"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      <DataTable columns={columns} data={transfers} title="Lịch sử điều động nhân viên" searchable paginated />
    </div>
  )
}
