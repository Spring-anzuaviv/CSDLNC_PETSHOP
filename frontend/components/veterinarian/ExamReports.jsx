"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { mockExamReports, mockPets } from "@/lib/mockData"

export default function ExamReports() {
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [reports, setReports] = useState(mockExamReports)
  const [formData, setFormData] = useState({
    ID_ThuCung: "",
    TrieuChung: "",
    ChanDoan: "",
    NgayKham: new Date().toISOString().split("T")[0],
    NgayHenTaiKham: "",
    GhiChu: "",
  })

  const handleEditReport = (report) => {
    setEditingId(report.ID_PhieuKham)
    setFormData({
      ID_ThuCung: report.ID_ThuCung,
      TrieuChung: report.TrieuChung,
      ChanDoan: report.ChanDoan,
      NgayKham: report.NgayKham,
      NgayHenTaiKham: report.NgayHenTaiKham,
      GhiChu: report.GhiChu || "",
    })
    setShowForm(true)
  }

  const handleUpdateReport = (e) => {
    e.preventDefault()
    console.log("[Veterinarian] Updating exam report:", { ID_PhieuKham: editingId, ...formData })

    const updatedReports = reports.map((r) =>
      r.ID_PhieuKham === editingId ? { ...r, ...formData, TrangThai: "Hoàn thành" } : r,
    )
    setReports(updatedReports)

    setFormData({
      ID_ThuCung: "",
      TrieuChung: "",
      ChanDoan: "",
      NgayKham: new Date().toISOString().split("T")[0],
      NgayHenTaiKham: "",
      GhiChu: "",
    })
    setShowForm(false)
    setEditingId(null)
    alert("Cập nhật phiếu khám thành công!")
  }

  const columns = [
    { key: "ID_PhieuKham", label: "Mã phiếu khám" },
    { key: "TrieuChung", label: "Triệu chứng" },
    { key: "ChanDoan", label: "Chẩn đoán" },
    { key: "NgayKham", label: "Ngày khám" },
    { key: "NgayHenTaiKham", label: "Ngày hẹn tái khám" },
    { key: "TrangThai", label: "Trạng thái" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Phiếu khám bệnh</h2>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-xl font-semibold text-foreground mb-4">
            {editingId ? "Cập nhật phiếu khám" : "Lập phiếu khám bệnh"}
          </h3>
          <form onSubmit={handleUpdateReport} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Thú cưng"
              name="ID_ThuCung"
              type="select"
              value={formData.ID_ThuCung}
              onChange={(e) => setFormData({ ...formData, ID_ThuCung: e.target.value })}
              options={mockPets.map((p) => ({ value: p.ID_ThuCung, label: p.TenThuCung }))}
              required
              disabled={editingId}
            />
            <FormField
              label="Ngày khám"
              name="NgayKham"
              type="date"
              value={formData.NgayKham}
              onChange={(e) => setFormData({ ...formData, NgayKham: e.target.value })}
              required
            />
            <FormField
              label="Triệu chứng"
              name="TrieuChung"
              type="textarea"
              value={formData.TrieuChung}
              onChange={(e) => setFormData({ ...formData, TrieuChung: e.target.value })}
              placeholder="Mô tả triệu chứng..."
              required
            />
            <FormField
              label="Chẩn đoán"
              name="ChanDoan"
              type="textarea"
              value={formData.ChanDoan}
              onChange={(e) => setFormData({ ...formData, ChanDoan: e.target.value })}
              placeholder="Ghi chẩn đoán..."
              required
            />
            <FormField
              label="Ngày hẹn tái khám"
              name="NgayHenTaiKham"
              type="date"
              value={formData.NgayHenTaiKham}
              onChange={(e) => setFormData({ ...formData, NgayHenTaiKham: e.target.value })}
            />
            <FormField
              label="Ghi chú"
              name="GhiChu"
              type="textarea"
              value={formData.GhiChu}
              onChange={(e) => setFormData({ ...formData, GhiChu: e.target.value })}
              placeholder="Ghi chú thêm..."
            />
            <div className="col-span-full flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition"
              >
                {editingId ? "Cập nhật phiếu" : "Lập phiếu"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setEditingId(null)
                  setFormData({
                    ID_ThuCung: "",
                    TrieuChung: "",
                    ChanDoan: "",
                    NgayKham: new Date().toISOString().split("T")[0],
                    NgayHenTaiKham: "",
                    GhiChu: "",
                  })
                }}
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
        data={reports}
        title="Phiếu khám bệnh"
        searchable
        paginated
        onRowClick={(row) => !showForm && handleEditReport(row)}
      />
    </div>
  )
}
