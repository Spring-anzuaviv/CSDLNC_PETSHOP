"use client"
import { useState } from "react"
import {
  mockInvoiceReceiptDetails,
  mockEmployees,
  mockExamReceiptDetails,
  mockVaccinationReceiptDetails,
} from "@/lib/mockData"

export default function ReviewByReceipt({ customerId }) {
  const [selectedReceipt, setSelectedReceipt] = useState(null)
  const [staffReviews, setStaffReviews] = useState({})
  const [receiptFormData, setReceiptFormData] = useState({
    DiemChatLuong: 5,
    MucDoHaiLong: 5,
    BinhLuan: "",
  })
  const [submitted, setSubmitted] = useState(false)

  const receipts = mockInvoiceReceiptDetails.filter((r) => r.ID_KhachHang === customerId)

  const getStaffInfo = (receipt) => {
    const staff = []

    // Get receipt-specific details to find related staff
    let receiptData = null
    if (receipt.LoaiPhieu === "Phiếu khám") {
      receiptData = mockExamReceiptDetails.find((r) => r.ID_Phieu === receipt.ID_Phieu)
    } else if (receipt.LoaiPhieu === "Phiếu tiêm phòng") {
      receiptData = mockVaccinationReceiptDetails.find((r) => r.ID_Phieu === receipt.ID_Phieu)
    }

    // Get receptionist info if available
    if (receipt.ID_NhanVienTiepTan || (receiptData && receiptData.ID_NhanVienTiepTan)) {
      const staffId = receipt.ID_NhanVienTiepTan || receiptData?.ID_NhanVienTiepTan
      const receptionist = mockEmployees.find((e) => e.ID_NhanVien === staffId)
      if (receptionist) staff.push({ name: receptionist.HoTen, role: "Tiếp tân", id: staffId })
    }

    // Get doctor info for exam receipts
    if (receipt.LoaiPhieu === "Phiếu khám" && receiptData?.ID_NhanVienBacSi) {
      const doctor = mockEmployees.find((e) => e.ID_NhanVien === receiptData.ID_NhanVienBacSi)
      if (doctor) staff.push({ name: doctor.HoTen, role: "Bác sĩ", id: receiptData.ID_NhanVienBacSi })
    }

    // Get doctor info for vaccination receipts
    if (receipt.LoaiPhieu === "Phiếu tiêm phòng" && receiptData?.ID_NhanVienBacSi) {
      const doctor = mockEmployees.find((e) => e.ID_NhanVien === receiptData.ID_NhanVienBacSi)
      if (doctor) staff.push({ name: doctor.HoTen, role: "Bác sĩ", id: receiptData.ID_NhanVienBacSi })
    }

    return staff.length > 0 ? staff : [{ name: "Nhân viên", role: "Không xác định", id: null }]
  }

  const handleStaffReviewChange = (receiptId, staffId, field, value) => {
    const key = `${receiptId}-${staffId}`
    setStaffReviews({
      ...staffReviews,
      [key]: {
        ...staffReviews[key],
        [field]: value,
      },
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const selectedReceiptData = mockInvoiceReceiptDetails.find((r) => r.ID_Phieu === selectedReceipt)
    const staffInfo = getStaffInfo(selectedReceiptData)

    const staffReviewsData = staffInfo
      .filter((s) => s.id)
      .map((s) => {
        const key = `${selectedReceipt}-${s.id}`
        return {
          ID_NhanVien: s.id,
          DiemDanhGia: staffReviews[key]?.DiemDanhGia || 5,
          NhanXet: staffReviews[key]?.NhanXet || "",
        }
      })

    console.log("[Customer] Submitting review:", {
      receiptId: selectedReceipt,
      receiptType: selectedReceiptData?.LoaiPhieu,
      receiptReview: receiptFormData,
      staffReviews: staffReviewsData,
    })
    setSubmitted(true)
    setTimeout(() => {
      setReceiptFormData({ DiemChatLuong: 5, MucDoHaiLong: 5, BinhLuan: "" })
      setStaffReviews({})
      setSelectedReceipt(null)
      setSubmitted(false)
    }, 2000)
  }

  return (
    <div className="space-y-4">
      {receipts.length === 0 ? (
        <p className="text-muted-foreground">Không có phiếu để đánh giá</p>
      ) : (
        <>
          {receipts.map((receipt) => {
            const staffInfo = getStaffInfo(receipt)

            return (
              <div
                key={receipt.ID_Phieu}
                className="border-l-4 border-l-primary border border-border rounded-lg p-4 bg-card shadow-md"
              >
                <p className="font-semibold text-foreground">{receipt.LoaiPhieu}</p>
                <p className="text-sm text-muted-foreground mb-3">Ngày: {receipt.NgayLap}</p>

                <div className="mb-3 p-2 bg-muted rounded">
                  <p className="text-sm font-medium text-foreground mb-2">Nhân viên liên quan:</p>
                  <div className="space-y-1">
                    {staffInfo.map((staff, idx) => (
                      <p key={idx} className="text-sm text-muted-foreground">
                        <span className="font-medium">{staff.role}:</span> {staff.name}
                      </p>
                    ))}
                  </div>
                </div>

                {selectedReceipt === receipt.ID_Phieu ? (
                  <form onSubmit={handleSubmit} className="mt-4 space-y-4 bg-muted p-4 rounded">
                    <div className="border-b border-border pb-4">
                      <h4 className="font-semibold text-foreground mb-3">Đánh giá phiếu dịch vụ</h4>

                      <div>
                        <label className="text-sm font-medium text-foreground">Chất lượng dịch vụ (1-5 sao)</label>
                        <div className="flex gap-2 mt-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReceiptFormData({ ...receiptFormData, DiemChatLuong: star })}
                              className="text-2xl transition hover:scale-110"
                            >
                              {star <= receiptFormData.DiemChatLuong ? "⭐" : "☆"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3">
                        <label className="text-sm font-medium text-foreground">Mức độ hài lòng (1-5 sao)</label>
                        <div className="flex gap-2 mt-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setReceiptFormData({ ...receiptFormData, MucDoHaiLong: star })}
                              className="text-2xl transition hover:scale-110"
                            >
                              {star <= receiptFormData.MucDoHaiLong ? "⭐" : "☆"}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="mt-3">
                        <label className="text-sm font-medium text-foreground">Bình luận chung</label>
                        <textarea
                          value={receiptFormData.BinhLuan}
                          onChange={(e) => setReceiptFormData({ ...receiptFormData, BinhLuan: e.target.value })}
                          className="w-full px-4 py-2 border border-border rounded-lg mt-1 bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                          rows="3"
                          placeholder="Chia sẻ trải nghiệm chung về dịch vụ..."
                        />
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-foreground mb-3">Đánh giá nhân viên</h4>
                      <div className="space-y-4">
                        {staffInfo.map((staff, idx) => {
                          const key = `${receipt.ID_Phieu}-${staff.id}`
                          return (
                            <div key={idx} className="border border-border rounded p-3 bg-background">
                              <p className="font-medium text-foreground mb-2">
                                {staff.role}: {staff.name}
                              </p>
                              <div className="space-y-2">
                                <div>
                                  <label className="text-xs font-medium text-muted-foreground">
                                    Điểm đánh giá (1-5)
                                  </label>
                                  <div className="flex gap-1 mt-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <button
                                        key={star}
                                        type="button"
                                        onClick={() =>
                                          handleStaffReviewChange(receipt.ID_Phieu, staff.id, "DiemDanhGia", star)
                                        }
                                        className="text-lg transition hover:scale-110"
                                      >
                                        {star <= (staffReviews[key]?.DiemDanhGia || 5) ? "⭐" : "☆"}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                                <div>
                                  <label className="text-xs font-medium text-muted-foreground">Nhận xét</label>
                                  <textarea
                                    value={staffReviews[key]?.NhanXet || ""}
                                    onChange={(e) =>
                                      handleStaffReviewChange(receipt.ID_Phieu, staff.id, "NhanXet", e.target.value)
                                    }
                                    className="w-full px-2 py-1 border border-border rounded mt-1 bg-card text-foreground text-xs focus:outline-none focus:ring-1 focus:ring-primary"
                                    rows="2"
                                    placeholder="Nhận xét về nhân viên..."
                                  />
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-border">
                      <button
                        type="submit"
                        className="flex-1 py-2 rounded-lg text-white font-medium transition bg-success hover:bg-green-600"
                      >
                        {submitted ? "Đã gửi!" : "Gửi đánh giá"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedReceipt(null)}
                        className="flex-1 py-2 rounded-lg border border-border text-foreground hover:bg-muted transition"
                      >
                        Hủy
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setSelectedReceipt(receipt.ID_Phieu)}
                    className="mt-2 text-sm py-2 px-3 rounded bg-muted text-primary hover:bg-primary hover:text-white transition font-medium"
                  >
                    Gửi đánh giá
                  </button>
                )}
              </div>
            )
          })}
        </>
      )}
    </div>
  )
}
