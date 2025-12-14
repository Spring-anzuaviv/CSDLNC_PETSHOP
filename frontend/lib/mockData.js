// Mock Data for Pet Clinic Management System
// This file contains all mock data structured to match the SQL schema

export const mockBranches = [
  {
    ID_ChiNhanh: 1,
    TenChiNhanh: "Chi nhánh Hà Nội",
    DiaChi: "123 Đường Nguyễn Huệ, Hà Nội",
    SoDienThoai: "024-3456-7890",
    ThoiGianMo: "08:00",
    ThoiGianDong: "18:00",
  },
  {
    ID_ChiNhanh: 2,
    TenChiNhanh: "Chi nhánh TP.HCM",
    DiaChi: "456 Đường Nguyễn Hué, Quận 1, TP.HCM",
    SoDienThoai: "028-9876-5432",
    ThoiGianMo: "07:00",
    ThoiGianDong: "19:00",
  },
  {
    ID_ChiNhanh: 3,
    TenChiNhanh: "Chi nhánh Đà Nẵng",
    DiaChi: "789 Đường Hùng Vương, Đà Nẵng",
    SoDienThoai: "0236-123-4567",
    ThoiGianMo: "07:30",
    ThoiGianDong: "18:30",
  },
]

export const mockCustomers = [
  {
    ID_KhachHang: 1,
    HoTen: "Nguyễn Văn A",
    SoDienThoai: "0901-234-567",
    Email: "nguyenvana@email.com",
    CCCD: "123456789012",
    GioiTinh: "Nam",
    NgaySinh: "1990-05-15",
    TenDangNhap: "nguyenvana",
  },
  {
    ID_KhachHang: 2,
    HoTen: "Trần Thị B",
    SoDienThoai: "0912-345-678",
    Email: "tranthib@email.com",
    CCCD: "223456789012",
    GioiTinh: "Nữ",
    NgaySinh: "1995-08-20",
    TenDangNhap: "tranthib",
  },
  {
    ID_KhachHang: 3,
    HoTen: "Phạm Minh C",
    SoDienThoai: "0923-456-789",
    Email: "phaminh@email.com",
    CCCD: "323456789012",
    GioiTinh: "Nam",
    NgaySinh: "1992-12-10",
    TenDangNhap: "phaminh",
  },
]

export const mockPets = [
  {
    ID_ThuCung: 1,
    TenThuCung: "Milo",
    Loai: "Chó",
    Giong: "Golden Retriever",
    NgaySinh: "2020-03-10",
    GioiTinh: "Đực",
    TinhTrangSucKhoe: "Khỏe mạnh",
    ID_KhachHang: 1,
  },
  {
    ID_ThuCung: 2,
    TenThuCung: "Whiskers",
    Loai: "Mèo",
    Giong: "Maine Coon",
    NgaySinh: "2019-07-22",
    GioiTinh: "Cái",
    TinhTrangSucKhoe: "Khỏe mạnh",
    ID_KhachHang: 1,
  },
  {
    ID_ThuCung: 3,
    TenThuCung: "Luna",
    Loai: "Chó",
    Giong: "Husky",
    NgaySinh: "2021-11-05",
    GioiTinh: "Cái",
    TinhTrangSucKhoe: "Khỏe mạnh",
    ID_KhachHang: 2,
  },
]

export const mockProducts = [
  {
    ID_SanPham: 1,
    TenHang: "Thức ăn cao cấp cho chó",
    PhanLoaiHang: "Thực phẩm",
    GiaBan: 250000,
    Mota: "Thức ăn dinh dưỡng cho chó, chứa 25% protein",
  },
  {
    ID_SanPham: 2,
    TenHang: "Cát mèo keo dính",
    PhanLoaiHang: "Vệ sinh",
    GiaBan: 150000,
    Mota: "Cát mèo keo dính, không bụi, hương nước hoa",
  },
  {
    ID_SanPham: 3,
    TenHang: "Bộ chăm sóc lông chó",
    PhanLoaiHang: "Chăm sóc",
    GiaBan: 450000,
    Mota: "Bộ dụng cụ chuyên dụng chăm sóc lông",
  },
]

export const mockProductBranchInventory = [
  { ID_ChiNhanh: 1, ID_SanPham: 1, SoLuong: 50 },
  { ID_ChiNhanh: 1, ID_SanPham: 2, SoLuong: 30 },
  { ID_ChiNhanh: 1, ID_SanPham: 3, SoLuong: 15 },
  { ID_ChiNhanh: 2, ID_SanPham: 1, SoLuong: 40 },
  { ID_ChiNhanh: 2, ID_SanPham: 2, SoLuong: 25 },
  { ID_ChiNhanh: 2, ID_SanPham: 3, SoLuong: 10 },
]

export const mockVaccines = [
  {
    ID_VacXin: 1,
    TenVacXin: "Vắc xin 5 bệnh",
    NgaySanXuat: "2024-01-15",
    GhiChu: "Phòng bệnh phổi chó, viêm gan, đại tràng, bạch hầu",
    GiaBanVacXin: 350000,
  },
  {
    ID_VacXin: 2,
    TenVacXin: "Vắc xin dại",
    NgaySanXuat: "2024-02-01",
    GhiChu: "Phòng bệnh dại, bắt buộc pháp luật",
    GiaBanVacXin: 200000,
  },
  {
    ID_VacXin: 3,
    TenVacXin: "Vắc xin 7 bệnh cho mèo",
    NgaySanXuat: "2024-01-20",
    GhiChu: "Phòng bệnh nguy hiểm cho mèo",
    GiaBanVacXin: 400000,
  },
]

export const mockVaccineBranchInventory = [
  { ID_ChiNhanh: 1, ID_VacXin: 1, SoLuong: 100 },
  { ID_ChiNhanh: 1, ID_VacXin: 2, SoLuong: 80 },
  { ID_ChiNhanh: 1, ID_VacXin: 3, SoLuong: 60 },
  { ID_ChiNhanh: 2, ID_VacXin: 1, SoLuong: 90 },
  { ID_ChiNhanh: 2, ID_VacXin: 2, SoLuong: 70 },
  { ID_ChiNhanh: 2, ID_VacXin: 3, SoLuong: 50 },
]

export const mockEmployees = [
  {
    ID_NhanVien: 1,
    HoTen: "Bác sĩ Lê Văn C",
    NgaySinh: "1985-10-05",
    GioiTinh: "Nam",
    NgayVaoLam: "2020-01-15",
    ChucVu: "Bác sĩ thú y",
    LuongCoBan: 15000000,
    ID_ChiNhanh: 1,
    TenDangNhap: "bacsilevan",
  },
  {
    ID_NhanVien: 2,
    HoTen: "Nguyễn Thị D",
    NgaySinh: "1998-03-12",
    GioiTinh: "Nữ",
    NgayVaoLam: "2023-06-01",
    ChucVu: "Tiếp tân",
    LuongCoBan: 7000000,
    ID_ChiNhanh: 1,
    TenDangNhap: "nguyenthid",
  },
  {
    ID_NhanVien: 3,
    HoTen: "Trương Văn E",
    NgaySinh: "1988-07-20",
    GioiTinh: "Nam",
    NgayVaoLam: "2019-03-10",
    ChucVu: "Quản lý chi nhánh",
    LuongCoBan: 12000000,
    ID_ChiNhanh: 1,
    TenDangNhap: "truongvane",
  },
]

export const mockAppointments = [
  {
    ID_LichHen: 1,
    NgayGioHen: "2024-12-15 14:00",
    TrangThai: "Đã xác nhận",
    ID_ChiNhanh: 1,
    ID_ThuCung: 1,
    ID_KhachHang: 1,
    ID_NhanVien: 2,
  },
  {
    ID_LichHen: 2,
    NgayGioHen: "2024-12-20 10:00",
    TrangThai: "Chưa xác nhận",
    ID_ChiNhanh: 1,
    ID_ThuCung: 2,
    ID_KhachHang: 1,
    ID_NhanVien: 2,
  },
]

export const mockInvoices = [
  {
    ID_HoaDon: 1,
    NgayLap: "2024-12-10",
    KhuyenMai: 50000,
    HinhThucKhuyenMai: "Giảm tiền mặt",
    ID_NhanVien: 2,
    ID_KhachHang: 1,
    TongTien: 1250000,
    DiemLoyalty: 125,
  },
  {
    ID_HoaDon: 2,
    NgayLap: "2024-12-12",
    KhuyenMai: 100000,
    HinhThucKhuyenMai: "Giảm phần trăm",
    ID_NhanVien: 2,
    ID_KhachHang: 1,
    TongTien: 900000,
    DiemLoyalty: 90,
  },
]

export const mockInvoiceReceiptDetails = [
  {
    ID_HoaDon: 1,
    ID_Phieu: 1,
    LoaiPhieu: "Phiếu khám",
    GiaTriPhieu: 350000,
    NgayLap: "2024-12-10",
    TrangThaiPhieu: "Hoàn thành",
  },
  {
    ID_HoaDon: 1,
    ID_Phieu: 2,
    LoaiPhieu: "Phiếu mua hàng",
    GiaTriPhieu: 900000,
    NgayLap: "2024-12-10",
    TrangThaiPhieu: "Hoàn thành",
  },
  {
    ID_HoaDon: 1,
    ID_Phieu: 4,
    LoaiPhieu: "Phiếu tiêm phòng",
    GiaTriPhieu: 0,
    NgayLap: "2024-12-10",
    TrangThaiPhieu: "Hoàn thành",
  },
  {
    ID_HoaDon: 2,
    ID_Phieu: 3,
    LoaiPhieu: "Phiếu tiêm phòng",
    GiaTriPhieu: 1000000,
    NgayLap: "2024-12-12",
    TrangThaiPhieu: "Hoàn thành",
  },
  {
    ID_HoaDon: 2,
    ID_Phieu: 5,
    LoaiPhieu: "Phiếu mua hàng",
    GiaTriPhieu: 0,
    NgayLap: "2024-12-12",
    TrangThaiPhieu: "Hoàn thành",
  },
]

export const mockMemberCards = [
  {
    ID_The: 1,
    Cap: "Vàng",
    ChiTieuTrenNam: 2000000,
    DiemLoyalty: 150,
    ID_KhachHang: 1,
  },
  {
    ID_The: 2,
    Cap: "Bạc",
    ChiTieuTrenNam: 5000000,
    DiemLoyalty: 0,
    ID_KhachHang: 2,
  },
]

export const mockExamReports = [
  {
    ID_PhieuKham: 1,
    TrieuChung: "Cảm lạnh, ho",
    ChanDoan: "Viêm đường hô hấp",
    NgayKham: "2024-12-10",
    NgayHenTaiKham: "2024-12-24",
    ID_ThuCung: 1,
    ID_NhanVienKham: 1,
    GhiChu: "Sốt nhẹ, ăn bình thường",
    TrangThai: "Hoàn thành",
  },
]

export const mockVaccinationReports = [
  {
    ID_PhieuTiemPhong: 1,
    DanDo: "Vắc xin ngừa 5 bệnh",
    ID_ThuCung: 1,
    ID_GoiTiem: 1,
  },
  {
    ID_PhieuTiemPhong: 2,
    DanDo: "Vắc xin dại",
    ID_ThuCung: 2,
    ID_GoiTiem: 2,
  },
]

export const mockVaccineReports = mockVaccinationReports

export const mockPackageVaccines = [
  { ID_GoiTiem: 1, ID_VacXin: 1 },
  { ID_GoiTiem: 1, ID_VacXin: 2 },
  { ID_GoiTiem: 2, ID_VacXin: 1 },
  { ID_GoiTiem: 2, ID_VacXin: 2 },
  { ID_GoiTiem: 2, ID_VacXin: 3 },
]

export const mockRegisteredVaccinations = [
  {
    ID_GoiTiem: 1,
    ID_KhachHang: 1,
    ID_ThuCung: 1,
    NgayDangKy: "2024-12-01",
    TrangThai: "Đang theo dõi",
    MuiTiem: [
      { ID_VacXin: 1, NgayTiem: "2024-12-05", TrangThai: "Đã tiêm" },
      { ID_VacXin: 2, NgayTiem: null, TrangThai: "Chưa tiêm" },
    ],
  },
]

export const mockReviews = [
  {
    ID_DanhGia: 1,
    DiemChatLuongDichVu: 5,
    MucDoHaiLongTongThe: 5,
    BinhLuan: "Dịch vụ rất tốt, bác sĩ tư vấn kỹ lưỡng",
    ID_KhachHang: 1,
    ID_Phieu: 1,
    ID_NhanVien: 1,
    NgayDanhGia: "2024-12-11",
  },
]

export const mockExamReceiptDetails = [
  {
    ID_Phieu: 1,
    ID_ChiNhanh: 1,
    ID_ThuCung: 1,
    ID_KhachHang: 1,
    ID_NhanVienTiepTan: 2,
    ID_NhanVienBacSi: 1,
    LoaiDichVu: "Khám bệnh",
    NgayLap: "2024-12-10",
    TrangThaiPhieu: "Hoàn thành",
    GiaDichVu: 350000,
  },
]

export const mockVaccinationReceiptDetails = [
  {
    ID_Phieu: 2,
    ID_ChiNhanh: 1,
    ID_ThuCung: 1,
    ID_KhachHang: 1,
    ID_NhanVienTiepTan: 2,
    LoaiDichVu: "Tiêm phòng",
    NgayLap: "2024-12-12",
    TrangThaiPhieu: "Hoàn thành",
    GiaDichVu: 400000,
    ChiTietTiem: [{ ID_VacXin: 1, LieuLuong: "1ml", NgayTiem: "2024-12-12", TrangThai: "Đã tiêm" }],
  },
]

export const mockPurchaseReceiptDetails = [
  {
    ID_Phieu: 3,
    ID_ChiNhanh: 1,
    ID_KhachHang: 1,
    ID_NhanVienTiepTan: 2,
    LoaiDichVu: "Mua hàng",
    NgayLap: "2024-12-13",
    TrangThaiPhieu: "Hoàn thành",
    GiaDichVu: 400000,
    ChiTietSanPham: [
      { ID_SanPham: 1, TenSanPham: "Thức ăn cao cấp cho chó", SoLuong: 2, Gia: 250000, ThanhTien: 500000 },
    ],
  },
]

export const mockDiscountVouchers = [
  {
    ID_Voucher: 1,
    Cap: "Vàng",
    GiaTriGiam: 50000,
    MoTa: "Giảm 50k cho hóa đơn từ 500k",
    NgayTao: "2024-12-01",
  },
  {
    ID_Voucher: 2,
    Cap: "Bạc",
    GiaTriGiam: 150000,
    MoTa: "Giảm 150k cho hóa đơn từ 1000k",
    NgayTao: "2024-12-01",
  },
]

export const mockMembershipStats = [
  { Cap: "Vàng", SoHoiVien: 45, TyLeThang: 5 },
  { Cap: "Bạc", SoHoiVien: 28, TyLeThang: 8 },
  { Cap: "Vàng kim", SoHoiVien: 12, TyLeThang: 15 },
]

export const mockServiceRevenue = [
  { TenDichVu: "Khám bệnh", DoanhThu: 50000000, TyLe: 35 },
  { TenDichVu: "Tiêm phòng", DoanhThu: 40000000, TyLe: 28 },
  { TenDichVu: "Bán sản phẩm", DoanhThu: 35000000, TyLe: 25 },
  { TenDichVu: "Phẫu thuật", DoanhThu: 15000000, TyLe: 12 },
]

export const mockStaffTransfers = [
  {
    ID_NhanVien: 1,
    ID_ChiNhanhCu: 1,
    ID_ChiNhanhMoi: 2,
    NgayBatDau: "2024-12-05",
    HoTenNhanVien: "Bác sĩ Lê Văn C",
    ChiNhanhCu: "Chi nhánh Hà Nội",
    ChiNhanhMoi: "Chi nhánh TP.HCM",
    TrangThai: "Hoàn thành",
  },
  {
    ID_NhanVien: 2,
    ID_ChiNhanhCu: 1,
    ID_ChiNhanhMoi: 3,
    NgayBatDau: "2024-12-15",
    HoTenNhanVien: "Nguyễn Thị D",
    ChiNhanhCu: "Chi nhánh Hà Nội",
    ChiNhanhMoi: "Chi nhánh Đà Nẵng",
    TrangThai: "Chờ xác nhận",
  },
]

export const mockVaccinePackages = [
  {
    ID_GoiTiem: 1,
    TenGoi: "Gói tiêm cơ bản",
    ThoiHanThang: 12,
    UuDai: "20% giảm giá",
    Gia: 900000,
    MoTa: "Gói tiêm cơ bản cho puppies",
  },
  {
    ID_GoiTiem: 2,
    TenGoi: "Gói tiêm cao cấp",
    ThoiHanThang: 24,
    UuDai: "35% giảm giá",
    Gia: 1800000,
    MoTa: "Gói tiêm toàn diện cho chó trưởng thành",
  },
]

// New schemas for detailed vaccination, reviews, and promotional vouchers
export const mockChiTietPhieuTiem = [
  {
    ID_PhieuTiemPhong: 1,
    ID_VacXin: 1,
    LieuLuong: "1ml",
    NgayTiem: "2024-12-12",
    TrangThaiTiem: "Đã tiêm",
  },
  {
    ID_PhieuTiemPhong: 1,
    ID_VacXin: 2,
    LieuLuong: "1ml",
    NgayTiem: null,
    TrangThaiTiem: "Chưa tiêm",
  },
  {
    ID_PhieuTiemPhong: 2,
    ID_VacXin: 1,
    LieuLuong: "1ml",
    NgayTiem: "2024-12-10",
    TrangThaiTiem: "Đã tiêm",
  },
  {
    ID_PhieuTiemPhong: 2,
    ID_VacXin: 2,
    LieuLuong: "1ml",
    NgayTiem: "2024-12-10",
    TrangThaiTiem: "Đã tiêm",
  },
  {
    ID_PhieuTiemPhong: 2,
    ID_VacXin: 3,
    LieuLuong: "1ml",
    NgayTiem: null,
    TrangThaiTiem: "Chưa tiêm",
  },
]

export const mockDanhGia = [
  {
    ID_DanhGia: 1,
    DiemChatLuongDichVu: 5,
    MucDoHaiLongTongThe: 5,
    BinhLuan: "Dịch vụ rất tốt, bác sĩ tư vấn kỹ lưỡng",
    ID_KhachHang: 1,
    ID_Phieu: 1,
    NgayDanhGia: "2024-12-11",
  },
  {
    ID_DanhGia: 2,
    DiemChatLuongDichVu: 4,
    MucDoHaiLongTongThe: 4,
    BinhLuan: "Tốt, nhưng chờ lâu một chút",
    ID_KhachHang: 1,
    ID_Phieu: 2,
    NgayDanhGia: "2024-12-13",
  },
]

export const mockDanhGiaNhanVien = [
  {
    ID_DanhGiaNhanVien: 1,
    ID_NhanVien: 1,
    ID_DanhGia: 1,
    DiemDanhGia: 5,
    NhanXet: "Bác sĩ rất chuyên nghiệp",
  },
  {
    ID_DanhGiaNhanVien: 2,
    ID_NhanVien: 2,
    ID_DanhGia: 1,
    DiemDanhGia: 4,
    NhanXet: "Tiếp tân thân thiện",
  },
  {
    ID_DanhGiaNhanVien: 3,
    ID_NhanVien: 1,
    ID_DanhGia: 2,
    DiemDanhGia: 5,
    NhanXet: "Tư vấn chi tiết",
  },
]

export const mockKhuyenMai = [
  {
    ID_KhuyenMai: 1,
    MucGiam: 50000,
    TrangThai: "Hoạt động",
    ID_HoaDon: null,
    ID_KhachHang: 1,
    Cap: "Vàng",
    MoTa: "Giảm 50k cho hóa đơn từ 500k",
    NgayTao: "2024-12-01",
  },
  {
    ID_KhuyenMai: 2,
    MucGiam: 100000,
    TrangThai: "Hoạt động",
    ID_HoaDon: 1,
    ID_KhachHang: 1,
    Cap: "Bạc",
    MoTa: "Giảm 100k cho hóa đơn từ 1000k",
    NgayTao: "2024-12-02",
  },
]
