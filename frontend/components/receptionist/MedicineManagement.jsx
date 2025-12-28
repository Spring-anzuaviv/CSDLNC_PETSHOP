"use client"
import { useState, useEffect, useCallback } from "react"
import DataTable from "@/components/common/DataTable"
import { formatCurrency } from "@/lib/utils"

export default function MedicineManagement() {
    const [medicines, setMedicines] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchMedicines = useCallback(async () => {
        setLoading(true)
        try {
            const userStr = localStorage.getItem("user")
            if (!userStr) return
            const user = JSON.parse(userStr)
            const branchId = (user.MaChiNhanh || user.id || "").trim()

            const res = await fetch(`http://localhost:5000/api/reception/${branchId}/drugs`, {
                headers: {
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                }
            })
            const data = await res.json()
            if (data.success) {
                setMedicines(data.data)
            }
        } catch (error) {
            console.error("Lỗi lấy danh mục thuốc:", error)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchMedicines()
    }, [fetchMedicines])

    const columns = [
        { key: "MaThuoc", label: "Mã thuốc" },
        { key: "TenThuoc", label: "Tên thuốc" },
        { key: "DonViTinh", label: "Đơn vị tính" },
        {
            key: "GiaThuoc",
            label: "Giá bán",
            render: (v) => <span className="font-semibold text-primary">{formatCurrency(v)}</span>
        },
        {
            key: "SoLuongTonKho",
            label: "Tồn kho",
            render: (v) => (
                <span className={v <= 20 ? "text-destructive font-bold" : "text-foreground"}>
                    {v} {v <= 20 ? "(Sắp hết)" : ""}
                </span>
            )
        }
    ]

    return (
        <div className="space-y-6 p-4">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-foreground">Quản lý Thuốc & Dược phẩm</h2>
                <button
                    onClick={fetchMedicines}
                    className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:opacity-80 transition flex items-center gap-2"
                >
                    🔄 Làm mới kho
                </button>
            </div>

            <DataTable
                columns={columns}
                data={medicines}
                title="Danh mục thuốc tại chi nhánh"
                loading={loading}
                searchable
                paginated
            />
        </div>
    )
}