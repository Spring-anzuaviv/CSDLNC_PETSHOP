"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { mockProducts, mockVaccines } from "@/lib/mockData"
import { formatCurrency } from "@/lib/utils"

export default function PricingManagement() {
  const [showProductForm, setShowProductForm] = useState(false)
  const [showVaccineForm, setShowVaccineForm] = useState(false)
  const [products, setProducts] = useState(mockProducts)
  const [vaccines, setVaccines] = useState(mockVaccines)

  const [productFormData, setProductFormData] = useState({
    TenHang: "",
    GiaBan: "",
  })

  const [vaccineFormData, setVaccineFormData] = useState({
    TenVacXin: "",
    GiaBanVacXin: "",
  })

  const handleUpdateProductPrice = (e) => {
    e.preventDefault()
    console.log("[Director] Updating product price:", productFormData)
    setProductFormData({ TenHang: "", GiaBan: "" })
    setShowProductForm(false)
  }

  const handleUpdateVaccinePrice = (e) => {
    e.preventDefault()
    console.log("[Director] Updating vaccine price:", vaccineFormData)
    setVaccineFormData({ TenVacXin: "", GiaBanVacXin: "" })
    setShowVaccineForm(false)
  }

  const productColumns = [
    { key: "TenHang", label: "Tên sản phẩm" },
    { key: "PhanLoaiHang", label: "Phân loại" },
    { key: "GiaBan", label: "Giá bán", render: (v) => formatCurrency(v) },
  ]

  const vaccineColumns = [
    { key: "TenVacXin", label: "Tên vắc xin" },
    { key: "GiaBanVacXin", label: "Giá bán", render: (v) => formatCurrency(v) },
  ]

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-foreground">Quản lý giá dịch vụ và sản phẩm</h2>

      {/* Product Pricing */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-foreground">Quản lý giá sản phẩm</h3>
          <button
            onClick={() => setShowProductForm(!showProductForm)}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition text-sm"
          >
            {showProductForm ? "❌ Hủy" : "✏️ Chỉnh sửa giá"}
          </button>
        </div>

        {showProductForm && (
          <div className="bg-card rounded-lg shadow-md p-6 border border-border">
            <form onSubmit={handleUpdateProductPrice} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Sản phẩm"
                name="TenHang"
                type="select"
                value={productFormData.TenHang}
                onChange={(e) => setProductFormData({ ...productFormData, TenHang: e.target.value })}
                options={products.map((p) => ({ value: p.ID_SanPham, label: p.TenHang }))}
                required
              />
              <FormField
                label="Giá bán mới"
                name="GiaBan"
                type="number"
                value={productFormData.GiaBan}
                onChange={(e) => setProductFormData({ ...productFormData, GiaBan: e.target.value })}
                placeholder="0"
                required
              />
              <div className="col-span-full flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition"
                >
                  Cập nhật giá
                </button>
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="flex-1 py-2 bg-muted text-foreground rounded-lg hover:opacity-80 transition"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        )}

        <DataTable columns={productColumns} data={products} title="Danh sách giá sản phẩm" searchable paginated />
      </div>

      {/* Vaccine Pricing */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-semibold text-foreground">Quản lý giá vắc xin</h3>
          <button
            onClick={() => setShowVaccineForm(!showVaccineForm)}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition text-sm"
          >
            {showVaccineForm ? "❌ Hủy" : "✏️ Chỉnh sửa giá"}
          </button>
        </div>

        {showVaccineForm && (
          <div className="bg-card rounded-lg shadow-md p-6 border border-border">
            <form onSubmit={handleUpdateVaccinePrice} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Vắc xin"
                name="TenVacXin"
                type="select"
                value={vaccineFormData.TenVacXin}
                onChange={(e) => setVaccineFormData({ ...vaccineFormData, TenVacXin: e.target.value })}
                options={vaccines.map((v) => ({ value: v.ID_VacXin, label: v.TenVacXin }))}
                required
              />
              <FormField
                label="Giá bán mới"
                name="GiaBanVacXin"
                type="number"
                value={vaccineFormData.GiaBanVacXin}
                onChange={(e) => setVaccineFormData({ ...vaccineFormData, GiaBanVacXin: e.target.value })}
                placeholder="0"
                required
              />
              <div className="col-span-full flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition"
                >
                  Cập nhật giá
                </button>
                <button
                  type="button"
                  onClick={() => setShowVaccineForm(false)}
                  className="flex-1 py-2 bg-muted text-foreground rounded-lg hover:opacity-80 transition"
                >
                  Hủy
                </button>
              </div>
            </form>
          </div>
        )}

        <DataTable columns={vaccineColumns} data={vaccines} title="Danh sách giá vắc xin" searchable paginated />
      </div>
    </div>
  )
}
