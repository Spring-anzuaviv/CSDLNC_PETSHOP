"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import { mockExamReports, mockVaccineReports } from "@/lib/mockData"

export default function ExamReceiptDetail() {
  const [activeTab, setActiveTab] = useState("exam")

  const examColumns = [
    { key: "ID_PhieuKham", label: "Mã phiếu" },
    { key: "TenThuCung", label: "Tên thú cưng" },
    { key: "TrieuChung", label: "Triệu chứng" },
    { key: "ChanDoan", label: "Chẩn đoán" },
    { key: "NgayKham", label: "Ngày khám" },
    { key: "NgayHenTaiKham", label: "Hẹn tái khám" },
  ]

  const vaccineColumns = [
    { key: "ID_PhieuTiemPhong", label: "Mã phiếu tiêm" },
    { key: "TenThuCung", label: "Tên thú cưng" },
    { key: "TenVacXin", label: "Vắc xin" },
    { key: "NgayTiem", label: "Ngày tiêm" },
    { key: "LieuLuong", label: "Liều lượng" },
    { key: "TrangThaiTiem", label: "Trạng thái" },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Chi tiết phiếu khám/tiêm</h2>

      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab("exam")}
          className={`px-6 py-2 rounded-lg font-medium transition ${
            activeTab === "exam" ? "bg-primary text-white" : "bg-muted text-foreground hover:bg-gray-200"
          }`}
        >
          Phiếu khám bệnh
        </button>
        <button
          onClick={() => setActiveTab("vaccine")}
          className={`px-6 py-2 rounded-lg font-medium transition ${
            activeTab === "vaccine" ? "bg-primary text-white" : "bg-muted text-foreground hover:bg-gray-200"
          }`}
        >
          Phiếu tiêm phòng
        </button>
      </div>

      {activeTab === "exam" && (
        <DataTable columns={examColumns} data={mockExamReports} title="Lịch sử phiếu khám" searchable paginated />
      )}
      {activeTab === "vaccine" && (
        <DataTable columns={vaccineColumns} data={mockVaccineReports} title="Lịch sử phiếu tiêm" searchable paginated />
      )}
    </div>
  )
}
