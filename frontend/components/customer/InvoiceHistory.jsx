"use client"
import { useState, useEffect } from "react"
import InvoiceDetail from "@/components/customer/InvoiceDetail"
import { formatCurrency, formatDate } from "@/lib/utils"

export default function InvoiceHistory({ customerId }) {
  const [expandedInvoice, setExpandedInvoice] = useState(null)
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  useEffect(() => {
    if (!customerId) return

    const fetchInvoices = async () => {
      setLoading(true)
      try {
        const res = await fetch(`http://localhost:5000/api/invoices/customer/${customerId}?page=${page}&pageSize=20`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        })
        const json = await res.json()
        if (json.success) {
          setInvoices(json.data)
          setTotal(json.pagination.total)
        }
      } catch (err) {
        console.error("Failed to fetch invoices", err)
      } finally {
        setLoading(false)
      }
    }

    fetchInvoices()
  }, [customerId, page])

  const totalSpent = invoices.reduce((sum, inv) => sum + (inv.ThanhTien || 0), 0)
  const totalSaved = invoices.reduce((sum, inv) => sum + (inv.TongGiamGia || 0), 0)

  if (loading) return <p className="text-center text-gray-500">Đang tải...</p>

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Lịch sử hóa đơn</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card rounded-lg p-6 shadow-md border border-border">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Tổng chi tiêu</h3>
          <p className="text-3xl font-bold text-primary">{formatCurrency(totalSpent)}</p>
        </div>
        <div className="bg-card rounded-lg p-6 shadow-md border border-border">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Tổng tiết kiệm</h3>
          <p className="text-3xl font-bold text-success">{formatCurrency(totalSaved)}</p>
        </div>
        <div className="bg-card rounded-lg p-6 shadow-md border border-border">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Số hóa đơn</h3>
          <p className="text-3xl font-bold text-accent">{total}</p>
        </div>
      </div>

      <div className="space-y-3">
        {invoices.map((invoice) => (
          <div key={invoice.MaHoaDon} className="bg-card border border-border rounded-lg shadow-sm">
            <button
              onClick={() => setExpandedInvoice(expandedInvoice === invoice.MaHoaDon ? null : invoice.MaHoaDon)}
              className="w-full p-4 text-left flex justify-between items-center hover:bg-muted transition"
            >
              <div>
                <p className="font-semibold text-foreground">Hóa đơn #{invoice.MaHoaDon}</p>
                <p className="text-sm text-muted-foreground">Ngày lập: {formatDate(invoice.NgayLap)}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-success">{formatCurrency(invoice.ThanhTien)}</p>
                {invoice.TongGiamGia > 0 && (
                  <p className="text-xs text-muted-foreground">Giảm giá: {formatCurrency(invoice.TongGiamGia)}</p>
                )}
              </div>
            </button>

            {expandedInvoice === invoice.MaHoaDon && (
              <div className="p-4 border-t border-border bg-muted">
                <InvoiceDetail invoiceId={invoice.MaHoaDon} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
