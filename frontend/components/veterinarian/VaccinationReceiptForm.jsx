"use client"
import { useState } from "react"
import { mockVaccines, mockPets, mockEmployees } from "@/lib/mockData"

export default function VaccinationReceiptForm({ petId, customerId, veterinarianId, onSubmit }) {
  const [selectedVaccines, setSelectedVaccines] = useState([])
  const [vaccineDetails, setVaccineDetails] = useState({})
  const [formData, setFormData] = useState({
    DanDo: "",
    GhiChu: "",
    NgayTiem: new Date().toISOString().split("T")[0],
  })
  const [submitted, setSubmitted] = useState(false)

  const pet = mockPets.find((p) => p.ID_ThuCung === petId)
  const veterinarian = mockEmployees.find((e) => e.ID_NhanVien === veterinarianId)

  const handleAddVaccine = (vaccineId) => {
    if (!selectedVaccines.includes(vaccineId)) {
      setSelectedVaccines([...selectedVaccines, vaccineId])
      setVaccineDetails({
        ...vaccineDetails,
        [vaccineId]: {
          LieuLuong: "1ml",
          NgayTiem: formData.NgayTiem,
          TrangThaiTiem: "Đã tiêm",
        },
      })
    }
  }

  const handleRemoveVaccine = (vaccineId) => {
    setSelectedVaccines(selectedVaccines.filter((id) => id !== vaccineId))
    const newDetails = { ...vaccineDetails }
    delete newDetails[vaccineId]
    setVaccineDetails(newDetails)
  }

  const handleUpdateVaccineDetail = (vaccineId, field, value) => {
    setVaccineDetails({
      ...vaccineDetails,
      [vaccineId]: {
        ...vaccineDetails[vaccineId],
        [field]: value,
      },
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const vaccineRecords = selectedVaccines.map((vaccineId) => ({
      ID_VacXin: vaccineId,
      ...vaccineDetails[vaccineId],
    }))

    console.log("[Veterinarian] Creating vaccination receipt:", {
      petId,
      customerId,
      veterinarianId,
      petName: pet?.TenThuCung,
      veterinarianName: veterinarian?.HoTen,
      vaccineRecords,
      schema: "CHITIETPHIEUTIEM(ID_PhieuTiemPhong, ID_VacXin, LieuLuong, NgayTiem, TrangThaiTiem)",
      ...formData,
    })
    setSubmitted(true)
    setTimeout(() => {
      setSelectedVaccines([])
      setVaccineDetails({})
      setFormData({
        DanDo: "",
        GhiChu: "",
        NgayTiem: new Date().toISOString().split("T")[0],
      })
      setSubmitted(false)
      alert("Phiếu tiêm phòng được tạo thành công!")
      onSubmit?.()
    }, 1500)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-card rounded-lg p-6 border border-border space-y-4 shadow-md">
      <h3 className="text-lg font-semibold text-foreground">Lập phiếu tiêm phòng</h3>

      {veterinarian && (
        <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
          <p className="text-sm text-muted-foreground">
            <span className="font-medium">Bác sĩ:</span> {veterinarian.HoTen}
          </p>
        </div>
      )}

      {pet && (
        <div className="bg-muted p-3 rounded-lg">
          <p className="text-sm text-muted-foreground">
            <span className="font-medium">Thú cưng:</span> {pet.TenThuCung} ({pet.Loai})
          </p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Dẫn dắt tiêm</label>
        <input
          type="text"
          value={formData.DanDo}
          onChange={(e) => setFormData({ ...formData, DanDo: e.target.value })}
          placeholder="Nhập dẫn dắt tiêm"
          className="w-full p-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Ngày tiêm</label>
        <input
          type="date"
          value={formData.NgayTiem}
          onChange={(e) => setFormData({ ...formData, NgayTiem: e.target.value })}
          className="w-full p-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Chọn vắc xin</label>
        <div className="space-y-3 max-h-96 overflow-y-auto border border-border rounded-lg p-3 bg-muted">
          {mockVaccines.map((vaccine) => (
            <div key={vaccine.ID_VacXin} className="space-y-2">
              <div className="flex items-start gap-2 p-2 bg-card border border-border rounded">
                <input
                  type="checkbox"
                  checked={selectedVaccines.includes(vaccine.ID_VacXin)}
                  onChange={(e) =>
                    e.target.checked ? handleAddVaccine(vaccine.ID_VacXin) : handleRemoveVaccine(vaccine.ID_VacXin)
                  }
                  className="w-4 h-4 mt-1"
                />
                <div className="flex-1">
                  <p className="font-medium text-foreground">{vaccine.TenVacXin}</p>
                  <p className="text-xs text-muted-foreground">{vaccine.GhiChu}</p>
                  <p className="text-sm font-semibold text-success mt-1">{vaccine.GiaBanVacXin.toLocaleString()} VNĐ</p>
                </div>
              </div>

              {selectedVaccines.includes(vaccine.ID_VacXin) && (
                <div className="ml-6 grid grid-cols-3 gap-2 p-2 bg-blue-50 dark:bg-blue-950 rounded">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Liều lượng</label>
                    <input
                      type="text"
                      value={vaccineDetails[vaccine.ID_VacXin]?.LieuLuong || "1ml"}
                      onChange={(e) => handleUpdateVaccineDetail(vaccine.ID_VacXin, "LieuLuong", e.target.value)}
                      className="w-full p-1 text-xs border border-border rounded bg-card text-foreground"
                      placeholder="1ml"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Ngày tiêm</label>
                    <input
                      type="date"
                      value={vaccineDetails[vaccine.ID_VacXin]?.NgayTiem || formData.NgayTiem}
                      onChange={(e) => handleUpdateVaccineDetail(vaccine.ID_VacXin, "NgayTiem", e.target.value)}
                      className="w-full p-1 text-xs border border-border rounded bg-card text-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground">Trạng thái</label>
                    <select
                      value={vaccineDetails[vaccine.ID_VacXin]?.TrangThaiTiem || "Đã tiêm"}
                      onChange={(e) => handleUpdateVaccineDetail(vaccine.ID_VacXin, "TrangThaiTiem", e.target.value)}
                      className="w-full p-1 text-xs border border-border rounded bg-card text-foreground"
                    >
                      <option>Đã tiêm</option>
                      <option>Chưa tiêm</option>
                      <option>Hoãn lại</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-foreground mb-2">Ghi chú</label>
        <textarea
          value={formData.GhiChu}
          onChange={(e) => setFormData({ ...formData, GhiChu: e.target.value })}
          placeholder="Nhập ghi chú hoặc tình trạng thú cưng..."
          rows="3"
          className="w-full p-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg">
        <p className="text-sm font-medium text-foreground">
          Vắc xin đã chọn: <span className="font-bold text-primary">{selectedVaccines.length}</span>/
          <span>{mockVaccines.length}</span>
        </p>
      </div>

      <button
        type="submit"
        disabled={selectedVaccines.length === 0 || submitted}
        className="w-full py-2 rounded-lg text-white font-medium transition bg-success hover:bg-green-600 disabled:opacity-50"
      >
        {submitted ? "Đang xử lý..." : "Tạo phiếu tiêm phòng"}
      </button>
    </form>
  )
}
