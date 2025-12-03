"use client"
import { useState } from "react"
import Layout from "@/components/layout/Layout"
import TabsNavigation from "@/components/common/TabsNavigation"
import PetsList from "@/components/customer/PetsList"
import BookAppointment from "@/components/customer/BookAppointment"
import InvoiceHistory from "@/components/customer/InvoiceHistory"
import LoyaltyCard from "@/components/customer/LoyaltyCard"
import ProductsWithBranchInventory from "@/components/customer/ProductsWithBranchInventory"
import ReviewByReceipt from "@/components/customer/ReviewByReceipt"
import MembershipRegistration from "@/components/customer/MembershipRegistration"
import ExamReceiptDetail from "@/components/customer/ExamReceiptDetail"
import RegisteredVaccinePackages from "@/components/customer/RegisteredVaccinePackages"
import VaccinePackageDetails from "@/components/customer/VaccinePackageDetails"
import BranchInfo from "@/components/customer/BranchInfo"
import VaccinePackageRegistration from "@/components/customer/VaccinePackageRegistration"
import PersonalInfoUpdate from "@/components/customer/PersonalInfoUpdate"

export default function CustomerDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview")

  const tabs = [
    { id: "overview", label: "Tổng quan", icon: "📊" },
    { id: "profile", label: "Hồ sơ", icon: "👤" },
    { id: "pets", label: "Thú cưng", icon: "🐾" },
    { id: "appointments", label: "Lịch khám", icon: "📅" },
    { id: "vaccinePackages", label: "Gói tiêm", icon: "💉" },
    { id: "invoices", label: "Hóa đơn", icon: "💰" },
    { id: "receipts", label: "Phiếu chi tiết", icon: "📋" },
    { id: "loyalty", label: "Hội viên", icon: "⭐" },
    { id: "products", label: "Sản phẩm", icon: "🛍️" },
    { id: "branches", label: "Chi nhánh", icon: "🏢" },
    { id: "reviews", label: "Đánh giá", icon: "💬" },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-primary text-white rounded-xl p-6 shadow-md">
              <h3 className="text-sm font-medium opacity-90">Thú cưng của bạn</h3>
              <p className="text-4xl font-bold mt-2">2</p>
            </div>
            <div className="bg-accent text-white rounded-xl p-6 shadow-md">
              <h3 className="text-sm font-medium opacity-90">Lịch hẹn sắp tới</h3>
              <p className="text-4xl font-bold mt-2">1</p>
            </div>
            <div className="bg-success text-white rounded-xl p-6 shadow-md">
              <h3 className="text-sm font-medium opacity-90">Điểm loyalty</h3>
              <p className="text-4xl font-bold mt-2">150</p>
            </div>
          </div>
        )
      case "profile":
        return <PersonalInfoUpdate user={user} />
      case "pets":
        return <PetsList />
      case "appointments":
        return <BookAppointment />
      case "vaccinePackages":
        return (
          <div className="space-y-6">
            <VaccinePackageRegistration />
            <RegisteredVaccinePackages />
            <VaccinePackageDetails />
          </div>
        )
      case "invoices":
        return <InvoiceHistory />
      case "receipts":
        return <ExamReceiptDetail />
      case "loyalty":
        return (
          <div className="space-y-6">
            <MembershipRegistration user={user} />
            <LoyaltyCard />
          </div>
        )
      case "products":
        return <ProductsWithBranchInventory />
      case "branches":
        return <BranchInfo />
      case "reviews":
        return <ReviewByReceipt />
      default:
        return null
    }
  }

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Xin chào, {user.HoTen}!</h1>
          <p className="text-muted-foreground">Chào mừng bạn đến với hệ thống quản lý phòng khám thú cưng</p>
        </div>

        <TabsNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        {renderContent()}
      </div>
    </Layout>
  )
}
