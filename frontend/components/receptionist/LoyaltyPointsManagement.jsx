"use client"
import { useState, useCallback } from "react"
import { formatCurrency } from "@/lib/utils"

export default function LoyaltyPointsManagement() {
    const [searchTerm, setSearchTerm] = useState("")
    const [customers, setCustomers] = useState([])
    const [selectedCustomer, setSelectedCustomer] = useState(null)
    const [memberInfo, setMemberInfo] = useState(null)
    const [maHoaDon, setMaHoaDon] = useState("")
    const [loading, setLoading] = useState(false)

    // 1. Tìm khách hàng (Tối ưu cho 70k dòng)
    const handleSearch = async (e) => {
        e.preventDefault()
        if (!searchTerm) return
        setLoading(true)
        try {
            const res = await fetch(`http://localhost:5000/api/reception/customers/search?search=${encodeURIComponent(searchTerm)}`)
            const data = await res.json()
            setCustomers(data.data || [])
        } finally { setLoading(false) }
    }

    // 2. Lấy chi tiết thẻ hội viên khi chọn khách
    const handleSelectCustomer = async (customer) => {
        setSelectedCustomer(customer)
        setCustomers([])
        try {
            const res = await fetch(`http://localhost:5000/api/reception/loyalty/member/${customer.MaKhachHang}`)
            const data = await res.json()
            setMemberInfo(data.data)
        } catch (err) { alert("Khách hàng này chưa có thẻ hội viên!") }
    }

    // 3. Thực hiện cộng điểm qua Mã hóa đơn
    const handleAddPoints = async () => {
        if (!maHoaDon) return alert("Vui lòng nhập mã hóa đơn để hệ thống tự tính điểm")

        try {
            const token = localStorage.getItem("token")
            const res = await fetch(`http://localhost:5000/api/reception/loyalty/add-by-invoice`, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify({ maHoaDon })
            })
            const data = await res.json()
            if (data.success) {
                alert(data.message)
                setMaHoaDon("")
                handleSelectCustomer(selectedCustomer) // Refresh lại điểm hiển thị
            } else { alert(err.message) }
        } catch (err) { alert("Lỗi hệ thống!") }
    }

    return (
        <div className="max-w-xl mx-auto bg-card rounded-xl border border-border p-6 shadow-md space-y-6">
            <h3 className="text-xl font-bold text-primary">Quản lý điểm thưởng (Loyalty)</h3>

            {/* Tìm kiếm khách hàng */}
            <form onSubmit={handleSearch} className="flex gap-2">
                <input
                    type="text"
                    placeholder="Tìm tên hoặc SĐT khách hàng..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 p-2 border rounded-lg bg-background"
                />
                <button type="submit" className="px-4 py-2 bg-primary text-white rounded-lg">Tìm</button>
            </form>

            {/* Kết quả tìm kiếm nhanh */}
            {customers.length > 0 && (
                <div className="border rounded-lg divide-y max-h-40 overflow-auto">
                    {customers.map(c => (
                        <div key={c.MaKhachHang} onClick={() => handleSelectCustomer(c)} className="p-2 hover:bg-muted cursor-pointer">
                            {c.HoTenKhachHang} - {c.SoDienThoai}
                        </div>
                    ))}
                </div>
            )}

            {/* Thông tin thẻ hội viên */}
            {selectedCustomer && memberInfo ? (
                <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 space-y-2">
                    <div className="flex justify-between items-center">
                        <span className="font-bold text-lg">{memberInfo.HoTenKhachHang}</span>
                        <span className="px-2 py-1 bg-yellow-400 text-black text-xs font-bold rounded-full uppercase">
               {memberInfo.Cap || "Thành viên mới"}
            </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-2">
                        <div>
                            <p className="text-xs text-muted-foreground">Điểm hiện có</p>
                            <p className="text-xl font-bold text-primary">{memberInfo.DiemLoyalty} pts</p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">Tổng chi tiêu năm</p>
                            <p className="text-sm font-semibold">{formatCurrency(memberInfo.ChiTieuTrenNam)}</p>
                        </div>
                    </div>
                </div>
            ) : selectedCustomer && <p className="text-center text-sm text-red-500">Khách hàng này chưa đăng ký hội viên.</p>}

            {/* Nhập mã hóa đơn để cộng điểm */}
            {selectedCustomer && (
                <div className="space-y-4 pt-4 border-t">
                    <div>
                        <label className="block text-sm font-medium mb-2">Nhập Mã Hóa Đơn để tính điểm</label>
                        <input
                            type="text"
                            placeholder="VD: HD00000001"
                            value={maHoaDon}
                            onChange={(e) => setMaHoaDon(e.target.value)}
                            className="w-full p-3 border rounded-xl font-mono uppercase"
                        />
                        <p className="text-[10px] text-muted-foreground mt-1">* Hệ thống tự động cộng 1 điểm cho mỗi 50.000 VNĐ</p>
                    </div>

                    <button
                        onClick={handleAddPoints}
                        disabled={!maHoaDon}
                        className="w-full py-3 bg-success text-white rounded-xl font-bold shadow-lg hover:opacity-90 transition disabled:opacity-50"
                    >
                        XÁC NHẬN CỘNG ĐIỂM
                    </button>
                </div>
            )}
        </div>
    )
}