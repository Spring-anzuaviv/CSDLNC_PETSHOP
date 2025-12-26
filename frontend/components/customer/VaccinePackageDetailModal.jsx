"use client"
import { useState, useEffect } from "react"


export default function VaccinePackageDetailModal({ packageId, customerId, onClose }) {
    const [pkg, setPkg] = useState(null)
    const [vaccines, setVaccines] = useState([])
    const [branches, setBranches] = useState([])
    const [selectedBranch, setSelectedBranch] = useState("")
    const [loading, setLoading] = useState(false)


    // Fetch Branches
    useEffect(() => {
        fetch("http://localhost:5000/api/branches")
            .then(res => res.json())
            .then(json => {
                if (json.success) {
                    setBranches(json.data)
                    if (json.data.length > 0) setSelectedBranch(json.data[0].MaChiNhanh)
                }
            })
            .catch(err => console.error("Fetch branches error", err))
    }, [])

    // Fetch Detail when packageId or selectedBranch changes
    useEffect(() => {
        if (!packageId) return
        setLoading(true)
        const url = `http://localhost:5000/api/vaccine-packages/${packageId}` + (selectedBranch ? `?branchId=${selectedBranch}` : "")
        fetch(url)
            .then(res => res.json())
            .then(json => {
                if (json.success) {
                    setPkg(json.data.package)
                    setVaccines(json.data.vaccines)
                }
            })
            .finally(() => setLoading(false))
    }, [packageId, selectedBranch])

    // Fetch Doctors when Branch selected (for booking)




    if (!packageId) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                    <h3 className="text-xl font-bold">
                        {pkg?.TenGoi || "Chi tiết gói"}
                    </h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-red-500">✕</button>
                </div>

                <div className="p-6 space-y-4">
                    {/* Branch Selector */}
                    <div className="flex items-center gap-4">
                        <label className="font-semibold">Chi nhánh:</label>
                        <select
                            className="border p-2 rounded"
                            value={selectedBranch}
                            onChange={(e) => setSelectedBranch(e.target.value)}
                        >
                            {branches.map(b => (
                                <option key={b.MaChiNhanh} value={b.MaChiNhanh}>{b.TenChiNhanh}</option>
                            ))}
                        </select>
                    </div>

                    {loading ? <p>Đang tải...</p> : (
                        <>
                            {/* Package Info */}
                            <div className="bg-blue-50 p-4 rounded-lg">
                                <p><strong>Thời hạn:</strong> {pkg?.ThoiHanThang} tháng</p>
                                <p><strong>Ưu đãi:</strong> Giảm {pkg?.UuDai}%</p>
                            </div>

                            {/* Vaccine List */}
                            <h4 className="font-semibold text-lg mt-4">Danh sách vắc-xin trong gói:</h4>
                            <div className="space-y-2">
                                {vaccines.map((v, idx) => (
                                    <div key={idx} className="flex justify-between items-center p-3 border rounded hover:bg-gray-50">
                                        <div>
                                            <p className="font-medium">{v.TenVacXin}</p>
                                            <p className="text-xs text-gray-500">Giá lẻ: {v.GiaBanVacXin?.toLocaleString()} ₫</p>
                                        </div>
                                        <div className="text-right">
                                            {/* Stock Badge */}
                                            {selectedBranch ? (
                                                v.IsAvailable ? (
                                                    <span className="text-green-600 bg-green-100 px-2 py-1 rounded text-xs font-bold">Còn hàng ({v.SoLuongTon})</span>
                                                ) : (
                                                    <span className="text-red-600 bg-red-100 px-2 py-1 rounded text-xs font-bold">Hết hàng</span>
                                                )
                                            ) : (
                                                <span className="text-gray-400 text-xs">Chọn chi nhánh để xem kho</span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 flex justify-end gap-2">
                                <button onClick={onClose} className="px-4 py-2 border rounded hover:bg-gray-100">Đóng</button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div >
    )
}
