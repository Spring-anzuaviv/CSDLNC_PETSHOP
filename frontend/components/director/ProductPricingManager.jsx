"use client"
import { useState } from "react"
import { theme } from "@/config/theme"
import { mockProducts } from "@/lib/mockData"

export default function ProductPricingManager() {
  const [editingProduct, setEditingProduct] = useState(null)
  const [prices, setPrices] = useState({})

  const handleEditPrice = (product) => {
    setEditingProduct(product.ID_SanPham)
    setPrices({ ...prices, [product.ID_SanPham]: product.GiaBan })
  }

  const handleSavePrice = () => {
    console.log("[PetClinic] Saving product price:", {
      productId: editingProduct,
      newPrice: prices[editingProduct],
    })
    alert("Cập nhật giá sản phẩm thành công!")
    setEditingProduct(null)
  }

  return (
    <div className="bg-white rounded-lg p-6 border border-gray-200">
      <h3 className="text-lg font-semibold mb-4" style={{ color: theme.colors.primary }}>
        Thiết lập giá sản phẩm
      </h3>

      <div className="space-y-4">
        {mockProducts.map((product) => (
          <div
            key={product.ID_SanPham}
            className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
          >
            <div className="flex-1">
              <p className="font-medium">{product.TenHang}</p>
              <p className="text-sm text-gray-600">{product.Mota}</p>
            </div>

            {editingProduct === product.ID_SanPham ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={prices[product.ID_SanPham] || product.GiaBan}
                  onChange={(e) => setPrices({ ...prices, [product.ID_SanPham]: Number.parseInt(e.target.value) })}
                  className="w-32 p-2 border border-gray-300 rounded-lg"
                />
                <button
                  onClick={handleSavePrice}
                  className="px-3 py-2 rounded-lg text-white text-sm font-medium"
                  style={{ backgroundColor: theme.colors.success }}
                >
                  Lưu
                </button>
                <button
                  onClick={() => setEditingProduct(null)}
                  className="px-3 py-2 rounded-lg border border-gray-300 text-sm"
                >
                  Hủy
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="font-bold w-32 text-right" style={{ color: theme.colors.primary }}>
                  {product.GiaBan.toLocaleString()} VNĐ
                </span>
                <button
                  onClick={() => handleEditPrice(product)}
                  className="px-3 py-2 rounded-lg text-sm font-medium"
                  style={{ backgroundColor: theme.colors.muted, color: theme.colors.primary }}
                >
                  Chỉnh sửa
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
