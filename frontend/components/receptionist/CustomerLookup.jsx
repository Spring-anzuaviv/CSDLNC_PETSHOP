"use client"
import { useState, useEffect, useCallback } from "react"
import DataTable from "@/components/common/DataTable"
import { formatDateTime } from "@/lib/utils"

export default function CustomerLookup() {
    const [customers, setCustomers] = useState([])
    const [selectedCustomer, setSelectedCustomer] = useState(null)
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState("")

    // 1. Hàm lấy danh sách khách hàng từ Backend
    const fetchCustomers = useCallback(async (search = "") => {
        setLoading(true)
        try {
            const token = localStorage.getItem("token")
            const safeSearch = String(search || "");
            // Giao thức: /api/reception/customers/search?search=...
            const url = `http://localhost:5000/api/reception/customers/search?search=${encodeURIComponent(safeSearch)}`

            const response = await fetch(url, {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
            })

            const result = await response.json()
            if (result.success) {
                setCustomers(result.data)
            } else {
                console.error("Lỗi:", result.message)
            }
        } catch (error) {
            console.error("Fetch error:", error)
        } finally {
            setLoading(false)
        }
    }, [])

    // Tự động load danh sách ban đầu (nếu cần) hoặc đợi user tìm kiếm
    useEffect(() => {
        // Nếu bạn muốn hiện toàn bộ khách hàng ban đầu, hãy để search rỗng
        // Ở đây tôi chọn chỉ fetch khi có lệnh tìm kiếm để tối ưu
    }, [fetchCustomers])

    const handleSearchSubmit = (e) => {
        e.preventDefault()
        fetchCustomers(searchTerm)
    }

    // Định nghĩa các cột theo đúng trường dữ liệu SQL trả về
    const columns = [
        { key: "MaKhachHang", label: "Mã KH" },
        { key: "HoTenKhachHang", label: "Họ tên" },
        { key: "SoDienThoai", label: "Số điện thoại" },
        { key: "Email", label: "Email" },
        { key: "CCCD", label: "CCCD" },
    ]

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground">Tra cứu khách hàng</h2>

            {/* Thanh tìm kiếm */}
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <input
                    type="text"
                    placeholder="Nhập tên, SĐT hoặc CCCD khách hàng..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 px-4 py-2 border border-border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                    type="submit"
                    className="px-6 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition"
                >
                    {loading ? "Đang tìm..." : "Tìm kiếm"}
                </button>
            </form>

            <DataTable
                columns={columns}
                data={customers}
                title="Kết quả tra cứu"
                loading={loading}
                paginated
                // Khi click vào một dòng sẽ hiện chi tiết bên dưới
                onRowClick={(customer) => setSelectedCustomer(customer)}
            />

            {selectedCustomer && (
                <div className="bg-card rounded-lg shadow-md p-6 border border-border animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-semibold text-foreground">
                            Chi tiết khách hàng: {selectedCustomer.HoTenKhachHang}
                        </h3>
                        <button
                            onClick={() => setSelectedCustomer(null)}
                            className="text-muted-foreground hover:text-foreground"
                        >
                            ✕ Đóng
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <DetailItem label="Mã Khách hàng" value={selectedCustomer.MaKhachHang} />
                        <DetailItem label="Họ tên" value={selectedCustomer.HoTenKhachHang} />
                        <DetailItem label="Số điện thoại" value={selectedCustomer.SoDienThoai} />
                        <DetailItem label="Email" value={selectedCustomer.Email} />
                        <DetailItem label="CCCD" value={selectedCustomer.CCCD} />
                        <DetailItem label="Giới tính" value={selectedCustomer.GioiTinh} />
                        <DetailItem
                            label="Ngày sinh"
                            value={selectedCustomer.NgaySinh ? new Date(selectedCustomer.NgaySinh).toLocaleDateString('vi-VN') : "N/A"}
                        />
                    </div>

                    <div className="mt-6 flex gap-3 border-t pt-4">
                        <button className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg text-sm hover:opacity-80">
                            Xem lịch sử khám
                        </button>
                        <button className="px-4 py-2 bg-success text-white rounded-lg text-sm hover:opacity-80">
                            Đặt lịch hẹn mới
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

// Component phụ hiển thị từng mục chi tiết
function DetailItem({ label, value }) {
    return (
        <div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
            <p className="text-base font-medium text-foreground">{value || "---"}</p>
        </div>
    )
}