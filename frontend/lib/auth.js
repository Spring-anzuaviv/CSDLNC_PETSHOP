// Authentication utility for role-based access
// In production, this will connect to the backend

export const roles = {
  CUSTOMER: "customer",
  RECEPTIONIST: "receptionist",
  VETERINARIAN: "veterinarian",
  MANAGER: "manager",
  DIRECTOR: "director",
};

// export function checkPermission(userRole, requiredRoles) {
//   if (typeof requiredRoles === "string") {
//     return userRole === requiredRoles;
//   }
//   return requiredRoles.includes(userRole);
// }

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export async function loginUser(username, password) {
  console.log("[Auth] Đang gọi API login...", { username });

  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ username, password }),
  });

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    // backend không trả JSON
  }

  if (!res.ok || !data || data.success === false) {
    const message = data?.message || "Đăng nhập thất bại";
    const error = new Error(message);
    error.field = data?.field; // 'username' | 'password' | ...
    throw error;
  }

  // Lưu token + user vào localStorage (chỉ chạy trên browser)
  if (typeof window !== "undefined") {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
  }

  // Chuẩn hóa user cho FE (vì CustomerDashboard đang dùng user.HoTen)
  const user = {
    ...data.user,
    HoTen: data.user.HoTen || data.user.name || data.user.HoTenHienThi,
  };

  console.log("[Auth] Login thành công, user =", user);
  return user;
}
////////////////////////////////
// export function mockLoginUser(username, password, role) {
//   // Mock authentication - replace with real auth in production
//   console.log("[Auth] Mock login:", { username, password, role });
//   return {
//     ID_NhanVien: Math.floor(Math.random() * 1000),
//     TenDangNhap: username,
//     role: role,
//     HoTen: username,
//     ID_ChiNhanh: 1,
//   };
// }

export function logout() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
}

export function mockLogout() {
  logout();
  console.log("[Auth] User logged out");
}
