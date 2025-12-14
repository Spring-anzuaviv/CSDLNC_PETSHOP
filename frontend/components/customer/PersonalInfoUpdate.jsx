"use client"
import { useState, useEffect } from "react"
import FormField from "@/components/common/FormField"

export default function PersonalInfoUpdate({ user }) {
  const getSafeDate = (dateVal) => {
    if (!dateVal) return "";
    try {
      return new Date(dateVal).toISOString().split('T')[0];
    } catch (e) {
      return "";
    }
  };

  const [formData, setFormData] = useState({
    customerId: user?.MaKhachHang || "",
    HoTen: user?.HoTen || "",
    SoDienThoai: user?.SoDienThoai || "",
    Email: user?.Email || "",
    CCCD: user?.CCCD || "",
    GioiTinh: user?.GioiTinh || "Nam",
    NgaySinh: getSafeDate(user?.NgaySinh),
  })

  useEffect(() => {
    const fetchLatestProfile = async () => {
      if (!user?.MaKhachHang) return;
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(`http://localhost:5000/api/customers/${user.MaKhachHang}`, {
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });
        const data = await res.json();
        if (data.success && data.data) {
          const latestUser = data.data;
          setFormData({
            customerId: latestUser.MaKhachHang,
            HoTen: latestUser.HoTenKhachHang,
            SoDienThoai: latestUser.SoDienThoai,
            Email: latestUser.Email,
            CCCD: latestUser.CCCD,
            GioiTinh: latestUser.GioiTinh,
            NgaySinh: getSafeDate(latestUser.NgaySinh),
          });
        }
      } catch (error) {
        console.error("Failed to fetch latest profile", error);
      }
    };

    fetchLatestProfile();

    if (user) {
      setFormData(prev => ({
        ...prev,
        customerId: user.MaKhachHang || prev.customerId,
      }));
    }
  }, [user])

  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleUpdate = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSaved(false)

    try {
      const token = localStorage.getItem("token");

      const res = await fetch("http://localhost:5000/api/customers/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          customerId: formData.customerId,
          hoTen: formData.HoTen,
          soDienThoai: formData.SoDienThoai,
          email: formData.Email,
          cccd: formData.CCCD,
          gioiTinh: formData.GioiTinh,
          ngaySinh: formData.NgaySinh
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || "Có lỗi xảy ra")
      }

      console.log("[Customer] Updated info success:", data)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err) {
      console.error("[Customer] Update error:", err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Cập nhật thông tin cá nhân</h2>
        {saved && <span className="text-success font-semibold">✓ Đã lưu thành công</span>}
        {error && <span className="text-destructive font-semibold">❌ {error}</span>}
      </div>

      <form onSubmit={handleUpdate} className="bg-card rounded-lg shadow-md p-6 border border-border space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            label="Họ tên"
            name="HoTen"
            value={formData.HoTen}
            onChange={(e) => setFormData({ ...formData, HoTen: e.target.value })}
            placeholder="Nhập họ tên"
            required
            disabled={loading}
          />
          <FormField
            label="Giới tính"
            name="GioiTinh"
            type="select"
            value={formData.GioiTinh}
            onChange={(e) => setFormData({ ...formData, GioiTinh: e.target.value })}
            options={[
              { value: "Nam", label: "Nam" },
              { value: "Nữ", label: "Nữ" },
              { value: "Khác", label: "Khác" },
            ]}
            required
            disabled={loading}
          />
          <FormField
            label="Ngày sinh"
            name="NgaySinh"
            type="date"
            value={formData.NgaySinh}
            onChange={(e) => setFormData({ ...formData, NgaySinh: e.target.value })}
            required
            disabled={loading}
          />
          <FormField
            label="Số điện thoại"
            name="SoDienThoai"
            value={formData.SoDienThoai}
            onChange={(e) => setFormData({ ...formData, SoDienThoai: e.target.value })}
            placeholder="Nhập số điện thoại"
            required
            disabled={loading}
          />
          <FormField
            label="Email"
            name="Email"
            type="email"
            value={formData.Email}
            onChange={(e) => setFormData({ ...formData, Email: e.target.value })}
            placeholder="Nhập email"
            required
            disabled={loading}
          />
          <FormField
            label="CCCD"
            name="CCCD"
            value={formData.CCCD}
            onChange={(e) => setFormData({ ...formData, CCCD: e.target.value })}
            placeholder="Nhập CCCD"
            required
            disabled={loading}
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className={`flex-1 py-2 text-white rounded-lg transition font-medium ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-success hover:bg-green-600'}`}
          >
            {loading ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
          <button
            type="button"
            disabled={loading}
            className="flex-1 py-2 bg-muted text-foreground rounded-lg hover:opacity-80 transition font-medium"
          >
            Hủy
          </button>
        </div>
      </form>
    </div>
  )
}
