"use client";
import { useState, useEffect, useMemo } from "react";

export default function CreatePrescription({ branchId, maPhieuKham, onClose, onSuccess }) {
    // Log kiểm tra kết nối
    console.log("CHECK ID:", { branchId, maPhieuKham });

    // --- STATE ---
    const [keyword, setKeyword] = useState("");
    const [allMedicines, setAllMedicines] = useState([]); // Lưu toàn bộ data gốc
    const [selectedMedicines, setSelectedMedicines] = useState([]);
    const [note, setNote] = useState("");
    const [loading, setLoading] = useState(false);

    // --- 1. LOAD DATA ---
    useEffect(() => {
        async function fetchInventory() {
            try {
                if (!branchId) return;
                const res = await fetch(`http://localhost:5000/api/branches/${branchId.trim()}/medicines/search`);
                const data = await res.json();
                setAllMedicines(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Lỗi tải kho thuốc:", err);
            }
        }
        fetchInventory();
    }, [branchId]);

    // --- 2. LOGIC FILTER & LIMIT ---
    const displayedMedicines = useMemo(() => {
        const term = keyword.toLowerCase().trim();
        const filtered = allMedicines.filter(m =>
            m.TenThuoc.toLowerCase().includes(term) ||
            (m.MaThuoc && m.MaThuoc.toLowerCase().includes(term))
        );
        return filtered.slice(0, 50); // Giới hạn 50 dòng
    }, [keyword, allMedicines]);


    // --- 3. CHỌN THUỐC ---
    const handleSelectMedicine = (medicine) => {
        if (medicine.TonKho <= 0) {
            alert("Thuốc này đã hết hàng!"); return;
        }
        const exists = selectedMedicines.find((item) => item.MaThuoc === medicine.MaThuoc);
        if (exists) {
            alert("Thuốc này đã có trong toa rồi!"); return;
        }
        setSelectedMedicines([...selectedMedicines, { ...medicine, SoLuongKe: 1 }]);
    };

    // --- 4. CẬP NHẬT SỐ LƯỢNG ---
    const handleQuantityChange = (maThuoc, newQty) => {
        // Cho phép xóa trắng để nhập lại
        if (newQty === "") {
            setSelectedMedicines((prev) => prev.map((item) =>
                item.MaThuoc === maThuoc ? { ...item, SoLuongKe: "" } : item
            ));
            return;
        }

        const qty = parseInt(newQty);
        if (isNaN(qty) || qty < 1) return;

        setSelectedMedicines((prev) => prev.map((item) => {
            if (item.MaThuoc === maThuoc) {
                // Kiểm tra không vượt quá tồn kho
                const validQty = qty > item.TonKho ? item.TonKho : qty;
                return { ...item, SoLuongKe: validQty };
            }
            return item;
        }));
    };

    // Tự động điền lại số 1 nếu người dùng để trống rồi click ra ngoài
    const handleBlur = (maThuoc, currentQty) => {
        if (currentQty === "" || currentQty === 0) {
            setSelectedMedicines((prev) => prev.map((item) =>
                item.MaThuoc === maThuoc ? { ...item, SoLuongKe: 1 } : item
            ));
        }
    };

    // --- 5. HÀM SUBMIT ---
    const handleSubmit = async () => {
        if (selectedMedicines.length === 0) { alert("Chưa chọn thuốc nào!"); return; }

        // Kiểm tra lần cuối xem có ô số lượng nào đang để trống không
        const hasInvalidQty = selectedMedicines.some(i => i.SoLuongKe === "" || i.SoLuongKe < 1);
        if (hasInvalidQty) {
            alert("Vui lòng nhập số lượng hợp lệ cho tất cả thuốc.");
            return;
        }

        setLoading(true);
        try {
            // 1. Tính tổng tiền tại Frontend (Logic cũ của bạn - OK)
            const totalAmount = selectedMedicines.reduce((sum, i) => sum + (i.GiaThuoc * (i.SoLuongKe || 0)), 0);

            // 2. Tạo Payload (SỬA Ở ĐÂY)
            const payload = {
                maPhieuKham: maPhieuKham,
                ngayLap: new Date().toISOString().split('T')[0],
                ghiChu: note, // Backend sẽ hứng biến 'ghiChu'
                maChiNhanh: branchId, // <--- THÊM MỚI: Bắt buộc để SQL trừ kho
                tongTienThuoc: totalAmount, // <--- THÊM MỚI: Gửi tổng tiền xuống
                danhSachThuoc: selectedMedicines.map(m => ({
                    MaThuoc: m.MaThuoc,
                    SoLuong: parseInt(m.SoLuongKe) // Đảm bảo là số nguyên
                }))
            };

            const res = await fetch(`http://localhost:5000/api/branches/${branchId.trim()}/prescription`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            let result;
            try {
                // Cố gắng đọc JSON từ server
                result = await res.json();
            } catch (jsonError) {
                // Nếu server không trả về JSON (ví dụ server crash trả về HTML lỗi)
                console.error("Lỗi không phải JSON:", jsonError);
                throw new Error("Server phản hồi không đúng định dạng (Có thể server bị lỗi 500)");
            }

            if (res.ok) {
                // Thành công (HTTP 200)
                alert("Tạo toa thuốc thành công!");
                if (onSuccess) onSuccess();
                onClose();
            } else {
                // Thất bại (HTTP 400, 500...) -> Hiển thị message từ Backend/SQL
                console.error("Lỗi từ Backend:", result);
                // Ưu tiên hiển thị 'details' (do controller gửi) hoặc 'error' hoặc 'message'
                const serverMessage = result.details || result.error || result.message || "Lỗi không xác định";
                alert("Không thể tạo toa: " + serverMessage);
            }

        } catch (err) {
            // Lỗi mạng hoặc lỗi code
            console.error("Lỗi fetch:", err);
            alert("Lỗi hệ thống: " + (err.message || "Không thể kết nối đến server"));
        } finally {
            setLoading(false);
        }
    };

    // --- RENDER ---
    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 animate-in fade-in">
            <div className="bg-white w-full max-w-6xl h-[85vh] rounded-lg shadow-2xl flex flex-col overflow-hidden">

                {/* HEADER */}
                <div className="bg-purple-700 text-white px-6 py-3 flex justify-between items-center shrink-0">
                    <h2 className="text-xl font-bold">Kê Toa Thuốc - Phiếu {maPhieuKham}</h2>
                    <button onClick={onClose} className="text-white hover:text-red-200 text-2xl font-bold">&times;</button>
                </div>

                <div className="flex flex-1 overflow-hidden">

                    {/* CỘT TRÁI: TÌM KIẾM */}
                    <div className="w-1/3 border-r bg-gray-50 flex flex-col p-4">
                        <h3 className="font-bold text-gray-700 mb-2">Tìm & Chọn Thuốc</h3>
                        <div className="relative mb-3">
                            <input
                                type="text"
                                placeholder="Gõ tên thuốc để tìm..."
                                className="w-full pl-9 pr-4 py-2 border rounded shadow-sm focus:ring-2 focus:ring-purple-500 outline-none"
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                autoFocus
                            />
                            <svg className="w-5 h-5 text-gray-400 absolute left-2 top-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                        </div>

                        <div className="flex-1 overflow-y-auto border rounded bg-white shadow-inner">
                            {displayedMedicines.length === 0 ? (
                                <p className="text-center text-gray-400 mt-10">Không tìm thấy thuốc</p>
                            ) : (
                                <ul>
                                    {displayedMedicines.map((thuoc) => (
                                        <li
                                            key={thuoc.MaThuoc}
                                            onClick={() => handleSelectMedicine(thuoc)}
                                            className={`p-3 border-b cursor-pointer transition-colors group flex justify-between items-center
                        ${thuoc.TonKho > 0 ? 'hover:bg-purple-50' : 'bg-gray-100 opacity-60 cursor-not-allowed'}
                      `}
                                        >
                                            <div>
                                                <div className="font-semibold text-gray-800">{thuoc.TenThuoc}</div>
                                                <div className="text-sm text-gray-500">
                                                    Tồn: <span className={thuoc.TonKho > 0 ? "font-bold text-gray-700" : "text-red-500"}>{thuoc.TonKho}</span>
                                                    <span className="mx-2">•</span>
                                                    Giá: {thuoc.GiaThuoc?.toLocaleString()} đ
                                                </div>
                                            </div>
                                            {thuoc.TonKho > 0 && (
                                                <span className="text-purple-600 opacity-0 group-hover:opacity-100 font-bold text-xl">+</span>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                        <div className="mt-2 text-xs text-right text-gray-500 italic">
                            Đang hiển thị {displayedMedicines.length} kết quả
                        </div>
                    </div>

                    {/* CỘT PHẢI: DANH SÁCH ĐÃ CHỌN */}
                    <div className="w-2/3 p-6 flex flex-col bg-white">
                        <h3 className="font-bold text-purple-800 mb-4 border-b pb-2 flex justify-between">
                            <span>Danh sách thuốc kê toa</span>
                            <span className="text-sm font-normal text-gray-500">{new Date().toLocaleDateString('vi-VN')}</span>
                        </h3>

                        <div className="flex-1 overflow-y-auto mb-4 border rounded">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-purple-50 text-purple-900 sticky top-0 font-bold">
                                <tr>
                                    <th className="p-3">Tên thuốc</th>
                                    <th className="p-3 w-32 text-center">Số lượng</th>
                                    <th className="p-3 text-right">Đơn giá</th>
                                    <th className="p-3 text-right">Thành tiền</th>
                                    <th className="p-3 text-center">Xóa</th>
                                </tr>
                                </thead>
                                <tbody>
                                {selectedMedicines.map((item) => (
                                    <tr key={item.MaThuoc} className="border-b hover:bg-gray-50">
                                        <td className="p-3 font-medium">{item.TenThuoc}</td>
                                        <td className="p-3 text-center">
                                            <input
                                                type="number"
                                                value={item.SoLuongKe}
                                                onChange={(e) => handleQuantityChange(item.MaThuoc, e.target.value)}
                                                onBlur={(e) => handleBlur(item.MaThuoc, item.SoLuongKe)}
                                                className="w-16 border rounded p-1 text-center"
                                                min="1" max={item.TonKho}
                                            />
                                        </td>
                                        <td className="p-3 text-right">{item.GiaThuoc?.toLocaleString()}</td>
                                        <td className="p-3 text-right font-bold">{(item.GiaThuoc * (item.SoLuongKe || 0)).toLocaleString()}</td>
                                        <td className="p-3 text-center">
                                            <button onClick={() => setSelectedMedicines(prev => prev.filter(i => i.MaThuoc !== item.MaThuoc))} className="text-red-500 hover:text-red-700">✕</button>
                                        </td>
                                    </tr>
                                ))}
                                {selectedMedicines.length === 0 && <tr><td colSpan="5" className="p-10 text-center text-gray-400">Chưa chọn thuốc</td></tr>}
                                </tbody>
                            </table>
                        </div>

                        {/* Footer */}
                        <div className="bg-gray-50 p-4 rounded-lg border">
                            <div className="mb-3">
                                <label className="block text-sm font-bold text-gray-700 mb-1">Lời dặn bác sĩ:</label>
                                <textarea rows={2} className="w-full border p-2 rounded outline-none" placeholder="Cách dùng..." value={note} onChange={(e) => setNote(e.target.value)} />
                            </div>
                            <div className="flex justify-between items-center pt-2 border-t">
                                <div className="text-lg">Tổng: <span className="font-bold text-purple-700">{selectedMedicines.reduce((sum, i) => sum + (i.GiaThuoc * (i.SoLuongKe || 0)), 0).toLocaleString()} đ</span></div>
                                <div className="gap-2 flex">
                                    <button onClick={onClose} className="px-4 py-2 bg-gray-200 rounded">Hủy</button>
                                    <button onClick={handleSubmit} disabled={loading || selectedMedicines.length===0} className="px-6 py-2 bg-purple-600 text-white font-bold rounded hover:bg-purple-700 disabled:opacity-50">
                                        {loading ? "Đang lưu..." : "Lưu & In Toa"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}