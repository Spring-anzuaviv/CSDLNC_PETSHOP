"use client"
import { useState, useEffect } from "react"

export default function InvoiceDetail({ invoiceId }) {
  const [tickets, setTickets] = useState([])
  const [expandedTicket, setExpandedTicket] = useState(null)
  const [ticketDetails, setTicketDetails] = useState({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true)
      try {
        const res = await fetch(`http://localhost:5000/api/invoices/${invoiceId}/tickets`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        })
        const json = await res.json()
        if (json.success) {
          setTickets(json.data)
        }
      } catch (err) {
        console.error("Failed to fetch tickets", err)
      } finally {
        setLoading(false)
      }
    }

    fetchTickets()
  }, [invoiceId])

  const handleTicketClick = async (ticketId) => {
    if (expandedTicket === ticketId) {
      setExpandedTicket(null)
      return
    }

    setExpandedTicket(ticketId)

    // Fetch details if not already loaded
    if (!ticketDetails[ticketId]) {
      try {
        const res = await fetch(`http://localhost:5000/api/invoices/tickets/${ticketId}`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        })
        const json = await res.json()
        if (json.success) {
          setTicketDetails(prev => ({ ...prev, [ticketId]: json.data }))
        }
      } catch (err) {
        console.error("Failed to fetch ticket details", err)
      }
    }
  }

  if (loading) return <p className="text-center text-gray-500">Đang tải...</p>

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground mb-4">
        Hóa đơn gồm <span className="font-semibold text-foreground">{tickets.length}</span> phiếu
      </p>

      {tickets.length === 0 ? (
        <p className="text-muted-foreground text-center py-4">Không có phiếu nào</p>
      ) : (
        tickets.map((ticket) => {
          const details = ticketDetails[ticket.MaPhieu]
          return (
            <div key={ticket.MaPhieu} className="border border-border rounded-lg p-4 bg-card shadow-sm">
              <button
                onClick={() => handleTicketClick(ticket.MaPhieu)}
                className="w-full text-left flex justify-between items-center hover:opacity-80 transition"
              >
                <div>
                  <p className="font-semibold text-foreground">{ticket.LoaiDichVu}</p>
                  <p className="text-sm text-muted-foreground">ID Phiếu: {ticket.MaPhieu}</p>
                </div>
                <p className="font-bold text-success">{(ticket.TongTienDichVu || 0).toLocaleString()} VNĐ</p>
              </button>

              {expandedTicket === ticket.MaPhieu && details && (
                <div className="mt-4 pt-4 border-t border-border space-y-2">
                  <p>
                    <span className="font-medium text-foreground">Ngày lập:</span>{" "}
                    <span className="text-muted-foreground">{new Date(details.ticket.NgayLap).toLocaleDateString()}</span>
                  </p>
                  <p>
                    <span className="font-medium text-foreground">Chi nhánh:</span>{" "}
                    <span className="text-muted-foreground">{details.ticket.TenChiNhanh}</span>
                  </p>
                  <p>
                    <span className="font-medium text-foreground">Trạng thái:</span>{" "}
                    <span className="px-2 py-1 rounded text-sm bg-blue-100 text-blue-800">{details.ticket.TrangThaiPhieu}</span>
                  </p>

                  {details.details && (
                    <div className="mt-3 p-3 bg-muted rounded">
                      {ticket.LoaiDichVu === "Phiếu khám" && (
                        <>
                          <p className="font-medium text-foreground mb-2">Chi tiết khám:</p>
                          <p className="text-sm"><span className="font-medium">Thú cưng:</span> {details.details.TenThuCung}</p>
                          <p className="text-sm"><span className="font-medium">Triệu chứng:</span> {details.details.TrieuChung}</p>
                          <p className="text-sm"><span className="font-medium">Chẩn đoán:</span> {details.details.ChanDoan}</p>
                        </>
                      )}
                      {ticket.LoaiDichVu === "Tiêm phòng" && (
                        <>
                          <p className="font-medium text-foreground mb-2">Chi tiết tiêm:</p>
                          <p className="text-sm"><span className="font-medium">Thú cưng:</span> {details.details.TenThuCung}</p>
                          {details.details.TenGoi && (
                            <p className="text-sm"><span className="font-medium">Gói tiêm:</span> {details.details.TenGoi}</p>
                          )}
                          {details.details.DanDo && (
                            <p className="text-sm"><span className="font-medium">Dặn dò:</span> {details.details.DanDo}</p>
                          )}
                        </>
                      )}
                      {ticket.LoaiDichVu === "Mua hàng" && (
                        <>
                          <p className="font-medium text-foreground mb-2">Chi tiết mua hàng:</p>
                          <p className="text-sm"><span className="font-medium">Trạng thái:</span> {details.details.TrangThaiDatHang}</p>
                          {details.details.GhiChu && (
                            <p className="text-sm"><span className="font-medium">Ghi chú:</span> {details.details.GhiChu}</p>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })
      )}
    </div>
  )
}
