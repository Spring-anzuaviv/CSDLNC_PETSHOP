"use client";
import { useState } from "react";
import Layout from "@/components/layout/Layout";
import TabsNavigation from "@/components/common/TabsNavigation";
import BranchStats from "@/components/manager/BranchStats";
import StaffManagement from "@/components/manager/StaffManagement";
import RevenueDashboard from "@/components/manager/RevenueDashboard";
import MembershipTierUpdate from "@/components/manager/MembershipTierUpdate";
import DiscountVoucherGift from "@/components/manager/DiscountVoucherGift";

export default function ManagerDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("stats");
  const [showCreateVoucher, setShowCreateVoucher] = useState(false);

  const tabs = [
    { id: "stats", label: "Thống kê", icon: "📊" },
    { id: "staff", label: "Nhân viên", icon: "👨‍💼" },
    { id: "revenue", label: "Doanh thu", icon: "💵" },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case "stats":
        return <BranchStats branchId={user.MaChiNhanh} />;
      case "staff":
        return <StaffManagement branchId={user.MaChiNhanh} />;
      case "revenue":
        return <RevenueDashboard branchId={user.MaChiNhanh} />;
      default:
        return null;
    }
  };

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Xin chào, {user.HoTen}
          </h1>
          <p className="text-muted-foreground">
            Quản lý chi nhánh và nhân viên
          </p>
        </div>

        <TabsNavigation
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
        {renderContent()}
      </div>
    </Layout>
  );
}
