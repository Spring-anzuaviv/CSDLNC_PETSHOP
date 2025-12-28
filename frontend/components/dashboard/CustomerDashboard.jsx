"use client"
import { useState, useEffect } from "react"
import Layout from "@/components/layout/Layout"
import TabsNavigation from "@/components/common/TabsNavigation"
import PetsList from "@/components/customer/PetsList"
import BookAppointment from "@/components/customer/BookAppointment"
import InvoiceHistory from "@/components/customer/InvoiceHistory"
import ProductList from "@/components/customer/ProductList"
import Reviews from "@/components/customer/Reviews"
import MembershipInfo from "@/components/customer/MembershipInfo"
import ReceiptDetail from "@/components/customer/ReceiptDetail"
import RegisteredVaccinePackages from "@/components/customer/RegisteredVaccinePackages"
import BranchInfo from "@/components/customer/BranchInfo"
import VaccinePackageRegistration from "@/components/customer/VaccinePackageRegistration"
import PersonalInfoUpdate from "@/components/customer/PersonalInfoUpdate"

// Overview Stats Component
function OverviewStats({ customerId }) {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/customers/${customerId}/dashboard-stats`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        })
        const json = await res.json()
        if (json.success) {
          setStats(json.data)
        }
      } catch (err) {
        console.error("Lỗi tải thống kê:", err)
      } finally {
        setLoading(false)
      }
    }
    if (customerId) fetchStats()
  }, [customerId])

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-muted rounded-xl p-6 shadow-md animate-pulse">
            <div className="h-4 bg-border rounded w-24 mb-2"></div>
            <div className="h-10 bg-border rounded w-16 mt-2"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-primary text-white rounded-xl p-6 shadow-md">
        <h3 className="text-sm font-medium opacity-90">Thú cưng của bạn</h3>
        <p className="text-4xl font-bold mt-2">{stats?.soThuCung || 0}</p>
      </div>
      <div className="bg-accent text-white rounded-xl p-6 shadow-md">
        <h3 className="text-sm font-medium opacity-90">Lịch hẹn sắp tới</h3>
        <p className="text-4xl font-bold mt-2">{stats?.lichHenSapToi || 0}</p>
        <p className="text-xs opacity-70 mt-1">(Đã xác nhận)</p>
      </div>
      <div className="bg-success text-white rounded-xl p-6 shadow-md">
        <h3 className="text-sm font-medium opacity-90">Điểm loyalty</h3>
        <p className="text-4xl font-bold mt-2">{stats?.diemLoyalty || 0}</p>
        <p className="text-xs opacity-70 mt-1">Hạng: {stats?.capHoiVien || 'Chưa có'}</p>
      </div>
    </div>
  )
}

export default function CustomerDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("overview")
  const customerId = user?.MaKhachHang || user?.customerId

  const tabs = [
    { id: "overview", label: "Tổng quan", icon: "" },
    { id: "profile", label: "Hồ sơ", icon: "" },
    { id: "pets", label: "Thú cưng", icon: "" },
    { id: "appointments", label: "Lịch khám", icon: "" },
    { id: "vaccinePackages", label: "Gói tiêm", icon: "" },
    { id: "invoices", label: "Hóa đơn", icon: "" },
    { id: "receipts", label: "Phiếu chi tiết", icon: "" },
    { id: "loyalty", label: "Hội viên", icon: "" },
    { id: "products", label: "Sản phẩm", icon: "" },
    { id: "branches", label: "Chi nhánh", icon: "" },
    { id: "reviews", label: "Đánh giá", icon: "" },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "overview":
        return <OverviewStats customerId={customerId} />
      case "profile":
        return <PersonalInfoUpdate user={user} />
      case "pets":
        return <PetsList />
      case "appointments":
        return <BookAppointment />
      case "vaccinePackages":
        return (
          <div className="space-y-6">
            <VaccinePackageRegistration customerId={customerId} />
          </div>
        )
      case "invoices":
        return <InvoiceHistory customerId={customerId} />
      case "receipts":
        return <ReceiptDetail />
      case "loyalty":
        return (
          <div className="space-y-6">
            <MembershipInfo customerId={customerId} />
          </div>
        )
      case "products":
        return <ProductList customerId={customerId} />
      case "branches":
        return <BranchInfo />
      case "reviews":
        return <Reviews customerId={customerId} />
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
