"use client"
import { useState } from "react"
import {
  mockInvoiceReceiptDetails,
  mockExamReceiptDetails,
  mockVaccinationReceiptDetails,
  mockPurchaseReceiptDetails,
} from "@/lib/mockData"

export default function InvoiceDetail({ invoiceId }) {
  const [expandedReceipt, setExpandedReceipt] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")

  const receiptDetails = mockInvoiceReceiptDetails.filter((r) => r.ID_HoaDon === invoiceId)

  const filteredReceiptDetails = receiptDetails.filter(
    (r) => r.LoaiPhieu.toLowerCase().includes(searchTerm.toLowerCase()) || r.ID_Phieu.toString().includes(searchTerm),
  )

  const getReceiptData = (receipt) => {
    if (receipt.LoaiPhieu === "Phiếu khám") {
      return mockExamReceiptDetails.find((r) => r.ID_Phieu === receipt.ID_Phieu)
    } else if (receipt.LoaiPhieu === "Phiếu tiêm phòng") {
      return mockVaccinationReceiptDetails.find((r) => r.ID_Phieu === receipt.ID_Phieu)
    } else if (receipt.LoaiPhieu === "Phiếu mua hàng") {
      return mockPurchaseReceiptDetails.find((r) => r.ID_Phieu === receipt.ID_Phieu)
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground mb-4">
        Hóa đơn gồm <span className="font-semibold text-foreground">{receiptDetails.length}</span> phiếu
      </p>

      {receiptDetails.length > 0 && (
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            placeholder="Tìm phiếu theo loại hoặc ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1 px-4 py-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="px-4 py-2 rounded-lg bg-muted text-foreground hover:bg-border transition text-sm font-medium"
            >
              Xóa
            </button>
          )}
        </div>
      )}

      {filteredReceiptDetails.length === 0 ? (
        <p className="text-muted-foreground text-center py-4">Không tìm thấy phiếu nào</p>
      ) : (
        filteredReceiptDetails.map((receipt) => {
          const data = getReceiptData(receipt)
          return (
            <div key={receipt.ID_Phieu} className="border border-border rounded-lg p-4 bg-card shadow-sm">
              <button
                onClick={() => setExpandedReceipt(expandedReceipt === receipt.ID_Phieu ? null : receipt.ID_Phieu)}
                className="w-full text-left flex justify-between items-center hover:opacity-80 transition"
              >
                <div>
                  <p className="font-semibold text-foreground">{receipt.LoaiPhieu}</p>
                  <p className="text-sm text-muted-foreground">ID Phiếu: {receipt.ID_Phieu}</p>
                </div>
                <p className="font-bold text-success">{(receipt.GiaTriPhieu || 0).toLocaleString()} VNĐ</p>
              </button>

              {expandedReceipt === receipt.ID_Phieu && data && (
                <div className="mt-4 pt-4 border-t border-border space-y-2">
                  <p>
                    <span className="font-medium text-foreground">Ngày lập:</span>{" "}
                    <span className="text-muted-foreground">{data.NgayLap}</span>
                  </p>
                  <p>
                    <span className="font-medium text-foreground">Chi nhánh:</span>{" "}
                    <span className="text-muted-foreground">Chi nhánh {data.ID_ChiNhanh}</span>
                  </p>
                  <p>
                    <span className="font-medium text-foreground">Thú cưng:</span>{" "}
                    <span className="text-muted-foreground">Thú cưng #{data.ID_ThuCung}</span>
                  </p>
                  <p>
                    <span className="font-medium text-foreground">Trạng thái:</span>{" "}
                    <span className="px-2 py-1 rounded text-sm bg-blue-100 text-blue-800">{data.TrangThaiPhieu}</span>
                  </p>
                  {data.ChiTietTiem && (
                    <div className="mt-2">
                      <p className="font-medium text-foreground mb-2">Chi tiết tiêm phòng:</p>
                      {data.ChiTietTiem.map((tiem, idx) => (
                        <div key={idx} className="text-sm bg-muted p-2 rounded">
                          <p>
                            Vắc xin #{tiem.ID_VacXin}, Liều: {tiem.LieuLuong}
                          </p>
                          <p>
                            Ngày tiêm: {tiem.NgayTiem}, Trạng thái:{" "}
                            <span className="text-success font-medium">{tiem.TrangThai}</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                  {data.ChiTietSanPham && (
                    <div className="mt-2">
                      <p className="font-medium text-foreground mb-2">Chi tiết sản phẩm:</p>
                      {data.ChiTietSanPham.map((sp, idx) => (
                        <div key={idx} className="text-sm bg-muted p-2 rounded">
                          <p>
                            {sp.TenSanPham} x{sp.SoLuong}
                          </p>
                          <p>
                            Giá: {sp.Gia.toLocaleString()} VNĐ = {sp.ThanhTien.toLocaleString()} VNĐ
                          </p>
                        </div>
                      ))}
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
