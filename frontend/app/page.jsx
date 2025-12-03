"use client"
import { useState } from "react"
import LoginPage from "@/components/auth/LoginPage"
import CustomerDashboard from "@/components/dashboard/CustomerDashboard"
import ReceptionistDashboard from "@/components/dashboard/ReceptionistDashboard"
import VeterinarianDashboard from "@/components/dashboard/VeterinarianDashboard"
import ManagerDashboard from "@/components/dashboard/ManagerDashboard"
import DirectorDashboard from "@/components/dashboard/DirectorDashboard"

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)

  const handleLogin = (user) => {
    setCurrentUser(user)
    setIsLoggedIn(true)
    console.log("[App] User logged in:", user)
  }

  const handleLogout = () => {
    setCurrentUser(null)
    setIsLoggedIn(false)
    console.log("[App] User logged out")
  }

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />
  }

  // Render dashboard based on user role
  const renderDashboard = () => {
    switch (currentUser.role) {
      case "customer":
        return <CustomerDashboard user={currentUser} onLogout={handleLogout} />
      case "receptionist":
        return <ReceptionistDashboard user={currentUser} onLogout={handleLogout} />
      case "veterinarian":
        return <VeterinarianDashboard user={currentUser} onLogout={handleLogout} />
      case "manager":
        return <ManagerDashboard user={currentUser} onLogout={handleLogout} />
      case "director":
        return <DirectorDashboard user={currentUser} onLogout={handleLogout} />
      default:
        return <div>Vai trò không được nhận diện</div>
    }
  }

  return renderDashboard()
}
