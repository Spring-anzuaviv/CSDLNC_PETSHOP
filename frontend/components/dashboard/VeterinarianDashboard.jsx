"use client"
import { useState } from "react"
import Layout from "@/components/layout/Layout"
import TabsNavigation from "@/components/common/TabsNavigation"
import ExamReports from "@/components/veterinarian/ExamReports"
import VaccineManagement from "@/components/veterinarian/VaccineManagement"
import PetMedicalHistory from "@/components/veterinarian/PetMedicalHistory"

export default function VeterinarianDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("exams")

  const tabs = [
    { id: "exams", label: "🏥 Phiếu khám", icon: "🏥" },
    { id: "vaccines", label: "💉 Tiêm phòng", icon: "💉" },
    { id: "history", label: "📋 Hồ sơ bệnh án", icon: "📋" },
  ]

  const renderContent = () => {
    switch (activeTab) {
      case "exams":
        return <ExamReports branchId={user.MaChiNhanh}/>
      case "vaccines":
        return <VaccineManagement branchId={user.MaChiNhanh}/>
      case "history":
        return <PetMedicalHistory />
      default:
        return null
    }
  }

  return (
    <Layout user={user} onLogout={onLogout}>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Xin chào, {user.HoTen}</h1>
          <p className="text-muted-foreground">Quản lý khám bệnh và tiêm chủng</p>
        </div>

        <TabsNavigation tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        {renderContent()}
      </div>
    </Layout>
  )
}
