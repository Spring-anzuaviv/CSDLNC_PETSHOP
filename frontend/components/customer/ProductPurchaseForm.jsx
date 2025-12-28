"use client"
import { useState } from "react"

export default function ProductPurchaseForm({ product, branch, customerId, onClose, onSuccess }) {
    const [date, setDate] = useState("")
    const [time, setTime] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    // Parse HH:mm from ISO string or Time string
    const getMinutes = (isoStringOrTime) => {
        if (!isoStringOrTime) return 0
        // If it's a date object or ISO string like 1970-01-01T08:00:00.000Z
        const d = new Date(isoStringOrTime)
        if (!isNaN(d.getTime())) {
            return d.getHours() * 60 + d.getMinutes()
        }
        // Fallback for "08:00" string
        const [h, m] = isoStringOrTime.split(':').map(Number)
        return h * 60 + (m || 0)
    }

    const getTimeFromISO = (iso) => {
        if (!iso) return null
        try {
            const d = new Date(iso)
            if (isNaN(d.getTime())) return null
            // SQL TIME columns are returned as 1970-01-01T{time}Z by node-mssql
            // Use UTC hours/minutes to get the actual stored time value
            const h = d.getUTCHours().toString().padStart(2, '0')
            const m = d.getUTCMinutes().toString().padStart(2, '0')
            return `${h}:${m}`
        } catch (e) {
            console.error('Error parsing time:', e)
            return null
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!date || !time) {
            setError("Vui lòng chọn ngày và giờ đến lấy")
            return
        }

        // Validate Branch Hours
        const openTime = getTimeFromISO(branch.ThoiGianMo)
        const closeTime = getTimeFromISO(branch.ThoiGianDong)

        if (!openTime || !closeTime) {
            setError("Không thể xác định giờ mở cửa của chi nhánh. Vui lòng liên hệ quản lý.")
            setLoading(false)
            return
        }

        const openMins = getMinutes(openTime + ":00")
        const closeMins = getMinutes(closeTime + ":00")
        const selectedMins = getMinutes(time)

        if (selectedMins < openMins || selectedMins > closeMins) {
            setError(`Chi nhánh chỉ mở cửa từ ${openTime} đến ${closeTime}. Vui lòng chọn giờ khác.`)
            setLoading(false)
            return
        }

        setLoading(true)
        setError(null)

        try {
            const visitDate = `${date}T${time}:00`

            // Check past date
            if (new Date(visitDate) < new Date()) {
                setError("Thời gian hẹn không được ở quá khứ")
                setLoading(false)
                return
            }

            const res = await fetch("http://localhost:5000/api/products/purchase", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    customerId,
                    branchId: branch.MaChiNhanh,
                    productId: product.MaSanPham,
                    visitDate
                })
            })

            const json = await res.json()
            if (json.success) {
                alert("Đặt lịch thành công! Vui lòng đến chi nhánh đúng giờ để thanh toán và nhận hàng.")
                onSuccess()
            } else {
                setError(json.message || "Đăng ký thất bại")
            }
        } catch (err) {
            console.error(err)
            setError("Lỗi kết nối server")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="bg-[#4c3b8d] p-4 text-white flex justify-between items-center">
                    <h3 className="font-bold text-lg">Đặt giữ hàng & Đến lấy</h3>
                    <button onClick={onClose} className="hover:bg-white/20 p-1 rounded transition-colors">✕</button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Read Only Info */}
                    <div className="bg-gray-50 p-4 rounded-lg space-y-3 border border-gray-100">
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Sản phẩm:</span>
                            <span className="font-bold text-gray-800 text-right truncate ml-4 w-40">{product.TenHang}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Chi nhánh:</span>
                            <span className="font-bold text-gray-800 text-right">{branch.TenChiNhanh}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Giá:</span>
                            <span className="font-bold text-[#4c3b8d]">{product.GiaBan?.toLocaleString('vi-VN')} đ</span>
                        </div>
                    </div>

                    {/* Inputs */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Ngày đến lấy</label>
                            <input
                                type="date"
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4c3b8d] focus:border-[#4c3b8d] outline-none"
                                value={date}
                                min={new Date().toISOString().split('T')[0]}
                                onChange={(e) => setDate(e.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Giờ đến lấy</label>
                            <input
                                type="time"
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#4c3b8d] focus:border-[#4c3b8d] outline-none"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                required
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                {(() => {
                                    const open = getTimeFromISO(branch.ThoiGianMo)
                                    const close = getTimeFromISO(branch.ThoiGianDong)
                                    return open && close
                                        ? `Giờ mở cửa: ${open} - ${close}`
                                        : 'Giờ mở cửa: Chưa cập nhật'
                                })()}
                            </p>
                        </div>
                    </div>

                    {error && (
                        <div className="text-red-500 text-sm bg-red-50 p-2 rounded">
                            ⚠️ {error}
                        </div>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                        >
                            Hủy
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2 bg-[#4c3b8d] text-white rounded-lg hover:bg-[#3d2e70] font-bold shadow-md transition-all active:scale-95 disabled:opacity-50"
                        >
                            {loading ? "Đang xử lý..." : "Xác nhận đặt lịch lấy hàng"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
