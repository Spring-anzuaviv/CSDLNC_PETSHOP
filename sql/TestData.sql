-- =================================================================
-- SCRIPT INSERT DỮ LIỆU - PETSHOP DATABASE
-- 10 dòng mỗi bảng
-- =================================================================

USE PetShop;
GO

-- =================================================================
-- 1. BẢNG TAIKHOAN
-- =================================================================
INSERT INTO TAIKHOAN (TenDangNhap, MatKhau, TrangThai) VALUES
('TK001', 'pass123456', N'Hoạt động'),
('TK002', 'pass123456', N'Hoạt động'),
('TK003', 'pass123456', N'Hoạt động'),
('TK004', 'pass123456', N'Hoạt động'),
('TK005', 'pass123456', N'Hoạt động'),
('TK006', 'pass123456', N'Không hoạt động'),
('TK007', 'pass123456', N'Hoạt động'),
('TK008', 'pass123456', N'Hoạt động'),
('TK009', 'pass123456', N'Hoạt động'),
('TK010', 'pass123456', N'Hoạt động');

-- =================================================================
-- 2. BẢNG CHINHANH
-- =================================================================
INSERT INTO CHINHANH (MaChiNhanh, TenChiNhanh, DiaChi, SoDienThoai, ThoiGianMo, ThoiGianDong) VALUES
('CN001', N'Chi nhánh Quận 1', N'123 Nguyễn Huệ, Quận 1, TP.HCM', '0901234001', '08:00:00', '20:00:00'),
('CN002', N'Chi nhánh Quận 3', N'456 Lê Văn Sỹ, Quận 3, TP.HCM', '0901234002', '08:00:00', '20:00:00'),
('CN003', N'Chi nhánh Tân Bình', N'789 Cộng Hòa, Tân Bình, TP.HCM', '0901234003', '08:00:00', '20:00:00'),
('CN004', N'Chi nhánh Bình Thạnh', N'321 Xô Viết Nghệ Tĩnh, Bình Thạnh, TP.HCM', '0901234004', '08:00:00', '20:00:00'),
('CN005', N'Chi nhánh Phú Nhuận', N'654 Phan Đăng Lưu, Phú Nhuận, TP.HCM', '0901234005', '08:00:00', '20:00:00'),
('CN006', N'Chi nhánh Quận 7', N'987 Nguyễn Văn Linh, Quận 7, TP.HCM', '0901234006', '08:30:00', '21:00:00'),
('CN007', N'Chi nhánh Thủ Đức', N'147 Võ Văn Ngân, Thủ Đức, TP.HCM', '0901234007', '08:00:00', '20:00:00'),
('CN008', N'Chi nhánh Gò Vấp', N'258 Quang Trung, Gò Vấp, TP.HCM', '0901234008', '08:00:00', '20:00:00'),
('CN009', N'Chi nhánh Quận 10', N'369 3 Tháng 2, Quận 10, TP.HCM', '0901234009', '08:00:00', '20:00:00'),
('CN010', N'Chi nhánh Quận 5', N'741 Trần Hưng Đạo, Quận 5, TP.HCM', '0901234010', '08:00:00', '20:00:00');

-- =================================================================
-- 3. BẢNG SANPHAM
-- =================================================================
INSERT INTO SANPHAM (MaSanPham, TenHang, PhanLoaiHang, GiaBan, MoTa) VALUES
('SP001', N'Royal Canin cho chó trưởng thành 15kg', N'Thức ăn cho chó', 1250000.00, N'Thuc an dinh duong cho cho truong thanh'),
('SP002', N'Whiskas cho mèo vị cá ngừ 7kg', N'Thức ăn cho mèo', 450000.00, N'Thuc an cho meo vi ca ngu'),
('SP003', N'Vòng cổ chống ve rận Seresto', N'Phụ kiện chăm sóc', 350000.00, N'Phong chong ve ran hieu qua 8 thang'),
('SP004', N'Lồng vận chuyển size M', N'Phụ kiện vận chuyển', 280000.00, N'Long van chuyen cho cho meo size trung binh'),
('SP005', N'Dầu tắm Bio-Groom cho chó 500ml', N'Sản phẩm vệ sinh', 180000.00, N'Dau tam duong long cho cho'),
('SP006', N'Xương gặm sạch răng Dentastix', N'Đồ chơi và snack', 85000.00, N'Xuong gam giup sach rang cho cho'),
('SP007', N'Mèo cào cho mèo 60cm', N'Đồ chơi', 320000.00, N'Cot meo cao chat luong cao 60cm'),
('SP008', N'Khay vệ sinh cho mèo kín đáy', N'Phụ kiện vệ sinh', 195000.00, N'Khay ve sinh cho meo co nap kin'),
('SP009', N'Pate Sheba cho mèo vị gà 70g', N'Thức ăn ướt', 25000.00, N'Pate cho meo vi ga'),
('SP010', N'Yếm ngực an toàn cho chó', N'Phụ kiện dắt dẫn', 145000.00, N'Yem nguc day dan cho cho an toan');

-- =================================================================
-- 4. BẢNG THUOC
-- =================================================================
INSERT INTO THUOC (MaThuoc, TenThuoc, ThanhPhan, ChiDinh, ChongChiDinh, TacDungPhu, GiaThuoc) VALUES
('TH001', N'Amoxicillin 500mg', N'Amoxicillin trihydrate', N'Nhiễm khuẩn đường hô hấp', N'Dị ứng với penicillin', N'Buồn nôn, tiêu chảy nhẹ', 45000.00),
('TH002', N'Metronidazole 250mg', N'Metronidazole', N'Nhiễm trùng đường tiêu hóa', N'Thai kỳ 3 tháng đầu', N'Giảm cảm giác ngon miệng', 38000.00),
('TH003', N'Prednisolone 5mg', N'Prednisolone', N'Viêm, dị ứng', N'Nhiễm trùng nấm', N'Tăng cảm giác khát nước', 52000.00),
('TH004', N'Ivermectin 1%', N'Ivermectin', N'Ký sinh trùng ngoài da', N'Chó Collie nhạy cảm', N'Buồn ngủ, nôn mửa', 68000.00),
('TH005', N'Doxycycline 100mg', N'Doxycycline hyclate', N'Nhiễm khuẩn, bệnh ve', N'Thú non dưới 6 tháng', N'Rối loạn tiêu hóa', 55000.00),
('TH006', N'Meloxicam 15mg/ml', N'Meloxicam', N'Giảm đau, kháng viêm', N'Suy thận, loét dạ dày', N'Tiêu chảy, buồn nôn', 95000.00),
('TH007', N'Enrofloxacin 50mg', N'Enrofloxacin', N'Nhiễm khuẩn đường tiết niệu', N'Thú non đang phát triển', N'Buồn nôn nhẹ', 72000.00),
('TH008', N'Cefalexin 500mg', N'Cefalexin', N'Nhiễm khuẩn da, vết thương', N'Dị ứng cephalosporin', N'Tiêu chảy, phát ban', 48000.00),
('TH009', N'Omeprazole 20mg', N'Omeprazole', N'Giảm acid dạ dày', N'Không có', N'Đầy hơi, táo bón nhẹ', 42000.00),
('TH010', N'Fenbendazole 100mg', N'Fenbendazole', N'Tẩy giun sán', N'Không dùng cho thú mang thai', N'Buồn nôn, ỉa chảy', 35000.00);

-- =================================================================
-- 5. BẢNG VACXIN
-- =================================================================
INSERT INTO VACXIN (MaVacXin, TenVacXin, NgaySanXuat, GhiChu, GiaBanVacXin) VALUES
('VX001', N'Nobivac DHPPi', '2024-01-15', N'Vaccin 6 bệnh cho chó', 280000.00),
('VX002', N'Nobivac Rabies', '2024-02-20', N'Vaccin phòng dại', 180000.00),
('VX003', N'Fel-O-Vax 4', '2024-01-10', N'Vaccin 4 bệnh cho mèo', 250000.00),
('VX004', N'Purevax RCP', '2024-03-05', N'Vaccin phòng bệnh đường hô hấp mèo', 320000.00),
('VX005', N'Nobivac KC', '2024-02-15', N'Vaccin phòng ho cũi chó', 220000.00),
('VX006', N'Canigen L4', '2024-01-25', N'Vaccin phòng leptospira cho chó', 290000.00),
('VX007', N'Purevax Rabies', '2024-03-10', N'Vaccin phòng dại cho mèo', 190000.00),
('VX008', N'Nobivac Lepto 4', '2024-02-28', N'Vaccin leptospira 4 chủng', 310000.00),
('VX009', N'Recombitek C6', '2024-01-20', N'Vaccin tổng hợp 6 bệnh', 295000.00),
('VX010', N'Fevaxyn Pentofel', '2024-03-01', N'Vaccin 5 bệnh cho mèo', 275000.00);

-- =================================================================
-- 6. BẢNG GOITIEMPHONG
-- =================================================================
INSERT INTO GOITIEMPHONG (MaGoiTiem, TenGoi, ThoiHanThang, UuDai) VALUES
('GT001', N'Gói cơ bản chó con', 6, 5),
('GT002', N'Gói tiêu chuẩn chó trưởng thành', 12, 10),
('GT003', N'Gói cao cấp chó', 12, 15),
('GT004', N'Gói cơ bản mèo con', 6, 5),
('GT005', N'Gói tiêu chuẩn mèo trưởng thành', 12, 10),
('GT006', N'Gói cao cấp mèo', 12, 15),
('GT007', N'Gói phòng dại', 12, 8),
('GT008', N'Gói toàn diện thú cưng', 12, 12),
('GT009', N'Gói bảo vệ cơ bản', 6, 7),
('GT010', N'Gói đặc biệt thú nhỏ', 6, 6);

-- =================================================================
-- 7. BẢNG KHACHHANG
-- =================================================================
INSERT INTO KHACHHANG (MaKhachHang, HoTenKhachHang, SoDienThoai, Email, CCCD, GioiTinh, NgaySinh, TenDangNhap) VALUES
('KH001', N'Nguyễn Văn An', '0912345001', 'nva@gmail.com', '001234567891', 'Nam', '1990-05-15', 'TK001'),
('KH002', N'Trần Thị Bình', '0912345002', 'ttb@gmail.com', '001234567892', N'Nữ', '1992-08-20', 'TK002'),
('KH003', N'Lê Minh Châu', '0912345003', 'lmc@gmail.com', '001234567893', N'Nữ', '1988-03-10', 'TK003'),
('KH004', N'Phạm Hoàng Dũng', '0912345004', 'phd@gmail.com', '001234567894', 'Nam', '1995-11-25', 'TK004'),
('KH005', N'Võ Thị Em', '0912345005', 'vte@gmail.com', '001234567895', N'Nữ', '1993-07-08', 'TK005'),
('KH006', N'Đỗ Văn Phúc', '0912345006', 'dvp@gmail.com', '001234567896', 'Nam', '1991-12-30', 'TK006'),
('KH007', N'Hoàng Thị Giang', '0912345007', 'htg@gmail.com', '001234567897', N'Nữ', '1994-04-18', 'TK007'),
('KH008', N'Bùi Minh Hiếu', '0912345008', 'bmh@gmail.com', '001234567898', 'Nam', '1989-09-22', 'TK008'),
('KH009', N'Phan Thị Lan', '0912345009', 'ptl@gmail.com', '001234567899', N'Nữ', '1996-02-14', 'TK009'),
('KH010', N'Đinh Văn Khoa', '0912345010', 'dvk@gmail.com', '001234567900', 'Nam', '1987-06-05', 'TK010');

-- =================================================================
-- 8. BẢNG NHANVIEN
-- =================================================================
INSERT INTO NHANVIEN (MaNhanVien, HoTen, NgaySinh, GioiTinh, NgayVaoLam, ChucVu, LuongCoBan, MaChiNhanh, TenDangNhap) VALUES
('NV001', N'Trần Văn Bác Sĩ', '1985-03-15', 'Nam', '2020-01-10', N'Bác sĩ', 15000000, 'CN001', 'TK001'),
('NV002', N'Nguyễn Thị Tiếp Tân', '1992-07-20', N'Nữ', '2021-03-15', N'Tiếp tân - Bán hàng', 8000000, 'CN001', 'TK002'),
('NV003', N'Lê Văn Bác Sĩ 2', '1988-11-08', 'Nam', '2020-06-20', N'Bác sĩ', 16000000, 'CN002', 'TK003'),
('NV004', N'Phạm Thị Bán Hàng', '1995-02-14', N'Nữ', '2022-01-10', N'Tiếp tân - Bán hàng', 7500000, 'CN002', 'TK004'),
('NV005', N'Võ Văn Quản Lý', '1983-09-25', 'Nam', '2019-05-01', N'Quản lý', 20000000, 'CN001', 'TK005'),
('NV006', N'Hoàng Thị Bác Sĩ 3', '1990-06-30', N'Nữ', '2021-08-15', N'Bác sĩ', 15500000, 'CN003', 'TK006'),
('NV007', N'Đỗ Văn Tiếp Tân 2', '1994-12-10', 'Nam', '2022-04-20', N'Tiếp tân - Bán hàng', 8200000, 'CN003', 'TK007'),
('NV008', N'Bùi Thị Bác Sĩ 4', '1987-04-18', N'Nữ', '2020-09-10', N'Bác sĩ', 16500000, 'CN004', 'TK008'),
('NV009', N'Phan Văn Quản Lý 2', '1982-08-22', 'Nam', '2019-03-15', N'Quản lý', 21000000, 'CN002', 'TK009'),
('NV010', N'Đinh Thị Tiếp Tân 3', '1996-01-05', N'Nữ', '2023-01-10', N'Tiếp tân - Bán hàng', 7800000, 'CN004', 'TK010');

-- =================================================================
-- 9. BẢNG THEHOIVIEN
-- =================================================================
INSERT INTO THEHOIVIEN (MaThe, Cap, ChiTieuTrenNam, DiemLoyalty, MaKhachHang) VALUES
('THE001', N'VIP', 25000000.00, 2500, 'KH001'),
('THE002', N'Thân thiết', 8500000.00, 850, 'KH002'),
('THE003', N'Cơ bản', 1200000.00, 120, 'KH003'),
('THE004', N'Thân thiết', 9200000.00, 920, 'KH004'),
('THE005', N'Cơ bản', 2300000.00, 230, 'KH005'),
('THE006', N'VIP', 30000000.00, 3000, 'KH006'),
('THE007', N'Thân thiết', 7800000.00, 780, 'KH007'),
('THE008', N'Cơ bản', 1800000.00, 180, 'KH008'),
('THE009', N'VIP', 22000000.00, 2200, 'KH009'),
('THE010', N'Thân thiết', 8900000.00, 890, 'KH010');

-- =================================================================
-- 10. BẢNG THUCUNG
-- =================================================================
INSERT INTO THUCUNG (MaThuCung, TenThuCung, Loai, Giong, NgaySinh, GioiTinh, TinhTrangSucKhoe, MaKhachHang) VALUES
('TC001', N'Lucky', N'Chó', N'Golden Retriever', '2020-05-15', N'Đực', N'Khỏe mạnh', 'KH001'),
('TC002', N'Miu', N'Mèo', N'Ba Tư', '2021-03-20', N'Cái', N'Khỏe mạnh', 'KH002'),
('TC003', N'Max', N'Chó', N'Husky', '2019-11-10', N'Đực', N'Khỏe mạnh', 'KH003'),
('TC004', N'Kitty', N'Mèo', N'Anh lông ngắn', '2022-01-08', N'Cái', N'Viêm da nhẹ', 'KH004'),
('TC005', N'Buddy', N'Chó', N'Poodle', '2020-08-25', N'Đực', N'Khỏe mạnh', 'KH005'),
('TC006', N'Luna', N'Mèo', N'Xiêm', '2021-06-15', N'Cái', N'Khỏe mạnh', 'KH006'),
('TC007', N'Rocky', N'Chó', N'Corgi', '2019-12-30', N'Đực', N'Béo phì nhẹ', 'KH007'),
('TC008', N'Bella', N'Mèo', N'Munchkin', '2022-04-18', N'Cái', N'Khỏe mạnh', 'KH008'),
('TC009', N'Duke', N'Chó', N'Bulldog', '2020-02-22', N'Đực', N'Khỏe mạnh', 'KH009'),
('TC010', N'Coco', N'Mèo', N'Ragdoll', '2021-09-05', N'Cái', N'Khỏe mạnh', 'KH010');

-- =================================================================
-- 11. BẢNG LSGIASANPHAM
-- =================================================================
INSERT INTO LSGIASANPHAM (MaSanPham, NgayBatDau, NGayKetThuc, Gia) VALUES
('SP001', '2024-01-01', '2024-06-30', 1200000.00),
('SP001', '2024-07-01', NULL, 1250000.00),
('SP002', '2024-01-01', '2024-05-31', 430000.00),
('SP002', '2024-06-01', NULL, 450000.00),
('SP003', '2024-01-01', NULL, 350000.00),
('SP004', '2024-01-01', '2024-03-31', 260000.00),
('SP004', '2024-04-01', NULL, 280000.00),
('SP005', '2024-01-01', NULL, 180000.00),
('SP006', '2024-01-01', '2024-08-31', 80000.00),
('SP006', '2024-09-01', NULL, 85000.00);

-- =================================================================
-- 12. BẢNG LSGIATHUOC
-- =================================================================
INSERT INTO LSGIATHUOC (MaThuoc, NgayBatDau, NgayKetThuc, Gia) VALUES
('TH001', '2024-01-01', '2024-06-30', 42000.00),
('TH001', '2024-07-01', NULL, 45000.00),
('TH002', '2024-01-01', NULL, 38000.00),
('TH003', '2024-01-01', '2024-05-31', 50000.00),
('TH003', '2024-06-01', NULL, 52000.00),
('TH004', '2024-01-01', NULL, 68000.00),
('TH005', '2024-01-01', '2024-04-30', 52000.00),
('TH005', '2024-05-01', NULL, 55000.00),
('TH006', '2024-01-01', NULL, 95000.00),
('TH007', '2024-01-01', NULL, 72000.00);

-- =================================================================
-- 13. BẢNG LSGIAVACXIN
-- =================================================================
INSERT INTO LSGIAVACXIN (MaVacXin, NgayBatDau, NGayKetThuc, Gia) VALUES
('VX001', '2024-01-01', '2024-06-30', 270000.00),
('VX001', '2024-07-01', NULL, 280000.00),
('VX002', '2024-01-01', NULL, 180000.00),
('VX003', '2024-01-01', '2024-05-31', 240000.00),
('VX003', '2024-06-01', NULL, 250000.00),
('VX004', '2024-01-01', NULL, 320000.00),
('VX005', '2024-01-01', '2024-04-30', 210000.00),
('VX005', '2024-05-01', NULL, 220000.00),
('VX006', '2024-01-01', NULL, 290000.00),
('VX007', '2024-01-01', NULL, 190000.00);

-- =================================================================
-- 14. BẢNG SANPHAM_CHINHANH
-- =================================================================
INSERT INTO SANPHAM_CHINHANH (MaChiNhanh, MaSanPham, SoLuong) VALUES
('CN001', 'SP001', 50),
('CN001', 'SP002', 45),
('CN001', 'SP003', 30),
('CN002', 'SP001', 40),
('CN002', 'SP004', 25),
('CN003', 'SP002', 35),
('CN003', 'SP005', 60),
('CN004', 'SP006', 100),
('CN005', 'SP007', 20),
('CN006', 'SP008', 40);

-- =================================================================
-- 15. BẢNG THUOC_CHINHANH
-- =================================================================
INSERT INTO THUOC_CHINHANH (MaThuoc, MaChiNhanh, SoLuong) VALUES
('TH001', 'CN001', 100),
('TH002', 'CN001', 80),
('TH003', 'CN002', 90),
('TH004', 'CN002', 60),
('TH005', 'CN003', 70),
('TH006', 'CN003', 50),
('TH007', 'CN004', 85),
('TH008', 'CN005', 95),
('TH009', 'CN006', 75),
('TH010', 'CN007', 65);

-- =================================================================
-- 16. BẢNG VACXIN_CHINHANH
-- =================================================================
INSERT INTO VACXIN_CHINHANH (MaVacXin, MaChiNhanh, SoLuongTon) VALUES
('VX001', 'CN001', 30),
('VX002', 'CN001', 25),
('VX003', 'CN002', 35),
('VX004', 'CN002', 20),
('VX005', 'CN003', 28),
('VX006', 'CN003', 22),
('VX007', 'CN004', 32),
('VX008', 'CN005', 18),
('VX009', 'CN006', 26),
('VX010', 'CN007', 24);

-- =================================================================
-- 17. BẢNG GOITIEM_VACXIN
-- =================================================================
INSERT INTO GOITIEM_VACXIN (MaGoiTiem, MaVacXin) VALUES
('GT001', 'VX001'),
('GT001', 'VX002'),
('GT002', 'VX001'),
('GT002', 'VX005'),
('GT003', 'VX001'),
('GT003', 'VX002'),
('GT003', 'VX006'),
('GT004', 'VX003'),
('GT004', 'VX007'),
('GT005', 'VX003');

-- =================================================================
-- 18. BẢNG HOADON
-- =================================================================
INSERT INTO HOADON (MaHoaDon, NgayLap, HinhThucThanhToan, ThanhTien, MaNhanVien, MaKhachHang) VALUES
('HD001', '2024-10-01', N'Tiền mặt', 1500000.00, 'NV002', 'KH001'),
('HD002', '2024-10-05', N'Chuyển khoản', 850000.00, 'NV004', 'KH002'),
('HD003', '2024-10-10', N'Thẻ tín dụng', 2300000.00, 'NV002', 'KH003'),
('HD004', '2024-10-15', N'Tiền mặt', 680000.00, 'NV007', 'KH004'),
('HD005', '2024-10-20', N'Chuyển khoản', 1950000.00, 'NV004', 'KH005'),
('HD006', '2024-10-25', N'Thẻ tín dụng', 3200000.00, 'NV002', 'KH006'),
('HD007', '2024-11-01', N'Tiền mặt', 750000.00, 'NV007', 'KH007'),
('HD008', '2024-11-05', N'Chuyển khoản', 1200000.00, 'NV010', 'KH008'),
('HD009', '2024-11-10', N'Thẻ tín dụng', 2800000.00, 'NV002', 'KH009'),
('HD010', '2024-11-15', N'Tiền mặt', 950000.00, 'NV004', 'KH010');

-- =================================================================
-- 19. BẢNG HOADON_THUCUNG
-- =================================================================
INSERT INTO HOADON_THUCUNG (MaHoaDon, MaThuCung) VALUES
('HD001', 'TC001'),
('HD002', 'TC002'),
('HD003', 'TC003'),
('HD004', 'TC004'),
('HD005', 'TC005'),
('HD006', 'TC006'),
('HD007', 'TC007'),
('HD008', 'TC008'),
('HD009', 'TC009'),
('HD010', 'TC010');

-- =================================================================
-- 20. BẢNG LICHHEN
-- =================================================================
INSERT INTO LICHHEN (MaLichHen, NgayGioHen, TrangThai, MaChiNhanh, MaThuCung, MaKhachHang, MaNhanVien) VALUES
('LH001', '2024-10-01 09:00:00', N'Đã đến', 'CN001', 'TC001', 'KH001', 'NV001'),
('LH002', '2024-10-05 10:30:00', N'Đã đến', 'CN002', 'TC002', 'KH002', 'NV003'),
('LH003', '2024-10-10 14:00:00', N'Đã đến', 'CN001', 'TC003', 'KH003', 'NV001'),
('LH004', '2024-10-15 11:00:00', N'Đã đến', 'CN003', 'TC004', 'KH004', 'NV006'),
('LH005', '2024-10-20 15:30:00', N'Đã đến', 'CN002', 'TC005', 'KH005', 'NV003'),
('LH006', '2024-10-25 09:30:00', N'Đã đến', 'CN001', 'TC006', 'KH006', 'NV001'),
('LH007', '2024-11-01 13:00:00', N'Đã đến', 'CN003', 'TC007', 'KH007', 'NV006'),
('LH008', '2024-11-05 10:00:00', N'Đã đến', 'CN004', 'TC008', 'KH008', 'NV008'),
('LH009', '2024-11-10 16:00:00', N'Đã xác nhận', 'CN001', 'TC009', 'KH009', 'NV001'),
('LH010', '2024-11-15 11:30:00', N'Mới', 'CN002', 'TC010', 'KH010', 'NV003');

-- =================================================================
-- 21. BẢNG PHIEU
-- =================================================================
INSERT INTO PHIEU (MaPhieu, LoaiDichVu, NgayLap, TrangThaiPhieu, TongTienDichVu, MaChiNhanh, MaLichHen, MaHoaDon, MaNhanVienBacSi, MaNhanVienTiepTan_BanHang, MaKhachHang) VALUES
('PH001', N'Khám bệnh', '2024-10-01', N'Hoàn thành', 500000.00, 'CN001', 'LH001', 'HD001', 'NV001', 'NV002', 'KH001'),
('PH002', N'Tiêm phòng', '2024-10-05', N'Hoàn thành', 850000.00, 'CN002', 'LH002', 'HD002', 'NV003', 'NV004', 'KH002'),
('PH003', N'Khám bệnh', '2024-10-10', N'Hoàn thành', 650000.00, 'CN001', 'LH003', 'HD003', 'NV001', 'NV002', 'KH003'),
('PH004', N'Mua hàng', '2024-10-15', N'Hoàn thành', 680000.00, 'CN003', NULL, 'HD004', NULL, 'NV007', 'KH004'),
('PH005', N'Tiêm phòng', '2024-10-20', N'Hoàn thành', 950000.00, 'CN002', 'LH005', 'HD005', 'NV003', 'NV004', 'KH005'),
('PH006', N'Khám bệnh', '2024-10-25', N'Hoàn thành', 800000.00, 'CN001', 'LH006', 'HD006', 'NV001', 'NV002', 'KH006'),
('PH007', N'Mua hàng', '2024-11-01', N'Hoàn thành', 750000.00, 'CN003', NULL, 'HD007', NULL, 'NV007', 'KH007'),
('PH008', N'Khám bệnh', '2024-11-05', N'Hoàn thành', 700000.00, 'CN004', 'LH008', 'HD008', 'NV008', 'NV010', 'KH008'),
('PH009', N'Tiêm phòng', '2024-11-10', N'Đang xử lý', 1200000.00, 'CN001', 'LH009', 'HD009', 'NV001', 'NV002', 'KH009'),
('PH010', N'Mua hàng', '2024-11-15', N'Hoàn thành', 950000.00, 'CN002', NULL, 'HD010', NULL, 'NV004', 'KH010');

-- =================================================================
-- 22. BẢNG PHIEUKHAMBENH
-- =================================================================
-- Chỉ insert các phiếu có LoaiDichVu = 'Khám bệnh' từ bảng PHIEU
INSERT INTO PHIEUKHAMBENH (MaPhieuKham, TrieuChung, ChanDoan, NgayKham, NgayHenTaiKham, MaThuCung) VALUES
('PH001', N'Nôn mửa, tiêu chảy', N'Viêm dạ dày ruột cấp', '2024-10-01', '2024-10-15', 'TC001'),
('PH003', N'Ngứa, rụng lông', N'Viêm da do dị ứng', '2024-10-10', '2024-10-24', 'TC003'),
('PH006', N'Ho, sổ mũi', N'Viêm đường hô hấp trên', '2024-10-25', '2024-11-08', 'TC006'),
('PH008', N'Khập khễnh, đau chân', N'Viêm khớp nhẹ', '2024-11-05', '2024-11-19', 'TC008');

-- =================================================================
-- 23. BẢNG TOATHUOC
-- =================================================================
INSERT INTO TOATHUOC (MaToaThuoc, MaPhieuKham, GhiChu, NgayLapToa, TongTienThuoc) VALUES
('TT001', 'PH001', N'Uống sau ăn', '2024-10-01', 250000.00),
('TT002', 'PH001', N'Chia 3 lần/ngày', '2024-10-01', 210000.00),
('TT003', 'PH003', N'Bôi ngoài da 2 lần/ngày', '2024-10-10', 180000.00),
('TT004', 'PH003', N'Tẩy giun định kỳ', '2024-10-10', 160000.00),
('TT005', 'PH006', N'Uống trước ăn', '2024-10-25', 220000.00),
('TT006', 'PH006', N'Nhỏ tai 2 lần/ngày', '2024-10-25', 135000.00),
('TT007', 'PH008', N'Cho uống với sữa', '2024-11-05', 195000.00),
('TT008', 'PH008', N'Uống liên tục 7 ngày', '2024-11-05', 280000.00),
('TT009', 'PH001', N'Kiêng đồ cay nóng', '2024-10-01', 310000.00),
('TT010', 'PH003', N'Nghỉ ngơi thoải mái', '2024-10-10', 245000.00);

-- =================================================================
-- 24. BẢNG CHITIETTOATHUOC
-- =================================================================
INSERT INTO CHITIETTOATHUOC (MaToaThuoc, MaThuoc, SoLuongThuocMua) VALUES
('TT001', 'TH001', 2),
('TT001', 'TH002', 3),
('TT002', 'TH004', 1),
('TT003', 'TH005', 2),
('TT004', 'TH001', 2),
('TT005', 'TH003', 3),
('TT006', 'TH010', 2),
('TT007', 'TH007', 1),
('TT008', 'TH006', 2),
('TT009', 'TH009', 4);

-- =================================================================
-- 25. BẢNG PHIEUTIEMPHONG
-- =================================================================
-- Chỉ insert các phiếu có LoaiDichVu = 'Tiêm phòng' từ bảng PHIEU
INSERT INTO PHIEUTIEMPHONG (MaPhieuTiemPhong, DanDo, TongTienTiem, MaThuCung, MaGoiTiem) VALUES
('PH002', N'Theo dõi 30 phút sau tiêm', 850000.00, 'TC002', 'GT001'),
('PH005', N'Không tắm trong 3 ngày', 950000.00, 'TC005', 'GT002'),
('PH009', N'Cho nghỉ ngơi sau tiêm', 1200000.00, 'TC009', 'GT003');

-- =================================================================
-- 26. BẢNG CHITIETPHIEUTIEM
-- =================================================================
INSERT INTO CHITIETPHIEUTIEM (MaPhieuTiemPhong, MaVacXin, LieuLuong, NgayTiem, TrangThaiTiem) VALUES
('PH002', 'VX001', 1.00, '2024-10-05', N'Hoàn thành'),
('PH002', 'VX002', 1.00, '2024-10-05', N'Hoàn thành'),
('PH002', 'VX005', 1.00, '2024-10-05', N'Hoàn thành'),
('PH005', 'VX003', 1.00, '2024-10-20', N'Hoàn thành'),
('PH005', 'VX006', 1.00, '2024-10-20', N'Hoàn thành'),
('PH005', 'VX009', 1.00, '2024-10-20', N'Hoàn thành'),
('PH009', 'VX004', 1.00, '2024-11-10', N'Đã tiêm'),
('PH009', 'VX007', 1.00, '2024-11-10', N'Đã tiêm'),
('PH009', 'VX008', 1.00, '2024-11-10', N'Đã tiêm'),
('PH009', 'VX010', 1.00, '2024-11-10', N'Đã tiêm');

-- =================================================================
-- 27. BẢNG PHIEUMUAHANG
-- =================================================================
-- Chỉ insert các phiếu có LoaiDichVu = 'Mua hàng' từ bảng PHIEU
INSERT INTO PHIEUMUAHANG (MaPhieuMuaHang, GhiChu, TongTienSanPham) VALUES
('PH004', N'Khách yêu cầu giao hàng', 680000.00),
('PH007', N'Mua theo khuyến mãi', 750000.00),
('PH010', N'Đóng gói quà tặng', 950000.00);

-- =================================================================
-- 28. BẢNG PHIEUMUAHANG_SANPHAM
-- =================================================================
INSERT INTO PHIEUMUAHANG_SANPHAM (MaPhieuMuaHang, MaSanPham, SoLuongMua) VALUES
('PH004', 'SP001', 1),
('PH004', 'SP003', 1),
('PH004', 'SP008', 2),
('PH004', 'SP004', 1),
('PH007', 'SP002', 1),
('PH007', 'SP005', 2),
('PH007', 'SP009', 10),
('PH010', 'SP006', 5),
('PH010', 'SP007', 2),
('PH010', 'SP010', 4);

-- =================================================================
-- 29. BẢNG DANHGIA
-- =================================================================
INSERT INTO DANHGIA (MaDanhGia, DiemChatLuong, MucDoHaiLong, BinhLuan, MaKhachHang, MaPhieu) VALUES
('DG001', 5, N'Hài lòng', N'Dịch vụ tốt, bác sĩ nhiệt tình', 'KH001', 'PH001'),
('DG002', 4, N'Hài lòng', N'Phòng khám sạch sẽ', 'KH002', 'PH002'),
('DG003', 5, N'Hài lòng', N'Rất hài lòng về dịch vụ', 'KH003', 'PH003'),
('DG004', 3, N'Bình thường', N'Giá hơi cao', 'KH004', 'PH004'),
('DG005', 4, N'Hài lòng', N'Nhân viên thân thiện', 'KH005', 'PH005'),
('DG006', 5, N'Hài lòng', N'Chuyên nghiệp', 'KH006', 'PH006'),
('DG007', 4, N'Hài lòng', N'Giao hàng nhanh', 'KH007', 'PH007'),
('DG008', 5, N'Hài lòng', N'Bác sĩ giỏi, tận tâm', 'KH008', 'PH008'),
('DG009', 3, N'Bình thường', N'Chờ đợi hơi lâu', 'KH009', 'PH009'),
('DG010', 4, N'Hài lòng', N'Sản phẩm chất lượng', 'KH010', 'PH010');

-- =================================================================
-- 30. BẢNG DANHGIA_NHANVIEN
-- =================================================================
INSERT INTO DANHGIA_NHANVIEN (MaNhanVien, MaDanhGia, DiemDanhGia, NhanXet) VALUES
('NV001', 'DG001', 5, N'Bác sĩ rất chuyên nghiệp'),
('NV002', 'DG001', 5, N'Tiếp tân nhiệt tình'),
('NV003', 'DG002', 4, N'Khám kỹ càng'),
('NV004', 'DG002', 4, N'Tư vấn tốt'),
('NV001', 'DG003', 5, N'Giải thích rõ ràng'),
('NV007', 'DG004', 3, N'Cần cải thiện thái độ'),
('NV003', 'DG005', 4, N'Tay nghề cao'),
('NV001', 'DG006', 5, N'Rất tận tâm'),
('NV008', 'DG008', 5, N'Kinh nghiệm tốt'),
('NV004', 'DG010', 4, N'Tư vấn sản phẩm chi tiết');

-- =================================================================
-- 31. BẢNG KHUYENMAI
-- =================================================================
INSERT INTO KHUYENMAI (MaKhuyenMai, MucGiam, TrangThai, MaHoaDon, MaKhachHang) VALUES
('KM001', 10.00, N'Đã áp dụng', 'HD001', 'KH001'),
('KM002', 5.00, N'Đã áp dụng', 'HD002', 'KH002'),
('KM003', 15.00, N'Đã áp dụng', 'HD003', 'KH003'),
('KM004', 8.00, N'Đã áp dụng', 'HD004', 'KH004'),
('KM005', 12.00, N'Đã áp dụng', 'HD005', 'KH005'),
('KM006', 15.00, N'Đã áp dụng', 'HD006', 'KH006'),
('KM007', 7.00, N'Đã áp dụng', 'HD007', 'KH007'),
('KM008', 10.00, N'Đã áp dụng', 'HD008', 'KH008'),
('KM009', 15.00, N'Đã áp dụng', 'HD009', 'KH009'),
('KM010', 9.00, N'Đã áp dụng', 'HD010', 'KH010');

-- =================================================================
-- 32. BẢNG LSDIEUDONG
-- =================================================================
INSERT INTO LSDIEUDONG (MaNhanVien, MaChiNhanh, NgayBatDau, NgayKetThuc) VALUES
('NV001', 'CN001', '2020-01-10', NULL),
('NV002', 'CN001', '2021-03-15', NULL),
('NV003', 'CN002', '2020-06-20', NULL),
('NV004', 'CN002', '2022-01-10', NULL),
('NV005', 'CN001', '2019-05-01', NULL),
('NV006', 'CN003', '2021-08-15', NULL),
('NV007', 'CN003', '2022-04-20', NULL),
('NV008', 'CN004', '2020-09-10', NULL),
('NV009', 'CN002', '2019-03-15', NULL),
('NV010', 'CN004', '2023-01-10', NULL);

-- =================================================================
-- HOÀN TẤT
-- =================================================================
PRINT N'Đã insert thành công 10 dòng cho mỗi bảng!';
-- Đổi mật khẩu -> hash
update TAIKHOAN
set MatKhau = '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui'
GO