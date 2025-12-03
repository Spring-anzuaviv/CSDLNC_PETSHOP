"use client"
import { useState } from "react"
import { mockBranches } from "@/lib/mockData"

export default function BranchInfo() {
  const [expandedBranch, setExpandedBranch] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")

  const filteredBranches = mockBranches.filter(
    (branch) =>
      branch.TenChiNhanh.toLowerCase().includes(searchTerm.toLowerCase()) ||
      branch.DiaChi.toLowerCase().includes(searchTerm.toLowerCase()) ||
      branch.SoDienThoai.includes(searchTerm),
  )

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground">Thông tin chi nhánh</h2>

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Tìm chi nhánh theo tên, địa chỉ hoặc số điện thoại..."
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

      <div className="space-y-3">
        {filteredBranches.length === 0 ? (
          <p className="text-muted-foreground text-center py-4 bg-muted rounded-lg">Không tìm thấy chi nhánh nào</p>
        ) : (
          <>
            <p className="text-xs text-muted-foreground">
              Tìm thấy <span className="font-semibold">{filteredBranches.length}</span> chi nhánh
            </p>
            {filteredBranches.map((branch) => (
              <div key={branch.ID_ChiNhanh} className="bg-card border border-border rounded-lg p-4 shadow-sm">
                <button
                  onClick={() => setExpandedBranch(expandedBranch === branch.ID_ChiNhanh ? null : branch.ID_ChiNhanh)}
                  className="w-full text-left flex justify-between items-center hover:opacity-80 transition"
                >
                  <div>
                    <p className="font-semibold text-foreground text-lg">{branch.TenChiNhanh}</p>
                    <p className="text-sm text-muted-foreground">{branch.DiaChi}</p>
                  </div>
                  <span className="text-muted-foreground text-xl">
                    {expandedBranch === branch.ID_ChiNhanh ? "−" : "+"}
                  </span>
                </button>

                {expandedBranch === branch.ID_ChiNhanh && (
                  <div className="mt-4 pt-4 border-t border-border space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase">Số điện thoại</p>
                        <p className="text-foreground font-medium">{branch.SoDienThoai}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase">Địa chỉ</p>
                        <p className="text-foreground text-sm">{branch.DiaChi}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase">Giờ mở cửa</p>
                        <p className="text-foreground font-medium">{branch.ThoiGianMo}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground uppercase">Giờ đóng cửa</p>
                        <p className="text-foreground font-medium">{branch.ThoiGianDong}</p>
                      </div>
                    </div>
                    <button className="w-full py-2 rounded-lg bg-primary text-white hover:opacity-90 transition text-sm font-medium">
                      Đặt lịch tại chi nhánh này
                    </button>
                  </div>
                )}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}
