"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { mockAppointments, mockBranches, mockPets } from "@/lib/mockData"
import { formatDateTime } from "@/lib/utils"

export default function BookAppointment() {
  const [showForm, setShowForm] = useState(false)
  const [appointments, setAppointments] = useState(mockAppointments)
  const [formData, setFormData] = useState({
    ID_ChiNhanh: "",
    ID_ThuCung: "",
    NgayGioHen: "",
    LoaiDichVu: "",
  })

  const handleBookAppointment = (e) => {
    e.preventDefault()
    console.log("[Customer] Booking appointment:", formData)
    const newAppointment = {
      ID_LichHen: appointments.length + 1,
      ...formData,
      TrangThai: "Chưa xác nhận",
      ID_KhachHang: 1,
      ID_NhanVien: 2,
    }
    setAppointments([...appointments, newAppointment])
    setFormData({
      ID_ChiNhanh: "",
      ID_ThuCung: "",
      NgayGioHen: "",
      LoaiDichVu: "",
    })
    setShowForm(false)
  }

  const columns = [
    { key: "NgayGioHen", label: "Ngày giờ hẹn", render: (v) => formatDateTime(v) },
    { key: "TrangThai", label: "Trạng thái" },
    { key: "LoaiDichVu", label: "Loại dịch vụ" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Đặt lịch hẹn</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition"
        >
          {showForm ? "❌ Hủy" : "📅 Đặt lịch"}
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-xl font-semibold text-foreground mb-4">Đặt lịch khám mới</h3>
          <form onSubmit={handleBookAppointment} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Chi nhánh"
              name="ID_ChiNhanh"
              type="select"
              value={formData.ID_ChiNhanh}
              onChange={(e) => setFormData({ ...formData, ID_ChiNhanh: e.target.value })}
              options={mockBranches.map((b) => ({ value: b.ID_ChiNhanh, label: b.TenChiNhanh }))}
              required
            />
            <FormField
              label="Thú cưng"
              name="ID_ThuCung"
              type="select"
              value={formData.ID_ThuCung}
              onChange={(e) => setFormData({ ...formData, ID_ThuCung: e.target.value })}
              options={mockPets.map((p) => ({ value: p.ID_ThuCung, label: p.TenThuCung }))}
              required
            />
            <FormField
              label="Ngày giờ hẹn"
              name="NgayGioHen"
              type="datetime-local"
              value={formData.NgayGioHen}
              onChange={(e) => setFormData({ ...formData, NgayGioHen: e.target.value })}
              required
            />
            <FormField
              label="Loại dịch vụ"
              name="LoaiDichVu"
              type="select"
              value={formData.LoaiDichVu}
              onChange={(e) => setFormData({ ...formData, LoaiDichVu: e.target.value })}
              options={[
                { value: "Khám bệnh", label: "Khám bệnh" },
                { value: "Tiêm phòng", label: "Tiêm phòng" },
                { value: "Tư vấn", label: "Tư vấn" },
              ]}
              required
            />
            <div className="col-span-full flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition"
              >
                Đặt lịch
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
        data={appointments.filter((a) => a.ID_KhachHang === 1)}
        title="Lịch hẹn của bạn"
        searchable
        paginated
      />
    </div>
  )
}
