"use client"
import { useState, useEffect, useCallback } from "react"
import { formatCurrency } from "@/lib/utils"

export default function InvoiceCreateAdvanced({ onSubmit }) {
  // --- States quản lý danh sách khách hàng chờ ---
  const [pendingCustomers, setPendingCustomers] = useState([])
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]) // Mặc định hôm nay
  const [searchTerm, setSearchTerm] = useState("")
  const [loadingCustomers, setLoadingCustomers] = useState(false)

  // --- States quản lý lập hóa đơn cho 1 KH cụ thể ---
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [unpaidReceipts, setUnpaidReceipts] = useState([])
  const [selectedReceipts, setSelectedReceipts] = useState([])
  const [isCreating, setIsCreating] = useState(false)

  const [formData, setFormData] = useState({ KhuyenMai: 0, HinhThucThanhToan: "Tiền mặt" })

  // 1. Fetch danh sách khách hàng có phiếu chưa thanh toán theo ngày & search
  const fetchPendingCustomers = useCallback(async () => {
    setLoadingCustomers(true)
    try {
      const token = localStorage.getItem("token")
      const url = `http://localhost:5000/api/reception/invoices/pending-customers?date=${filterDate}&search=${encodeURIComponent(searchTerm)}`
      const res = await fetch(url, { headers: { "Authorization": `Bearer ${token}` } })
      const result = await res.json()
      if (result.success) setPendingCustomers(result.data)
    } catch (error) {
      console.error("Lỗi fetch khách hàng chờ:", error)
    } finally {
      setLoadingCustomers(false)
    }
  }, [filterDate, searchTerm])

  useEffect(() => {
    fetchPendingCustomers()
  }, [fetchPendingCustomers])

  // 2. Khi chọn 1 khách hàng từ danh sách, fetch tất cả phiếu chưa thanh toán của họ
  const handleSelectCustomer = async (customer) => {
    setSelectedCustomer(customer)
    setSelectedReceipts([]) // Reset chọn phiếu
    const token = localStorage.getItem("token")
    try {
      const res = await fetch(`http://localhost:5000/api/reception/customers/${customer.MaKhachHang}/unpaid-receipts`, {
        headers: { "Authorization": `Bearer ${token}` }
      })
      const result = await res.json()
      if (result.success) setUnpaidReceipts(result.data)
    } catch (error) {
      alert("Lỗi tải danh sách phiếu của khách hàng")
    }
  }

  // Tính toán tiền
  const subtotal = unpaidReceipts
      .filter(r => selectedReceipts.includes(r.MaPhieu))
      .reduce((sum, r) => sum + (r.TongTienDichVu || 0), 0)
  const total = subtotal - formData.KhuyenMai

  // Submit tạo hóa đơn
  const handleSubmitInvoice = async (e) => {
    e.preventDefault()
    if (selectedReceipts.length === 0) return alert("Vui lòng chọn phiếu!")

    setIsCreating(true)
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`http://localhost:5000/api/reception/invoices/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({
          maKhachHang: selectedCustomer.MaKhachHang,
          hinhThucThanhToan: formData.HinhThucThanhToan,
          giamGia: formData.KhuyenMai,
          listPhieu: selectedReceipts.map(id => ({ MaPhieu: id }))
        })
      })
      const result = await res.json()
      if (result.success) {
        alert("Lập hóa đơn thành công!")
        setSelectedCustomer(null)
        fetchPendingCustomers() // Reload danh sách chờ
        onSubmit?.()
      }
    } finally { setIsCreating(false) }
  }

  return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* CỘT TRÁI: TÌM KIẾM KHÁCH HÀNG ĐANG CHỜ */}
        <div className="lg:col-span-1 space-y-4 bg-card p-4 rounded-lg border border-border shadow-sm">
          <h3 className="font-bold text-lg">Khách chờ thanh toán</h3>

          <div className="space-y-2">
            <label className="text-xs text-muted-foreground uppercase">Chọn ngày lập phiếu</label>
            <input
                type="date"
                value={filterDate}
                onChange={e => setFilterDate(e.target.value)}
                className="w-full p-2 border rounded bg-background text-sm"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs text-muted-foreground uppercase">Tìm nhanh (Tên/SĐT)</label>
            <input
                type="text"
                placeholder="Gõ để tìm..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full p-2 border rounded bg-background text-sm"
            />
          </div>

          <div className="max-h-[400px] overflow-y-auto space-y-2 border-t pt-2">
            {loadingCustomers ? <p className="text-center py-4">Đang tải...</p> :
                pendingCustomers.length === 0 ? <p className="text-center py-4 text-muted-foreground">Không có khách nào.</p> :
                    pendingCustomers.map(c => (
                        <div
                            key={c.MaKhachHang}
                            onClick={() => handleSelectCustomer(c)}
                            className={`p-3 rounded-lg border cursor-pointer transition ${selectedCustomer?.MaKhachHang === c.MaKhachHang ? 'bg-primary text-primary-foreground border-primary' : 'hover:bg-muted'}`}
                        >
                          <p className="font-bold">{c.HoTenKhachHang}</p>
                          <p className="text-xs opacity-80">{c.SoDienThoai}</p>
                        </div>
                    ))}
          </div>
        </div>

        {/* CỘT PHẢI: CHI TIẾT LẬP HÓA ĐƠN */}
        <div className="lg:col-span-2">
          {!selectedCustomer ? (
              <div className="h-full flex items-center justify-center border-2 border-dashed rounded-lg text-muted-foreground">
                Chọn một khách hàng bên trái để bắt đầu lập hóa đơn
              </div>
          ) : (
              <form onSubmit={handleSubmitInvoice} className="bg-card p-6 rounded-lg border border-border shadow-md space-y-6 animate-in fade-in duration-300">
                <div className="flex justify-between items-start border-b pb-4">
                  <div>
                    <h3 className="text-xl font-bold text-primary">{selectedCustomer.HoTenKhachHang}</h3>
                    <p className="text-sm text-muted-foreground">SĐT: {selectedCustomer.SoDienThoai} | Mã: {selectedCustomer.MaKhachHang}</p>
                  </div>
                  <button type="button" onClick={() => setSelectedCustomer(null)} className="text-muted-foreground">✕</button>
                </div>

                <div className="space-y-3">
                  <label className="font-semibold">Chọn các phiếu muốn thanh toán:</label>
                  <div className="grid grid-cols-1 gap-2">
                    {unpaidReceipts.map(r => (
                        <label key={r.MaPhieu} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer ${selectedReceipts.includes(r.MaPhieu) ? 'border-success bg-success/5' : ''}`}>
                          <input
                              type="checkbox"
                              checked={selectedReceipts.includes(r.MaPhieu)}
                              onChange={() => setSelectedReceipts(prev => prev.includes(r.MaPhieu) ? prev.filter(id => id !== r.MaPhieu) : [...prev, r.MaPhieu])}
                          />
                          <div className="flex-1">
                            <p className="font-medium">{r.LoaiDichVu}</p>
                            <p className="text-xs text-muted-foreground">{new Date(r.NgayLap).toLocaleDateString()} - ID: {r.MaPhieu}</p>
                          </div>
                          <p className="font-bold text-success">{formatCurrency(r.TongTienDichVu)}</p>
                        </label>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-muted p-4 rounded-lg">
                  <div>
                    <label className="text-xs font-bold uppercase">Giảm giá (VNĐ)</label>
                    <input type="number" value={formData.KhuyenMai} onChange={e => setFormData({...formData, KhuyenMai: Number(e.target.value)})} className="w-full p-2 rounded border mt-1"/>
                  </div>
                  <div>
                    <label className="text-xs font-bold uppercase">Hình thức</label>
                    <select className="w-full p-2 rounded border mt-1 bg-background">
                      <option>Tiền mặt</option>
                      <option>Chuyển khoản</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-between items-center p-4 bg-primary text-primary-foreground rounded-lg">
                  <span className="text-lg font-medium">Tổng thanh toán:</span>
                  <span className="text-2xl font-bold">{formatCurrency(total)}</span>
                </div>

                <button
                    type="submit"
                    disabled={selectedReceipts.length === 0 || isCreating}
                    className="w-full py-4 bg-success hover:bg-green-600 text-white rounded-xl font-bold text-lg shadow-lg disabled:opacity-50 transition-all"
                >
                  {isCreating ? "ĐANG XỬ LÝ..." : "XÁC NHẬN & IN HÓA ĐƠN"}
                </button>
              </form>
          )}
        </div>
      </div>
  )
}