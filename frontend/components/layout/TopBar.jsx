"use client"
import { useState } from "react"
import { getRoleLabel } from "@/lib/utils"

export default function TopBar({ user, onLogout }) {
  const [dropdownOpen, setDropdownOpen] = useState(false)

  return (
    <div className="bg-white border-b border-border px-8 py-4 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white font-bold text-lg">
          {user?.HoTen?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">PetCare</h2>
          <p className="text-xs text-muted-foreground">{getRoleLabel(user?.role)}</p>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="text-right">
          <p className="text-sm font-medium text-foreground">{user?.HoTen}</p>
          <p className="text-xs text-muted-foreground">{getRoleLabel(user?.role)}</p>
        </div>
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-foreground hover:bg-primary hover:text-white transition"
          >
            ⋮
          </button>
          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-border z-50">
              <button
                onClick={onLogout}
                className="w-full text-left px-4 py-2 text-destructive hover:bg-muted rounded-lg transition"
              >
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
