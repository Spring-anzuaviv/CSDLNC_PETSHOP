"use client"
import { useState, useEffect } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { formatCurrency, formatDate } from "@/lib/utils"

const API_BASE = 'http://localhost:5000/api'

export default function StaffManagement({ branchId }) {
  const [showForm, setShowForm] = useState(false)
  const [employees, setEmployees] = useState([]) 
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    HoTen: "",
    NgaySinh: "",
    GioiTinh: "",
    ChucVu: "",
    LuongCoBan: "",
  })
  const handleSearch = async (keyword) => {
  try {
    setLoading(true)

    if (!keyword?.trim()) {
      fetchEmployees()
      return
    }

    const res = await fetch(
      `${API_BASE}/branches/${branchId}/employees/search?name=${encodeURIComponent(keyword)}`
    )

    const data = await res.json()

    setEmployees(
      Array.isArray(data)
        ? data
        : Array.isArray(data?.recordset)
        ? data.recordset
        : []
    )
  } catch (error) {
    console.error("Search employees error:", error)
    setEmployees([])
  } finally {
    setLoading(false)
  }
}

  const fetchEmployees = async () => {
    try {
      setLoading(true)
      const res = await fetch(
        `${API_BASE}/branches/${branchId}/employees`
      )
      const data = await res.json()

      setEmployees(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.recordset)
          ? data.recordset
          : []
      )
    } catch (error) {
      console.error("Fetch employees error:", error)
      setEmployees([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (branchId) fetchEmployees()
  }, [branchId])

  const handleAddEmployee = async (e) => {
    e.preventDefault()
    const salary = parseFloat(formData.LuongCoBan)
    try {
      await fetch(`${API_BASE}/branches/${branchId}/employees`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          MaChiNhanh: branchId,
          LuongCoBan: salary,
        }),
      })

      setFormData({
        HoTen: "",
        NgaySinh: "",
        GioiTinh: "",
        ChucVu: "",
        LuongCoBan: "",
      })
      setShowForm(false)
      fetchEmployees()
    } catch (error) {
      console.error("Add employee error:", error)
    }
  }

  const columns = [
    { key: "HoTen", label: "Họ tên" },
    { key: "ChucVu", label: "Chức vụ" },
    {
      key: "LuongCoBan",
      label: "Lương cơ bản",
      render: (v) => formatCurrency(v),
    },
    { key: "NgayVaoLam", 
      label: "Ngày vào làm",
    render: (v) => formatDate(v), },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Quản lý nhân viên</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-primary text-white rounded-lg"
        >
          {showForm ? "❌ Hủy" : "➕ Thêm nhân viên"}
        </button>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          label="Tổng nhân viên"
          value={employees.length}
        />
        <StatCard
          label="Bác sĩ"
          value={employees.filter(
            (e) => e.ChucVu === "Bác sĩ"
          ).length}
        />
        <StatCard
          label="Tổng lương tháng"
          value={formatCurrency(
            employees.reduce(
              (sum, e) => sum + Number(e.LuongCoBan || 0),
              0
            )
          )}
        />
      </div>

      {/* Form */}
      {showForm && (
        <div className="bg-card rounded-lg p-6 border">
          <h3 className="text-xl font-semibold mb-4">
            Thêm nhân viên mới
          </h3>

          <form
            onSubmit={handleAddEmployee}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <FormField
              label="Họ tên"
              value={formData.HoTen}
              onChange={(e) =>
                setFormData({ ...formData, HoTen: e.target.value })
              }
              required
            />
            <FormField
              label="Ngày sinh"
              type="date"
              value={formData.NgaySinh}
              onChange={(e) =>
                setFormData({ ...formData, NgaySinh: e.target.value })
              }
              required
            />
            <FormField
              label="Giới tính"
              type="select"
              value={formData.GioiTinh}
              onChange={(e) =>
                setFormData({ ...formData, GioiTinh: e.target.value })
              }
              options={[
                { value: "Nam", label: "Nam" },
                { value: "Nữ", label: "Nữ" },
              ]}
              required
            />
            <FormField
              label="Chức vụ"
              type="select"
              value={formData.ChucVu}
              onChange={(e) =>
                setFormData({ ...formData, ChucVu: e.target.value })
              }
              options={[
                { value: "Bác sĩ", label: "Bác sĩ" },
                { value: "Tiếp tân - bán hàng", label: "Tiếp tân - bán hàng" },
                { value: "Quản lý", label: "Quản lý" },
              ]}
              required
            />
            <FormField
              label="Lương cơ bản"
              type="number"
              value={formData.LuongCoBan}
              onChange={(e) =>
                setFormData({ ...formData, LuongCoBan: e.target.value })
              }
              required
            />

            <div className="col-span-full flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-success text-white rounded-lg"
              >
                Thêm nhân viên
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 py-2 bg-muted rounded-lg"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table */}
      <DataTable
        title="Danh sách nhân viên"
        columns={columns}
        data={employees}
        loading={loading}
        searchable={true}
        paginated
        onSearch={handleSearch}
      />
    </div>
  )
}

const StatCard = ({ label, value }) => (
  <div className="bg-card rounded-lg p-4 border">
    <p className="text-sm text-muted-foreground">{label}</p>
    <p className="text-2xl font-bold mt-2">{value}</p>
  </div>
)
