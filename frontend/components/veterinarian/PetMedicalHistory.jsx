"use client";
import { useState, useEffect } from "react";
import DataTable from "@/components/common/DataTable";
import { searchPets, getPetHistory } from "@/lib/doctorService";
import { formatDate } from "@/lib/utils";

export default function PetMedicalHistory() {
    const [pets, setPets] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedPet, setSelectedPet] = useState(null);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    // 1. Tìm kiếm thú cưng
    useEffect(() => {
        const fetchPets = async () => {
            try {
                const res = await searchPets(search);
                setPets(res.data || []);
            } catch (err) {
                console.error(err);
            }
        };
        // Debounce nhẹ (chờ người dùng gõ xong mới tìm)
        const timeoutId = setTimeout(fetchPets, 500);
        return () => clearTimeout(timeoutId);
    }, [search]);

    // 2. Khi chọn 1 thú cưng -> Lấy lịch sử
    const handleSelectPet = async (pet) => {
        setSelectedPet(pet);
        setLoading(true);
        try {
            const res = await getPetHistory(pet.MaThuCung);
            setHistory(res.data || []);
        } catch (err) {
            alert("Lỗi tải lịch sử: " + err.message);
        } finally {
            setLoading(false);
        }
    };

    const petColumns = [
        { key: "TenThuCung", label: "Tên thú cưng" },
        { key: "Loai", label: "Loài" },
        { key: "Giong", label: "Giống" },
        { key: "HoTenKhachHang", label: "Chủ nuôi" },
        { key: "SoDienThoai", label: "SĐT" },
    ];

    const historyColumns = [
        { key: "NgayKham", label: "Ngày khám", render: (d) => formatDate(d) },
        { key: "ChanDoan", label: "Chẩn đoán" },
        { key: "TrieuChung", label: "Triệu chứng" },
        { key: "NgayHenTaiKham", label: "Tái khám", render: (d) => d ? formatDate(d) : "-" },
        { key: "TrangThaiPhieu", label: "Trạng thái" },
    ];

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-foreground">Hồ sơ bệnh án thú cưng</h2>

            {/* Ô tìm kiếm */}
            <div className="bg-white p-4 rounded shadow">
                <input
                    type="text"
                    placeholder="Tìm tên thú cưng, tên chủ..."
                    className="w-full border p-2 rounded"
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Bảng danh sách thú cưng */}
            <DataTable
                columns={petColumns}
                data={pets}
                title="Kết quả tìm kiếm"
                paginated
                onRowClick={handleSelectPet}
            />

            {/* Chi tiết lịch sử (Hiện ra khi chọn thú cưng) */}
            {selectedPet && (
                <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 mt-6 shadow-lg animate-in slide-in-from-bottom-5">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="text-xl font-bold text-blue-800">
                                Hồ sơ: {selectedPet.TenThuCung} <span className="text-sm font-normal text-gray-600">({selectedPet.Loai} - {selectedPet.Giong})</span>
                            </h3>
                            <p className="text-gray-600">Tình trạng hiện tại: <strong>{selectedPet.TinhTrangSucKhoe}</strong></p>
                        </div>
                        <button
                            onClick={() => setSelectedPet(null)}
                            className="text-gray-500 hover:text-red-500"
                        >
                            Đóng X
                        </button>
                    </div>

                    {loading ? (
                        <p>Đang tải lịch sử...</p>
                    ) : (
                        <DataTable
                            columns={historyColumns}
                            data={history}
                            title={`Lịch sử khám bệnh (${history.length} lần)`}
                            paginated={false} // Lịch sử thường không quá dài, hiện hết
                        />
                    )}
                </div>
            )}
        </div>
    );
}