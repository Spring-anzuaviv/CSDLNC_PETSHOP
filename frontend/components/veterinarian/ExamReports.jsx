"use client";
import { useState, useEffect } from "react";
import DataTable from "@/components/common/DataTable"; // Dùng lại DataTable của nhóm
import { searchExamRecords, updateExamRecord, getExamDetail } from "@/lib/doctorService";
import { formatDate } from "@/lib/utils"; // Dùng lại hàm format ngày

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

    // Load danh sách khi mở trang
    useEffect(() => {
        loadData();
    }, [keyword]); // Reload khi keyword thay đổi

    const loadData = async () => {
        setLoading(true);
        try {
            const res = await searchExamRecords(keyword);
            setReports(res.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // Khi click vào 1 dòng -> Mở form sửa
    const handleEditClick = async (row) => {
        try {
            // Gọi API lấy chi tiết mới nhất từ DB
            const res = await getExamDetail(row.MaPhieuKham);
            const data = res.data;

            setEditingId(data.MaPhieuKham);
            setFormData({
                TrieuChung: data.TrieuChung || "",
                ChanDoan: data.ChanDoan || "",
                // Chuyển ngày về định dạng yyyy-MM-dd cho input date
                NgayHenTaiKham: data.NgayHenTaiKham ? data.NgayHenTaiKham.split('T')[0] : "",
                GhiChuToaThuoc: data.GhiChuToaThuoc || ""
            });
            setShowForm(true);
        } catch (err) {
            alert("Lỗi tải chi tiết phiếu: " + err.message);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            await updateExamRecord(editingId, formData);
            alert("Cập nhật thành công!");
            setShowForm(false);
            loadData(); // Tải lại danh sách để thấy thay đổi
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

            {/* Sử dụng lại DataTable của nhóm */}
            <DataTable
                columns={columns}
                data={reports}
                title="Kết quả tìm kiếm"
                onRowClick={handleEditClick}
            />
        </div>
    );
}