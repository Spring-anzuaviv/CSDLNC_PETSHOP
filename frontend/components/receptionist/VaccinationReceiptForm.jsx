"use client"
import { useState, useCallback } from "react"
import { formatCurrency } from "@/lib/utils"

export default function VaccinationReceiptForm() {
    const [searchTerm, setSearchTerm] = useState("")
    const [tickets, setTickets] = useState([]) // Danh sách kết quả tìm được
    const [selectedTicket, setSelectedTicket] = useState(null)
    const [loading, setLoading] = useState(false)
    const [isProcessing, setIsProcessing] = useState(false)

    // 1. Logic fetch phiếu giống hệt CustomerLookup và PurchaseReceiptForm
    const fetchTickets = useCallback(async (search = "") => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const safeSearch = String(search || "");

            // Gọi đúng URL mới
            const url = `http://localhost:5000/api/reception/tickets/search?search=${encodeURIComponent(safeSearch)}`;

            const response = await fetch(url, {
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
            });

            const result = await response.json();
            if (result.success) {
                // Lọc theo loại dịch vụ nếu cần
                const filteredData = result.data.filter(t => t.LoaiDichVu === "Tiêm phòng");
                setTickets(filteredData);
            }
        } catch (error) {
            console.error("Fetch error:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleSearchSubmit = (e) => {
        e.preventDefault()
        setSelectedTicket(null)
        fetchTickets(searchTerm)
    }

    // 2. Logic Kích hoạt phiếu tiêm phòng
    const handleActivateVaccination = async () => {
        if (!selectedTicket) return;

        setIsProcessing(true)
        try {
            const token = localStorage.getItem("token")
            const response = await fetch(`http://localhost:5000/api/reception/tickets/activate-vaccination`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ maPhieu: selectedTicket.MaPhieu })
            });

            const result = await response.json();
            if (result.success) {
                alert("Kích hoạt phiếu tiêm phòng và trừ kho thành công!");
                // Reset form sau khi thành công
                setSelectedTicket(null);
                setTickets([]);
                setSearchTerm("");
            } else {
                alert("Lỗi: " + result.message);
            }
        } catch (error) {
            alert("Không thể kết nối đến server để xác nhận");
        } finally {
            setIsProcessing(false)
        }
    }

    return (
        <div className="max-w-2xl mx-auto p-6 bg-card rounded-xl border shadow-md space-y-6">
            <div className="border-b pb-4">
                <h2 className="text-xl font-bold text-foreground">Xác nhận Phiếu Tiêm Phòng</h2>
                <p className="text-sm text-muted-foreground">Kích hoạt phiếu khách đã tạo trên ứng dụng</p>
            </div>

            {/* Thanh tìm kiếm */}
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
                <input
                    type="text"
                    placeholder="Nhập mã phiếu PKT... hoặc SĐT khách..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 px-4 py-2 border rounded-lg bg-background focus:ring-2 focus:ring-primary outline-none"
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-primary text-white rounded-lg hover:opacity-90 disabled:opacity-50 transition"
                >
                    {loading ? "Đang tìm..." : "Tìm phiếu"}
                </button>
            </form>

            {/* Danh sách kết quả nếu tìm thấy nhiều */}
            {tickets.length > 1 && !selectedTicket && (
                <div className="border rounded-lg divide-y bg-muted/20">
                    <p className="p-2 text-xs font-bold text-muted-foreground uppercase">Kết quả tìm kiếm:</p>
                    {tickets.map(t => (
                        <div
                            key={t.MaPhieu}
                            className="p-3 hover:bg-muted cursor-pointer flex justify-between items-center transition"
                            onClick={() => setSelectedTicket(t)}
                        >
                            <div>
                                <p className="font-bold">{t.MaPhieu}</p>
                                <p className="text-sm text-muted-foreground">{t.HoTenKhachHang} — {t.SoDienThoai}</p>
                            </div>
                            <div className="text-right">
                                <p className="text-primary font-bold">{formatCurrency(t.TongTienDichVu)}</p>
                                <p className="text-[10px] text-muted-foreground">{new Date(t.NgayLap).toLocaleDateString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Chi tiết phiếu đã chọn để xác nhận */}
            {selectedTicket && (
                <div className="p-5 bg-green-50 dark:bg-green-950/30 rounded-lg border border-green-200 dark:border-green-900 animate-in fade-in zoom-in duration-200">
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="font-bold text-lg text-green-800 dark:text-green-400">Thông tin phiếu tiêm</h3>
                            <p className="text-xs text-green-600">Trạng thái: {selectedTicket.TrangThaiPhieu}</p>
                        </div>
                        <button
                            onClick={() => setSelectedTicket(null)}
                            className="text-xs bg-white dark:bg-gray-800 px-2 py-1 border rounded shadow-sm hover:bg-gray-50"
                        >
                            Chọn lại
                        </button>
                    </div>

                    <div className="space-y-3 text-sm text-foreground">
                        <div className="flex justify-between border-b border-green-100 dark:border-green-900 pb-2">
                            <span className="text-muted-foreground">Mã phiếu:</span>
                            <span className="font-mono font-bold">{selectedTicket.MaPhieu}</span>
                        </div>
                        <div className="flex justify-between border-b border-green-100 dark:border-green-900 pb-2">
                            <span className="text-muted-foreground">Khách hàng:</span>
                            <span className="font-semibold">{selectedTicket.HoTenKhachHang}</span>
                        </div>
                        <div className="flex justify-between border-b border-green-100 dark:border-green-900 pb-2">
                            <span className="text-muted-foreground">Số điện thoại:</span>
                            <span>{selectedTicket.SoDienThoai}</span>
                        </div>
                        <div className="flex justify-between pt-2">
                            <span className="text-lg font-bold">Tổng thanh toán:</span>
                            <span className="text-lg font-bold text-destructive">{formatCurrency(selectedTicket.TongTienDichVu)}</span>
                        </div>
                    </div>

                    <button
                        onClick={handleActivateVaccination}
                        disabled={isProcessing}
                        className="w-full mt-6 py-4 bg-success text-white rounded-xl font-bold text-lg hover:bg-green-600 shadow-lg disabled:opacity-50 transition-all"
                    >
                        {isProcessing ? "ĐANG XỬ LÝ..." : "XÁC NHẬN TIÊM & TRỪ KHO"}
                    </button>
                </div>
            )}
        </div>
    )
}