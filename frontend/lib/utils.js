// Utility functions for Pet Clinic Management System

export function cn(...classes) {
  return classes.filter(Boolean).join(" ")
}

export function formatCurrency(amount) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount)
}

export function formatDate(date) {
  if (!date) return "Chưa xác định"
  return new Date(date).toLocaleDateString("vi-VN")
}

export function formatDateTime(dateTime) {
  return new Date(dateTime).toLocaleString("vi-VN")
}

export function getStatusBadgeClass(status) {
  const statusMap = {
    "Đã xác nhận": "bg-success text-white",
    "Chưa xác nhận": "bg-warning text-white",
    "Hoàn thành": "bg-blue-600 text-white",
    Hủy: "bg-destructive text-white",
    "Khỏe mạnh": "bg-success text-white",
    "Cần theo dõi": "bg-warning text-white",
  }
  return statusMap[status] || "bg-gray-200 text-gray-800"
}

export function getRoleLabel(role) {
  const roleMap = {
    customer: "Khách hàng",
    receptionist: "Tiếp tân / Bán hàng",
    veterinarian: "Bác sĩ thú y",
    manager: "Quản lý chi nhánh",
    director: "Giám đốc công ty",
  }
  return roleMap[role] || role
}

export function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePhoneNumber(phone) {
  const phoneRegex = /^[0-9]{10,11}$/
  return phoneRegex.test(phone.replace(/[-\s]/g, ""))
}

export function generateId() {
  return Math.floor(Math.random() * 1000000)
}

export function removeAccents(str) {
  if (!str) return ""
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
}
