"use client"
import { useState } from "react"
import Layout from "@/components/layout/Layout"
import TabsNavigation from "@/components/common/TabsNavigation"
import AppointmentManagement from "@/components/receptionist/AppointmentManagement"
import CustomerLookup from "@/components/receptionist/CustomerLookup"
import VaccinationManagement from "@/components/receptionist/VaccinationManagement"
import ProductManagement from "@/components/receptionist/ProductManagement"
import MedicineManagement from "@/components/receptionist/MedicineManagement"
import InvoiceCreateAdvanced from "@/components/receptionist/InvoiceCreateAdvanced"
import VaccinationReceiptForm from "@/components/receptionist/VaccinationReceiptForm"
import PurchaseReceiptForm from "@/components/receptionist/PurchaseReceiptForm"
import LoyaltyPointsManagement from "@/components/receptionist/LoyaltyPointsManagement"

export default function ReceptionistDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("appointments")

  const tabs = [
    { id: "appointments", label: "Lịch hẹn", icon: "📅" },
    { id: "customers", label: "Tra cứu khách", icon: "👥" },
    { id: "vaccineReceipt", label: "Phiếu tiêm", icon: "💉" },
    { id: "purchaseReceipt", label: "Phiếu mua hàng", icon: "📦" },
    { id: "invoices", label: "Hóa đơn", icon: "📋" },
    { id: "loyalty", label: "Điểm loyalty", icon: "⭐" },
    { id: "vaccination", label: "Vắc xin", icon: "🛍️" },
    { id: "product", label: "Sản phẩm", icon: "️🛍️"},
    { id: "medicine", label: "Thuốc", icon: "️🛍️"}
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "appointments":
        return <AppointmentManagement />
      case "customers":
        return <CustomerLookup />
      case "vaccineReceipt":
        return <VaccinationReceiptForm />
      case "purchaseReceipt":
        return <PurchaseReceiptForm />
      case "invoices":
        return <InvoiceCreateAdvanced />
      case "loyalty":
        return <LoyaltyPointsManagement />
      case "vaccination":
        return <VaccinationManagement />
      case "product":
        return <ProductManagement />
      case "medicine":
        return <MedicineManagement  />
      default:
        return null
    }
  }

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Xin chào, {user.HoTen}</h1>
          <p className="text-muted-foreground">Quản lý lịch hẹn và khách hàng</p>
        </div>

        <TabsNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        {renderContent()}
      </div>
    </Layout>
  )
}
