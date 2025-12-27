"use client";
import { useState, useEffect } from "react";
import DataTable from "@/components/common/DataTable";
import { searchVaccines, getVaccinationRecord, addVaccineItem, deleteVaccineItem } from "@/lib/doctorService";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function VaccineManagement() {
    const [vaccines, setVaccines] = useState([]);
    const [search, setSearch] = useState("");

    // State cho phiếu tiêm đang mở
    const [currentPhieuId, setCurrentPhieuId] = useState(""); // Mã phiếu nhập tay để test
    const [phieuData, setPhieuData] = useState(null); // Dữ liệu phiếu lấy từ API

    // Form thêm mũi tiêm
    const [selectedVacxin, setSelectedVacxin] = useState("");
    const [lieuLuong, setLieuLuong] = useState("1ml");
    const [ngayTiem, setNgayTiem] = useState(new Date().toISOString().split("T")[0]);

    // 1. Tìm kiếm Vắc-xin có sẵn
    useEffect(() => {
        searchVaccines(search).then(res => setVaccines(res.data));
    }, [search]);

    // 2. Load chi tiết phiếu tiêm
    const loadPhieuTiem = async () => {
        if (!currentPhieuId) return;
        try {
            const res = await getVaccinationRecord(currentPhieuId);
            setPhieuData(res); // res gồm { info: {}, items: [] }
        } catch (err) {
            alert("Không tìm thấy phiếu tiêm: " + currentPhieuId);
            setPhieuData(null);
        }
    };

    // 3. Thêm mũi tiêm
    const handleAdd = async () => {
        if (!selectedVacxin) return alert("Vui lòng chọn vắc-xin");
        try {
            await addVaccineItem({
                maPhieuTiemPhong: currentPhieuId,
                maVacXin: selectedVacxin,
                lieuLuong: parseFloat(lieuLuong) || 1.0,
                ngayTiem: ngayTiem
            });
            alert("Thêm thành công!");
            loadPhieuTiem(); // Reload lại danh sách mũi tiêm
        } catch (err) {
            alert("Lỗi: " + err.message);
        }
    };

    // 4. Xóa mũi tiêm
    const handleDelete = async (maVacXin) => {
        if (!confirm("Bạn chắc chắn muốn xóa?")) return;
        try {
            await deleteVaccineItem(currentPhieuId, maVacXin);
            loadPhieuTiem();
        } catch (err) {
            alert("Lỗi xóa: " + err.message);
        }
    };

    return (
        <div className="space-y-8">
            {/* KHU VỰC 1: TRA CỨU VẮC XIN */}
            <div className="bg-white p-4 rounded shadow">
                <h2 className="text-xl font-bold mb-4">Kho Vắc-xin</h2>
                <input
                    className="border p-2 w-full mb-4 rounded"
                    placeholder="Tìm tên vắc xin..."
                    onChange={(e) => setSearch(e.target.value)}
                />
                <DataTable
                    columns={[
                        { key: "TenVacXin", label: "Tên vắc xin" },
                        { key: "TongTonKho", label: "Tồn kho" },
                        { key: "GiaBanVacXin", label: "Giá", render: (v) => formatCurrency(v) },
                    ]}
                    data={vaccines}
                    title="Danh sách vắc xin có sẵn"
                />
            </div>

            {/* KHU VỰC 2: XỬ LÝ PHIẾU TIÊM */}
            <div className="bg-white p-4 rounded shadow border-t-4 border-blue-500">
                <h2 className="text-xl font-bold mb-4 text-blue-700">Xử lý Phiếu Tiêm Phòng</h2>

                {/* Nhập mã phiếu để làm việc */}
                <div className="flex gap-2 mb-6">
                    <input
                        className="border p-2 rounded flex-1"
                        placeholder="Nhập mã phiếu (VD: PT001)..."
                        value={currentPhieuId}
                        onChange={(e) => setCurrentPhieuId(e.target.value)}
                    />
                    <button onClick={loadPhieuTiem} className="bg-blue-600 text-white px-4 py-2 rounded">Mở phiếu</button>
                </div>

                {phieuData && (
                    <div className="space-y-4">
                        {/* Thông tin chung */}
                        <div className="bg-gray-100 p-4 rounded">
                            <p><strong>Thú cưng:</strong> {phieuData.info.TenThuCung} ({phieuData.info.Loai} - {phieuData.info.Giong})</p>
                            <p><strong>Khách hàng:</strong> {phieuData.info.HoTenKhachHang}</p>
                            <p><strong>Tổng tiền:</strong> {formatCurrency(phieuData.info.TongTienTiem)}</p>
                        </div>

                        {/* Form thêm mũi tiêm */}
                        <div className="grid grid-cols-4 gap-2 items-end border p-4 rounded bg-blue-50">
                            <div className="col-span-2">
                                <label className="text-sm font-bold">Chọn vắc-xin</label>
                                <select
                                    className="w-full border p-2 rounded"
                                    onChange={(e) => setSelectedVacxin(e.target.value)}
                                >
                                    <option value="">-- Chọn thuốc --</option>
                                    {vaccines.map(v => (
                                        <option key={v.MaVacXin} value={v.MaVacXin}>{v.TenVacXin} (Giá: {formatCurrency(v.GiaBanVacXin)})</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-bold">Ngày tiêm</label>
                                <input type="date" className="w-full border p-2 rounded" value={ngayTiem} onChange={e => setNgayTiem(e.target.value)} />
                            </div>
                            <button onClick={handleAdd} className="bg-green-600 text-white p-2 rounded font-bold h-10">
                                + Thêm mũi tiêm
                            </button>
                        </div>

                        {/* Danh sách mũi tiêm đã thêm */}
                        <table className="w-full border-collapse border">
                            <thead>
                            <tr className="bg-gray-200">
                                <th className="border p-2">Vắc xin</th>
                                <th className="border p-2">Ngày tiêm</th>
                                <th className="border p-2">Trạng thái</th>
                                <th className="border p-2">Giá</th>
                                <th className="border p-2">Thao tác</th>
                            </tr>
                            </thead>
                            <tbody>
                            {phieuData.items.map((item, idx) => (
                                <tr key={idx} className="text-center">
                                    <td className="border p-2">{item.TenVacXin}</td>
                                    <td className="border p-2">{formatDate(item.NgayTiem)}</td>
                                    <td className="border p-2 text-green-600 font-bold">{item.TrangThaiTiem}</td>
                                    <td className="border p-2">{formatCurrency(item.GiaBanVacXin)}</td>
                                    <td className="border p-2">
                                        <button
                                            onClick={() => handleDelete(item.MaVacXin)}
                                            className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600"
                                        >
                                            Xóa
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}