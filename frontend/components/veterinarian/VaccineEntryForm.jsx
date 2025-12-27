"use client";
import { useState, useEffect } from "react";
import { searchVaccines, addVaccineItem } from "@/lib/doctorService";
import { formatCurrency } from "@/lib/utils";

export default function VaccineEntryForm({ currentPhieuId, onSuccess }) {
    const [vaccines, setVaccines] = useState([]);
    const [selectedVacxin, setSelectedVacxin] = useState("");
    const [lieuLuong, setLieuLuong] = useState("1ml");
    const [ngayTiem, setNgayTiem] = useState(new Date().toISOString().split("T")[0]);
    const [loading, setLoading] = useState(false);

    // State mới: Dùng để tìm kiếm trong dropdown
    const [filterText, setFilterText] = useState("");

    // Load danh sách vắc xin (Có Debounce tìm kiếm)
    useEffect(() => {
        const timer = setTimeout(() => {
            // Gọi API tìm kiếm (Backend giờ chỉ trả về Top 50 kết quả phù hợp nhất)
            searchVaccines(filterText).then(res => {
                setVaccines(res.data || []);
            });
        }, 300); // Debounce 300ms: Chờ user gõ xong mới tìm

        return () => clearTimeout(timer);
    }, [filterText]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentPhieuId) return alert("Chưa chọn phiếu tiêm!");
        if (!selectedVacxin) return alert("Vui lòng chọn vắc-xin!");

        setLoading(true);
        try {
            await addVaccineItem({
                maPhieuTiemPhong: currentPhieuId,
                maVacXin: selectedVacxin,
                lieuLuong: parseFloat(lieuLuong) || 1.0,
                ngayTiem: ngayTiem
            });

            alert("Thêm mũi tiêm thành công!");
            if (onSuccess) onSuccess();

        } catch (err) {
            alert("Lỗi: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    // Tìm thông tin vắc-xin đang được chọn để hiển thị chi tiết bên dưới
    const selectedVacxinInfo = vaccines.find(v => v.MaVacXin === selectedVacxin);

    return (
        <form onSubmit={handleSubmit} className="bg-white p-4 border rounded-lg shadow-sm">
            <h4 className="font-bold text-lg mb-4 text-green-700">Thêm mũi tiêm mới</h4>

            <div className="grid grid-cols-1 gap-4">
                {/* --- KHU VỰC CHỌN VẮC XIN --- */}
                <div>
                    <label className="block text-sm font-medium mb-1">Tìm & Chọn Vắc-xin</label>

                    {/* 1. Ô tìm kiếm để lọc bớt danh sách (Giúp không phải load hàng nghìn dòng) */}
                    <input
                        type="text"
                        placeholder="🔍 Gõ tên vắc-xin để tìm..."
                        className="w-full border p-2 rounded mb-2 text-sm bg-gray-50 focus:bg-white focus:ring-1 focus:ring-green-500 outline-none transition"
                        value={filterText}
                        onChange={(e) => setFilterText(e.target.value)}
                    />

                    {/* 2. Dropdown chỉ hiện Top 50 kết quả phù hợp */}
                    {/* size={5} giúp hiển thị dạng danh sách mở sẵn, dễ nhìn hơn */}
                    <select
                        className="w-full border p-2 rounded focus:ring-2 focus:ring-green-500 outline-none overflow-y-auto"
                        value={selectedVacxin}
                        onChange={(e) => setSelectedVacxin(e.target.value)}
                        required
                        size={5}
                    >
                        {vaccines.length === 0 && <option disabled className="p-2 text-gray-500">Không tìm thấy vắc-xin nào...</option>}

                        {vaccines.map(v => (
                            <option
                                key={v.MaVacXin}
                                value={v.MaVacXin}
                                disabled={v.TongTonKho < 1}
                                className={`p-2 border-b last:border-b-0 cursor-pointer ${v.TongTonKho < 1 ? 'text-gray-400 bg-gray-100' : 'hover:bg-green-50'}`}
                            >
                                {v.TenVacXin} — Tồn: {v.TongTonKho} — {formatCurrency(v.GiaBanVacXin)}
                            </option>
                        ))}
                    </select>

                    {/* Hiển thị vắc xin đang chọn (vì dùng size=5 nên cần hiện rõ lại cho chắc chắn) */}
                    {selectedVacxinInfo && (
                        <div className="mt-2 text-sm p-2 bg-green-50 text-green-800 rounded border border-green-200 animate-in fade-in">
                            <strong>Đang chọn:</strong> {selectedVacxinInfo.TenVacXin} <br/>
                            <span className="text-xs text-gray-600">Ghi chú: {selectedVacxinInfo.GhiChu || "Không có"}</span>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                    {/* Liều lượng */}
                    <div>
                        <label className="block text-sm font-medium mb-1">Liều lượng (ml)</label>
                        <input
                            type="text"
                            className="w-full border p-2 rounded focus:ring-1 focus:ring-green-500 outline-none"
                            value={lieuLuong}
                            onChange={(e) => setLieuLuong(e.target.value)}
                        />
                    </div>

                    {/* Ngày tiêm */}
                    <div>
                        <label className="block text-sm font-medium mb-1">Ngày thực hiện</label>
                        <input
                            type="date"
                            className="w-full border p-2 rounded focus:ring-1 focus:ring-green-500 outline-none"
                            value={ngayTiem}
                            onChange={(e) => setNgayTiem(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="mt-4">
                <button
                    type="submit"
                    disabled={loading || !currentPhieuId}
                    className="w-full bg-green-600 text-white font-bold py-2 rounded hover:bg-green-700 disabled:bg-gray-400 transition"
                >
                    {loading ? "Đang xử lý..." : "+ Thêm vào phiếu"}
                </button>
            </div>
        </form>
    );
}