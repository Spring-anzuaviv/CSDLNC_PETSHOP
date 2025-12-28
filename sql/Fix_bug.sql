USE PetShop;
GO

-- 1. Tìm và xóa ràng buộc cũ (Tên ràng buộc lấy từ lỗi của bạn: CK__HOADON__ThanhTie__76969D2E)
ALTER TABLE HOADON DROP CONSTRAINT CK__HOADON__ThanhTie__76969D2E;
GO

-- 2. Thêm ràng buộc mới cho phép bằng 0 (>= 0)
ALTER TABLE HOADON ADD CONSTRAINT CK_HOADON_ThanhTien CHECK (ThanhTien >= 0);
GO

-- 1. Tìm và xóa ràng buộc cũ (Lấy tên từ thông báo lỗi của bạn)
ALTER TABLE PHIEU DROP CONSTRAINT CK__PHIEU__TongTienD__06CD04F7;
GO

-- 2. Thêm ràng buộc mới cho phép giá trị >= 0
ALTER TABLE PHIEU ADD CONSTRAINT CK_PHIEU_TongTienDichVu CHECK (TongTienDichVu >= 0);
GO

ALTER TABLE PHIEU
ADD CONSTRAINT CK_PHIEU_TrangThaiPhieu
CHECK (TrangThaiPhieu IN (N'Mới', N'Đang xử lý', N'Đã thanh toán'));

ALTER TABLE CHITIETPHIEUTIEM
ADD CONSTRAINT CK_CHITIETPHIEUTIEM_TrangThaiTiem
CHECK (TrangThaiTiem IN (N'Chưa tiêm', N'Đã tiêm'));

ALTER TABLE KHUYENMAI
ADD CONSTRAINT CK_KHUYENMAI_TrangThai
CHECK (TrangThai IN (N'Chưa sử dụng', N'Đã sử dụng'));