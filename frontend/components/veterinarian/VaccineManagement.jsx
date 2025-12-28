"use client";
import { useState, useEffect, useCallback } from "react";
import VaccineEntryForm from "./VaccineEntryForm";
import DataTable from "@/components/common/DataTable";
import { searchVaccines, getVaccinationRecord, deleteVaccineItem } from "@/lib/doctorService";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function VaccineManagement({ branchId }) {
    // --- PHẦN 1: KHO VẮC-XIN (GIỮ NGUYÊN) ---
    const [vaccines, setVaccines] = useState([]);
    const [searchVacxinTerm, setSearchVacxinTerm] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            searchVaccines(searchVacxinTerm).then(res => setVaccines(res.data || []));
        }, 500);
        return () => clearTimeout(timer);
    }, [searchVacxinTerm]);

    const vacxinColumns = [
        { key: "TenVacXin", label: "Tên vắc xin" },
        { key: "TongTonKho", label: "Tồn kho" },
        { key: "GiaBanVacXin", label: "Giá", render: (v) => formatCurrency(v) },
    ];

    // --- PHẦN 2: TÌM KIẾM PHIẾU TIÊM (MỚI - DEBOUNCE & TOP 50) ---
    const [searchPhieuTerm, setSearchPhieuTerm] = useState("");
    const [foundRecords, setFoundRecords] = useState([]);
    const [loadingSearch, setLoadingSearch] = useState(false);

    // State của Phiếu đang chọn
    const [selectedPhieuId, setSelectedPhieuId] = useState("");
    const [phieuData, setPhieuData] = useState(null);
    const [loadingPhieu, setLoadingPhieu] = useState(false);

    // Logic Debounce Search Phiếu Tiêm
    useEffect(() => {
        if (!searchPhieuTerm.trim()) {
            setFoundRecords([]);
            return;
        }
        const timer = setTimeout(async () => {
            setLoadingSearch(true);
            try {
                // Gọi API tìm kiếm phiếu tiêm ở BranchController
                const res = await fetch(`http://localhost:5000/api/branches/${branchId}/vaccination-records/search?keyword=${encodeURIComponent(searchPhieuTerm)}`);
                const data = await res.json();
                setFoundRecords(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Lỗi tìm phiếu:", err);
            } finally {
                setLoadingSearch(false);
            }
        }, 500); // Chờ 500ms
        return () => clearTimeout(timer);
    }, [searchPhieuTerm, branchId]);


    // --- PHẦN 3: XỬ LÝ CHI TIẾT PHIẾU (Logic cũ nhưng dùng ID đã chọn) ---
    const loadPhieuTiem = useCallback(async (idToLoad) => {
        const id = idToLoad || selectedPhieuId;
        if (!id) return;

        setLoadingPhieu(true);
        try {
            const res = await getVaccinationRecord(id);
            if(res.info) {
                setPhieuData(res);
                setSelectedPhieuId(id); // Cập nhật ID đang chọn
                setSearchPhieuTerm(""); // Xóa từ khóa tìm kiếm cho gọn
                setFoundRecords([]);    // Ẩn danh sách tìm kiếm
            } else {
                alert("Không tìm thấy phiếu tiêm này!");
            }
        } catch (err) {
            console.error(err);
            alert("Lỗi tải phiếu tiêm!");
        } finally {
            setLoadingPhieu(false);
        }
    }, [selectedPhieuId]);

    const handleDeleteItem = async (maVacXin) => {
        if (!confirm("Bạn có chắc muốn xóa mũi tiêm này?")) return;
        try {
            await deleteVaccineItem(selectedPhieuId, maVacXin);
            await loadPhieuTiem(selectedPhieuId); // Reload phiếu
            searchVaccines(searchVacxinTerm).then(res => setVaccines(res.data || [])); // Reload kho
            alert("Đã xóa thành công!");
        } catch (err) {
            alert("Lỗi khi xóa: " + err.message);
        }
    };

    return (
        <div className="space-y-8">

            {/* --- KHO VẮC-XIN --- */}
            <div className="bg-white p-6 rounded shadow border border-gray-200">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Kho Vắc-xin</h3>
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
                    title=""
                    searchable={false}
                    paginated={true}
                    pageSize={5}
                />
            </div>

            {/* --- XỬ LÝ PHIẾU TIÊM PHÒNG --- */}
            <div className="bg-white p-6 rounded shadow border-t-4 border-blue-500">
                <h2 className="text-xl font-bold mb-4 text-blue-700">Xử lý Phiếu Tiêm Phòng</h2>

                {/* Ô TÌM KIẾM THÔNG MINH (Mới) */}
                <div className="relative mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tìm kiếm phiếu tiêm (Nhập mã, tên khách, tên thú cưng...)
                    </label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <input
                                type="text"
                                className="w-full border border-gray-300 rounded-md px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none pl-10"
                                placeholder="Gõ để tìm kiếm..."
                                value={searchPhieuTerm}
                                onChange={(e) => setSearchPhieuTerm(e.target.value)}
                            />
                            {/* Icon loading */}
                            {loadingSearch && (
                                <div className="absolute right-3 top-2.5">
                                    <div className="animate-spin h-5 w-5 border-2 border-blue-500 rounded-full border-t-transparent"></div>
                                </div>
                            )}
                            <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                        </div>
                    </div>

                    {/* DROPDOWN KẾT QUẢ TÌM KIẾM (Tuyệt vời cho trải nghiệm) */}
                    {foundRecords.length > 0 && (
                        <div className="absolute z-10 w-full bg-white border rounded shadow-lg mt-1 max-h-60 overflow-y-auto">
                            {foundRecords.map((rec) => (
                                <div
                                    key={rec.MaPhieuTiemPhong}
                                    onClick={() => loadPhieuTiem(rec.MaPhieuTiemPhong)}
                                    className="p-3 hover:bg-blue-50 cursor-pointer border-b last:border-0 flex justify-between items-center"
                                >
                                    <div>
                                        <div className="font-bold text-blue-800">{rec.MaPhieuTiemPhong}</div>
                                        <div className="text-sm text-gray-600">
                                            {rec.TenChu} - Thú cưng: <b>{rec.TenThuCung}</b>
                                        </div>
                                    </div>
                                    <div className="text-right text-xs text-gray-500">
                                        <div>{formatDate(rec.NgayLap)}</div>
                                        <div className={`font-bold ${rec.TrangThaiPhieu === 'Hoàn thành' ? 'text-green-600' : 'text-yellow-600'}`}>
                                            {rec.TrangThaiPhieu}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* CHI TIẾT PHIẾU (Chỉ hiện khi đã chọn) */}
                {phieuData && (
                    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                        {/* Header Thông tin */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-blue-50 p-4 rounded border border-blue-100">
                            <div>
                                <p className="text-sm text-gray-500">Mã phiếu</p>
                                <p className="font-bold text-lg text-blue-800">{phieuData.info.MaPhieuTiemPhong}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Khách hàng / Thú cưng</p>
                                <p className="font-medium">{phieuData.info.HoTenKhachHang} / {phieuData.info.TenThuCung}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-sm text-gray-500">Tổng tiền</p>
                                <p className="font-bold text-xl text-green-600">{formatCurrency(phieuData.info.TongTienTiem)}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Form thêm mũi tiêm (Giữ nguyên component con) */}
                            <div className="lg:col-span-1">
                                <VaccineEntryForm
                                    currentPhieuId={selectedPhieuId}
                                    onSuccess={() => {
                                        loadPhieuTiem(selectedPhieuId);
                                        searchVaccines(searchVacxinTerm).then(res => setVaccines(res.data || []));
                                    }}
                                />
                            </div>

                            {/* Danh sách mũi tiêm */}
                            <div className="lg:col-span-2 bg-white rounded-lg shadow border overflow-hidden">
                                <div className="p-3 bg-gray-100 border-b flex justify-between items-center">
                                    <h4 className="font-bold text-gray-700 text-sm uppercase">Danh sách mũi tiêm</h4>
                                    <span className="text-xs bg-white px-2 py-1 rounded border">
                                        {phieuData.items.length} mũi
                                    </span>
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
                                        {phieuData.items.map((item, idx) => (
                                            <tr key={idx} className="hover:bg-gray-50">
                                                <td className="px-4 py-3 font-medium">{item.TenVacXin}</td>
                                                <td className="px-4 py-3">{item.LieuLuong}</td>
                                                <td className="px-4 py-3">{formatDate(item.NgayTiem)}</td>
                                                <td className="px-4 py-3">{formatCurrency(item.GiaBanVacXin)}</td>
                                                <td className="px-4 py-3 text-center">
                                                    <button
                                                        onClick={() => handleDeleteItem(item.MaVacXin)}
                                                        className="text-red-500 hover:text-red-700 px-2 py-1"
                                                    >
                                                        ✕
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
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