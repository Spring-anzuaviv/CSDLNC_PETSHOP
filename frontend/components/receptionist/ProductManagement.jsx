"use client"
import { useState, useEffect, useCallback } from "react"
import DataTable from "@/components/common/DataTable"
import { formatCurrency } from "@/lib/utils"

export default function ProductManagement() {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchProducts = useCallback(async () => {
        setLoading(true)
        try {
            const userStr = localStorage.getItem("user")
            if (!userStr) return
            const user = JSON.parse(userStr)
            const branchId = (user.MaChiNhanh || user.id || "").trim()

            const res = await fetch(`http://localhost:5000/api/reception/${branchId}/products`, {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                }
            })
            const data = await res.json()
            if (data.success) {
                setProducts(data.data)
            }
        } catch (error) {
            console.error("Lỗi lấy sản phẩm:", error)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchProducts()
    }, [fetchProducts])

    const columns = [
        { key: "MaSanPham", label: "Mã SP" },
        { key: "TenHang", label: "Tên sản phẩm" },
        { key: "PhanLoaiHang", label: "Phân loại" },
        {
            key: "GiaBan",
            label: "Giá bán",
            render: (v) => <span className="font-semibold text-primary">{formatCurrency(v)}</span>
        },
        {
            key: "SoLuongTonKho",
            label: "Tồn kho",
            render: (v) => (
                <span className={v <= 10 ? "text-destructive font-bold" : "text-foreground"}>
          {v} sản phẩm
        </span>
            )
        },
        { key: "MoTa", label: "Mô tả" },
    ]

    return (
        <div className="space-y-6 p-4">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-foreground">Quản lý sản phẩm & Kho</h2>
                <button
                    onClick={fetchProducts}
                    className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:opacity-80 transition flex items-center gap-2"
                >
                    🔄 Làm mới
                </button>
            </div>

            <DataTable
                columns={columns}
                data={products}
                title="Danh sách hàng hóa tại chi nhánh"
                loading={loading}
                searchable
                paginated
            />
        </div>
    )
}