"use client"
import { useState, useEffect, useCallback } from "react"
import DataTable from "@/components/common/DataTable"
import { formatDateTime } from "@/lib/utils"

export default function AppointmentManagement() {
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterDate, setFilterDate] = useState("")
  const [showCancelModal, setShowCancelModal] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [cancelReason, setCancelReason] = useState("")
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

  // Tạo phiếu khám bệnh
  const handleCreateMedicalTicket = async (appointmentId) => {

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Phiên đăng nhập hết hạn, vui lòng đăng nhập lại!");
        window.location.href = "/login"; // Chuyển hướng nếu cần
        return;
      }

      const cleanId = appointmentId.trim();

      // 2. URL ĐÚNG cho tạo phiếu khám (theo route đã định nghĩa)
      const url = `http://localhost:5000/api/reception/appointments/${cleanId}/medical-ticket`;

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          maBacSi: null // Có thể để null, bác sĩ sẽ được chọn sau
        })
      });

      const result = await response.json();

      if (result.success) {
        alert(`✅ Tạo phiếu khám thành công!\nMã phiếu: ${result.data.MaPhieu}`);
        fetchAppointments();
      } else {
        alert("❌ Lỗi: " + result.message);
      }
    } catch (error) {
      console.error("Lỗi khi tạo phiếu khám:", error);
      alert("❌ Không thể kết nối đến máy chủ");
    }
  };

  // Hủy lịch hẹn
  const handleCancelClick = (row) => {
    setSelectedAppointment(row.MaLichHen);
    setCancelReason(""); // Reset lý do
    setShowCancelModal(true); // Mở modal
  };

  const confirmCancelAppointment = async (appointmentID) => {

    try {
      const token = localStorage.getItem("token");
      // 1. TRIM mã lịch hẹn để xóa %20
      const cleanId = appointmentID.trim();

      // 2. URL ĐÚNG cho hủy lịch
      const url = `http://localhost:5000/api/reception/appointments/${cleanId}/cancel`;


      const response = await fetch(url, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          lyDoHuy: cancelReason || "Không có lý do"
        })
      });

      const result = await response.json();

      if (result.success) {
        alert("✅ Hủy lịch hẹn thành công!");
        setShowCancelModal(false);
        setCancelReason("");
        setSelectedAppointment(null);
        fetchAppointments();
      } else {
        alert("❌ Lỗi: " + result.message);
      }
    } catch (error) {
      console.error("Lỗi khi hủy lịch:", error);
      alert("❌ Không thể kết nối đến máy chủ");
    }
  };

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
          <p className="text-3xl font-bold text-primary">{appointments.filter((a) => a.TrangThai === "Mới" || a.TrangThai === "Đã đến" || a.TrangThai === "Đã xác nhận" || a.TrangThai === "Đã hủy").length}</p>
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
            {appointments.filter((a) => a.TrangThai === "Mới").length}
          </p>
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
                      onClick={() => handleCreateMedicalTicket(row.MaLichHen)}
                      className="px-3 py-1 bg-primary text-white text-xs rounded hover:opacity-80"
                  >
                    + Phiếu Khám
                  </button>
                </div>
            )}
            {row.TrangThai !== "Hủy" && row.TrangThai !== "Đã đến" && (
                <button
                    onClick={() => handleCancelClick(row)}
                    className="px-3 py-1 bg-destructive text-white text-xs rounded hover:opacity-80"
                >
                  Hủy
                </button>
            )}

          </div>
        )}
      />
      {showCancelModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-card w-full max-w-md p-6 rounded-lg shadow-xl border border-border">
              <h3 className="text-xl font-bold mb-4">Xác nhận hủy lịch hẹn</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Mã lịch: <span className="font-mono font-bold text-foreground">{selectedAppointment}</span>
              </p>

              <label className="block text-sm font-medium mb-2">Lý do hủy:</label>
              <textarea
                  className="w-full p-2 border border-border rounded bg-background min-h-[100px] mb-4 text-sm text-foreground"
                  placeholder="Nhập lý do khách hàng muốn hủy..."
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
              />

              <div className="flex gap-2">
                <button
                    onClick={() => confirmCancelAppointment(selectedAppointment)}
                    className="flex-1 py-2 bg-destructive text-white rounded hover:opacity-90 font-medium"
                >
                  Xác nhận hủy
                </button>
                <button
                    onClick={() => setShowCancelModal(false)}
                    className="flex-1 py-2 bg-muted text-foreground rounded hover:opacity-80"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
      )}
    </div>
  )
}
