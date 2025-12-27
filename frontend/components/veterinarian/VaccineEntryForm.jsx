"use client";
import { useState, useEffect } from "react";
import { searchVaccines, addVaccineItem } from "@/lib/doctorService";
import { formatCurrency } from "@/lib/utils";

// Component này nhận vào mã phiếu đang xử lý
export default function VaccineEntryForm({ currentPhieuId, onSuccess }) {
    const [vaccines, setVaccines] = useState([]);
    const [selectedVacxin, setSelectedVacxin] = useState("");
    const [lieuLuong, setLieuLuong] = useState("1ml");
    const [ngayTiem, setNgayTiem] = useState(new Date().toISOString().split("T")[0]);
    const [loading, setLoading] = useState(false);

    // Load danh sách vắc xin để chọn
    useEffect(() => {
        searchVaccines("").then(res => setVaccines(res.data || []));
    }, []);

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

            // Reset form
            alert("Thêm mũi tiêm thành công!");
            // Gọi callback để cha (Management) reload lại bảng
            if (onSuccess) onSuccess();

        } catch (err) {
            alert("Lỗi: " + err.message); // Hiển thị lỗi từ Trigger (vd: Hết hàng)
        } finally {
            setLoading(false);
        }
    };

    const selectedVacxinInfo = vaccines.find(v => v.MaVacXin === selectedVacxin);

    return (
        <form onSubmit={handleSubmit} className="bg-white p-4 border rounded-lg shadow-sm">
            <h4 className="font-bold text-lg mb-4 text-green-700">Thêm mũi tiêm mới</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Chọn Vắc xin */}
                <div className="col-span-2">
                    <label className="block text-sm font-medium mb-1">Loại Vắc-xin</label>
                    <select
                        className="w-full border p-2 rounded"
                        value={selectedVacxin}
                        onChange={(e) => setSelectedVacxin(e.target.value)}
                        required
                    >
                        <option value="">-- Chọn thuốc --</option>
                        {vaccines.map(v => (
                            <option key={v.MaVacXin} value={v.MaVacXin} disabled={v.TongTonKho < 1}>
                                {v.TenVacXin} (Tồn: {v.TongTonKho}) - {formatCurrency(v.GiaBanVacXin)}
                            </option>
                        ))}
                    </select>
                    {selectedVacxinInfo && (
                        <p className="text-xs text-gray-500 mt-1">
                            Ghi chú: {selectedVacxinInfo.GhiChu}
                        </p>
                    )}
                </div>

                {/* Liều lượng */}
                <div>
                    <label className="block text-sm font-medium mb-1">Liều lượng (ml)</label>
                    <input
                        type="text"
                        className="w-full border p-2 rounded"
                        value={lieuLuong}
                        onChange={(e) => setLieuLuong(e.target.value)}
                    />
                </div>

                {/* Ngày tiêm */}
                <div>
                    <label className="block text-sm font-medium mb-1">Ngày thực hiện</label>
                    <input
                        type="date"
                        className="w-full border p-2 rounded"
                        value={ngayTiem}
                        onChange={(e) => setNgayTiem(e.target.value)}
                    />
                </div>
            </div>

            <div className="mt-4">
                <button
                    type="submit"
                    disabled={loading || !currentPhieuId}
                    className="w-full bg-green-600 text-white font-bold py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
                >
                    {loading ? "Đang xử lý..." : "+ Thêm vào phiếu"}
                </button>
            </div>
        </form>
    );
}