"use client";
import { useState, useEffect, useCallback } from "react"; // Thêm useCallback
import DataTable from "@/components/common/DataTable";
import { searchExamRecords, updateExamRecord, getExamDetail } from "@/lib/doctorService";
import { formatDate } from "@/lib/utils";

export default function ExamReports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(false);
    const [keyword, setKeyword] = useState("");
    const [showForm, setShowForm] = useState(false);

    // State cho Form
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        TrieuChung: "", ChanDoan: "", NgayHenTaiKham: "", GhiChuToaThuoc: ""
    });

    // 1. Định nghĩa hàm fetch data dùng chung (dùng useCallback để tránh tạo lại hàm liên tục)
    const fetchData = useCallback(async (currentKeyword = keyword) => {
        setLoading(true);
        try {
            console.log("Fetching API with:", currentKeyword);
            const res = await searchExamRecords(currentKeyword);
            setReports(res.data || []);
        } catch (err) {
            console.error("API Error:", err);
        } finally {
            setLoading(false);
        }
    }, []); // Dependency array rỗng vì keyword được truyền vào tham số

    // 2. useEffect xử lý Debounce khi nhập liệu
    useEffect(() => {
        let isCancelled = false;

        const timerId = setTimeout(() => {
            if (!isCancelled) {
                fetchData(keyword);
            }
        }, 500);

        return () => {
            isCancelled = true;
            clearTimeout(timerId);
        };
    }, [keyword, fetchData]);

    // 3. Xử lý click sửa
    const handleEditClick = async (row) => {
        try {
            const res = await getExamDetail(row.MaPhieuKham);
            const data = res.data;

            setEditingId(data.MaPhieuKham);
            setFormData({
                TrieuChung: data.TrieuChung || "",
                ChanDoan: data.ChanDoan || "",
                NgayHenTaiKham: data.NgayHenTaiKham ? data.NgayHenTaiKham.split('T')[0] : "",
                GhiChuToaThuoc: data.GhiChuToaThuoc || ""
            });
            setShowForm(true);
        } catch (err) {
            alert("Lỗi tải chi tiết phiếu: " + err.message);
        }
    };

    // 4. Xử lý Lưu
    const handleSave = async (e) => {
        e.preventDefault();
        try {
            await updateExamRecord(editingId, formData);
            alert("Cập nhật thành công!");
            setShowForm(false);

            // Gọi lại hàm fetchData để làm mới danh sách
            fetchData(keyword);
        } catch (err) {
            alert("Lỗi: " + err.message);
        }
    };

    const columns = [
        { key: "MaPhieuKham", label: "Mã phiếu" },
        { key: "TenThuCung", label: "Thú cưng" },
        { key: "TenChu", label: "Chủ nuôi" },
        { key: "NgayKham", label: "Ngày khám", render: (d) => formatDate(d) },
        { key: "TrangThaiPhieu", label: "Trạng thái" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between">
                <h2 className="text-2xl font-bold">Danh sách phiếu khám</h2>
                <input
                    type="text"
                    placeholder="Tìm theo mã, tên thú..."
                    className="border p-2 rounded"
                    onChange={(e) => setKeyword(e.target.value)}
                />
            </div>

            {showForm && (
                <div className="bg-white p-6 rounded shadow-md border mb-4">
                    <h3 className="text-xl font-bold mb-4 text-green-600">Cập nhật phiếu: {editingId}</h3>
                    <form onSubmit={handleSave} className="grid grid-cols-1 gap-4">
                        {/* ... (Các input giữ nguyên như cũ) ... */}
                        <div>
                            <label className="block text-sm font-medium">Triệu chứng</label>
                            <textarea
                                className="w-full border p-2 rounded"
                                value={formData.TrieuChung}
                                onChange={(e) => setFormData({...formData, TrieuChung: e.target.value})}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Chẩn đoán</label>
                            <textarea
                                className="w-full border p-2 rounded"
                                value={formData.ChanDoan}
                                onChange={(e) => setFormData({...formData, ChanDoan: e.target.value})}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Ngày hẹn tái khám</label>
                            <input
                                type="date"
                                className="border p-2 rounded w-full"
                                value={formData.NgayHenTaiKham}
                                onChange={(e) => setFormData({...formData, NgayHenTaiKham: e.target.value})}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium">Ghi chú / Toa thuốc</label>
                            <textarea
                                className="w-full border p-2 rounded"
                                value={formData.GhiChuToaThuoc}
                                onChange={(e) => setFormData({...formData, GhiChuToaThuoc: e.target.value})}
                                placeholder="Nhập tên thuốc và liều lượng..."
                            />
                        </div>
                        <div className="flex gap-2">
                            <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">Lưu phiếu</button>
                            <button type="button" onClick={() => setShowForm(false)} className="bg-gray-300 px-4 py-2 rounded">Hủy</button>
                        </div>
                    </form>
                </div>
            )}

            <DataTable
                columns={columns}
                data={reports}
                title={loading ? "Đang tải..." : "Kết quả tìm kiếm"}
                searchable={false} // QUAN TRỌNG: Tắt search mặc định của DataTable
                onRowClick={handleEditClick}
            />
        </div>
    );
}