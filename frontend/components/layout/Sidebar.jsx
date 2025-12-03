"use client"
import { getRoleLabel } from "@/lib/utils"

export default function Sidebar({ user, isOpen, onClose, onLogout }) {
  return (
    <div
      className={`${
        isOpen ? "w-64" : "w-0"
      } bg-white border-r border-border shadow-lg transition-all duration-300 fixed h-full z-40`}
    >
      <div className="p-6 border-b border-border">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white font-bold">
            {user?.HoTen?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">{user?.HoTen}</h3>
            <p className="text-xs text-muted-foreground">{getRoleLabel(user?.role)}</p>
          </div>
        </div>
      </div>

      <nav className="p-4 space-y-2">
        <div className="text-xs font-semibold text-muted-foreground uppercase px-4 py-2">Menu</div>
      </nav>

      <div className="absolute bottom-6 left-6 right-6">
        <button
          onClick={onLogout}
          className="w-full py-2 px-4 bg-destructive text-white rounded-lg hover:bg-red-600 transition text-sm"
        >
          Đăng xuất
        </button>
      </div>
    </div>
  )
}
