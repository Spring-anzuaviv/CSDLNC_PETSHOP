"use client"
import { useState } from "react"
import { theme } from "@/config/theme"
import { mockEmployees, mockBranches } from "@/lib/mockData"

export default function StaffTransfer() {
  const [selectedStaff, setSelectedStaff] = useState(null)
  const [targetBranch, setTargetBranch] = useState(null)
  const [transferDate, setTransferDate] = useState("")

  const handleTransfer = () => {
    if (selectedStaff && targetBranch && transferDate) {
      console.log("[PetClinic] Transferring staff:", {
        staffId: selectedStaff,
        targetBranch,
        transferDate,
      })
      alert("Điều động nhân viên thành công!")
      setSelectedStaff(null)
      setTargetBranch(null)
      setTransferDate("")
    }
  }

  const staff = mockEmployees.find((e) => e.ID_NhanVien === selectedStaff)
  const currentBranch = mockBranches.find((b) => b.ID_ChiNhanh === staff?.ID_ChiNhanh)

  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200 space-y-4">
      <h3 className="text-lg font-semibold" style={{ color: theme.colors.primary }}>
        Điều động nhân viên sang chi nhánh khác
      </h3>

      <div>
        <label className="block text-sm font-medium mb-2">Chọn nhân viên</label>
        <select
          value={selectedStaff || ""}
          onChange={(e) => setSelectedStaff(Number.parseInt(e.target.value))}
          className="w-full p-2 border border-gray-300 rounded-lg"
        >
          <option value="">-- Chọn nhân viên --</option>
          {mockEmployees.map((e) => (
            <option key={e.ID_NhanVien} value={e.ID_NhanVien}>
              {e.HoTen} ({e.ChucVu})
            </option>
          ))}
        </select>
      </div>

      {staff && (
        <div className="bg-gray-50 p-3 rounded-lg">
          <p className="text-sm">
            <span className="font-medium">Vị trí hiện tại:</span> {currentBranch?.TenChiNhanh}
          </p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-2">Điều động đến chi nhánh</label>
        <select
          value={targetBranch || ""}
          onChange={(e) => setTargetBranch(Number.parseInt(e.target.value))}
          className="w-full p-2 border border-gray-300 rounded-lg"
        >
          <option value="">-- Chọn chi nhánh --</option>
          {mockBranches
            .filter((b) => b.ID_ChiNhanh !== staff?.ID_ChiNhanh)
            .map((b) => (
              <option key={b.ID_ChiNhanh} value={b.ID_ChiNhanh}>
                {b.TenChiNhanh}
              </option>
            ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Ngày điều động</label>
        <input
          type="date"
          value={transferDate}
          onChange={(e) => setTransferDate(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
        />
      </div>

      <button
        onClick={handleTransfer}
        disabled={!selectedStaff || !targetBranch || !transferDate}
        className="w-full py-2 rounded-lg text-white font-medium disabled:opacity-50"
        style={{ backgroundColor: theme.colors.primary }}
      >
        Điều động
      </button>
    </div>
  )
}
