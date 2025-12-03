// Authentication utility for role-based access
// In production, this will connect to the backend

export const roles = {
  CUSTOMER: "customer",
  RECEPTIONIST: "receptionist",
  VETERINARIAN: "veterinarian",
  MANAGER: "manager",
  DIRECTOR: "director",
}

export function checkPermission(userRole, requiredRoles) {
  if (typeof requiredRoles === "string") {
    return userRole === requiredRoles
  }
  return requiredRoles.includes(userRole)
}

export function mockLoginUser(username, password, role) {
  // Mock authentication - replace with real auth in production
  console.log("[Auth] Mock login:", { username, password, role })
  return {
    ID_NhanVien: Math.floor(Math.random() * 1000),
    TenDangNhap: username,
    role: role,
    HoTen: username,
    ID_ChiNhanh: 1,
  }
}

export function mockLogout() {
  console.log("[Auth] User logged out")
}
