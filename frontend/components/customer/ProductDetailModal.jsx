"use client"
import { useState, useEffect } from "react"

export default function ProductDetailModal({ product, customerId, onClose }) {
    const [detail, setDetail] = useState(null)
    const [loading, setLoading] = useState(true)
    const [purchaseLoading, setPurchaseLoading] = useState(null) // Track which branch is loading
    const [message, setMessage] = useState(null) // { type: 'success' | 'error', text: string }

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/products/${product.MaSanPham}`, {
                    headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
                })
                const json = await res.json()
                if (json.success) {
                    setDetail(json.data)
                }
            } catch (err) {
                console.error("Failed to fetch product detail", err)
            } finally {
                setLoading(false)
            }
        }
        fetchDetail()
    }, [product.MaSanPham])

    const handlePurchase = async (branch) => {
        setPurchaseLoading(branch.MaChiNhanh)
        setMessage(null)

        try {
            const res = await fetch("http://localhost:5000/api/products/purchase", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    customerId,
                    branchId: branch.MaChiNhanh,
                    productId: product.MaSanPham
                })
            })
            const json = await res.json()

            if (json.success) {
                setMessage({ type: 'success', text: json.message })
                // Refresh stock info
                const refreshRes = await fetch(`http://localhost:5000/api/products/${product.MaSanPham}`, {
                    headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
                })
                const refreshJson = await refreshRes.json()
                if (refreshJson.success) {
                    setDetail(refreshJson.data)
                }
            } else {
                setMessage({ type: 'error', text: json.message })
            }
        } catch (err) {
            console.error("Purchase failed", err)
            setMessage({ type: 'error', text: 'Đã xảy ra lỗi, vui lòng thử lại.' })
        } finally {
            setPurchaseLoading(null)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col animate-in zoom-in-95 duration-200">
                {/* Simple Header */}
                <div className="p-6 border-b border-gray-100 flex justify-between items-start sticky top-0 bg-white z-10">
                    <div>
                        <span className="text-xs font-bold text-[#f4a460] uppercase tracking-wide">
                            {product.PhanLoaiHang}
                        </span>
                        <h2 className="text-2xl font-bold text-gray-800 mt-1 pr-8">{product.TenHang}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors shrink-0"
                    >
                        ✕
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 md:p-8 flex-1 overflow-y-auto">
                    <div className="flex justify-between items-center mb-6">
                        <div className="text-3xl font-bold text-[#4c3b8d]">
                            {product.GiaBan?.toLocaleString('vi-VN')} đ
                        </div>
                    </div>

                    <p className="text-gray-600 leading-relaxed mb-6">
                        {loading ? "Đang tải thông tin..." : detail?.product?.MoTa || "Chưa có mô tả chi tiết."}
                    </p>

                    {/* Success/Error Message */}
                    {message && (
                        <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                            {message.type === 'success' ? '✅ ' : '⚠️ '}{message.text}
                        </div>
                    )}

                    {/* Stock Table */}
                    <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <span>🏢</span> Tình trạng kho hàng
                        </h3>

                        {loading ? (
                            <div className="text-center py-4 text-gray-500">Đang kiểm tra kho...</div>
                        ) : (detail?.stock?.length > 0 ? (
                            <div className="space-y-3">
                                {detail.stock.map(branch => (
                                    <div key={branch.MaChiNhanh} className="flex items-center justify-between bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                                        <div>
                                            <div className="font-medium text-gray-800">{branch.TenChiNhanh}</div>
                                            <div className="text-xs text-gray-500">{branch.DiaChi}</div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <div className={`text-sm font-medium ${branch.SoLuong > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                                {branch.SoLuong > 0 ? `Còn ${branch.SoLuong} sản phẩm` : 'Hết hàng'}
                                            </div>

                                            <button
                                                onClick={() => handlePurchase(branch)}
                                                disabled={branch.SoLuong <= 0 || !branch.SoLuong || purchaseLoading === branch.MaChiNhanh}
                                                className={`
                                                    px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all min-w-[100px]
                                                    ${(branch.SoLuong > 0 && purchaseLoading !== branch.MaChiNhanh)
                                                        ? 'bg-[#4c3b8d] text-white hover:bg-[#3d2e70] hover:shadow-md active:scale-95'
                                                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'}
                                                `}
                                            >
                                                {purchaseLoading === branch.MaChiNhanh ? 'Đang xử lý...' : 'Mua hàng'}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-4 text-gray-500">Sản phẩm này hiện chưa có thông tin kho ở bất kỳ chi nhánh nào.</div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

