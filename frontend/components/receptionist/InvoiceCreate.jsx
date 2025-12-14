"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { mockInvoices, mockCustomers } from "@/lib/mockData"
import { formatCurrency, formatDate } from "@/lib/utils"

export default function InvoiceCreate() {
  const [showForm, setShowForm] = useState(false)
  const [invoices, setInvoices] = useState(mockInvoices)
  const [formData, setFormData] = useState({
    ID_KhachHang: "",
    KhuyenMai: "",
    HinhThucKhuyenMai: "",
    GhiChu: "",
  })

  const handleCreateInvoice = (e) => {
    e.preventDefault()
    console.log("[Receptionist] Creating invoice:", formData)
    const newInvoice = {
      ID_HoaDon: invoices.length + 1,
      NgayLap: new Date().toISOString().split("T")[0],
      ...formData,
      KhuyenMai: Number.parseInt(formData.KhuyenMai),
      ID_NhanVien: 2,
    }
    setInvoices([...invoices, newInvoice])
    setFormData({
      ID_KhachHang: "",
      KhuyenMai: "",
      HinhThucKhuyenMai: "",
      GhiChu: "",
    })
    setShowForm(false)
  }

  const columns = [
    { key: "ID_HoaDon", label: "Mã hóa đơn" },
    { key: "NgayLap", label: "Ngày lập", render: (v) => formatDate(v) },
    { key: "KhuyenMai", label: "Khuyến mãi", render: (v) => formatCurrency(v) },
    { key: "HinhThucKhuyenMai", label: "Hình thức" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Lập hóa đơn</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition"
        >
          {showForm ? "❌ Hủy" : "➕ Lập hóa đơn mới"}
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-xl font-semibold text-foreground mb-4">Lập hóa đơn mới</h3>
          <form onSubmit={handleCreateInvoice} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Khách hàng"
              name="ID_KhachHang"
              type="select"
              value={formData.ID_KhachHang}
              onChange={(e) => setFormData({ ...formData, ID_KhachHang: e.target.value })}
              options={mockCustomers.map((c) => ({
                value: c.ID_KhachHang,
                label: c.HoTen,
              }))}
              required
            />
            <FormField
              label="Số tiền khuyến mãi"
              name="KhuyenMai"
              type="number"
              value={formData.KhuyenMai}
              onChange={(e) => setFormData({ ...formData, KhuyenMai: e.target.value })}
              placeholder="0"
            />
            <FormField
              label="Hình thức khuyến mãi"
              name="HinhThucKhuyenMai"
              type="select"
              value={formData.HinhThucKhuyenMai}
              onChange={(e) => setFormData({ ...formData, HinhThucKhuyenMai: e.target.value })}
              options={[
                { value: "Giảm tiền mặt", label: "Giảm tiền mặt" },
                { value: "Giảm phần trăm", label: "Giảm phần trăm" },
                { value: "Tặng voucher", label: "Tặng voucher" },
              ]}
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
                Lập hóa đơn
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

      <DataTable columns={columns} data={invoices} title="Danh sách hóa đơn" searchable paginated />
    </div>
  )
}
