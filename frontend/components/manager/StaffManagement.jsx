"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { mockEmployees } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"

export default function StaffManagement({ branchId }) {
  const [showForm, setShowForm] = useState(false)
  const [employees, setEmployees] = useState(mockEmployees)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    HoTen: "",
    NgaySinh: "",
    GioiTinh: "",
    ChucVu: "",
    LuongCoBan: "",
    TenDangNhap: "",
  })

  const handleAddEmployee = (e) => {
    e.preventDefault()
    console.log("[Manager] Adding employee:", formData)
    const newEmployee = {
      ID_NhanVien: employees.length + 1,
      NgayVaoLam: new Date().toISOString().split("T")[0],
      ID_ChiNhanh: branchId,
      ...formData,
      LuongCoBan: Number.parseInt(formData.LuongCoBan),
    }
    setEmployees([...employees, newEmployee])
    setFormData({
      HoTen: "",
      NgaySinh: "",
      GioiTinh: "",
      ChucVu: "",
      LuongCoBan: "",
      TenDangNhap: "",
    })
    setShowForm(false)
  }

  const columns = [
    { key: "HoTen", label: "Họ tên" },
    { key: "ChucVu", label: "Chức vụ" },
    { key: "LuongCoBan", label: "Lương cơ bản", render: (v) => formatCurrency(v) },
    { key: "NgayVaoLam", label: "Ngày vào làm" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Quản lý nhân viên</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition"
        >
          {showForm ? "❌ Hủy" : "➕ Thêm nhân viên"}
        </button>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm text-muted-foreground">Tổng nhân viên</p>
          <p className="text-3xl font-bold text-primary mt-2">{employees.length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm text-muted-foreground">Bác sĩ</p>
          <p className="text-3xl font-bold text-success mt-2">
            {employees.filter((e) => e.ChucVu === "Bác sĩ thú y").length}
          </p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm text-muted-foreground">Tổng lương tháng</p>
          <p className="text-2xl font-bold text-accent mt-2">
            {formatCurrency(employees.reduce((sum, e) => sum + e.LuongCoBan, 0))}
          </p>
        </div>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-xl font-semibold text-foreground mb-4">Thêm nhân viên mới</h3>
          <form onSubmit={handleAddEmployee} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Họ tên"
              name="HoTen"
              value={formData.HoTen}
              onChange={(e) => setFormData({ ...formData, HoTen: e.target.value })}
              placeholder="Nhập họ tên"
              required
            />
            <FormField
              label="Tên đăng nhập"
              name="TenDangNhap"
              value={formData.TenDangNhap}
              onChange={(e) => setFormData({ ...formData, TenDangNhap: e.target.value })}
              placeholder="Nhập tên đăng nhập"
              required
            />
            <FormField
              label="Ngày sinh"
              name="NgaySinh"
              type="date"
              value={formData.NgaySinh}
              onChange={(e) => setFormData({ ...formData, NgaySinh: e.target.value })}
              required
            />
            <FormField
              label="Giới tính"
              name="GioiTinh"
              type="select"
              value={formData.GioiTinh}
              onChange={(e) => setFormData({ ...formData, GioiTinh: e.target.value })}
              options={[
                { value: "Nam", label: "Nam" },
                { value: "Nữ", label: "Nữ" },
              ]}
              required
            />
            <FormField
              label="Chức vụ"
              name="ChucVu"
              type="select"
              value={formData.ChucVu}
              onChange={(e) => setFormData({ ...formData, ChucVu: e.target.value })}
              options={[
                { value: "Bác sĩ thú y", label: "Bác sĩ thú y" },
                { value: "Tiếp tân", label: "Tiếp tân" },
                { value: "Nhân viên bán hàng", label: "Nhân viên bán hàng" },
                { value: "Nhân viên chăm sóc", label: "Nhân viên chăm sóc" },
              ]}
              required
            />
            <FormField
              label="Lương cơ bản"
              name="LuongCoBan"
              type="number"
              value={formData.LuongCoBan}
              onChange={(e) => setFormData({ ...formData, LuongCoBan: e.target.value })}
              placeholder="0"
              required
            />
            <div className="col-span-full flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition"
              >
                Thêm nhân viên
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

      <DataTable
        columns={columns}
        data={employees.filter((e) => e.ID_ChiNhanh === branchId)}
        title="Danh sách nhân viên"
        searchable
        paginated
        actions={(row) => (
          <button className="px-3 py-1 bg-primary text-white text-xs rounded hover:opacity-80">Chỉnh sửa</button>
        )}
      />
    </div>
  )
}
