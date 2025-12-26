"use client"
import { useState, useEffect, useRef } from "react"
import DataTable from "@/components/common/DataTable"
import { formatDateTime } from "@/lib/utils"

export default function ReceiptDetail() {
    const [activeTab, setActiveTab] = useState("exam")
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(false)
    const [pagination, setPagination] = useState({ page: 1, pageSize: 20, total: 0 })
    const [searchTerm, setSearchTerm] = useState("")

    // Debounce search
    const debounceRef = useRef(null)

    const fetchData = async (page = 1, search = "") => {
        setLoading(true)
        try {
            const userStr = localStorage.getItem("user")
            if (!userStr) return
            const user = JSON.parse(userStr)
            const customerId = user.MaKhachHang || user.id

            const type = activeTab === "exam" ? "exam" : "vaccine"
            const params = new URLSearchParams({
                page: page.toString(),
                pageSize: pagination.pageSize.toString()
            })
            if (search) params.append("search", search)

            const res = await fetch(`http://localhost:5000/api/receipts/customer/${customerId}/${type}?${params.toString()}`, {
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            })

            const result = await res.json()
            if (result.success) {
                setData(result.data)
                if (result.pagination) {
                    setPagination(prev => ({
                        ...prev,
                        page: result.pagination.page,
                        total: result.pagination.total
                    }))
                }
            }
        } catch (error) {
            console.error("Fetch error:", error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        // Reset page when tab changes
        setPagination(prev => ({ ...prev, page: 1 }))
        setSearchTerm("")
        fetchData(1, "")
    }, [activeTab])

    const handleSearch = (term) => {
        setSearchTerm(term)
        if (debounceRef.current) clearTimeout(debounceRef.current)
        debounceRef.current = setTimeout(() => {
            setPagination(prev => ({ ...prev, page: 1 }))
            fetchData(1, term)
        }, 500)
    }

    const handlePageChange = (newPage) => {
        fetchData(newPage, searchTerm)
    }

    const examColumns = [
        { key: "MaPhieu", label: "Mã phiếu" },
        { key: "TenThuCung", label: "Tên thú cưng" },
        { key: "TrieuChung", label: "Triệu chứng" },
        { key: "ChanDoan", label: "Chẩn đoán" },
        { key: "NgayKham", label: "Ngày khám", render: (v) => formatDateTime(v) },
        { key: "NgayHenTaiKham", label: "Hẹn tái khám", render: (v) => v ? formatDateTime(v) : "Không có" },
    ]

    const vaccineColumns = [
        { key: "MaPhieu", label: "Mã phiếu" },
        { key: "TenThuCung", label: "Tên thú cưng" },
        { key: "NgayTiem", label: "Ngày tiêm", render: (v) => formatDateTime(v) },
        { key: "TenGoi", label: "Gói tiêm" },
        { key: "VaccinesSummary", label: "Danh sách vắc xin" },
        { key: "TongTien", label: "Tổng tiền", render: (v) => v?.toLocaleString('vi-VN') + ' đ' },
    ]

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground">Lịch sử phiếu khám & Tiêm phòng</h2>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-border pb-1">
                <button
                    onClick={() => setActiveTab("exam")}
                    className={`px-6 py-2 rounded-t-lg font-medium transition-colors ${activeTab === "exam"
                        ? "bg-primary text-white border-b-2 border-primary"
                        : "bg-transparent text-muted-foreground hover:bg-gray-100"
                        }`}
                >
                    Phiếu khám bệnh
                </button>
                <button
                    onClick={() => setActiveTab("vaccine")}
                    className={`px-6 py-2 rounded-t-lg font-medium transition-colors ${activeTab === "vaccine"
                        ? "bg-primary text-white border-b-2 border-primary"
                        : "bg-transparent text-muted-foreground hover:bg-gray-100"
                        }`}
                >
                    Phiếu tiêm phòng
                </button>
            </div>

            {/* Search Bar */}
            <div className="flex justify-end">
                <div className="relative w-full max-w-sm">
                    <input
                        type="text"
                        placeholder="Tìm kiếm theo tên thú cưng..."
                        className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
                        value={searchTerm}
                        onChange={(e) => handleSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Tables */}
            <div className="bg-card rounded-lg shadow border border-border overflow-hidden">
                {activeTab === "exam" && (
                    <DataTable
                        columns={examColumns}
                        data={data}
                        title=""
                        searchable={false} // Custom search implemented above
                        paginated={false}  // Custom pagination below
                        loading={loading}
                    />
                )}
                {activeTab === "vaccine" && (
                    <DataTable
                        columns={vaccineColumns}
                        data={data}
                        title=""
                        searchable={false}
                        paginated={false}
                        loading={loading}
                    />
                )}

                {/* Custom Pagination UI */}
                <div className="px-6 py-4 border-t border-border flex justify-between items-center bg-gray-50">
                    <span className="text-sm text-muted-foreground">
                        Hiển thị {data.length} dòng
                    </span>
                    <div className="flex gap-2">
                        <button
                            disabled={pagination.page === 1 || loading}
                            onClick={() => handlePageChange(pagination.page - 1)}
                            className="px-3 py-1 bg-white border border-border rounded disabled:opacity-50 hover:bg-gray-100"
                        >
                            Trước
                        </button>
                        <span className="px-3 py-1 flex items-center font-medium">Trang {pagination.page}</span>
                        <button
                            disabled={data.length < pagination.pageSize || loading}
                            onClick={() => handlePageChange(pagination.page + 1)}
                            className="px-3 py-1 bg-white border border-border rounded disabled:opacity-50 hover:bg-gray-100"
                        >
                            Sau
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
