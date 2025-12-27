// frontend/components/veterinarian/VaccineManagement.jsx
"use client";
import { useState, useEffect } from "react";
import VaccineEntryForm from "./VaccineEntryForm";
import DataTable from "@/components/common/DataTable";
import { searchVaccines, getVaccinationRecord, deleteVaccineItem } from "@/lib/doctorService";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function VaccineManagement() {
    // State cho Kho Vắc-xin
    const [vaccines, setVaccines] = useState([]);
    const [searchVacxinTerm, setSearchVacxinTerm] = useState("");

    // State cho Phiếu Tiêm (Xử lý chi tiết)
    const [searchId, setSearchId] = useState("");
    const [phieuData, setPhieuData] = useState(null);
    const [loading, setLoading] = useState(false);

    // 1. TÌM KIẾM VẮC-XIN (BACKEND)
    // Debounce: Chờ user gõ xong 500ms mới gọi API
    useEffect(() => {
        const timer = setTimeout(() => {
            // Gọi API sp_TimKiemHienThiVacXin
            searchVaccines(searchVacxinTerm).then(res => setVaccines(res.data || []));
        }, 500);
        return () => clearTimeout(timer);
    }, [searchVacxinTerm]);

    // 2. TÌM & MỞ PHIẾU TIÊM (BACKEND)
    // Gọi API sp_LayChiTietPhieuTiem
    const loadPhieuTiem = async () => {
        if (!searchId.trim()) return alert("Vui lòng nhập mã phiếu (VD: PT001)!");

        setLoading(true);
        try {
            const res = await getVaccinationRecord(searchId);
            if(res.info) {
                setPhieuData(res);
            } else {
                setPhieuData(null);
                alert("Không tìm thấy phiếu tiêm này!");
            }
        } catch (err) {
            console.error(err);
            alert("Lỗi kết nối hoặc không tìm thấy phiếu!");
            setPhieuData(null);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteItem = async (maVacXin) => {
        if (!confirm("Bạn có chắc muốn xóa mũi tiêm này?")) return;
        try {
            await deleteVaccineItem(searchId, maVacXin);
            await loadPhieuTiem(); // Reload lại phiếu sau khi xóa

            // Reload lại kho vắc-xin (vì số lượng tồn thay đổi)
            searchVaccines(searchVacxinTerm).then(res => setVaccines(res.data || []));

            alert("Đã xóa thành công!");
        } catch (err) {
            alert("Lỗi khi xóa: " + err.message);
        }
    };

    const vacxinColumns = [
        { key: "TenVacXin", label: "Tên vắc xin" },
        { key: "TongTonKho", label: "Tồn kho" },
        { key: "GiaBanVacXin", label: "Giá", render: (v) => formatCurrency(v) },
        // Có thể thêm cột Hạn sử dụng nếu API trả về
    ];

    return (
        <div className="space-y-8">

            {/* --- PHẦN 1: KHO VẮC-XIN (SEARCH BACKEND) --- */}
            <div className="bg-white p-6 rounded shadow border border-gray-200">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Kho Vắc-xin</h3>

                {/* Ô INPUT TÌM KIẾM RIÊNG (Thay thế search của DataTable) */}
                <div className="mb-4">
                    <input
                        className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="🔍 Nhập tên vắc-xin để tìm kiếm..."
                        value={searchVacxinTerm}
                        onChange={(e) => setSearchVacxinTerm(e.target.value)}
                    />
                </div>

                <DataTable
                    columns={vacxinColumns}
                    data={vaccines}
                    title="" // Bỏ title của table vì đã có h3 ở trên
                    searchable={false} // <--- QUAN TRỌNG: TẮT SEARCH FRONTEND
                    paginated={true}
                    pageSize={5} // Hiển thị ít thôi cho gọn
                />
            </div>

            {/* --- PHẦN 2: XỬ LÝ PHIẾU TIÊM PHÒNG --- */}
            <div className="bg-white p-6 rounded shadow border-t-4 border-blue-500">
                <h2 className="text-xl font-bold mb-4 text-blue-700">Xử lý Phiếu Tiêm Phòng</h2>

                {/* Form nhập mã phiếu để mở */}
                <div className="flex gap-4 mb-6 items-end bg-blue-50 p-4 rounded-lg">
                    <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nhập Mã Phiếu Tiêm (Cần xử lý)
                        </label>
                        <input
                            type="text"
                            className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                            placeholder="Ví dụ: PT001..."
                            value={searchId}
                            onChange={(e) => setSearchId(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && loadPhieuTiem()}
                        />
                    </div>
                    <button
                        onClick={loadPhieuTiem}
                        disabled={loading}
                        className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 font-medium h-10 disabled:opacity-50 transition shadow-sm"
                    >
                        {loading ? "Đang tải..." : "Mở Phiếu"}
                    </button>
                </div>

                {/* Nội dung chi tiết phiếu (Chỉ hiện khi đã load được) */}
                {phieuData && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">

                        {/* A. Thông tin chung */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-gray-50 p-4 rounded border">
                            <div>
                                <p className="text-sm text-gray-500">Mã phiếu</p>
                                <p className="font-bold text-lg">{phieuData.info.MaPhieuTiemPhong}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Khách hàng - Thú cưng</p>
                                <p className="font-medium">{phieuData.info.HoTenKhachHang} - <span className="text-blue-600">{phieuData.info.TenThuCung}</span></p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-500">Tổng tiền</p>
                                <p className="font-bold text-xl text-green-600">{formatCurrency(phieuData.info.TongTienTiem)}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* B. Form thêm mũi tiêm (Component con) */}
                            <div className="lg:col-span-1">
                                <VaccineEntryForm
                                    currentPhieuId={searchId}
                                    onSuccess={() => {
                                        loadPhieuTiem(); // Reload phiếu
                                        // Reload kho vắc xin luôn
                                        searchVaccines(searchVacxinTerm).then(res => setVaccines(res.data || []));
                                    }}
                                />
                            </div>

                            {/* C. Danh sách mũi tiêm đã có */}
                            <div className="lg:col-span-2 bg-white rounded-lg shadow border overflow-hidden">
                                <div className="p-3 bg-gray-100 border-b">
                                    <h4 className="font-bold text-gray-700 text-sm uppercase">Danh sách mũi tiêm</h4>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                        <thead className="bg-white text-gray-600 border-b">
                                        <tr>
                                            <th className="px-4 py-3">Vắc-xin</th>
                                            <th className="px-4 py-3">Liều</th>
                                            <th className="px-4 py-3">Ngày tiêm</th>
                                            <th className="px-4 py-3">Giá</th>
                                            <th className="px-4 py-3 text-center">Xóa</th>
                                        </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100">
                                        {phieuData.items.length === 0 ? (
                                            <tr>
                                                <td colSpan="5" className="px-4 py-8 text-center text-gray-400 italic">
                                                    Chưa có mũi tiêm nào.
                                                </td>
                                            </tr>
                                        ) : (
                                            phieuData.items.map((item, idx) => (
                                                <tr key={idx} className="hover:bg-blue-50 transition">
                                                    <td className="px-4 py-3 font-medium">{item.TenVacXin}</td>
                                                    <td className="px-4 py-3">{item.LieuLuong}</td>
                                                    <td className="px-4 py-3">{formatDate(item.NgayTiem)}</td>
                                                    <td className="px-4 py-3">{formatCurrency(item.GiaBanVacXin)}</td>
                                                    <td className="px-4 py-3 text-center">
                                                        <button
                                                            onClick={() => handleDeleteItem(item.MaVacXin)}
                                                            className="text-red-500 hover:text-red-700 bg-white border border-red-200 hover:bg-red-50 px-2 py-1 rounded text-xs transition"
                                                        >
                                                            ✕
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}