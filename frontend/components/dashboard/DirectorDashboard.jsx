"use client"
import { useState } from "react"
import Layout from "@/components/layout/Layout"
import TabsNavigation from "@/components/common/TabsNavigation"
import SystemStats from "@/components/director/SystemStats"
import PricingManagement from "@/components/director/PricingManagement"
import SystemAnalytics from "@/components/director/SystemAnalytics"
import RevenueByPeriod from "@/components/director/RevenueByPeriod"
import StaffTransferManagement from "@/components/director/StaffTransferManagement"
import MembershipTierUpdate from "@/components/manager/MembershipTierUpdate"
import DiscountVoucherGift from "@/components/manager/DiscountVoucherGift"

export default function DirectorDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("stats")

  const tabs = [
    { id: "stats", label: "Thống kê hệ thống", icon: "📈" },
    { id: "revenue", label: "Doanh thu", icon: "💰" },
    // { id: "pricing", label: "Quản lý giá", icon: "💵" },
    { id: "staffTransfer", label: "Điều động nhân viên", icon: "🔄" },
    { id: "analytics", label: "Phân tích", icon: "📊" },
    { id: "membershipTier", label: "Hạng hội viên", icon: "🏆" },
    { id: "vouchers", label: "Phiếu giảm giá", icon: "🎁" },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "stats":
        return <SystemStats />
      case "revenue":
        return <RevenueByPeriod />
      // case "pricing":
      //   return <PricingManagement />
      case "staffTransfer":
        return <StaffTransferManagement />
      case "analytics":
        return <SystemAnalytics />
      case "membershipTier":
        return <MembershipTierUpdate/>;
      case "vouchers":
              return (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-foreground">
                      Quản lý phiếu giảm giá
                    </h2>
                  </div>
                  <DiscountVoucherGift />
                </div>
              );
      default:
        return null
    }
  }

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Xin chào, {user.HoTen}</h1>
          <p className="text-muted-foreground">Quản lý hệ thống toàn công ty</p>
        </div>

        <TabsNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        {renderContent()}
      </div>
    </Layout>
  )
}
