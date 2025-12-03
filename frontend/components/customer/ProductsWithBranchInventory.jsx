"use client"
import { useState } from "react"
import { theme } from "@/config/theme"
import { mockProducts, mockProductBranchInventory, mockBranches } from "@/lib/mockData"

export default function ProductsWithBranchInventory() {
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")

  const filtered = mockProducts.filter((p) => p.TenHang.toLowerCase().includes(searchTerm.toLowerCase()))

  const getInventory = (productId) => {
    return mockProductBranchInventory.filter((inv) => inv.ID_SanPham === productId)
  }

  return (
    <div className="space-y-6">
      <div className="mb-4">
        <input
          type="text"
          placeholder="Tìm sản phẩm..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-lg"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((product) => (
          <div
            key={product.ID_SanPham}
            className="bg-white border border-gray-200 rounded-lg p-4 cursor-pointer hover:shadow-md transition"
            onClick={() => setSelectedProduct(selectedProduct?.ID_SanPham === product.ID_SanPham ? null : product)}
          >
            <h3 className="font-semibold">{product.TenHang}</h3>
            <p className="text-sm text-gray-600 mb-2">{product.Mota}</p>
            <p className="font-bold" style={{ color: theme.colors.accent }}>
              {product.GiaBan.toLocaleString()} VNĐ
            </p>

            {selectedProduct?.ID_SanPham === product.ID_SanPham && (
              <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
                <p className="font-medium text-sm">Tồn kho tại các chi nhánh:</p>
                {getInventory(product.ID_SanPham).map((inv) => {
                  const branch = mockBranches.find((b) => b.ID_ChiNhanh === inv.ID_ChiNhanh)
                  return (
                    <div key={inv.ID_ChiNhanh} className="bg-gray-50 p-2 rounded text-sm">
                      <p className="font-medium">{branch?.TenChiNhanh}</p>
                      <p className="text-gray-600">{inv.SoLuong} sản phẩm có sẵn</p>
                      <p className="text-xs text-gray-500">
                        {branch?.DiaChi} | {branch?.SoDienThoai}
                      </p>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
