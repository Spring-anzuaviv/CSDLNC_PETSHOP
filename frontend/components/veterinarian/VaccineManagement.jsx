"use client"
import { useState, useEffect } from "react"
import DataTable from "@/components/common/DataTable"
import { mockVaccines, mockVaccinationReports, mockChiTietPhieuTiem, mockPets } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"

export default function VaccineManagement() {
  const [vaccinationRecords, setVaccinationRecords] = useState(mockVaccinationReports)
  const [editingDetails, setEditingDetails] = useState({})
  const [expandedRecord, setExpandedRecord] = useState(null)
  const [notes, setNotes] = useState({})

  const getAllVaccinationDetails = () => {
    const allDetails = {}
    vaccinationRecords.forEach((record) => {
      const details = mockChiTietPhieuTiem.filter((d) => d.ID_PhieuTiemPhong === record.ID_PhieuTiemPhong)
      allDetails[record.ID_PhieuTiemPhong] = details.length > 0 ? details : []
    })
    return allDetails
  }

  const vaccinationDetails = getAllVaccinationDetails()

  const handleUpdateDetail = (recordId, index, field, value) => {
    setEditingDetails({
      ...editingDetails,
      [recordId]: {
        ...(editingDetails[recordId] || vaccinationDetails[recordId] || []),
        [index]: {
          ...(editingDetails[recordId]?.[index] || vaccinationDetails[recordId]?.[index]),
          [field]: value,
        },
      },
    })
  }

  const handleAddVaccineDetail = (recordId) => {
    const currentDetails = editingDetails[recordId] || vaccinationDetails[recordId] || []
    setEditingDetails({
      ...editingDetails,
      [recordId]: [
        ...currentDetails,
        {
          ID_PhieuTiemPhong: recordId,
          ID_VacXin: null,
          LieuLuong: "1ml",
          NgayTiem: new Date().toISOString().split("T")[0],
          TrangThaiTiem: "Chưa tiêm",
        },
      ],
    })
  }

  const handleRemoveVaccineDetail = (recordId, index) => {
    const currentDetails = editingDetails[recordId] || vaccinationDetails[recordId] || []
    setEditingDetails({
      ...editingDetails,
      [recordId]: currentDetails.filter((_, i) => i !== index),
    })
  }

  const handleSaveVaccinationRecord = (recordId) => {
    const updatedDetails = editingDetails[recordId] || vaccinationDetails[recordId] || []
    console.log("[Veterinarian] Updating vaccination record:", {
      ID_PhieuTiemPhong: recordId,
      schema: "CHITIETPHIEUTIEM(ID_PhieuTiemPhong, ID_VacXin, LieuLuong, NgayTiem, TrangThaiTiem)",
      details: updatedDetails,
      notes: notes[recordId] || "",
    })

    const newEditingDetails = { ...editingDetails }
    delete newEditingDetails[recordId]
    setEditingDetails(newEditingDetails)
    setExpandedRecord(null)
    alert("Cập nhật phiếu tiêm phòng thành công!")
  }

  const reportColumns = [
    { key: "ID_PhieuTiemPhong", label: "Mã phiếu tiêm" },
    { key: "DanDo", label: "Dẫn dắt tiêm" },
    { key: "ID_ThuCung", label: "ID Thú cưng" },
  ]

  const getRecordDetails = (recordId) => {
    return editingDetails[recordId] || vaccinationDetails[recordId] || []
  }

  useEffect(() => {
    const allDetails = getAllVaccinationDetails()
    setEditingDetails(allDetails)
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-6">Danh sách vắc xin</h2>
        <DataTable
          columns={[
            { key: "TenVacXin", label: "Tên vắc xin" },
            { key: "NgaySanXuat", label: "Ngày sản xuất" },
            { key: "GiaBanVacXin", label: "Giá", render: (v) => formatCurrency(v) },
          ]}
          data={mockVaccines}
          title="Vắc xin có sẵn"
          searchable
          paginated
        />
      </div>

      <div>
        <h2 className="text-2xl font-bold text-foreground mb-6">Phiếu tiêm phòng</h2>

        <div className="space-y-4">
          {vaccinationRecords.map((record) => {
            const pet = mockPets.find((p) => p.ID_ThuCung === record.ID_ThuCung)
            const details = getRecordDetails(record.ID_PhieuTiemPhong)
            const isEditing = expandedRecord === record.ID_PhieuTiemPhong

            return (
              <div key={record.ID_PhieuTiemPhong} className="bg-card border border-border rounded-lg shadow-md">
                <button
                  onClick={() => setExpandedRecord(isEditing ? null : record.ID_PhieuTiemPhong)}
                  className="w-full p-4 text-left flex justify-between items-center hover:bg-muted transition"
                >
                  <div>
                    <p className="font-semibold text-foreground">Mã phiếu: {record.ID_PhieuTiemPhong}</p>
                    <p className="text-sm text-muted-foreground">
                      Thú cưng: {pet?.TenThuCung} | Dẫn dắt: {record.DanDo}
                    </p>
                  </div>
                  <span className="text-primary font-semibold">{details.length} vắc xin</span>
                </button>

                {isEditing && (
                  <div className="p-4 border-t border-border space-y-4">
                    {/* Vaccination details table */}
                    <div className="overflow-x-auto border border-border rounded-lg">
                      <table className="w-full">
                        <thead className="bg-muted border-b border-border">
                          <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Vắc xin</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Liều lượng</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Ngày tiêm</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Trạng thái</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Thao tác</th>
                          </tr>
                        </thead>
                        <tbody>
                          {details.map((detail, idx) => (
                            <tr key={idx} className="border-b border-border hover:bg-muted transition">
                              <td className="px-4 py-3">
                                <select
                                  value={detail.ID_VacXin || ""}
                                  onChange={(e) =>
                                    handleUpdateDetail(
                                      record.ID_PhieuTiemPhong,
                                      idx,
                                      "ID_VacXin",
                                      Number.parseInt(e.target.value),
                                    )
                                  }
                                  className="w-full px-2 py-1 border border-border rounded bg-card text-foreground text-sm"
                                >
                                  <option value="">Chọn vắc xin</option>
                                  {mockVaccines.map((v) => (
                                    <option key={v.ID_VacXin} value={v.ID_VacXin}>
                                      {v.TenVacXin}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="px-4 py-3">
                                <input
                                  type="text"
                                  value={detail.LieuLuong}
                                  onChange={(e) =>
                                    handleUpdateDetail(record.ID_PhieuTiemPhong, idx, "LieuLuong", e.target.value)
                                  }
                                  className="w-full px-2 py-1 border border-border rounded bg-card text-foreground text-sm"
                                  placeholder="1ml"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <input
                                  type="date"
                                  value={detail.NgayTiem || ""}
                                  onChange={(e) =>
                                    handleUpdateDetail(record.ID_PhieuTiemPhong, idx, "NgayTiem", e.target.value)
                                  }
                                  className="w-full px-2 py-1 border border-border rounded bg-card text-foreground text-sm"
                                />
                              </td>
                              <td className="px-4 py-3">
                                <select
                                  value={detail.TrangThaiTiem}
                                  onChange={(e) =>
                                    handleUpdateDetail(record.ID_PhieuTiemPhong, idx, "TrangThaiTiem", e.target.value)
                                  }
                                  className="w-full px-2 py-1 border border-border rounded bg-card text-foreground text-sm"
                                >
                                  <option>Đã tiêm</option>
                                  <option>Chưa tiêm</option>
                                  <option>Hoãn lại</option>
                                </select>
                              </td>
                              <td className="px-4 py-3">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveVaccineDetail(record.ID_PhieuTiemPhong, idx)}
                                  className="px-3 py-1 bg-destructive text-white rounded text-sm hover:opacity-80 transition"
                                >
                                  Xóa
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Add vaccine button */}
                    <button
                      type="button"
                      onClick={() => handleAddVaccineDetail(record.ID_PhieuTiemPhong)}
                      className="w-full py-2 border border-primary text-primary rounded-lg hover:bg-primary hover:bg-opacity-10 transition font-medium"
                    >
                      + Thêm vắc xin
                    </button>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-foreground">Dặn dò thêm:</label>
                      <textarea
                        value={notes[record.ID_PhieuTiemPhong] || ""}
                        onChange={(e) => setNotes({ ...notes, [record.ID_PhieuTiemPhong]: e.target.value })}
                        className="w-full px-3 py-2 border border-border rounded bg-card text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="Nhập dặn dò cho chủ nhân thú cưng..."
                        rows="3"
                      />
                    </div>

                    {/* Action buttons */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSaveVaccinationRecord(record.ID_PhieuTiemPhong)}
                        className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition font-medium"
                      >
                        Lưu phiếu tiêm
                      </button>
                      <button
                        onClick={() => setExpandedRecord(null)}
                        className="flex-1 py-2 bg-muted text-foreground rounded-lg hover:opacity-80 transition font-medium"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
