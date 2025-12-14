"use client"
import { useState } from "react"
import { theme } from "@/config/theme"
import { mockVaccines } from "@/lib/mockData"

export default function VaccinationReceiptForm({ petId, customerId, onSubmit }) {
  const [selectedVaccines, setSelectedVaccines] = useState([])
  const [formData, setFormData] = useState({
    DanDo: "",
    GhiChu: "",
  })

  const handleAddVaccine = (vaccineId) => {
    if (!selectedVaccines.includes(vaccineId)) {
      setSelectedVaccines([...selectedVaccines, vaccineId])
    }
  }

  const handleRemoveVaccine = (vaccineId) => {
    setSelectedVaccines(selectedVaccines.filter((id) => id !== vaccineId))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log("[PetClinic] Creating vaccination receipt:", {
      petId,
      customerId,
      selectedVaccines,
      ...formData,
    })
    alert("Phiếu tiêm được tạo thành công!")
    setSelectedVaccines([])
    setFormData({ DanDo: "", GhiChu: "" })
    onSubmit?.()
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg p-6 border border-gray-200 space-y-4">
      <h3 className="text-lg font-semibold" style={{ color: theme.colors.primary }}>
        Lập phiếu tiêm phòng
      </h3>

      <div>
        <label className="block text-sm font-medium mb-2">Dẫn dõi</label>
        <input
          type="text"
          value={formData.DanDo}
          onChange={(e) => setFormData({ ...formData, DanDo: e.target.value })}
          placeholder="Nhập dẫn dõi tiêm"
          className="w-full p-2 border border-gray-300 rounded-lg"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Chọn vắc xin</label>
        <div className="space-y-2">
          {mockVaccines.map((vaccine) => (
            <div key={vaccine.ID_VacXin} className="flex items-center gap-2 p-2 border border-gray-200 rounded-lg">
              <input
                type="checkbox"
                checked={selectedVaccines.includes(vaccine.ID_VacXin)}
                onChange={(e) =>
                  e.target.checked ? handleAddVaccine(vaccine.ID_VacXin) : handleRemoveVaccine(vaccine.ID_VacXin)
                }
              />
              <div className="flex-1">
                <p className="font-medium">{vaccine.TenVacXin}</p>
                <p className="text-sm text-gray-600">{vaccine.GhiChu}</p>
              </div>
              <span className="font-semibold" style={{ color: theme.colors.success }}>
                {vaccine.GiaBanVacXin.toLocaleString()} VNĐ
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Ghi chú</label>
        <textarea
          value={formData.GhiChu}
          onChange={(e) => setFormData({ ...formData, GhiChu: e.target.value })}
          placeholder="Nhập ghi chú"
          rows="3"
          className="w-full p-2 border border-gray-300 rounded-lg"
        />
      </div>

      <div className="bg-blue-50 p-3 rounded-lg">
        <p className="text-sm font-medium">
          Vắc xin đã chọn: {selectedVaccines.length}/{mockVaccines.length}
        </p>
      </div>

      <button
        type="submit"
        disabled={selectedVaccines.length === 0}
        className="w-full py-2 rounded-lg text-white font-medium disabled:opacity-50"
        style={{ backgroundColor: theme.colors.primary }}
      >
        Tạo phiếu tiêm
      </button>
    </form>
  )
}
