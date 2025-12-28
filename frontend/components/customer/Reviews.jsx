"use client"
import { useState, useEffect } from "react"

export default function Reviews({ customerId }) {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [employees, setEmployees] = useState([])
  const [employeeRatings, setEmployeeRatings] = useState({})
  const [overallComment, setOverallComment] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState(null)

  // Fetch reviewable tickets
  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/customers/${customerId}/reviewable-tickets`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        })
        const json = await res.json()
        if (json.success) {
          setTickets(json.data)
        }
      } catch (err) {
        console.error("Lỗi tải danh sách phiếu:", err)
      } finally {
        setLoading(false)
      }
    }
    if (customerId) fetchTickets()
  }, [customerId])

  // Fetch employees when ticket selected
  const handleOpenReview = async (ticket) => {
    setSelectedTicket(ticket)
    setMessage(null)
    setOverallComment("")
    setEmployeeRatings({})

    try {
      const res = await fetch(`http://localhost:5000/api/customers/tickets/${ticket.MaPhieu}/employees`, {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })
      const json = await res.json()
      if (json.success) {
        setEmployees(json.data)
        // Initialize ratings
        const initialRatings = {}
        json.data.forEach(emp => {
          initialRatings[emp.MaNhanVien] = { DiemDanhGia: 5, NhanXet: "" }
        })
        setEmployeeRatings(initialRatings)
      }
    } catch (err) {
      console.error("Lỗi tải nhân viên:", err)
    }
  }

  const handleRatingChange = (maNhanVien, field, value) => {
    setEmployeeRatings(prev => ({
      ...prev,
      [maNhanVien]: { ...prev[maNhanVien], [field]: value }
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedTicket) return

    setSubmitting(true)
    try {
      const ratings = Object.entries(employeeRatings).map(([maNV, data]) => ({
        MaNhanVien: maNV,
        DiemDanhGia: data.DiemDanhGia,
        NhanXet: data.NhanXet
      }))

      const avgRating = ratings.reduce((sum, r) => sum + r.DiemDanhGia, 0) / (ratings.length || 1)
      const mucDoHaiLong = avgRating >= 4 ? "Hài lòng" : avgRating >= 3 ? "Bình thường" : "Không hài lòng"

      const res = await fetch(`http://localhost:5000/api/customers/${customerId}/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify({
          maPhieu: selectedTicket.MaPhieu,
          diemChatLuong: Math.round(avgRating),
          mucDoHaiLong,
          binhLuan: overallComment,
          employeeRatings: ratings
        })
      })
      const json = await res.json()

      if (json.success) {
        setMessage({ type: "success", text: "Gửi đánh giá thành công!" })
        // Update ticket to show as reviewed
        setTickets(prev => prev.map(t =>
          t.MaPhieu === selectedTicket.MaPhieu ? { ...t, DaDanhGia: 1 } : t
        ))
        setTimeout(() => {
          setSelectedTicket(null)
          setMessage(null)
        }, 1500)
      } else {
        setMessage({ type: "error", text: json.message })
      }
    } catch (err) {
      setMessage({ type: "error", text: "Lỗi khi gửi đánh giá" })
    } finally {
      setSubmitting(false)
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ""
    const date = new Date(dateStr)
    return date.toLocaleDateString("vi-VN")
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-3 text-muted-foreground">Đang tải...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Đánh giá dịch vụ</h2>

      {tickets.length === 0 ? (
        <p className="text-muted-foreground text-center py-8 bg-muted rounded-lg">
          Không có phiếu nào để đánh giá. Chỉ những phiếu đã thanh toán mới có thể đánh giá.
        </p>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Có <span className="font-semibold">{tickets.length}</span> phiếu có thể đánh giá
          </p>

          {tickets.map((ticket) => (
            <div
              key={ticket.MaPhieu}
              className={`border-l-4 ${ticket.DaDanhGia ? 'border-l-green-500' : 'border-l-primary'} border border-border rounded-lg p-4 bg-card shadow-sm`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-foreground text-lg">{ticket.LoaiDichVu}</p>
                  <p className="text-sm text-muted-foreground">
                    Ngày: {formatDate(ticket.NgayLap)} • {ticket.TenChiNhanh}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Tổng tiền: {ticket.TongTienDichVu?.toLocaleString('vi-VN')}đ
                  </p>
                </div>
                {ticket.DaDanhGia ? (
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                    ✓ Đã đánh giá
                  </span>
                ) : null}
              </div>

              {/* Employee info */}
              <div className="mt-3 p-2 bg-muted rounded">
                <p className="text-sm font-medium text-foreground mb-1">Nhân viên liên quan:</p>
                <div className="text-sm text-muted-foreground">
                  {ticket.TenBacSi && <p>• Bác sĩ: {ticket.TenBacSi}</p>}
                  {ticket.TenTiepTan && <p>• Tiếp tân: {ticket.TenTiepTan}</p>}
                </div>
              </div>

              {/* Review button or form */}
              {!ticket.DaDanhGia && selectedTicket?.MaPhieu !== ticket.MaPhieu && (
                <button
                  onClick={() => handleOpenReview(ticket)}
                  className="mt-3 px-4 py-2 bg-primary text-white rounded-lg hover:opacity-90 transition font-medium"
                >
                  ⭐ Gửi đánh giá
                </button>
              )}

              {/* Review Form Modal */}
              {selectedTicket?.MaPhieu === ticket.MaPhieu && (
                <form onSubmit={handleSubmit} className="mt-4 space-y-4 bg-muted p-4 rounded-lg">
                  <h4 className="font-semibold text-foreground border-b pb-2">Đánh giá nhân viên</h4>

                  {employees.map((emp) => (
                    <div key={emp.MaNhanVien} className="border border-border rounded p-3 bg-background">
                      <p className="font-medium text-foreground mb-2">
                        {emp.VaiTro}: {emp.HoTen}
                      </p>
                      <div className="space-y-2">
                        <div>
                          <label className="text-xs font-medium text-muted-foreground">Điểm (1-5 sao)</label>
                          <div className="flex gap-1 mt-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => handleRatingChange(emp.MaNhanVien, 'DiemDanhGia', star)}
                                className="text-xl transition hover:scale-110"
                              >
                                {star <= (employeeRatings[emp.MaNhanVien]?.DiemDanhGia || 5) ? "⭐" : "☆"}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-medium text-muted-foreground">Nhận xét</label>
                          <textarea
                            value={employeeRatings[emp.MaNhanVien]?.NhanXet || ""}
                            onChange={(e) => handleRatingChange(emp.MaNhanVien, 'NhanXet', e.target.value)}
                            className="w-full px-2 py-1 border border-border rounded mt-1 bg-card text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                            rows="2"
                            placeholder="Nhận xét về nhân viên..."
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div className="border-t pt-3">
                    <label className="text-sm font-medium text-foreground">Bình luận chung</label>
                    <textarea
                      value={overallComment}
                      onChange={(e) => setOverallComment(e.target.value)}
                      className="w-full px-3 py-2 border border-border rounded mt-1 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      rows="3"
                      placeholder="Chia sẻ trải nghiệm của bạn..."
                    />
                  </div>

                  {message && (
                    <p className={`text-sm ${message.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                      {message.text}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium disabled:opacity-50"
                    >
                      {submitting ? "Đang gửi..." : "Gửi đánh giá"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedTicket(null)}
                      className="flex-1 py-2 bg-muted text-foreground rounded-lg hover:opacity-80 transition"
                    >
                      Hủy
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
