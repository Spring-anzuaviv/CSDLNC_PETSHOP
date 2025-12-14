"use client"
import { useState } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"
import { mockReviews } from "@/lib/mockData"

export default function Reviews() {
  const [showForm, setShowForm] = useState(false)
  const [reviews, setReviews] = useState(mockReviews)
  const [formData, setFormData] = useState({
    DiemChatLuongDichVu: "5",
    MucDoHaiLongTongThe: "5",
    BinhLuan: "",
  })

  const handleSubmitReview = (e) => {
    e.preventDefault()
    console.log("[Customer] Submitting review:", formData)
    const newReview = {
      ID_DanhGia: reviews.length + 1,
      ...formData,
      DiemChatLuongDichVu: Number.parseInt(formData.DiemChatLuongDichVu),
      MucDoHaiLongTongThe: Number.parseInt(formData.MucDoHaiLongTongThe),
      ID_KhachHang: 1,
      ID_Phieu: 1,
    }
    setReviews([...reviews, newReview])
    setFormData({
      DiemChatLuongDichVu: "5",
      MucDoHaiLongTongThe: "5",
      BinhLuan: "",
    })
    setShowForm(false)
  }

  const columns = [
    { key: "DiemChatLuongDichVu", label: "Chất lượng dịch vụ", render: (v) => `⭐ ${v}/5` },
    { key: "MucDoHaiLongTongThe", label: "Hài lòng chung", render: (v) => `⭐ ${v}/5` },
    { key: "BinhLuan", label: "Bình luận" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-foreground">Đánh giá dịch vụ</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition"
        >
          {showForm ? "❌ Hủy" : "⭐ Gửi đánh giá"}
        </button>
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-xl font-semibold text-foreground mb-4">Gửi đánh giá</h3>
          <form onSubmit={handleSubmitReview} className="space-y-4">
            <FormField
              label="Chất lượng dịch vụ"
              name="DiemChatLuongDichVu"
              type="select"
              value={formData.DiemChatLuongDichVu}
              onChange={(e) => setFormData({ ...formData, DiemChatLuongDichVu: e.target.value })}
              options={[
                { value: "1", label: "⭐ 1 sao - Rất tệ" },
                { value: "2", label: "⭐⭐ 2 sao - Tệ" },
                { value: "3", label: "⭐⭐⭐ 3 sao - Bình thường" },
                { value: "4", label: "⭐⭐⭐⭐ 4 sao - Tốt" },
                { value: "5", label: "⭐⭐⭐⭐⭐ 5 sao - Rất tốt" },
              ]}
            />
            <FormField
              label="Mức độ hài lòng chung"
              name="MucDoHaiLongTongThe"
              type="select"
              value={formData.MucDoHaiLongTongThe}
              onChange={(e) => setFormData({ ...formData, MucDoHaiLongTongThe: e.target.value })}
              options={[
                { value: "1", label: "⭐ 1 sao - Rất tệ" },
                { value: "2", label: "⭐⭐ 2 sao - Tệ" },
                { value: "3", label: "⭐⭐⭐ 3 sao - Bình thường" },
                { value: "4", label: "⭐⭐⭐⭐ 4 sao - Tốt" },
                { value: "5", label: "⭐⭐⭐⭐⭐ 5 sao - Rất tốt" },
              ]}
            />
            <FormField
              label="Bình luận"
              name="BinhLuan"
              type="textarea"
              value={formData.BinhLuan}
              onChange={(e) => setFormData({ ...formData, BinhLuan: e.target.value })}
              placeholder="Chia sẻ trải nghiệm của bạn..."
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition"
              >
                Gửi đánh giá
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 py-2 bg-muted text-foreground rounded-lg hover:opacity-80 transition"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      <DataTable columns={columns} data={reviews} title="Đánh giá của bạn" searchable paginated />
    </div>
  )
}
