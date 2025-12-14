"use client"
import { useState } from "react"
import Layout from "@/components/layout/Layout"
import TabsNavigation from "@/components/common/TabsNavigation"
import BranchStats from "@/components/manager/BranchStats"
import StaffManagement from "@/components/manager/StaffManagement"
import RevenueDashboard from "@/components/manager/RevenueDashboard"
import MembershipTierUpdate from "@/components/manager/MembershipTierUpdate"
import DiscountVoucherGift from "@/components/manager/DiscountVoucherGift"
import CreateDiscountVoucher from "@/components/manager/CreateDiscountVoucher"

export default function ManagerDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("stats")
  const [showCreateVoucher, setShowCreateVoucher] = useState(false)

  const tabs = [
    { id: "stats", label: "Thống kê", icon: "📊" },
    { id: "membershipTier", label: "Hạng hội viên", icon: "🏆" },
    { id: "vouchers", label: "Phiếu giảm giá", icon: "🎁" },
    { id: "staff", label: "Nhân viên", icon: "👨‍💼" },
    { id: "revenue", label: "Doanh thu", icon: "💵" },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "stats":
        return <BranchStats branchId={user.ID_ChiNhanh} />
      case "membershipTier":
        return <MembershipTierUpdate branchId={user.ID_ChiNhanh} />
      case "vouchers":
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-foreground">Quản lý phiếu giảm giá</h2>
              <button
                onClick={() => setShowCreateVoucher(true)}
                className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition"
              >
                + Tạo phiếu giảm giá
              </button>
            </div>
            {showCreateVoucher && (
              <CreateDiscountVoucher branchId={user.ID_ChiNhanh} onClose={() => setShowCreateVoucher(false)} />
            )}
            <DiscountVoucherGift branchId={user.ID_ChiNhanh} />
          </div>
        )
      case "staff":
        return <StaffManagement branchId={user.ID_ChiNhanh} />
      case "revenue":
        return <RevenueDashboard branchId={user.ID_ChiNhanh} />
      default:
        return null
    }
  }

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Xin chào, {user.HoTen}</h1>
          <p className="text-muted-foreground">Quản lý chi nhánh và nhân viên</p>
        </div>

        <TabsNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        {renderContent()}
      </div>
    </Layout>
  )
}
