"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import { mockPets, mockExamReports } from "@/lib/mockData"

export default function PetMedicalHistory() {
  const [selectedPet, setSelectedPet] = useState(null)

  const petColumns = [
    { key: "TenThuCung", label: "Tên thú cưng" },
    { key: "Loai", label: "Loại" },
    { key: "Giong", label: "Giống" },
    { key: "TinhTrangSucKhoe", label: "Tình trạng" },
  ]

  const historyColumns = [
    { key: "ID_PhieuKham", label: "Mã phiếu" },
    { key: "TrieuChung", label: "Triệu chứng" },
    { key: "ChanDoan", label: "Chẩn đoán" },
    { key: "NgayKham", label: "Ngày khám" },
  ]

  const selectedPetHistory = selectedPet ? mockExamReports.filter((r) => r.ID_ThuCung === selectedPet.ID_ThuCung) : []

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Hồ sơ bệnh án thú cưng</h2>

      <DataTable
        columns={petColumns}
        data={mockPets}
        title="Danh sách thú cưng"
        searchable
        paginated
        onRowClick={(pet) => setSelectedPet(pet)}
      />

      {selectedPet && (
        <div className="space-y-6">
          <div className="bg-card rounded-lg shadow-md p-6 border border-border">
            <h3 className="text-xl font-semibold text-foreground mb-4">Hồ sơ: {selectedPet.TenThuCung}</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Loại</p>
                <p className="text-lg font-semibold">{selectedPet.Loai}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Giống</p>
                <p className="text-lg font-semibold">{selectedPet.Giong}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tình trạng sức khỏe</p>
                <p className="text-lg font-semibold">{selectedPet.TinhTrangSucKhoe}</p>
              </div>
            </div>
          </div>

          <DataTable
            columns={historyColumns}
            data={selectedPetHistory}
            title="Lịch sử khám bệnh"
            searchable
            paginated
          />

          <button
            onClick={() => setSelectedPet(null)}
            className="px-4 py-2 bg-muted text-foreground rounded-lg hover:opacity-80 transition"
          >
            Đóng
          </button>
        </div>
      )}
    </div>
  )
}
