"use client"
import { useState } from "react"
import { mockInvoiceReceiptDetails, mockCustomers, mockInvoices } from "@/lib/mockData"

export default function InvoiceCreateAdvanced({ onSubmit }) {
  const [selectedCustomer, setSelectedCustomer] = useState("")
  const [selectedReceipts, setSelectedReceipts] = useState([])
  const [dateRange, setDateRange] = useState({ startDate: "", endDate: "" })
  const [selectedInvoices, setSelectedInvoices] = useState([])
  const [formData, setFormData] = useState({
    KhuyenMai: 0,
    HinhThucKhuyenMai: "Giảm tiền mặt",
    GhiChu: "",
  })

  const availableReceipts = mockInvoiceReceiptDetails.filter((r) =>
    selectedCustomer ? r.ID_KhachHang === Number.parseInt(selectedCustomer) : false,
  )

  const filteredByDateReceipts = availableReceipts.filter((r) => {
    if (!dateRange.startDate || !dateRange.endDate) return true
    const receiptDate = new Date(r.NgayLap)
    const startDate = new Date(dateRange.startDate)
    const endDate = new Date(dateRange.endDate)
    return receiptDate >= startDate && receiptDate <= endDate
  })

  const selectedReceiptData = filteredByDateReceipts.filter((r) => selectedReceipts.includes(r.ID_Phieu))
  const subtotal = selectedReceiptData.reduce((sum, r) => sum + (r.GiaTriPhieu || 0), 0)
  const total = subtotal - formData.KhuyenMai

  const handleToggleReceipt = (receiptId) => {
    setSelectedReceipts(
      selectedReceipts.includes(receiptId)
        ? selectedReceipts.filter((id) => id !== receiptId)
        : [...selectedReceipts, receiptId],
    )
  }

  const handleToggleInvoice = (invoiceId) => {
    setSelectedInvoices(
      selectedInvoices.includes(invoiceId)
        ? selectedInvoices.filter((id) => id !== invoiceId)
        : [...selectedInvoices, invoiceId],
    )
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log("[Receptionist] Creating invoice with multi-day receipts:", {
      customerId: selectedCustomer,
      receipts: selectedReceipts,
      invoices: selectedInvoices,
      dateRange,
      receiptCount: selectedReceipts.length,
      dateRangeInfo: `From ${dateRange.startDate} to ${dateRange.endDate}`,
      ...formData,
      total,
    })
    alert("Hóa đơn được tạo thành công!")
    setSelectedReceipts([])
    setSelectedInvoices([])
    setDateRange({ startDate: "", endDate: "" })
    setFormData({ KhuyenMai: 0, HinhThucKhuyenMai: "Giảm tiền mặt", GhiChu: "" })
    onSubmit?.()
  }

  const customerInvoices = mockInvoices.filter(
    (inv) => selectedCustomer && inv.ID_KhachHang === Number.parseInt(selectedCustomer),
  )

  return (
    <form onSubmit={handleSubmit} className="bg-card rounded-lg p-6 border border-border space-y-4 shadow-md">
      <h3 className="text-lg font-semibold text-foreground">Lập hóa đơn</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">Chọn khách hàng</label>
          <select
            value={selectedCustomer}
            onChange={(e) => {
              setSelectedCustomer(e.target.value)
              setSelectedReceipts([])
              setSelectedInvoices([])
            }}
            className="w-full p-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            required
          >
            <option value="">-- Chọn khách hàng --</option>
            {mockCustomers.map((c) => (
              <option key={c.ID_KhachHang} value={c.ID_KhachHang}>
                {c.HoTen}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedCustomer && (
        <>
          <div className="bg-muted p-4 rounded-lg space-y-3">
            <h4 className="text-sm font-semibold text-foreground">Lọc theo ngày (để chọn phiếu từ nhiều ngày)</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Từ ngày</label>
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                  className="w-full p-2 border border-border rounded-lg bg-card text-foreground text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted-foreground mb-1">Đến ngày</label>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                  className="w-full p-2 border border-border rounded-lg bg-card text-foreground text-sm"
                />
              </div>
            </div>
            {dateRange.startDate && dateRange.endDate && (
              <button
                type="button"
                onClick={() => setDateRange({ startDate: "", endDate: "" })}
                className="text-xs text-primary hover:underline"
              >
                Xóa bộ lọc
              </button>
            )}
            {dateRange.startDate && dateRange.endDate && (
              <p className="text-xs text-muted-foreground">
                Tìm thấy phiếu từ <strong>{dateRange.startDate}</strong> đến <strong>{dateRange.endDate}</strong>
              </p>
            )}
          </div>

          {customerInvoices.length > 0 && (
            <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg space-y-2">
              <h4 className="text-sm font-semibold text-foreground">Hóa đơn có sẵn ({customerInvoices.length})</h4>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {customerInvoices.map((invoice) => (
                  <label
                    key={invoice.ID_HoaDon}
                    className="flex items-center gap-2 p-2 hover:bg-blue-100 dark:hover:bg-blue-900 rounded cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedInvoices.includes(invoice.ID_HoaDon)}
                      onChange={() => handleToggleInvoice(invoice.ID_HoaDon)}
                      className="w-4 h-4"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">Hóa đơn #{invoice.ID_HoaDon}</p>
                      <p className="text-xs text-muted-foreground">{invoice.NgayLap}</p>
                    </div>
                    <p className="text-sm font-semibold text-success">{invoice.TongTien.toLocaleString()} VNĐ</p>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">
              Phiếu của khách hàng ({filteredByDateReceipts.length})
            </label>
            <p className="text-xs text-muted-foreground mb-2">Chọn nhiều phiếu từ nhiều ngày để gộp vào một hóa đơn</p>
            {filteredByDateReceipts.length === 0 ? (
              <p className="text-muted-foreground p-3 bg-muted rounded">Không có phiếu nào của khách hàng này</p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto border border-border rounded-lg p-2">
                {filteredByDateReceipts.map((receipt) => (
                  <label
                    key={receipt.ID_Phieu}
                    className="flex items-center gap-2 p-3 hover:bg-muted rounded cursor-pointer border border-transparent hover:border-border transition"
                  >
                    <input
                      type="checkbox"
                      checked={selectedReceipts.includes(receipt.ID_Phieu)}
                      onChange={() => handleToggleReceipt(receipt.ID_Phieu)}
                      className="w-4 h-4"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{receipt.LoaiPhieu}</p>
                      <p className="text-xs text-muted-foreground">
                        ID: {receipt.ID_Phieu} | {receipt.NgayLap}
                      </p>
                    </div>
                    <p className="font-semibold text-success">{(receipt.GiaTriPhieu || 0).toLocaleString()} VNĐ</p>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Hình thức khuyến mãi</label>
              <select
                value={formData.HinhThucKhuyenMai}
                onChange={(e) => setFormData({ ...formData, HinhThucKhuyenMai: e.target.value })}
                className="w-full p-2 border border-border rounded-lg bg-card text-foreground"
              >
                <option>Giảm tiền mặt</option>
                <option>Giảm phần trăm</option>
                <option>Khác</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Giá trị khuyến mãi</label>
              <input
                type="number"
                value={formData.KhuyenMai}
                onChange={(e) => setFormData({ ...formData, KhuyenMai: Number.parseInt(e.target.value) || 0 })}
                className="w-full p-2 border border-border rounded-lg bg-card text-foreground"
              />
            </div>
          </div>

          <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-foreground">Tổng tiền:</span>
              <span className="font-semibold text-foreground">{subtotal.toLocaleString()} VNĐ</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground">Khuyến mãi:</span>
              <span className="font-semibold text-red-600">-{(formData.KhuyenMai || 0).toLocaleString()} VNĐ</span>
            </div>
            <div className="border-t border-blue-200 dark:border-blue-800 pt-2 flex justify-between">
              <span className="font-bold text-foreground">Tổng thanh toán:</span>
              <span className="font-bold text-primary">{total.toLocaleString()} VNĐ</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={selectedReceipts.length === 0}
            className="w-full py-2 rounded-lg text-white font-medium disabled:opacity-50 transition bg-success hover:bg-green-600"
          >
            Tạo hóa đơn
          </button>
        </>
      )}
    </form>
  )
}
