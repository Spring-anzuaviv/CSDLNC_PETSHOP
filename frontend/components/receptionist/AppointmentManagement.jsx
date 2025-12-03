"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import { mockAppointments } from "@/lib/mockData"
import { formatDateTime } from "@/lib/utils"

export default function AppointmentManagement() {
  const [appointments, setAppointments] = useState(mockAppointments)

  const handleConfirmAppointment = (appointmentId) => {
    console.log("[Receptionist] Confirming appointment:", appointmentId)
    setAppointments(
      appointments.map((apt) => (apt.ID_LichHen === appointmentId ? { ...apt, TrangThai: "Đã xác nhận" } : apt)),
    )
  }

  const handleCancelAppointment = (appointmentId) => {
    console.log("[Receptionist] Cancelling appointment:", appointmentId)
    setAppointments(appointments.map((apt) => (apt.ID_LichHen === appointmentId ? { ...apt, TrangThai: "Hủy" } : apt)))
  }

  const columns = [
    { key: "ID_LichHen", label: "Mã lịch" },
    { key: "NgayGioHen", label: "Ngày giờ", render: (v) => formatDateTime(v) },
    { key: "TrangThai", label: "Trạng thái" },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Quản lý lịch hẹn</h2>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm text-muted-foreground">Tổng lịch hẹn</p>
          <p className="text-3xl font-bold text-primary">{appointments.length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm text-muted-foreground">Đã xác nhận</p>
          <p className="text-3xl font-bold text-success">
            {appointments.filter((a) => a.TrangThai === "Đã xác nhận").length}
          </p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm text-muted-foreground">Chưa xác nhận</p>
          <p className="text-3xl font-bold text-warning">
            {appointments.filter((a) => a.TrangThai === "Chưa xác nhận").length}
          </p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm text-muted-foreground">Hủy</p>
          <p className="text-3xl font-bold text-destructive">
            {appointments.filter((a) => a.TrangThai === "Hủy").length}
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={appointments}
        title="Danh sách lịch hẹn"
        searchable
        paginated
        actions={(row) => (
          <div className="flex gap-2">
            {row.TrangThai !== "Đã xác nhận" && (
              <button
                onClick={() => handleConfirmAppointment(row.ID_LichHen)}
                className="px-3 py-1 bg-success text-white text-xs rounded hover:opacity-80"
              >
                Xác nhận
              </button>
            )}
            {row.TrangThai !== "Hủy" && (
              <button
                onClick={() => handleCancelAppointment(row.ID_LichHen)}
                className="px-3 py-1 bg-destructive text-white text-xs rounded hover:opacity-80"
              >
                Hủy
              </button>
            )}
          </div>
        )}
      />
    </div>
  )
}
