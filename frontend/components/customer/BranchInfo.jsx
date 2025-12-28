"use client"
import { useState, useEffect } from "react"

export default function BranchInfo() {
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(true)
  const [expandedBranch, setExpandedBranch] = useState(null)

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/branches", {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        })
        const json = await res.json()
        if (json.success) {
          setBranches(json.data)
        }
      } catch (err) {
        console.error("Lỗi khi tải danh sách chi nhánh:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchBranches()
  }, [])

  // Format time - backend now returns as 'HH:mm' string
  const formatTime = (timeValue) => {
    return timeValue || '--:--'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        <span className="ml-3 text-muted-foreground">Đang tải danh sách chi nhánh...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Thông tin chi nhánh</h2>

      <p className="text-sm text-muted-foreground">
        Tổng cộng <span className="font-semibold">{branches.length}</span> chi nhánh
      </p>

      <div className="space-y-3">
        {branches.length === 0 ? (
          <p className="text-muted-foreground text-center py-4 bg-muted rounded-lg">Không có chi nhánh nào</p>
        ) : (
          branches.map((branch) => (
            <div key={branch.MaChiNhanh} className="bg-card border border-border rounded-lg p-4 shadow-sm">
              <button
                onClick={() => setExpandedBranch(expandedBranch === branch.MaChiNhanh ? null : branch.MaChiNhanh)}
                className="w-full text-left flex justify-between items-center hover:opacity-80 transition"
              >
                <div>
                  <p className="font-semibold text-foreground text-lg">{branch.TenChiNhanh}</p>
                  <p className="text-sm text-muted-foreground">{branch.DiaChi}</p>
                </div>
                <span className="text-muted-foreground text-xl">
                  {expandedBranch === branch.MaChiNhanh ? "−" : "+"}
                </span>
              </button>

              {expandedBranch === branch.MaChiNhanh && (
                <div className="mt-4 pt-4 border-t border-border space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase">Số điện thoại</p>
                      <p className="text-foreground font-medium">{branch.SoDienThoai || 'Chưa cập nhật'}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase">Địa chỉ</p>
                      <p className="text-foreground text-sm">{branch.DiaChi}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase">Giờ mở cửa</p>
                      <p className="text-foreground font-medium">{formatTime(branch.ThoiGianMo)}</p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground uppercase">Giờ đóng cửa</p>
                      <p className="text-foreground font-medium">{formatTime(branch.ThoiGianDong)}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}


