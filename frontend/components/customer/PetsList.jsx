"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { mockPets } from "@/lib/mockData"

export default function PetsList() {
  const [showForm, setShowForm] = useState(false)
  const [pets, setPets] = useState(mockPets)
  const [formData, setFormData] = useState({
    TenThuCung: "",
    Loai: "",
    Giong: "",
    NgaySinh: "",
    GioiTinh: "",
    TinhTrangSucKhoe: "",
  })

  const handleAddPet = (e) => {
    e.preventDefault()
    console.log("[Customer] Adding new pet:", formData)
    const newPet = {
      ID_ThuCung: pets.length + 1,
      ...formData,
      ID_KhachHang: 1,
    }
    setPets([...pets, newPet])
    setFormData({
      TenThuCung: "",
      Loai: "",
      Giong: "",
      NgaySinh: "",
      GioiTinh: "",
      TinhTrangSucKhoe: "",
    })
    setShowForm(false)
  }

  const columns = [
    { key: "TenThuCung", label: "Tên thú cưng" },
    { key: "Loai", label: "Loại" },
    { key: "Giong", label: "Giống" },
    { key: "NgaySinh", label: "Ngày sinh" },
    { key: "GioiTinh", label: "Giới tính" },
    { key: "TinhTrangSucKhoe", label: "Tình trạng sức khỏe" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Danh sách thú cưng</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition"
        >
          {showForm ? "❌ Hủy" : "➕ Thêm thú cưng"}
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-xl font-semibold text-foreground mb-4">Thêm thú cưng mới</h3>
          <form onSubmit={handleAddPet} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Tên thú cưng"
              name="TenThuCung"
              value={formData.TenThuCung}
              onChange={(e) => setFormData({ ...formData, TenThuCung: e.target.value })}
              placeholder="Nhập tên thú cưng"
              required
            />
            <FormField
              label="Loại"
              name="Loai"
              type="select"
              value={formData.Loai}
              onChange={(e) => setFormData({ ...formData, Loai: e.target.value })}
              options={[
                { value: "Chó", label: "Chó" },
                { value: "Mèo", label: "Mèo" },
                { value: "Thỏ", label: "Thỏ" },
                { value: "Khác", label: "Khác" },
              ]}
              required
            />
            <FormField
              label="Giống"
              name="Giong"
              value={formData.Giong}
              onChange={(e) => setFormData({ ...formData, Giong: e.target.value })}
              placeholder="Nhập giống"
            />
            <FormField
              label="Ngày sinh"
              name="NgaySinh"
              type="date"
              value={formData.NgaySinh}
              onChange={(e) => setFormData({ ...formData, NgaySinh: e.target.value })}
              required
            />
            <FormField
              label="Giới tính"
              name="GioiTinh"
              type="select"
              value={formData.GioiTinh}
              onChange={(e) => setFormData({ ...formData, GioiTinh: e.target.value })}
              options={[
                { value: "Đực", label: "Đực" },
                { value: "Cái", label: "Cái" },
              ]}
              required
            />
            <FormField
              label="Tình trạng sức khỏe"
              name="TinhTrangSucKhoe"
              type="select"
              value={formData.TinhTrangSucKhoe}
              onChange={(e) => setFormData({ ...formData, TinhTrangSucKhoe: e.target.value })}
              options={[
                { value: "Khỏe mạnh", label: "Khỏe mạnh" },
                { value: "Cần theo dõi", label: "Cần theo dõi" },
                { value: "Bệnh", label: "Bệnh" },
              ]}
              required
            />
            <div className="col-span-full flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition"
              >
                Lưu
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

      <DataTable columns={columns} data={pets} title="Thú cưng của bạn" searchable paginated />
    </div>
  )
}
