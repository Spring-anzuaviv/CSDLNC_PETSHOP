"use client"
import { useState, useEffect, useRef } from "react"
import DataTable from "@/components/common/DataTable"

export default function PricingManagement({ branchId = "all" }) {
  const [products, setProducts] = useState([])
  const [medicines, setMedicines] = useState([])
  const [vaccines, setVaccines] = useState([])

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [newPrice, setNewPrice] = useState(0)
  const [loading, setLoading] = useState(true)

  const searchTimeout = useRef(null)

  // ================= FETCH =================
  const fetchInventory = async () => {
    setLoading(true)
    try {
      const res = await fetch(
        `http://localhost:5000/api/branches/${branchId}/inventory-stats`
      )
      const data = await res.json()

      setProducts(
        (data.products || []).map(p => ({
          ...p,
          GiaBan: p.GiaBan ?? 0,
          GiaBanStr: (p.GiaBan ?? 0).toLocaleString() + " VNĐ",
        }))
      )
      setMedicines(
        (data.medicines || []).map(m => ({
          ...m,
          GiaThuoc: m.GiaThuoc ?? 0,
          GiaThuocStr: (m.GiaThuoc ?? 0).toLocaleString() + " VNĐ",
        }))
      )
      setVaccines(
        (data.vaccines || []).map(v => ({
          ...v,
          GiaBanVacXin: v.GiaBanVacXin ?? 0,
          GiaBanVacXinStr: (v.GiaBanVacXin ?? 0).toLocaleString() + " VNĐ",
        }))
      )
    } catch (err) {
      console.error("Lỗi khi lấy kho:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInventory()
  }, [branchId])

  // ================= SEARCH =================
  const searchData = async (type, keyword) => {
    if (!keyword?.trim()) {
      // reset state cục bộ, không fetch toàn bộ
      if (type === "product") {
        setProducts(prev => prev.map(p => ({ ...p, GiaBanStr: (p.GiaBan ?? 0).toLocaleString() + " VNĐ" })))
      } else if (type === "medicine") {
        setMedicines(prev => prev.map(m => ({ ...m, GiaThuocStr: (m.GiaThuoc ?? 0).toLocaleString() + " VNĐ" })))
      } else if (type === "vaccine") {
        setVaccines(prev => prev.map(v => ({ ...v, GiaBanVacXinStr: (v.GiaBanVacXin ?? 0).toLocaleString() + " VNĐ" })))
      }
      return
    }

    let url = ""
    if (type === "product")
      url = `http://localhost:5000/api/branches/${branchId}/products/search?name=${encodeURIComponent(keyword)}`
    else if (type === "medicine")
      url = `http://localhost:5000/api/branches/${branchId}/medicines/search?name=${encodeURIComponent(keyword)}`
    else if (type === "vaccine")
      url = `http://localhost:5000/api/branches/${branchId}/vaccines/search?name=${encodeURIComponent(keyword)}`

    try {
      const res = await fetch(url)
      const data = await res.json()
      const records = Array.isArray(data) ? data : Array.isArray(data.recordset) ? data.recordset : []

      if (type === "product")
        setProducts(records.map(p => ({ ...p, GiaBanStr: (p.GiaBan ?? 0).toLocaleString() + " VNĐ" })))
      else if (type === "medicine")
        setMedicines(records.map(m => ({ ...m, GiaThuocStr: (m.GiaThuoc ?? 0).toLocaleString() + " VNĐ" })))
      else if (type === "vaccine")
        setVaccines(records.map(v => ({ ...v, GiaBanVacXinStr: (v.GiaBanVacXin ?? 0).toLocaleString() + " VNĐ" })))
    } catch (err) {
      console.error(`Search ${type} error:`, err)
    }
  }

  const handleSearch = (type, keyword) => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    searchTimeout.current = setTimeout(() => searchData(type, keyword), 400)
  }

  // ================= MODAL =================
  const handleOpenEditModal = (item, type) => {
    let currentPrice = 0
    let id = null
    if (type === "product") {
      currentPrice = item.GiaBan ?? 0
      id = item.MaSanPham
    } else if (type === "medicine") {
      currentPrice = item.GiaThuoc ?? 0
      id = item.MaThuoc
    } else if (type === "vaccine") {
      currentPrice = item.GiaBanVacXin ?? 0
      id = item.MaVacXin
    }
    setEditingItem({ ...item, type, id })
    setNewPrice(currentPrice)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setEditingItem(null)
    setNewPrice(0)
  }

  const handleSavePrice = async () => {
    if (!editingItem || !editingItem.id) return

    let endpoint = ""
    if (editingItem.type === "product")
      endpoint = `http://localhost:5000/api/company/products/${editingItem.id}/price`
    else if (editingItem.type === "medicine")
      endpoint = `http://localhost:5000/api/company/medicines/${editingItem.id}/price`
    else if (editingItem.type === "vaccine")
      endpoint = `http://localhost:5000/api/company/vaccines/${editingItem.id}/price`

    try {
      await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPrice }),
      })

      // Update state cục bộ, không fetch lại toàn bộ
      if (editingItem.type === "product") {
        setProducts(prev =>
          prev.map(p =>
            p.MaSanPham === editingItem.id
              ? { ...p, GiaBan: newPrice, GiaBanStr: newPrice.toLocaleString() + " VNĐ" }
              : p
          )
        )
      } else if (editingItem.type === "medicine") {
        setMedicines(prev =>
          prev.map(m =>
            m.MaThuoc === editingItem.id
              ? { ...m, GiaThuoc: newPrice, GiaThuocStr: newPrice.toLocaleString() + " VNĐ" }
              : m
          )
        )
      } else if (editingItem.type === "vaccine") {
        setVaccines(prev =>
          prev.map(v =>
            v.MaVacXin === editingItem.id
              ? { ...v, GiaBanVacXin: newPrice, GiaBanVacXinStr: newPrice.toLocaleString() + " VNĐ" }
              : v
          )
        )
      }

      alert("Cập nhật giá thành công!")
      handleCloseModal()
    } catch (err) {
      console.error("Lỗi khi cập nhật giá:", err)
      alert("Cập nhật giá thất bại!")
    }
  }

  if (loading) return <p>Đang tải dữ liệu...</p>

  const productColumns = [
    { key: "TenHang", label: "Tên sản phẩm" },
    { key: "PhanLoaiHang", label: "Phân loại" },
    { key: "GiaBanStr", label: "Giá bán" },
  ]
  const vaccineColumns = [
    { key: "TenVacXin", label: "Tên vắc xin" },
    { key: "GiaBanVacXinStr", label: "Giá bán" },
  ]
  const medicineColumns = [
    { key: "TenThuoc", label: "Tên thuốc" },
    { key: "ThanhPhan", label: "Thành phần" },
    { key: "ChiDinh", label: "Chỉ định" },
    { key: "GiaThuocStr", label: "Giá bán" },
  ]

  const renderActions = (row, type) => (
    <button
      className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
      onClick={() => handleOpenEditModal(row, type)}
    >
      Chỉnh sửa giá
    </button>
  )

  const getItemName = () =>
    editingItem?.TenHang || editingItem?.TenVacXin || editingItem?.TenThuoc || ""

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold">Quản lý giá sản phẩm, thuốc, vắc xin</h2>

      <DataTable
        title="Sản phẩm"
        columns={productColumns}
        data={products}
        searchable
        paginated
        onSearch={(keyword) => handleSearch("product", keyword)}
        actions={(row) => renderActions(row, "product")}
      />

      <DataTable
        title="Vắc xin"
        columns={vaccineColumns}
        data={vaccines}
        searchable
        paginated
        onSearch={(keyword) => handleSearch("vaccine", keyword)}
        actions={(row) => renderActions(row, "vaccine")}
      />

      <DataTable
        title="Thuốc"
        columns={medicineColumns}
        data={medicines}
        searchable
        paginated
        onSearch={(keyword) => handleSearch("medicine", keyword)}
        actions={(row) => renderActions(row, "medicine")}
      />

      {/* Modal chỉnh sửa giá */}
      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={handleCloseModal}
        >
          <div
            className="bg-white rounded-lg p-6 w-96 max-w-full shadow-lg relative"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold mb-4">Chỉnh sửa giá</h3>

            <div className="mb-4">
              <label className="block font-medium mb-1">
                Tên: <span className="font-normal">{getItemName()}</span>
              </label>
            </div>

            <div className="mb-4">
              <label className="block font-medium mb-1">Giá bán mới (VNĐ)</label>
              <input
                type="number"
                value={newPrice}
                onChange={(e) => setNewPrice(Number(e.target.value))}
                min="0"
                className="w-full border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-green-400"
              />
              <p className="text-gray-500 mt-1">{newPrice.toLocaleString()} VNĐ</p>
            </div>

            <div className="flex justify-end space-x-2">
              <button
                className="px-4 py-2 border rounded hover:bg-gray-100"
                onClick={handleCloseModal}
              >
                Hủy
              </button>
              <button
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                onClick={handleSavePrice}
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
