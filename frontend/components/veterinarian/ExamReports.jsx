"use client";
import { useState, useEffect, useCallback } from "react";
import DataTable from "@/components/common/DataTable";
// Lưu ý: Import đúng file CreatePrescription mới (file có 2 cột mà chúng ta vừa tạo)
import CreatePrescription from "./CreatePrescription";
import { searchExamRecords, updateExamRecord, getExamDetail } from "@/lib/doctorService";
import { formatDate } from "@/lib/utils";

// 1. Nhận branchId từ component cha (VeterinarianDashboard)
export default function ExamReports({ branchId }) {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(false);
    const [keyword, setKeyword] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ TrieuChung: "", ChanDoan: "", NgayHenTaiKham: "" });

    const fetchData = useCallback(async (currentKeyword = keyword) => {
        setLoading(true);
        try {
            const res = await searchExamRecords(currentKeyword);
            setReports(res.data || []);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => fetchData(keyword), 500);
        return () => clearTimeout(timer);
    }, [keyword, fetchData]);

    const handleEditClick = async (row) => {
        try {
            const res = await getExamDetail(row.MaPhieuKham);
            const data = res.data;
            setEditingId(data.MaPhieuKham);
            setFormData({
                TrieuChung: data.TrieuChung || "",
                ChanDoan: data.ChanDoan || "",
                NgayHenTaiKham: data.NgayHenTaiKham ? data.NgayHenTaiKham.split('T')[0] : "",
            });
            setShowForm(true);
        } catch (err) { alert(err.message); }
    };

    const handleSaveExam = async (e) => {
        e.preventDefault();
        try {
            await updateExamRecord(editingId, formData);
            alert("Đã lưu bệnh án! Trạng thái: Đang xử lý.");
            fetchData(keyword);
        } catch (err) { alert(err.message); }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between">
                <h2 className="text-2xl font-bold">Danh sách phiếu khám</h2>
                <input type="text" placeholder="Tìm kiếm..." className="border p-2 rounded" onChange={(e) => setKeyword(e.target.value)} />
            </div>

            {/* FORM CẬP NHẬT BỆNH ÁN */}
            {showForm && (
                <div className="bg-white p-6 rounded shadow border-l-4 border-blue-500 mb-6">
                    <h3 className="text-xl font-bold text-blue-800 mb-4">Phiếu: {editingId}</h3>
                    <form onSubmit={handleSaveExam} className="grid gap-4">
                        <div>
                            <label className="font-bold text-sm">Triệu chứng</label>
                            <textarea className="w-full border p-2 rounded" value={formData.TrieuChung} onChange={e => setFormData({...formData, TrieuChung: e.target.value})} required />
                        </div>
                        <div>
                            <label className="font-bold text-sm">Chẩn đoán</label>
                            <textarea className="w-full border p-2 rounded" value={formData.ChanDoan} onChange={e => setFormData({...formData, ChanDoan: e.target.value})} required />
                        </div>
                        <div>
                            <label className="font-bold text-sm">Tái khám</label>
                            <input type="date" className="border p-2 rounded w-full" value={formData.NgayHenTaiKham} onChange={e => setFormData({...formData, NgayHenTaiKham: e.target.value})} />
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 bg-gray-200 rounded">Đóng</button>

                            {/* Nút mở Modal Kê Toa */}
                            <button type="button" onClick={() => setShowPrescriptionModal(true)} className="px-4 py-2 bg-purple-600 text-white rounded font-bold hover:bg-purple-700 shadow hover:shadow-lg transition">
                                💊 Kê Toa Thuốc
                            </button>

                            <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 shadow hover:shadow-lg transition">
                                💾 Lưu Bệnh Án
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* --- KHU VỰC SỬA LỖI QUAN TRỌNG NHẤT --- */}
            {showPrescriptionModal && (
                <CreatePrescription
                    branchId={branchId} // <--- QUAN TRỌNG: Phải truyền dòng này thì mới tìm được thuốc
                    maPhieuKham={editingId}
                    onClose={() => setShowPrescriptionModal(false)}
                    onSuccess={() => fetchData(keyword)}
                />
            )}
            {/* --------------------------------------- */}

            <DataTable
                columns={[
                    { key: "MaPhieuKham", label: "Mã" },
                    { key: "TenThuCung", label: "Thú cưng" },
                    { key: "TenChu", label: "Chủ" },
                    { key: "NgayKham", label: "Ngày khám", render: (d) => formatDate(d) },
                    { key: "TrangThaiPhieu", label: "Trạng thái" }
                ]}
                data={reports}
                searchable={false}
                onRowClick={handleEditClick}
            />
        </div>
    );
}