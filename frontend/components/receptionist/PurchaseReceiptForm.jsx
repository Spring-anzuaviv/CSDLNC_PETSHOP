"use client"
import { useState } from "react"
import { theme } from "@/config/theme"
import { mockProducts } from "@/lib/mockData"

export default function PurchaseReceiptForm({ customerId, onSubmit }) {
  const [selectedProducts, setSelectedProducts] = useState([])
  const [quantities, setQuantities] = useState({})

  const handleAddProduct = (productId) => {
    if (!selectedProducts.includes(productId)) {
      setSelectedProducts([...selectedProducts, productId])
      setQuantities({ ...quantities, [productId]: 1 })
    }
  }

  const handleRemoveProduct = (productId) => {
    setSelectedProducts(selectedProducts.filter((id) => id !== productId))
    const newQty = { ...quantities }
    delete newQty[productId]
    setQuantities(newQty)
  }

  const handleUpdateQuantity = (productId, qty) => {
    setQuantities({ ...quantities, [productId]: Math.max(1, qty) })
  }

  const totalAmount = selectedProducts.reduce((sum, productId) => {
    const product = mockProducts.find((p) => p.ID_SanPham === productId)
    return sum + (product?.GiaBan || 0) * (quantities[productId] || 1)
  }, 0)

  const handleSubmit = (e) => {
    e.preventDefault()
    const items = selectedProducts.map((productId) => ({
      productId,
      quantity: quantities[productId],
    }))
    console.log("[PetClinic] Creating purchase receipt:", { customerId, items, totalAmount })
    alert("Phiếu mua hàng được tạo thành công!")
    setSelectedProducts([])
    setQuantities({})
    onSubmit?.()
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg p-6 border border-gray-200 space-y-4">
      <h3 className="text-lg font-semibold" style={{ color: theme.colors.primary }}>
        Lập phiếu mua hàng
      </h3>

      <div>
        <label className="block text-sm font-medium mb-2">Chọn sản phẩm</label>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {mockProducts.map((product) => (
            <div key={product.ID_SanPham} className="flex items-center gap-2 p-2 border border-gray-200 rounded-lg">
              <input
                type="checkbox"
                checked={selectedProducts.includes(product.ID_SanPham)}
                onChange={(e) =>
                  e.target.checked ? handleAddProduct(product.ID_SanPham) : handleRemoveProduct(product.ID_SanPham)
                }
              />
              <div className="flex-1">
                <p className="font-medium">{product.TenHang}</p>
                <p className="text-sm text-gray-600">{product.GiaBan.toLocaleString()} VNĐ</p>
              </div>
              {selectedProducts.includes(product.ID_SanPham) && (
                <input
                  type="number"
                  min="1"
                  value={quantities[product.ID_SanPham] || 1}
                  onChange={(e) => handleUpdateQuantity(product.ID_SanPham, Number.parseInt(e.target.value))}
                  className="w-16 p-1 border border-gray-300 rounded text-center"
                />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="bg-amber-50 p-3 rounded-lg">
        <p className="text-sm font-medium">
          Tổng tiền: <span style={{ color: theme.colors.accent }}>{totalAmount.toLocaleString()} VNĐ</span>
        </p>
      </div>

      <button
        type="submit"
        disabled={selectedProducts.length === 0}
        className="w-full py-2 rounded-lg text-white font-medium disabled:opacity-50"
        style={{ backgroundColor: theme.colors.primary }}
      >
        Tạo phiếu mua hàng
      </button>
    </form>
  )
}
