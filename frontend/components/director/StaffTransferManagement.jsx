"use client"
import { useState, useEffect } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { formatDate } from "@/lib/utils"


export default function StaffTransferManagement() {
  const [showForm, setShowForm] = useState(false)
  const [transfers, setTransfers] = useState([])
  const [employees, setEmployees] = useState([])
  const [branches, setBranches] = useState([])
  const [formData, setFormData] = useState({
    MaNhanVien: "",
    MaChiNhanhMoi: "",
  })

  // Fetch dữ liệu
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [empRes, branchRes, transferRes] = await Promise.all([
          fetch("http://localhost:5000/api/company/employees").then((res) => res.json()),
          fetch("http://localhost:5000/api/branches").then((res) => res.json()),
          fetch("http://localhost:5000/api/company/staff-transfers").then((res) => res.json())
        ])
        setEmployees(empRes)
        setBranches(branchRes.data)

        // Map dữ liệu lịch sử và format ngày
        const transfersMapped = transferRes.map(t => ({
          ...t,
          NgayBatDau: formatDate(t.NgayBatDau),
          NgayKetThuc: formatDate(t.NgayKetThuc),
        }))
        setTransfers(transfersMapped)
      } catch (error) {
        console.error("Lỗi khi lấy dữ liệu:", error)
      }
    }
    fetchData()
  }, [])

  // Xử lý điều động nhân viên mới
  const handleTransfer = async (e) => {
  e.preventDefault()
  try {
    // Gửi yêu cầu điều động nhân viên
    await fetch("http://localhost:5000/api/company/employees/transfer", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employeeId: formData.MaNhanVien,
        newBranchId: formData.MaChiNhanhMoi
      })
    })

    // Fetch lại toàn bộ lịch sử điều động từ API
    const res = await fetch("http://localhost:5000/api/company/staff-transfers")
    const transferRes = await res.json()

    console.log(transferRes)
    const transfersMapped = transferRes.map(t => ({
      ...t,
      NgayBatDau: t.NgayBatDau ? formatDate(t.NgayBatDau) : formatDate(new Date()),
      NgayKetThuc: t.NgayKetThuc ? formatDate(t.NgayKetThuc) : "Chưa xác định",
    }))

    setTransfers(transfersMapped)

    // Reset form
    setFormData({ MaNhanVien: "", MaChiNhanhMoi: "" })
    setShowForm(false)
  } catch (error) {
    console.error("Lỗi khi điều động nhân viên:", error)
  }
}

  const columns = [
    { key: "MaNhanVien", label: "Mã nhân viên" },
    { key: "HoTen", label: "Họ tên nhân viên" },
    { key: "NgayBatDau", label: "Ngày bắt đầu" },
    { key: "NgayKetThuc", label: "Ngày kết thúc" },
    { key: "TenChiNhanh", label: "Tên chi nhánh" },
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
              name="MaNhanVien"
              type="select"
              value={formData.MaNhanVien}
              onChange={(e) => setFormData({ ...formData, MaNhanVien: e.target.value })}
              options={employees.map((e) => ({ value: e.MaNhanVien, label: `${e.HoTen} (${e.ChucVu})` }))}
              required
            />
            <FormField
              label="Điều động đến chi nhánh"
              name="MaChiNhanhMoi"
              type="select"
              value={formData.MaChiNhanhMoi}
              onChange={(e) => setFormData({ ...formData, MaChiNhanhMoi: e.target.value })}
              options={branches.map((b) => ({ value: b.MaChiNhanh, label: b.TenChiNhanh }))}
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
