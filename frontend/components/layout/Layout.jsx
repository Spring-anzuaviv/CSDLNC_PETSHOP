"use client"
import TopBar from "@/components/layout/TopBar"

export default function Layout({ user, onLogout, children }) {
  return (
    <div className="min-h-screen bg-background">
      <TopBar user={user} onLogout={onLogout} />
      <main className="p-8">{children}</main>
    </div>
  )
}
