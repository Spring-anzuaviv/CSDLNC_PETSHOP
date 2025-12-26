"use client"
import { useState, useEffect } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import VaccinePackageDetailModal from "./VaccinePackageDetailModal"
import VaccinePackageDetails from "./VaccinePackageDetails"

export default function VaccinePackageRegistration({ customerId }) {
  const [showForm, setShowForm] = useState(false)
  const [showCatalog, setShowCatalog] = useState(false)

  // Data State
  const [packages, setPackages] = useState([]) // For Dropdown & Catalog
  const [branches, setBranches] = useState([])
  const [pets, setPets] = useState([])
  const [doctors, setDoctors] = useState([])
  const [availableSlots, setAvailableSlots] = useState([])

  // UI State
  const [loading, setLoading] = useState(false)
  const [selectedPackageDetail, setSelectedPackageDetail] = useState(null) // For Modal
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingMessage, setBookingMessage] = useState({ type: "", text: "" })
  const [refreshKey, setRefreshKey] = useState(0)

  // Form State
  const [formData, setFormData] = useState({
    MaChiNhanh: "",
    MaThuCung: "",
    MaNhanVien: "",
    NgayKham: "",
    GioKham: "",
    MaGoiTiem: ""
  })

  // ================= API CALLS =================

  // 1. Fetch Packages (for catalog & dropdown)
  const fetchPackages = async (search = "") => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page: "1", pageSize: "50", search })
      const res = await fetch(`http://localhost:5000/api/vaccine-packages?${params}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })
      const json = await res.json()
      if (json.success) {
        setPackages(json.data)
      }
    } catch (err) {
      console.error("Failed to fetch packages", err)
    } finally {
      setLoading(false)
    }
  }

  // 2. Fetch Initial Data (Branches, Pets)
  const fetchBookingData = async () => {
    try {
      const token = localStorage.getItem("token")
      const headers = { "Authorization": `Bearer ${token}` }

      // Branches
      const resBranches = await fetch("http://localhost:5000/api/branches", { headers })
      const jsonBranches = await resBranches.json()
      if (jsonBranches.success) setBranches(jsonBranches.data)

      // Pets
      if (customerId) {
        const resPets = await fetch(`http://localhost:5000/api/customers/${customerId}/pets`, { headers })
        const jsonPets = await resPets.json()
        if (jsonPets.success) setPets(jsonPets.data)
      }

      // Ensure packages are loaded
      if (packages.length === 0) fetchPackages()

    } catch (error) {
      console.error("Failed to fetch booking data", error)
    }
  }

  // 3. Fetch Doctors
  const fetchDoctors = async (branchId) => {
    if (!branchId) { setDoctors([]); return; }
    try {
      const res = await fetch(`http://localhost:5000/api/appointments/doctors/${branchId}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })
      const data = await res.json()
      if (data.success) setDoctors(data.data)
    } catch (error) { console.error("Failed to fetch doctors", error) }
  }

  // 4. Fetch Schedule
  const fetchSchedule = async (doctorId, date) => {
    if (!doctorId || !date) { setAvailableSlots([]); return; }
    try {
      const res = await fetch(`http://localhost:5000/api/appointments/schedule/${doctorId}?date=${date}`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })
      const data = await res.json()
      if (data.success) {
        const { workingHours, bookedSlots } = data.data
        if (!workingHours) return

        const normalizeTime = (input) => {
          const d = new Date(input)
          if (isNaN(d.getTime())) {
            const [h, m, s] = String(input).split(':')
            const now = new Date()
            now.setHours(h, m, s || 0, 0)
            return now
          }
          return d
        }

        const startDate = normalizeTime(workingHours.GioBatDau)
        const endDate = normalizeTime(workingHours.GioKetThuc)
        const start = new Date(); start.setHours(startDate.getHours(), startDate.getMinutes(), 0, 0);
        const end = new Date(); end.setHours(endDate.getHours(), endDate.getMinutes(), 0, 0);

        const slots = []
        let current = new Date(start)
        while (current < end) {
          const timeString = current.toTimeString().substring(0, 5)

          const isBooked = bookedSlots.some(bs => {
            const bookedDate = new Date(bs)
            return bookedDate.getHours() === current.getHours() && bookedDate.getMinutes() === current.getMinutes()
          })

          if (!isBooked) slots.push(timeString)
          current.setMinutes(current.getMinutes() + 30)
        }
        setAvailableSlots(slots)
      }
    } catch (error) { console.error("Failed to fetch schedule", error) }
  }

  // 5. Submit Registration
  const submitRegistration = async (e) => {
    e.preventDefault()
    if (!formData.GioKham) {
      setBookingMessage({ type: "error", text: "Vui lòng chọn giờ hẹn" })
      return
    }

    setBookingLoading(true)
    setBookingMessage({ type: "", text: "" })

    try {
      const payload = {
        maKhachHang: customerId,
        maChiNhanh: formData.MaChiNhanh,
        maThuCung: formData.MaThuCung,
        maNhanVien: formData.MaNhanVien,
        maGoiTiem: formData.MaGoiTiem,
        ngayGioHen: `${formData.NgayKham}T${formData.GioKham}:00`
      }

      const res = await fetch("http://localhost:5000/api/vaccine-packages/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setBookingMessage({ type: "success", text: "Đăng ký gói tiêm thành công!" })
        setShowForm(false)
        setFormData({ MaChiNhanh: "", MaThuCung: "", MaNhanVien: "", NgayKham: "", GioKham: "", MaGoiTiem: "" })
        setRefreshKey(prev => prev + 1)
      } else {
        setBookingMessage({ type: "error", text: data.message || "Đăng ký thất bại" })
      }
    } catch (error) {
      setBookingMessage({ type: "error", text: "Lỗi hệ thống" })
    } finally {
      setBookingLoading(false)
    }
  }

  // ================= EFFECTS =================
  useEffect(() => { if (showForm || showCatalog) fetchPackages() }, [showForm, showCatalog])
  useEffect(() => { if (showForm) fetchBookingData() }, [showForm])

  useEffect(() => {
    setFormData(prev => ({ ...prev, MaNhanVien: "", NgayKham: "", GioKham: "" }))
    setDoctors([])
    if (formData.MaChiNhanh) fetchDoctors(formData.MaChiNhanh)
  }, [formData.MaChiNhanh])

  useEffect(() => {
    setFormData(prev => ({ ...prev, GioKham: "" }))
    setAvailableSlots([])
    if (formData.MaNhanVien && formData.NgayKham) {
      fetchSchedule(formData.MaNhanVien, formData.NgayKham)
    }
  }, [formData.MaNhanVien, formData.NgayKham])


  // Columns for Catalog
  const columns = [
    { key: "TenGoi", label: "Tên gói tiêm" },
    { key: "ThoiHanThang", label: "Thời hạn (tháng)", render: (v) => `${v} tháng` },
    { key: "UuDai", label: "Ưu đãi", render: (v) => `${v}%` },
    {
      key: "actions", label: "Chi tiết",
      render: (_, row) => (
        <button
          onClick={(e) => { e.stopPropagation(); setSelectedPackageDetail(row.MaGoiTiem); }}
          className="text-primary hover:underline text-sm font-semibold"
        >
          Xem chi tiết
        </button>
      )
    }
  ]

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Gói tiêm của bạn</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowCatalog(!showCatalog)}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 transition"
          >
            {showCatalog ? "Ẩn danh sách gói" : "🔍 Xem danh sách gói"}
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition"
          >
            {showForm ? "❌ Hủy đăng ký" : "💉 Đăng ký gói tiêm"}
          </button>
        </div>
      </div>

      {/* MESSAGE */}
      {bookingMessage.text && (
        <div className={`p-4 rounded-lg flex justify-between ${bookingMessage.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          <span>{bookingMessage.text}</span>
          <button onClick={() => setBookingMessage({ type: "", text: "" })}>✕</button>
        </div>
      )}

      {/* REGISTRATION FORM (Similar to BookAppointment) */}
      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border animate-in fade-in slide-in-from-top-4">
          <h3 className="text-xl font-semibold text-foreground mb-4">Đăng ký gói tiêm mới</h3>
          <form onSubmit={submitRegistration} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Branch */}
            <FormField
              label="Chi nhánh"
              name="MaChiNhanh"
              type="select"
              value={formData.MaChiNhanh}
              onChange={(e) => setFormData({ ...formData, MaChiNhanh: e.target.value })}
              options={[{ value: "", label: "-- Chọn chi nhánh --" }, ...branches.map(b => ({ value: b.MaChiNhanh, label: b.TenChiNhanh }))]}
              required
            />

            {/* 2. Pet */}
            <FormField
              label="Thú cưng"
              name="MaThuCung"
              type="select"
              value={formData.MaThuCung}
              onChange={(e) => setFormData({ ...formData, MaThuCung: e.target.value })}
              options={[{ value: "", label: "-- Chọn thú cưng --" }, ...pets.map(p => ({ value: p.MaThuCung, label: p.TenThuCung }))]}
              required
            />

            {/* 3. Doctor */}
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

            {/* 4. Package Selection */}
            <FormField
              label="Gói tiêm"
              name="MaGoiTiem"
              type="select"
              value={formData.MaGoiTiem}
              onChange={(e) => setFormData({ ...formData, MaGoiTiem: e.target.value })}
              options={[{ value: "", label: "-- Chọn gói tiêm --" }, ...packages.map(p => ({ value: p.MaGoiTiem, label: p.TenGoi }))]}
              required
            />

            {/* 5. Date */}
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Ngày Hẹn</label>
              <input
                type="date"
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground focus:ring-2 focus:ring-primary focus:outline-none"
                value={formData.NgayKham}
                onChange={(e) => setFormData({ ...formData, NgayKham: e.target.value })}
                required
              />
            </div>

            {/* 6. Time Slot */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-muted-foreground mb-1">Giờ Hẹn</label>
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

            {/* Submit Buttons */}
            <div className="col-span-full flex gap-2 pt-4">
              <button type="submit" disabled={bookingLoading} className="flex-1 py-2 bg-primary text-white rounded hover:bg-primary-dark disabled:opacity-50">
                {bookingLoading ? "Đang xử lý..." : "Xác nhận đăng ký"}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300">
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {/* CATALOG (Collapsible) */}
      {showCatalog && (
        <div className="bg-card rounded-lg shadow-md overflow-hidden border border-border animate-in fade-in zoom-in-95">
          <div className="p-4 border-b border-border bg-muted/30">
            <h3 className="font-semibold">Danh sách gói tiêm chủng</h3>
          </div>
          <DataTable
            columns={columns}
            data={packages}
            title=""
            searchable={true}
            paginated={true}
            onRowClick={(row) => setSelectedPackageDetail(row.MaGoiTiem)}
          />
        </div>
      )}

      {/* HISTORY (Always Visible) */}
      <div className="border-t border-gray-200 pt-6">
        <VaccinePackageDetails customerId={customerId} refreshKey={refreshKey} />
      </div>

      {/* DETAIL MODAL (From Catalog) */}
      {selectedPackageDetail && (
        <VaccinePackageDetailModal
          packageId={selectedPackageDetail}
          customerId={customerId}
          onClose={() => setSelectedPackageDetail(null)}
        />
      )}
    </div>
  )
}
