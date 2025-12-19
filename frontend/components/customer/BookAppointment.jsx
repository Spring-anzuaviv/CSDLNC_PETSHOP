"use client"
import { useState, useEffect, useRef } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { formatDateTime } from "@/lib/utils"

export default function BookAppointment() {
  const [showForm, setShowForm] = useState(false)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(false)

  // Search & Suggestion State
  const [searchTerm, setSearchTerm] = useState("")
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const searchWrapperRef = useRef(null)

  // Booking Data State
  const [branches, setBranches] = useState([])
  const [pets, setPets] = useState([])
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingMessage, setBookingMessage] = useState({ type: "", text: "" })

  // Pagination State
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20,
    total: 0
  })

  // Form State
  const [formData, setFormData] = useState({
    MaChiNhanh: "",
    MaThuCung: "",
    NgayGioHen: "",
  })

  // ================= API CALLS =================

  const fetchAppointments = async (search = "", page = 1) => {
    setLoading(true)
    try {
      const userStr = localStorage.getItem("user")
      if (!userStr) return
      const user = JSON.parse(userStr)
      const customerId = user.MaKhachHang || user.id
      if (!customerId) return

      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pagination.pageSize.toString()
      })
      if (search) params.append("serviceType", search)

      const res = await fetch(`http://localhost:5000/api/customers/${customerId}/appointments?${params.toString()}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })

      const data = await res.json()
      if (data.success) {
        setAppointments(data.data)
        if (data.pagination) {
          setPagination(prev => ({
            ...prev,
            page: data.pagination.page,
            total: data.pagination.total
          }))
        }
      }
    } catch (error) {
      console.error("Failed to fetch appointments:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSuggestions = async (query) => {
    if (!query || !query.trim()) {
      setSuggestions([])
      return
    }
    try {
      const userStr = localStorage.getItem("user")
      const user = JSON.parse(userStr)
      const customerId = user.MaKhachHang || user.id

      const res = await fetch(`http://localhost:5000/api/customers/${customerId}/appointments/suggest?query=${encodeURIComponent(query)}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })
      const data = await res.json()
      if (data.success) {
        setSuggestions(data.data)
        setShowSuggestions(true)
      }
    } catch (error) {
      console.error("Failed to fetch suggestions:", error)
    }
  }

  const fetchBookingData = async () => {
    try {
      const userStr = localStorage.getItem("user")
      if (!userStr) return
      const user = JSON.parse(userStr)
      const customerId = user.MaKhachHang || user.id

      // Fetch Branches
      const resBranches = await fetch(`http://localhost:5000/api/branches`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })
      const dataBranches = await resBranches.json()
      if (dataBranches.success) setBranches(dataBranches.data)

      // Fetch Pets
      const resPets = await fetch(`http://localhost:5000/api/customers/${customerId}/pets`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })
      const dataPets = await resPets.json()
      if (dataPets.success) setPets(dataPets.data)

    } catch (error) {
      console.error("Failed to fetch booking data", error);
    }
  }

  const submitBooking = async (e) => {
    e.preventDefault();
    setBookingLoading(true);
    setBookingMessage({ type: "", text: "" });

    try {
      const userStr = localStorage.getItem("user")
      const user = JSON.parse(userStr)
      const customerId = user.MaKhachHang || user.id

      const payload = {
        maKhachHang: customerId,
        maChiNhanh: formData.MaChiNhanh,
        maThuCung: formData.MaThuCung,
        ngayGioHen: formData.NgayGioHen
      }

      const res = await fetch(`http://localhost:5000/api/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setBookingMessage({ type: "success", text: "Đặt lịch thành công!" });
        setShowForm(false);
        setFormData({ MaChiNhanh: "", MaThuCung: "", NgayGioHen: "" });
        fetchAppointments(searchTerm, 1);
      } else {
        setBookingMessage({ type: "error", text: data.message || "Đặt lịch thất bại" });
      }

    } catch (error) {
      setBookingMessage({ type: "error", text: "Lỗi hệ thống khi đặt lịch" });
    } finally {
      setBookingLoading(false);
    }
  }

  // ================= EFFECTS =================

  useEffect(() => {
    fetchAppointments(searchTerm, 1)
  }, [])

  useEffect(() => {
    if (showForm) {
      fetchBookingData();
    }
  }, [showForm])

  useEffect(() => {
    function handleClickOutside(event) {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.trim()) fetchSuggestions(searchTerm)
      else setShowSuggestions(false)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  // ================= HANDLERS =================

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setShowSuggestions(false)
    fetchAppointments(searchTerm, 1)
  }

  const handleSuggestionClick = (item) => {
    setSearchTerm(item.value)
    setShowSuggestions(false)
  }

  const handlePageChange = (newPage) => {
    fetchAppointments(searchTerm, newPage)
  }

  // ================= RENDER =================

  const columns = [
    { key: "NgayGioHen", label: "Ngày giờ hẹn", render: (v) => formatDateTime(v) },
    {
      key: "TrangThai", label: "Trạng thái", render: (v) => (
        <span className={`px-2 py-1 rounded text-xs font-semibold
            ${v === 'Mới' ? 'bg-blue-100 text-blue-800' :
            v === 'Đã xác nhận' ? 'bg-green-100 text-green-800' :
              v === 'Hủy' ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
          }`}>
          {v}
        </span>
      )
    },
    { key: "LoaiDichVu", label: "Loại dịch vụ" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Lịch hẹn của bạn</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition"
        >
          {showForm ? "❌ Hủy" : "📅 Đặt lịch"}
        </button>
      </div>

      {bookingMessage.text && (
        <div className={`p-4 rounded-lg flex justify-between ${bookingMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          <span>{bookingMessage.text}</span>
          <button onClick={() => setBookingMessage({ type: "", text: "" })}>✕</button>
        </div>
      )}

      <div className="relative max-w-md" ref={searchWrapperRef}>
        <form onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Tìm theo loại dịch vụ (kh, ti, mu...)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => searchTerm && setShowSuggestions(true)}
            className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button type="submit" className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary">🔍</button>
        </form>
        {showSuggestions && suggestions.length > 0 && (
          <ul className="absolute top-full left-0 right-0 bg-white border border-border rounded-lg shadow-lg mt-1 z-50 max-h-60 overflow-auto">
            {suggestions.map((item, idx) => (
              <li key={idx} onClick={() => handleSuggestionClick(item)} className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-foreground">
                {item.label}
              </li>
            ))}
          </ul>
        )}
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-xl font-semibold text-foreground mb-4">Đặt lịch hẹn mới</h3>
          <form onSubmit={submitBooking} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Chi nhánh"
              name="maChiNhanh"
              type="select"
              // Fix accessing formData with PascalCase keys
              value={formData.MaChiNhanh}
              onChange={(e) => setFormData({ ...formData, MaChiNhanh: e.target.value })}
              options={[{ value: "", label: "-- Chọn chi nhánh --" }, ...branches.map(b => ({ value: b.MaChiNhanh, label: b.TenChiNhanh }))]}
              required
            />
            <FormField
              label="Thú cưng"
              name="MaThuCung"
              type="select"
              value={formData.MaThuCung}
              onChange={(e) => setFormData({ ...formData, MaThuCung: e.target.value })}
              options={[{ value: "", label: "-- Chọn thú cưng --" }, ...pets.map(p => ({ value: p.MaThuCung, label: p.TenThuCung }))]}
              required
            />
            <FormField
              label="Ngày giờ hẹn"
              name="NgayGioHen"
              type="datetime-local"
              value={formData.NgayGioHen}
              onChange={(e) => setFormData({ ...formData, NgayGioHen: e.target.value })}
              required
            />

            <div className="col-span-full flex gap-2 pt-4">
              <button type="submit" disabled={bookingLoading} className="flex-1 py-2 bg-primary text-white rounded hover:bg-primary-dark disabled:opacity-50">
                {bookingLoading ? "Đang xử lý..." : "Xác nhận đặt lịch"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300">
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-card rounded-lg shadow border border-border overflow-hidden">
        <DataTable
          columns={columns}
          data={appointments}
          title=""
          searchable={false}
          paginated={false}
          loading={loading}
        />
        <div className="px-6 py-4 border-t border-border flex justify-between items-center bg-gray-50">
          <span className="text-sm text-muted-foreground">Hiển thị {appointments.length} / {pagination.total} kết quả</span>
          <div className="flex gap-2">
            <button disabled={pagination.page === 1} onClick={() => handlePageChange(pagination.page - 1)} className="px-3 py-1 bg-white border border-border rounded disabled:opacity-50">Trước</button>
            <span className="px-3 py-1 flex items-center">Trang {pagination.page}</span>
            <button disabled={appointments.length < pagination.pageSize} onClick={() => handlePageChange(pagination.page + 1)} className="px-3 py-1 bg-white border border-border rounded disabled:opacity-50">Sau</button>
          </div>
        </div>
      </div>
    </div>
  )
}
