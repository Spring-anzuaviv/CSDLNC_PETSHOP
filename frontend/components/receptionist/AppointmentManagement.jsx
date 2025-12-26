"use client"
import { useState, useEffect, useCallback } from "react"
import DataTable from "@/components/common/DataTable"
import { mockAppointments } from "@/lib/mockData"
import { formatDateTime } from "@/lib/utils"

export default function AppointmentManagement() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterDate, setFilterDate] = useState("")
  const API_BASE_URL = "http://localhost:5000/api";

  // 1. Hàm lấy danh sách lịch hẹn từ API
  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      // Lấy mã chi nhánh từ thông tin user đã lưu khi login
      const userStr = localStorage.getItem("user");
      if (!userStr) return;
      const user = JSON.parse(userStr);
      const rawId = user.MaChiNhanh || user.id || "";
      const branchId = rawId.trim();

      const token = localStorage.getItem("token");

      // URL MỚI: chèn branchId vào giữa giống kiểu customer
      const url = `http://localhost:5000/api/reception/${branchId}/appointments${filterDate ? `?date=${encodeURIComponent(filterDate)}` : ""}`;

      const response = await fetch(url, {
        headers: { "Authorization": `Bearer ${token}` },
      });

      const result = await response.json();

      if (result.success) {
        setAppointments(result.data || []);
      } else {
        // SỬA LỖI: In result.message ra thay vì biến error không tồn tại
        console.error("Lỗi:", result.message);
        setAppointments([]);
      }
    } catch (err) { // Biến err khai báo ở đây
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [filterDate]);

  useEffect(() => {
    fetchAppointments()
  }, [fetchAppointments])

  const handleConfirmAppointment = async (appointmentId) => {
    try {
      const token = localStorage.getItem("token");

      // 1. TRIM mã lịch hẹn để xóa %20%20
      const cleanId = appointmentId.trim();

      // 2. Gửi đến cổng 5000 của Backend
      const url = `http://localhost:5000/api/reception/appointments/${cleanId}/confirm`;

      console.log("Đang xác nhận lịch hẹn:", url);

      const response = await fetch(url, {
        method: "PUT", // Phương thức PUT theo router bạn đã viết
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
      });

      const result = await response.json();

      if (result.success) {
        alert("Xác nhận lịch hẹn thành công!");
        // Gọi lại hàm fetch để cập nhật danh sách mới nhất
        fetchAppointments();
      } else {
        alert("Lỗi: " + result.message);
      }
    } catch (error) {
      console.error("Lỗi khi xác nhận lịch hẹn:", error);
      alert("Không thể kết nối đến máy chủ");
    }
  };

  const handleCreateTicket = async (appointmentId, loaiDichVu) => {
    // Logic này sẽ mở ra form hoặc gọi API tạo phiếu
    console.log(`Tạo phiếu ${loaiDichVu} cho lịch: ${appointmentId}`)
    // ... gọi API /api/reception/appointments/:id/create-ticket
  }

  const columns = [
    { key: "MaLichHen", label: "Mã lịch" },
    { key: "NgayGioHen", label: "Ngày giờ", render: (v) => formatDateTime(v) },
    { key: "HoTenKhachHang", label: "Khách hàng" },
    { key: "TenThuCung", label: "Thú cưng" },
    {
      key: "TrangThai",
      label: "Trạng thái",
      render: (v) => (
          <span className={`px-2 py-1 rounded-full text-[10px] ${
              v === 'Đã xác nhận' ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'
          }`}>
                {v}
            </span>
      )
    },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Quản lý lịch hẹn</h2>

      <div className="flex gap-2">
        <input
            type="date"
            className="bg-background border border-border rounded px-2 py-1 text-sm"
            onChange={(e) => setFilterDate(e.target.value)}
        />
        <button
            onClick={fetchAppointments}
            className="p-2 bg-secondary rounded hover:opacity-80"
        >
          🔄
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm text-muted-foreground">Tổng lịch hẹn</p>
          <p className="text-3xl font-bold text-primary">{appointments.filter((a) => a.TrangThai === "Mới" || a.TrangThai === "Đã đặt").length}</p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm text-muted-foreground">Đã xác nhận</p>
          <p className="text-3xl font-bold text-success">
            {appointments.filter((a) => a.TrangThai === "Đã xác nhận").length}
          </p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm text-muted-foreground">Chưa xác nhận</p>
          <p className="text-3xl font-bold text-warning">
            {appointments.filter((a) => a.TrangThai === "Chưa xác nhận").length}
          </p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-md border border-border">
          <p className="text-sm text-muted-foreground">Hủy</p>
          <p className="text-3xl font-bold text-destructive">
            {appointments.filter((a) => a.TrangThai === "Hủy").length}
          </p>
        </div>
        <div className="bg-card rounded-lg p-4 shadow-sm border border-border">
          <p className="text-sm text-muted-foreground">Tổng cộng hôm nay</p>
          <p className="text-3xl font-bold text-primary">{appointments.length}</p>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={appointments}
        title="Danh sách lịch hẹn"
        searchable
        paginated
        actions={(row) => (
          <div className="flex gap-2">
            {row.TrangThai !== "Đã xác nhận" && (
              <button
                onClick={() => handleConfirmAppointment(row.MaLichHen)}
                className="px-3 py-1 bg-success text-white text-xs rounded hover:opacity-80"
              >
                Xác nhận
              </button>
            )}
            {row.TrangThai === "Đã xác nhận" && (
                <div className="flex gap-1">
                  <button
                      onClick={() => handleCreateTicket(row.MaLichHen, "Khám bệnh")}
                      className="px-2 py-1 bg-primary text-white text-[10px] rounded hover:opacity-80"
                  >
                    + Phiếu Khám
                  </button>
                  <button
                      onClick={() => handleCreateTicket(row.MaLichHen, "Tiêm phòng")}
                      className="px-2 py-1 bg-info text-white text-[10px] rounded hover:opacity-80"
                  >
                    + Phiếu Tiêm
                  </button>
                </div>
            )}
            {row.TrangThai !== "Hủy" && (
              <button
                onClick={() => console.log("Hủy lịch:", row.MaLichHen)}
                className="px-3 py-1 bg-destructive text-white text-xs rounded hover:opacity-80"
              >
                Hủy
              </button>
            )}
          </div>
        )}
      />
    </div>
  )
}
