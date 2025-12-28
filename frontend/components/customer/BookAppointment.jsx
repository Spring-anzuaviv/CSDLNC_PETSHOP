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
  const [doctors, setDoctors] = useState([])
  const [availableSlots, setAvailableSlots] = useState([])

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
    MaNhanVien: "",
    NgayKham: "", // Date YYYY-MM-DD
    GioKham: "", // Time HH:mm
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
      if (search) params.append("search", search)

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

  const fetchDoctors = async (branchId) => {
    if (!branchId) {
      setDoctors([]);
      return;
    }
    try {
      const res = await fetch(`http://localhost:5000/api/appointments/doctors/${branchId}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      });
      const data = await res.json();
      if (data.success) setDoctors(data.data);
    } catch (error) {
      console.error("Failed to fetch doctors", error);
    }
  };

  const fetchSchedule = async (doctorId, date) => {
    if (!doctorId || !date) {
      setAvailableSlots([]);
      return;
    }
    try {
      const res = await fetch(`http://localhost:5000/api/appointments/schedule/${doctorId}?date=${date}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      });
      const data = await res.json();
      if (data.success) {
        // Generate slots
        const { workingHours, bookedSlots } = data.data;
        if (!workingHours) return;

        console.log("Working Hours:", workingHours); // Debug

        // Helper to normalize time to a specific date for comparison
        const normalizeTime = (input) => {
          const d = new Date(input);
          if (isNaN(d.getTime())) {
            // Try manual parse if strictly HH:mm:ss
            const [h, m, s] = String(input).split(':');
            const now = new Date();
            // now.setHours(h, m, s || 0, 0);
            now.setHours(0, 0, 0, 0);

            if (h !== undefined) {
              // Use UTCHours to align with DB ISO string behavior
              now.setUTCHours(parseInt(h), parseInt(m || 0), parseInt(s || 0), 0);
            }
            return now;
          }
          return d;
        };

        const startDate = normalizeTime(workingHours.GioBatDau);
        const endDate = normalizeTime(workingHours.GioKetThuc);

        const baseDate = new Date();
        baseDate.setHours(0, 0, 0, 0);

        const start = new Date(baseDate);
        start.setHours(startDate.getUTCHours(), startDate.getUTCMinutes(), 0, 0); // Use UTC if time comes as Z

        start.setHours(startDate.getHours(), startDate.getMinutes(), 0, 0);

        const end = new Date(baseDate);
        end.setHours(endDate.getHours(), endDate.getMinutes(), 0, 0);

        const slots = [];

        // Loop every 30 mins
        let current = new Date(start);
        while (current < end) {
          const timeString = current.toTimeString().substring(0, 5); // "HH:mm"

          // Check if booked
          const isBooked = bookedSlots.some(bs => {
            const bookedDate = new Date(bs);
            const bookedH = bookedDate.getHours();
            const bookedM = bookedDate.getMinutes();
            return bookedH === current.getHours() && bookedM === current.getMinutes();
          });

          if (!isBooked) {
            slots.push(timeString);
          }

          current.setMinutes(current.getMinutes() + 30);
        }
        setAvailableSlots(slots);
      }
    } catch (error) {
      console.error("Failed to fetch schedule", error);
    }
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    if (!formData.GioKham) {
      setBookingMessage({ type: "error", text: "Vui lòng chọn giờ khám" });
      return;
    }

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
        maNhanVien: formData.MaNhanVien,
        ngayGioHen: `${formData.NgayKham}T${formData.GioKham}:00`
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
        setFormData({ MaChiNhanh: "", MaThuCung: "", MaNhanVien: "", NgayKham: "", GioKham: "" });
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
    if (showForm) fetchBookingData();
  }, [showForm])

  useEffect(() => {
    setFormData(prev => ({ ...prev, MaNhanVien: "", NgayKham: "", GioKham: "" }));
    setDoctors([]);
    if (formData.MaChiNhanh) fetchDoctors(formData.MaChiNhanh);
  }, [formData.MaChiNhanh])

  useEffect(() => {
    setFormData(prev => ({ ...prev, GioKham: "" })); // Reset time when doctor/date changes
    setAvailableSlots([]);
    if (formData.MaNhanVien && formData.NgayKham) {
      fetchSchedule(formData.MaNhanVien, formData.NgayKham);
    }
  }, [formData.MaNhanVien, formData.NgayKham])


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

  // Predefined Service Types for suggestion
  const SERVICE_TYPES = [
    "Khám bệnh", "Tiêm phòng", "Mua hàng",
  ];

  const fetchSuggestions = (query) => {
    if (!query) {
      setSuggestions([]);
      return;
    }
    const filtered = SERVICE_TYPES.filter(type =>
      type.toLowerCase().includes(query.toLowerCase())
    );
    setSuggestions(filtered.map(s => ({ label: s, value: s })));
    setShowSuggestions(filtered.length > 0);
  };

  // Handlers for Pagination & Search (Copied from original)
  const handlePageChange = (newPage) => fetchAppointments(searchTerm, newPage)

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setShowSuggestions(false)
    fetchAppointments(searchTerm, 1)
  }

  const handleSuggestionClick = (item) => {
    setSearchTerm(item.value)
    setShowSuggestions(false)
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
    { key: "TenThuCung", label: "Tên thú cưng" }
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
            placeholder="Tìm theo tên thú cưng..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button type="submit" className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-primary">🔍</button>
        </form>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-xl font-semibold text-foreground mb-4">Đặt lịch hẹn mới</h3>
          <form onSubmit={submitBooking} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Chi nhánh"
              name="MaChiNhanh"
              type="select"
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

            {/* Doctor Selection */}
            <FormField
              label="Bác sĩ"
              name="MaNhanVien"
              type="select"
              value={formData.MaNhanVien}
              onChange={(e) => setFormData({ ...formData, MaNhanVien: e.target.value })}
              options={[{ value: "", label: "-- Chọn bác sĩ --" }, ...doctors.map(d => ({ value: d.MaNhanVien, label: d.HoTen }))]}
              required
              disabled={!formData.MaChiNhanh}
            />

            {/* Date Selection */}
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Ngày Khám</label>
              <input
                type="date"
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                value={formData.NgayKham}
                onChange={(e) => setFormData({ ...formData, NgayKham: e.target.value })}
                required
              />
            </div>

            {/* Time Slot Selection */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-muted-foreground mb-1">Giờ Khám</label>
              {availableSlots.length > 0 ? (
                <div className="grid grid-cols-4 md:grid-cols-6 gap-2 max-h-40 overflow-y-auto p-2 border border-border rounded-lg">
                  {availableSlots.map(time => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => setFormData({ ...formData, GioKham: time })}
                      className={`px-2 py-1 text-sm rounded border ${formData.GioKham === time ? 'bg-primary text-white border-primary' : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700'}`}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 italic">
                  {formData.MaNhanVien && formData.NgayKham ? "Không có lịch trống hoặc chưa chọn ngày." : "Vui lòng chọn Bác sĩ và Ngày."}
                </p>
              )}
            </div>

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
