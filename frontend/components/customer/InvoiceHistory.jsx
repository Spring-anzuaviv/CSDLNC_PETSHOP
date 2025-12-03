"use client"
import { useState } from "react"
import InvoiceDetail from "@/components/customer/InvoiceDetail"
import { mockInvoices } from "@/lib/mockData"
import { formatCurrency, formatDate } from "@/lib/utils"

export default function InvoiceHistory() {
  const [expandedInvoice, setExpandedInvoice] = useState(null)
  const invoices = mockInvoices.map((inv) => ({
    ...inv,
    ThanhTien: 500000 - inv.KhuyenMai,
  }))

  const columns = [
    { key: "ID_HoaDon", label: "Mã hóa đơn" },
    { key: "NgayLap", label: "Ngày lập", render: (v) => formatDate(v) },
    { key: "ThanhTien", label: "Thành tiền", render: (v) => formatCurrency(v) },
    { key: "KhuyenMai", label: "Khuyến mãi", render: (v) => formatCurrency(v) },
  ]

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Lịch sử hóa đơn</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card rounded-lg p-6 shadow-md border border-border">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Tổng chi tiêu</h3>
          <p className="text-3xl font-bold text-primary">
            {formatCurrency(invoices.reduce((sum, inv) => sum + inv.ThanhTien, 0))}
          </p>
        </div>
        <div className="bg-card rounded-lg p-6 shadow-md border border-border">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Tổng tiết kiệm</h3>
          <p className="text-3xl font-bold text-success">
            {formatCurrency(invoices.reduce((sum, inv) => sum + inv.KhuyenMai, 0))}
          </p>
        </div>
        <div className="bg-card rounded-lg p-6 shadow-md border border-border">
          <h3 className="text-sm font-medium text-muted-foreground mb-2">Số hóa đơn</h3>
          <p className="text-3xl font-bold text-accent">{invoices.length}</p>
        </div>
      </div>

      <div className="space-y-3">
        {invoices.map((invoice) => (
          <div key={invoice.ID_HoaDon} className="bg-card border border-border rounded-lg shadow-sm">
            <button
              onClick={() => setExpandedInvoice(expandedInvoice === invoice.ID_HoaDon ? null : invoice.ID_HoaDon)}
              className="w-full p-4 text-left flex justify-between items-center hover:bg-muted transition"
            >
              <div>
                <p className="font-semibold text-foreground">Hóa đơn #{invoice.ID_HoaDon}</p>
                <p className="text-sm text-muted-foreground">Ngày lập: {formatDate(invoice.NgayLap)}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-success">{formatCurrency(invoice.ThanhTien)}</p>
                <p className="text-xs text-muted-foreground">Giảm giá: {formatCurrency(invoice.KhuyenMai)}</p>
              </div>
            </button>

            {expandedInvoice === invoice.ID_HoaDon && (
              <div className="p-4 border-t border-border bg-muted">
                <InvoiceDetail invoiceId={invoice.ID_HoaDon} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
