"use client"
import { useState, useCallback } from "react"
import { formatCurrency } from "@/lib/utils"

export default function PurchaseReceiptForm() {
  const [searchTerm, setSearchTerm] = useState("")
  const [tickets, setTickets] = useState([]) // Danh sách kết quả tìm được
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [loading, setLoading] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  // 1. Logic fetch tìm kiếm phiếu (Giống CustomerLookup)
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

  // 2. Logic XÁC NHẬN KÍCH HOẠT PHIẾU (Đã bổ sung đầy đủ)
  const handleActivate = async () => {
    if (!selectedTicket) return;

    setIsProcessing(true)
    try {
      const token = localStorage.getItem("token")

      // Gọi API activate-purchase để chuyển trạng thái và trừ tồn kho
      const response = await fetch(`http://localhost:5000/api/reception/tickets/activate-purchase`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ maPhieu: selectedTicket.MaPhieu })
      });

      const result = await response.json();

      if (result.success) {
        alert("Xác nhận phiếu mua hàng thành công! Đã cập nhật tồn kho.");

        // Sau khi thành công: dọn dẹp state
        setSelectedTicket(null);
        setTickets([]);
        setSearchTerm("");
      } else {
        alert("Thất bại: " + result.message);
      }
    } catch (error) {
      console.error("Lỗi xác nhận:", error);
      alert("Không thể kết nối đến máy chủ để xác nhận phiếu.");
    } finally {
      setIsProcessing(false)
    }
  }

  return (
      <div className="max-w-2xl mx-auto p-6 bg-card rounded-xl border shadow-md space-y-6">
        <div className="border-b pb-4">
          <h2 className="text-xl font-bold text-foreground">Xác nhận Phiếu Mua Hàng</h2>
          <p className="text-sm text-muted-foreground">Kiểm tra và kích hoạt đơn mua hàng của khách</p>
        </div>

        {/* Thanh tìm kiếm */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <input
              type="text"
              placeholder="Nhập mã phiếu PMH... hoặc SĐT khách..."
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

        {/* Hiển thị danh sách nếu tìm thấy nhiều kết quả */}
        {tickets.length > 1 && !selectedTicket && (
            <div className="border rounded-lg divide-y bg-muted/10">
              <p className="p-2 text-xs font-bold text-muted-foreground uppercase">Kết quả tìm được:</p>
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

        {/* Chi tiết phiếu đã chọn để kích hoạt */}
        {selectedTicket && (
            <div className="p-5 bg-blue-50 dark:bg-blue-950/30 rounded-lg border border-blue-200 dark:border-blue-900 animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-blue-800 dark:text-blue-400">Thông tin phiếu mua hàng</h3>
                  <p className="text-xs text-blue-600 font-medium">Trạng thái hiện tại: {selectedTicket.TrangThaiPhieu}</p>
                </div>
                <button
                    onClick={() => setSelectedTicket(null)}
                    className="text-xs bg-white dark:bg-gray-800 px-2 py-1 border rounded shadow-sm hover:bg-gray-50"
                >
                  Thay đổi
                </button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between border-b border-blue-100 dark:border-blue-900 pb-2">
                  <span className="text-muted-foreground">Mã đơn hàng:</span>
                  <span className="font-mono font-bold">{selectedTicket.MaPhieu}</span>
                </div>
                <div className="flex justify-between border-b border-blue-100 dark:border-blue-900 pb-2">
                  <span className="text-muted-foreground">Khách hàng:</span>
                  <span className="font-semibold">{selectedTicket.HoTenKhachHang}</span>
                </div>
                <div className="flex justify-between border-b border-blue-100 dark:border-blue-900 pb-2">
                  <span className="text-muted-foreground">Số điện thoại:</span>
                  <span>{selectedTicket.SoDienThoai}</span>
                </div>
                <div className="flex justify-between pt-2">
                  <span className="text-lg font-bold">Tổng tiền thanh toán:</span>
                  <span className="text-xl font-bold text-primary">{formatCurrency(selectedTicket.TongTienDichVu)}</span>
                </div>
              </div>

              <button
                  onClick={handleActivate}
                  disabled={isProcessing}
                  className="w-full mt-6 py-4 bg-blue-600 text-white rounded-xl font-bold text-lg hover:bg-blue-700 shadow-lg disabled:opacity-50 transition-all"
              >
                {isProcessing ? "ĐANG GIAO DỊCH..." : "XÁC NHẬN GIAO HÀNG & THANH TOÁN"}
              </button>
            </div>
        )}
      </div>
  )
}