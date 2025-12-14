"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { mockVaccinePackages, mockPets } from "@/lib/mockData"

export default function VaccinePackageRegistration() {
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    ID_GoiTiem: "",
    ID_ThuCung: "",
  })

  const handleRegister = (e) => {
    e.preventDefault()
    console.log("[Customer] Registering vaccine package:", formData)
    setShowForm(false)
    setFormData({ ID_GoiTiem: "", ID_ThuCung: "" })
  }

  const columns = [
    { key: "TenGoi", label: "Tên gói tiêm" },
    { key: "ThoiHanThang", label: "Thời hạn (tháng)" },
    { key: "UuDai", label: "Ưu đãi" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Đăng ký gói tiêm</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition"
        >
          {showForm ? "❌ Hủy" : "➕ Đăng ký gói"}
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <form onSubmit={handleRegister} className="space-y-4">
            <FormField
              label="Chọn thú cưng"
              name="ID_ThuCung"
              type="select"
              value={formData.ID_ThuCung}
              onChange={(e) => setFormData({ ...formData, ID_ThuCung: e.target.value })}
              options={mockPets.map((p) => ({ value: p.ID_ThuCung, label: p.TenThuCung }))}
              required
            />
            <FormField
              label="Chọn gói tiêm"
              name="ID_GoiTiem"
              type="select"
              value={formData.ID_GoiTiem}
              onChange={(e) => setFormData({ ...formData, ID_GoiTiem: e.target.value })}
              options={mockVaccinePackages.map((g) => ({ value: g.ID_GoiTiem, label: g.TenGoi }))}
              required
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition"
              >
                Đăng ký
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

      <DataTable columns={columns} data={mockVaccinePackages} title="Gói tiêm có sẵn" searchable paginated />
    </div>
  )
}
