USE PetShop;
GO

INSERT INTO TAIKHOAN (TenDangNhap, MatKhau, TrangThai)
VALUES
	('CUS0000001', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
    ('CUS0000002', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000003', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000004', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000005', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000006', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000007', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000008', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000009', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000010', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000011', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000012', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000013', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000014', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000015', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000016', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000017', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000018', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000019', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
	('CUS0000020', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
    ('BS00000002', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),  -- bác sĩ tiếp theo
    ('TT00000002', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),  -- tiếp tân - bán hàng tiếp theo
    ('QL00000002', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),  -- quản lý tiếp theo
    ('GD00000002', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động');  -- giám đốc tiếp theo

INSERT INTO KHACHHANG (MaKhachHang, HoTenKhachHang, SoDienThoai, Email, CCCD, GioiTinh, NgaySinh, TenDangNhap)
VALUES
('KH00000001', N'Khách hàng 01', '0900000001', 'cus01@example.com', '000000000001', N'Nam', '1995-01-01', 'CUS0000001'),
('KH00000002', N'Khách hàng 02', '0900000002', 'cus02@example.com', '000000000002', N'Nữ', '1996-02-02', 'CUS0000002'),
('KH00000003', N'Khách hàng 03', '0900000003', 'cus03@example.com', '000000000003', N'Nam', '1994-03-03', 'CUS0000003'),
('KH00000004', N'Khách hàng 04', '0900000004', 'cus04@example.com', '000000000004', N'Nữ', '1997-04-04', 'CUS0000004'),
('KH00000005', N'Khách hàng 05', '0900000005', 'cus05@example.com', '000000000005', N'Nam', '1993-05-05', 'CUS0000005'),
('KH00000006', N'Khách hàng 06', '0900000006', 'cus06@example.com', '000000000006', N'Nữ', '1998-06-06', 'CUS0000006'),
('KH00000007', N'Khách hàng 07', '0900000007', 'cus07@example.com', '000000000007', N'Nam', '1992-07-07', 'CUS0000007'),
('KH00000008', N'Khách hàng 08', '0900000008', 'cus08@example.com', '000000000008', N'Nữ', '1999-08-08', 'CUS0000008'),
('KH00000009', N'Khách hàng 09', '0900000009', 'cus09@example.com', '000000000009', N'Nam', '1991-09-09', 'CUS0000009'),
('KH00000010', N'Khách hàng 10', '0900000010', 'cus10@example.com', '000000000010', N'Nữ', '2000-10-10', 'CUS0000010'),
('KH00000011', N'Khách hàng 11', '0900000011', 'cus11@example.com', '000000000011', N'Nam', '1990-11-11', 'CUS0000011'),
('KH00000012', N'Khách hàng 12', '0900000012', 'cus12@example.com', '000000000012', N'Nữ', '1989-12-12', 'CUS0000012'),
('KH00000013', N'Khách hàng 13', '0900000013', 'cus13@example.com', '000000000013', N'Nam', '1995-01-13', 'CUS0000013'),
('KH00000014', N'Khách hàng 14', '0900000014', 'cus14@example.com', '000000000014', N'Nữ', '1996-02-14', 'CUS0000014'),
('KH00000015', N'Khách hàng 15', '0900000015', 'cus15@example.com', '000000000015', N'Nam', '1997-03-15', 'CUS0000015'),
('KH00000016', N'Khách hàng 16', '0900000016', 'cus16@example.com', '000000000016', N'Nữ', '1998-04-16', 'CUS0000016'),
('KH00000017', N'Khách hàng 17', '0900000017', 'cus17@example.com', '000000000017', N'Nam', '1999-05-17', 'CUS0000017'),
('KH00000018', N'Khách hàng 18', '0900000018', 'cus18@example.com', '000000000018', N'Nữ', '2000-06-18', 'CUS0000018'),
('KH00000019', N'Khách hàng 19', '0900000019', 'cus19@example.com', '000000000019', N'Nam', '1994-07-19', 'CUS0000019'),
('KH00000020', N'Khách hàng 20', '0900000020', 'cus20@example.com', '000000000020', N'Nữ', '1993-08-20', 'CUS0000020');

SELECT * FROM THUCUNG
INSERT INTO THUCUNG
(MaThuCung, TenThuCung, Loai, Giong, NgaySinh, GioiTinh, TinhTrangSucKhoe, MaKhachHang)
VALUES
-- KH00000001 (3)
('TC00000001', N'Milu',     N'Chó',     N'Poodle',             '2022-05-12', N'Cái',  N'Tiêm phòng đầy đủ',         'KH00000001'),
('TC00000002', N'Bông',     N'Mèo',     N'Anh lông ngắn',      '2021-11-03', N'Đực',  N'Khỏe mạnh',                 'KH00000001'),
('TC00000003', N'Sữa',      N'Hamster', N'Bear',               '2023-02-18', N'Cái',  N'Khỏe mạnh',                 'KH00000001'),

-- KH00000002 (2)
('TC00000004', N'Loki',     N'Chó',     N'Corgi',              '2020-08-21', N'Đực',  N'Tiêm phòng đầy đủ',         'KH00000002'),
('TC00000005', N'Miu',      N'Mèo',     N'Ba Tư',              '2019-12-10', N'Cái',  N'Đã triệt sản',              'KH00000002'),

-- KH00000003 (4)
('TC00000006', N'Pinky',    N'Chó',     N'Chihuahua',          '2021-06-30', N'Cái',  N'Khỏe mạnh',                 'KH00000003'),
('TC00000007', N'Gấu',      N'Chó',     N'Husky',              '2020-01-15', N'Đực',  N'Khỏe mạnh',                 'KH00000003'),
('TC00000008', N'Tí',       N'Mèo',     N'Munchkin',           '2022-09-08', N'Đực',  N'Đang tẩy giun định kỳ',     'KH00000003'),
('TC00000009', N'Bibi',     N'Thỏ',     N'Thỏ mini',           '2023-07-01', N'Cái',  N'Khỏe mạnh',                 'KH00000003'),

-- KH00000004 (1)
('TC00000010', N'Na',       N'Mèo',     N'Mèo ta',             '2021-03-22', N'Cái',  N'Khỏe mạnh',                 'KH00000004'),

-- KH00000005 (3)
('TC00000011', N'Bin',      N'Chó',     N'Phốc sóc',           '2018-10-05', N'Đực',  N'Viêm da nhẹ (đang điều trị)','KH00000005'),
('TC00000012', N'Mỡ',       N'Mèo',     N'Bengal',             '2020-04-14', N'Cái',  N'Tiêm phòng đầy đủ',         'KH00000005'),
('TC00000013', N'Chíp',     N'Chim',    N'Vẹt yến phụng',       '2022-12-02', N'Đực',  N'Khỏe mạnh',                 'KH00000005'),

-- KH00000006 (2)
('TC00000014', N'Tom',      N'Mèo',     N'Anh lông dài',       '2019-05-27', N'Đực',  N'Khỏe mạnh',                 'KH00000006'),
('TC00000015', N'Bơ',       N'Chó',     N'Shiba',              '2021-01-09', N'Cái',  N'Tiêm phòng đầy đủ',         'KH00000006'),

-- KH00000007 (4)
('TC00000016', N'Kiki',     N'Chó',     N'Golden Retriever',   '2020-09-19', N'Cái',  N'Khỏe mạnh',                 'KH00000007'),
('TC00000017', N'Sumo',     N'Chó',     N'Bulldog',            '2018-02-11', N'Đực',  N'Thừa cân nhẹ (theo dõi)',   'KH00000007'),
('TC00000018', N'Nấm',      N'Mèo',     N'Scottish Fold',      '2022-06-07', N'Cái',  N'Khỏe mạnh',                 'KH00000007'),
('TC00000019', N'Bắp',      N'Hamster', N'Robo',               '2023-09-15', N'Đực',  N'Khỏe mạnh',                 'KH00000007'),

-- KH00000008 (1)
('TC00000020', N'Đốm',      N'Chó',     N'Chó ta',             '2017-07-23', N'Đực',  N'Đã tiêm phòng',             'KH00000008'),

-- KH00000009 (3)
('TC00000021', N'Cam',      N'Mèo',     N'Mèo ta',             '2020-11-30', N'Đực',  N'Khỏe mạnh',                 'KH00000009'),
('TC00000022', N'Pudding',  N'Thỏ',     N'Thỏ tai cụp',        '2022-02-05', N'Cái',  N'Khỏe mạnh',                 'KH00000009'),
('TC00000023', N'Max',      N'Chó',     N'Beagle',             '2019-09-12', N'Đực',  N'Đang tẩy giun định kỳ',     'KH00000009'),

-- KH00000010 (2)
('TC00000024', N'Pepsi',    N'Chó',     N'Pug',                '2021-08-03', N'Cái',  N'Khỏe mạnh',                 'KH00000010'),
('TC00000025', N'Nina',     N'Mèo',     N'Ragdoll',            '2020-03-18', N'Cái',  N'Tiêm phòng đầy đủ',         'KH00000010'),

-- KH00000011 (3)
('TC00000026', N'Lucky',    N'Chó',     N'Border Collie',      '2018-06-26', N'Đực',  N'Khỏe mạnh',                 'KH00000011'),
('TC00000027', N'Momo',     N'Mèo',     N'Xiêm',               '2019-01-17', N'Cái',  N'Đã triệt sản',              'KH00000011'),
('TC00000028', N'Bông Gòn', N'Chim',    N'Chào mào',           '2021-10-09', N'Đực',  N'Khỏe mạnh',                 'KH00000011'),

-- KH00000012 (1)
('TC00000029', N'Ruby',     N'Chó',     N'Dachshund',          '2022-04-20', N'Cái',  N'Khỏe mạnh',                 'KH00000012'),

-- KH00000013 (2)
('TC00000030', N'Gừng',     N'Mèo',     N'Mèo ta',             '2021-12-25', N'Cái',  N'Khỏe mạnh',                 'KH00000013'),
('TC00000031', N'Kẹo',      N'Hamster', N'Winter White',       '2023-03-10', N'Cái',  N'Khỏe mạnh',                 'KH00000013'),

-- KH00000014 (4)
('TC00000032', N'Bảo',      N'Chó',     N'Samoyed',            '2020-12-01', N'Đực',  N'Tiêm phòng đầy đủ',         'KH00000014'),
('TC00000033', N'Yuki',     N'Mèo',     N'Maine Coon',         '2019-07-14', N'Cái',  N'Khỏe mạnh',                 'KH00000014'),
('TC00000034', N'Trắng',    N'Thỏ',     N'Thỏ mini',           '2022-09-29', N'Cái',  N'Đang theo dõi tiêu hóa',    'KH00000014'),
('TC00000035', N'Leo',      N'Chó',     N'Poodle',             '2021-02-08', N'Đực',  N'Khỏe mạnh',                 'KH00000014'),

-- KH00000015 (1)
('TC00000036', N'Bella',    N'Mèo',     N'Anh lông ngắn',      '2020-05-06', N'Cái',  N'Tiêm phòng đầy đủ',         'KH00000015'),

-- KH00000016 (2)
('TC00000037', N'Kumo',     N'Chó',     N'Akita',              '2018-09-03', N'Đực',  N'Khỏe mạnh',                 'KH00000016'),
('TC00000038', N'Bánh',     N'Mèo',     N'Bengal',             '2022-01-19', N'Đực',  N'Đang tẩy giun định kỳ',     'KH00000016'),

-- KH00000017 (3)
('TC00000039', N'Gạo',      N'Chó',     N'Chó ta',             '2017-04-11', N'Cái',  N'Khỏe mạnh',                 'KH00000017'),
('TC00000040', N'Choco',    N'Chó',     N'Poodle',             '2021-09-26', N'Đực',  N'Khỏe mạnh',                 'KH00000017'),
('TC00000041', N'Sushi',    N'Mèo',     N'Xiêm',               '2020-02-28', N'Cái',  N'Đã tiêm phòng',             'KH00000017'),

-- KH00000018 (1)
('TC00000042', N'Pao',      N'Thỏ',     N'Thỏ tai cụp',        '2023-01-05', N'Đực',  N'Khỏe mạnh',                 'KH00000018'),

-- KH00000019 (2)
('TC00000043', N'Tí Nị',    N'Hamster', N'Campbell',           '2023-06-12', N'Đực',  N'Khỏe mạnh',                 'KH00000019'),
('TC00000044', N'Bon',      N'Chó',     N'Corgi',              '2019-08-16', N'Đực',  N'Tiêm phòng đầy đủ',         'KH00000019'),

-- KH00000020 (3)
('TC00000045', N'Minty',    N'Mèo',     N'Scottish Fold',      '2021-07-02', N'Cái',  N'Khỏe mạnh',                 'KH00000020'),
('TC00000046', N'Đậu',      N'Chó',     N'Phốc sóc',           '2022-11-11', N'Cái',  N'Khỏe mạnh',                 'KH00000020'),
('TC00000047', N'Rio',      N'Chim',    N'Vẹt yến phụng',       '2022-03-23', N'Đực',  N'Khỏe mạnh',                 'KH00000020');


INSERT INTO CHINHANH (MaChiNhanh, TenChiNhanh, DiaChi, SoDienThoai, ThoiGianMo, ThoiGianDong)
VALUES 
('CN01', N'Chi nhánh thử nghiệm', N'123 Đường ABC, TP.HCM', '0900000000', '08:00', '17:00'),
('CN02', N'Chi nhánh Quận 3',  N'Quận 3, TP.HCM',  '0900000002', '08:00', '20:00'),
('CN03', N'Chi nhánh Quận 5',  N'Quận 5, TP.HCM',  '0900000003', '08:00', '20:00'),
('CN04', N'Chi nhánh Quận 7',  N'Quận 7, TP.HCM',  '0900000004', '08:00', '20:00'),
('CN05', N'Chi nhánh Quận 10', N'Quận 10, TP.HCM', '0900000005', '08:00', '20:00'),
('CN06', N'Chi nhánh Tân Bình',N'Q.Tân Bình, TP.HCM','0900000006','08:00', '20:00'),
('CN07', N'Chi nhánh Gò Vấp',  N'Q.Gò Vấp, TP.HCM','0900000007', '08:00', '20:00'),
('CN08', N'Chi nhánh Thủ Đức', N'TP.Thủ Đức, TP.HCM','0900000008','08:00','20:00'),
('CN09', N'Chi nhánh Bình Thạnh',N'Q.Bình Thạnh, TP.HCM','0900000009','08:00','20:00');

INSERT INTO NHANVIEN
(
    MaNhanVien,
    HoTen,
    NgaySinh,
    GioiTinh,
    NgayVaoLam,
    ChucVu,
    LuongCoBan,
    GioBatDau,
    GioKetThuc,
    MaChiNhanh,
    TenDangNhap
)
VALUES
-- Bác sĩ
(
    'NVBS000001',
    N'Bác sĩ Thử nghiệm',
    '1990-01-01',
    N'Nam',
    '2024-01-01',
    N'Bác sĩ',
    15000000,
    '08:00:00',
    '17:00:00',
    'CN01',
    'BS00000002'
),
-- Tiếp tân - Bán hàng
(
    'NVTT000001',
    N'Tiếp tân Test',
    '1998-02-02',
    N'Nữ',
    '2024-01-01',
    N'Tiếp tân - Bán hàng',
    8000000,
    '07:30:00',
    '16:30:00',
    'CN01',
    'TT00000002'
),
-- Quản lý
(
    'NVQL000001',
    N'Quản lý Test',
    '1985-03-03',
    N'Nam',
    '2024-01-01',
    N'Quản lý',
    20000000,
    '09:00:00',
    '18:00:00',
    'CN01',
    'QL00000002'
),
-- Giám đốc
(
    'NVGD000001',
    N'Giám đốc Test',
    '1980-04-04',
    N'Nam',
    '2024-01-01',
    N'Giám đốc',
    30000000,
    '09:00:00',
    '19:00:00',
    'CN01',
    'GD00000002'
);


select * from NHANVIEN
select * from CHINHANH
select * from TAIKHOAN
select * from KHACHHANG
select * from THUCUNG



---============================================LỊCH KHÁM + LỊCH TIÊM + GÓI TIÊM + HÓA ĐƠN================================================
INSERT INTO LICHHEN (MaLichHen, NgayGioHen, TrangThai, MaChiNhanh, MaThuCung, MaKhachHang, MaNhanVien)
VALUES
('LH00000001', '2025-12-10 09:00:00', N'Đã đến',      'CN01', 'TC00000001', 'KH00000001', 'NVTT000001'),
('LH00000002', '2025-12-10 10:30:00', N'Đã đến',      'CN01', 'TC00000002', 'KH00000001', 'NVTT000001'),
('LH00000003', '2025-12-11 14:00:00', N'Đã xác nhận', 'CN01', 'TC00000003', 'KH00000001', 'NVTT000001'),
('LH00000004', '2025-12-12 09:15:00', N'Đã đến',      'CN01', 'TC00000004', 'KH00000002', 'NVTT000001'),
('LH00000005', '2025-12-12 15:30:00', N'Đã xác nhận',         'CN01', 'TC00000005', 'KH00000002', 'NVTT000001'),
('LH00000006', '2025-12-13 08:45:00', N'Đã xác nhận', 'CN01', 'TC00000006', 'KH00000003', 'NVTT000001'),
('LH00000007', '2025-12-13 10:00:00', N'Đã đến',      'CN01', 'TC00000007', 'KH00000003', 'NVTT000001'),
('LH00000008', '2025-12-14 13:30:00', N'Đã xác nhận',         'CN01', 'TC00000008', 'KH00000003', 'NVTT000001'),
('LH00000009', '2025-12-14 16:00:00', N'Đã xác nhận', 'CN01', 'TC00000009', 'KH00000003', 'NVTT000001'),
('LH00000010', '2025-12-15 09:00:00', N'Đã đến',      'CN01', 'TC00000010', 'KH00000004', 'NVTT000001'),
('LH00000011', '2025-12-16 10:00:00', N'Đã đến',      'CN01', 'TC00000011', 'KH00000005', 'NVTT000001'),
('LH00000012', '2025-12-16 14:30:00', N'Đã xác nhận', 'CN01', 'TC00000012', 'KH00000005', 'NVTT000001'),
('LH00000013', '2025-12-17 09:30:00', N'Đã xác nhận',  'CN01', 'TC00000013', 'KH00000005', 'NVTT000001'),
('LH00000014', '2025-12-18 08:30:00', N'Đã xác nhận', 'CN01', 'TC00000014', 'KH00000006', 'NVTT000001'),
('LH00000015', '2025-12-18 15:00:00', N'Đã đến',      'CN01', 'TC00000015', 'KH00000006', 'NVTT000001'),
('LH00000016', '2025-12-19 09:00:00', N'Đã xác nhận', 'CN01', 'TC00000016', 'KH00000007', 'NVTT000001'),
('LH00000017', '2025-12-19 11:00:00', N'Đã xác nhận', 'CN01', 'TC00000017', 'KH00000007', 'NVTT000001'),
('LH00000018', '2025-12-20 14:00:00', N'Đã xác nhận', 'CN01', 'TC00000018', 'KH00000007', 'NVTT000001'),
('LH00000019', '2025-12-21 10:30:00', N'Đã xác nhận', 'CN01', 'TC00000019', 'KH00000007', 'NVTT000001'),
('LH00000020', '2025-12-22 09:15:00', N'Đã xác nhận', 'CN01', 'TC00000020', 'KH00000008', 'NVTT000001');

INSERT INTO PHIEU
(MaPhieu, LoaiDichVu, NgayLap, TrangThaiPhieu, TongTienDichVu, MaChiNhanh, MaLichHen, MaHoaDon, MaNhanVienBacSi, MaNhanVienTiepTan_BanHang, MaKhachHang)
VALUES
('PH00000001', N'Khám bệnh',  '2025-12-11', N'Đã thanh toán', 350000, 'CN01', 'LH00000001', 'HD00000001', 'NVBS000001', 'NVTT000001', 'KH00000001'),
('PH00000002', N'Khám bệnh',  '2025-12-11', N'Đã thanh toán', 250000, 'CN01', 'LH00000002', 'HD00000002', 'NVBS000001', 'NVTT000001', 'KH00000001'),
('PH00000003', N'Khám bệnh',  '2025-12-12', N'Chưa thanh toán',300000,'CN01', 'LH00000003', 'HD00000003', 'NVBS000001', 'NVTT000001', 'KH00000001'),
('PH00000004', N'Khám bệnh',  '2025-12-13', N'Đã thanh toán', 400000, 'CN01', 'LH00000004', 'HD00000004', 'NVBS000001', 'NVTT000001', 'KH00000002'),
('PH00000005', N'Khám bệnh',  '2025-12-13', N'Đã hủy',        200000, 'CN01', 'LH00000005', 'HD00000005', 'NVBS000001', 'NVTT000001', 'KH00000002'),
('PH00000006', N'Khám bệnh',  '2025-12-14', N'Chưa thanh toán',280000,'CN01', 'LH00000006', 'HD00000006', 'NVBS000001', 'NVTT000001', 'KH00000003'),
('PH00000007', N'Khám bệnh',  '2025-12-14', N'Đã thanh toán', 450000, 'CN01', 'LH00000007', 'HD00000007', 'NVBS000001', 'NVTT000001', 'KH00000003'),
('PH00000008', N'Khám bệnh',  '2025-12-15', N'Chưa thanh toán',220000,'CN01', 'LH00000008', 'HD00000008', 'NVBS000001', 'NVTT000001', 'KH00000003'),
('PH00000009', N'Khám bệnh',  '2025-12-15', N'Chưa thanh toán',260000,'CN01', 'LH00000009', 'HD00000009', 'NVBS000001', 'NVTT000001', 'KH00000003'),
('PH00000010', N'Khám bệnh',  '2025-12-16', N'Đã thanh toán', 300000, 'CN01', 'LH00000010', 'HD00000010', 'NVBS000001', 'NVTT000001', 'KH00000004'),

-- 10 phiếu TIÊM PHÒNG (NgayLap = Ngày hẹn + 1)
('PH00000011', N'Tiêm phòng', '2025-12-17', N'Đã thanh toán', 500000, 'CN01', 'LH00000011', 'HD00000011', 'NVBS000001', 'NVTT000001', 'KH00000005'),
('PH00000012', N'Tiêm phòng', '2025-12-17', N'Chưa thanh toán',650000,'CN01', 'LH00000012', 'HD00000012', 'NVBS000001', 'NVTT000001', 'KH00000005'),
('PH00000013', N'Tiêm phòng', '2025-12-18', N'Chưa thanh toán',350000,'CN01', 'LH00000013', 'HD00000013', 'NVBS000001', 'NVTT000001', 'KH00000005'),
('PH00000014', N'Tiêm phòng', '2025-12-19', N'Chưa thanh toán',400000,'CN01', 'LH00000014', 'HD00000014', 'NVBS000001', 'NVTT000001', 'KH00000006'),
('PH00000015', N'Tiêm phòng', '2025-12-19', N'Đã thanh toán', 700000, 'CN01', 'LH00000015', 'HD00000015', 'NVBS000001', 'NVTT000001', 'KH00000006'),
('PH00000016', N'Tiêm phòng', '2025-12-20', N'Chưa thanh toán',550000,'CN01', 'LH00000016', 'HD00000016', 'NVBS000001', 'NVTT000001', 'KH00000007'),
('PH00000017', N'Tiêm phòng', '2025-12-20', N'Chưa thanh toán',600000,'CN01', 'LH00000017', 'HD00000017', 'NVBS000001', 'NVTT000001', 'KH00000007'),
('PH00000018', N'Tiêm phòng', '2025-12-21', N'Chưa thanh toán',450000,'CN01', 'LH00000018', 'HD00000018', 'NVBS000001', 'NVTT000001', 'KH00000007'),
('PH00000019', N'Tiêm phòng', '2025-12-22', N'Chưa thanh toán',380000,'CN01', 'LH00000019', 'HD00000019', 'NVBS000001', 'NVTT000001', 'KH00000007'),
('PH00000020', N'Tiêm phòng', '2025-12-23', N'Chưa thanh toán',420000,'CN01', 'LH00000020', 'HD00000020', 'NVBS000001', 'NVTT000001', 'KH00000008'),

--10 phiếu mua hàng
('PH00000021', N'Mua hàng', '2025-12-23', N'Đã thanh toán',   150000, 'CN01', NULL, 'HD00000021', NULL, 'NVTT000001', 'KH00000001'),
('PH00000022', N'Mua hàng', '2025-12-23', N'Đã thanh toán',   280000, 'CN01', NULL, 'HD00000022', NULL, 'NVTT000001', 'KH00000002'),
('PH00000023', N'Mua hàng', '2025-12-24', N'Chưa thanh toán', 990000, 'CN01', NULL, 'HD00000023', NULL, 'NVTT000001', 'KH00000003'),
('PH00000024', N'Mua hàng', '2025-12-24', N'Đã thanh toán',   120000, 'CN01', NULL, 'HD00000024', NULL, 'NVTT000001', 'KH00000004'),
('PH00000025', N'Mua hàng', '2025-12-25', N'Đã thanh toán',   450000, 'CN01', NULL, 'HD00000025', NULL, 'NVTT000001', 'KH00000005'),
('PH00000026', N'Mua hàng', '2025-12-25', N'Chưa thanh toán', 760000, 'CN01', NULL, 'HD00000026', NULL, 'NVTT000001', 'KH00000006'),
('PH00000027', N'Mua hàng', '2025-12-26', N'Đã thanh toán',   210000, 'CN01', NULL, 'HD00000027', NULL, 'NVTT000001', 'KH00000007'),
('PH00000028', N'Mua hàng', '2025-12-26', N'Đã thanh toán',   330000, 'CN01', NULL, 'HD00000028', NULL, 'NVTT000001', 'KH00000008'),
('PH00000029', N'Mua hàng', '2025-12-27', N'Chưa thanh toán', 540000, 'CN01', NULL, 'HD00000029', NULL, 'NVTT000001', 'KH00000009'),
('PH00000030', N'Mua hàng', '2025-12-27', N'Đã thanh toán',   880000, 'CN01', NULL, 'HD00000030', NULL, 'NVTT000001', 'KH00000010');



INSERT INTO PHIEUKHAMBENH (MaPhieuKham, TrieuChung, ChanDoan, NgayKham, NgayHenTaiKham, MaThuCung)
VALUES
('PH00000001', N'Ho nhẹ, chảy mũi',          N'Viêm hô hấp nhẹ',        '2025-12-11', '2025-12-12', 'TC00000001'),
('PH00000002', N'Biếng ăn, mệt',             N'Rối loạn tiêu hóa',      '2025-12-11', '2025-12-12', 'TC00000002'),
('PH00000003', N'Ngứa da, gãi nhiều',        N'Viêm da dị ứng',         '2025-12-12', '2025-12-13', 'TC00000003'),
('PH00000004', N'Sốt nhẹ, lờ đờ',            N'Nghi nhiễm siêu vi',     '2025-12-13', '2025-12-14', 'TC00000004'),
('PH00000005', N'Đã hủy lịch',               N'Không khám',             '2025-12-13', '2025-12-14', 'TC00000005'),
('PH00000006', N'Tiêu chảy nhẹ',             N'Rối loạn tiêu hóa nhẹ',  '2025-12-14', '2025-12-15', 'TC00000006'),
('PH00000007', N'Đau chân, đi khập khiễng',  N'Chấn thương phần mềm',   '2025-12-14', '2025-12-15', 'TC00000007'),
('PH00000008', N'Chảy nước mắt, đỏ mắt',     N'Viêm kết mạc',           '2025-12-15', '2025-12-16', 'TC00000008'),
('PH00000009', N'Biếng ăn, sụt cân nhẹ',     N'Tẩy giun/kiểm tra ký sinh','2025-12-15','2025-12-18', 'TC00000009'),
('PH00000010', N'Hắt hơi, nghẹt mũi',        N'Viêm mũi nhẹ',           '2025-12-16', '2025-12-17', 'TC00000010');



INSERT INTO PHIEUTIEMPHONG (MaPhieuTiemPhong, DanDo, TongTienTiem, MaThuCung, MaGoiTiem)
VALUES
('PH00000011', N'Theo dõi 30 phút sau tiêm, hạn chế vận động mạnh 24h', 500000, 'TC00000011', 'GT00000001'),
('PH00000012', N'Uống đủ nước, theo dõi phản ứng tại chỗ tiêm',         650000, 'TC00000012', 'GT00000002'),
('PH00000013', N'Tránh tắm 2 ngày, theo dõi sốt nhẹ',                   350000, 'TC00000013', 'GT00000003'),
('PH00000014', N'Theo dõi ăn uống 24h, liên hệ nếu nôn/tiêu chảy',      400000, 'TC00000014', 'GT00000001'),
('PH00000015', N'Tái tiêm đúng lịch, theo dõi phản ứng dị ứng',         700000, 'TC00000015', 'GT00000002'),
('PH00000016', N'Không vận động mạnh, theo dõi sưng đỏ tại chỗ tiêm',   550000, 'TC00000016', 'GT00000003'),
('PH00000017', N'Theo dõi thân nhiệt, ăn uống bình thường nếu ổn',      600000, 'TC00000017', 'GT00000001'),
('PH00000018', N'Tránh tắm 48h, bổ sung nước',                           450000, 'TC00000018', 'GT00000002'),
('PH00000019', N'Theo dõi phản ứng trong 24h, liên hệ nếu bất thường',  380000, 'TC00000019', 'GT00000003'),
('PH00000020', N'Tái khám nếu có dấu hiệu mệt kéo dài',                  420000, 'TC00000020', 'GT00000001');

INSERT INTO GOITIEMPHONG (MaGoiTiem, TenGoi, ThoiHanThang, UuDai)
VALUES
('GT00000001', N'Gói cơ bản', 12, 5),
('GT00000002', N'Gói tiêu chuẩn', 12, 10),
('GT00000003', N'Gói nâng cao', 12, 15);

select * from HOADON
select * from HOADON_THUCUNG
INSERT INTO HOADON_THUCUNG (MaHoaDon, MaThuCung)
SELECT  h.MaHoaDon,
        tc.MaThuCung
FROM HOADON h
CROSS APPLY (
    SELECT TOP (1) t.MaThuCung
    FROM THUCUNG t
    WHERE t.MaKhachHang = h.MaKhachHang
    ORDER BY t.MaThuCung
) tc;


INSERT INTO HOADON (MaHoaDon, NgayLap, HinhThucThanhToan, ThanhTien, MaNhanVien, MaKhachHang)
VALUES
 ('HD00000001', '2025-12-11', N'Tiền mặt',     350000, 'NVTT000001', 'KH00000001'),
('HD00000002', '2025-12-11', N'Chuyển khoản', 250000, 'NVTT000001', 'KH00000001'),
('HD00000003', '2025-12-12', N'Tiền mặt',     300000, 'NVTT000001', 'KH00000001'),
('HD00000004', '2025-12-13', N'Chuyển khoản', 400000, 'NVTT000001', 'KH00000002'),
('HD00000005', '2025-12-13', N'Tiền mặt',     200000, 'NVTT000001', 'KH00000002'),
('HD00000006', '2025-12-14', N'Chuyển khoản', 280000, 'NVTT000001', 'KH00000003'),
('HD00000007', '2025-12-14', N'Tiền mặt',     450000, 'NVTT000001', 'KH00000003'),
('HD00000008', '2025-12-15', N'Chuyển khoản', 220000, 'NVTT000001', 'KH00000003'),
('HD00000009', '2025-12-15', N'Tiền mặt',     260000, 'NVTT000001', 'KH00000003'),
('HD00000010', '2025-12-16', N'Chuyển khoản', 300000, 'NVTT000001', 'KH00000004'),
('HD00000011', '2025-12-17', N'Tiền mặt',     500000, 'NVTT000001', 'KH00000005'),
('HD00000012', '2025-12-17', N'Chuyển khoản', 650000, 'NVTT000001', 'KH00000005'),
('HD00000013', '2025-12-18', N'Tiền mặt',     350000, 'NVTT000001', 'KH00000005'),
('HD00000014', '2025-12-19', N'Chuyển khoản', 400000, 'NVTT000001', 'KH00000006'),
('HD00000015', '2025-12-19', N'Tiền mặt',     700000, 'NVTT000001', 'KH00000006'),
('HD00000016', '2025-12-20', N'Chuyển khoản', 550000, 'NVTT000001', 'KH00000007'),
('HD00000017', '2025-12-20', N'Tiền mặt',     600000, 'NVTT000001', 'KH00000007'),
('HD00000018', '2025-12-21', N'Chuyển khoản', 450000, 'NVTT000001', 'KH00000007'),
('HD00000019', '2025-12-22', N'Tiền mặt',     380000, 'NVTT000001', 'KH00000007'),
('HD00000020', '2025-12-23', N'Chuyển khoản', 420000, 'NVTT000001', 'KH00000008'),
('HD00000021', '2025-12-23', N'Tiền mặt',     150000, 'NVTT000001', 'KH00000001'),
('HD00000022', '2025-12-23', N'Chuyển khoản', 280000, 'NVTT000001', 'KH00000002'),
('HD00000023', '2025-12-24', N'Tiền mặt',     990000, 'NVTT000001', 'KH00000003'),
('HD00000024', '2025-12-24', N'Chuyển khoản', 120000, 'NVTT000001', 'KH00000004'),
('HD00000025', '2025-12-25', N'Tiền mặt',     450000, 'NVTT000001', 'KH00000005'),
('HD00000026', '2025-12-25', N'Chuyển khoản', 760000, 'NVTT000001', 'KH00000006'),
('HD00000027', '2025-12-26', N'Tiền mặt',     210000, 'NVTT000001', 'KH00000007'),
('HD00000028', '2025-12-26', N'Chuyển khoản', 330000, 'NVTT000001', 'KH00000008'),
('HD00000029', '2025-12-27', N'Tiền mặt',     540000, 'NVTT000001', 'KH00000009'),
('HD00000030', '2025-12-27', N'Chuyển khoản', 880000, 'NVTT000001', 'KH00000010')

INSERT INTO VACXIN (MaVacXin, TenVacXin, NgaySanXuat, GhiChu, GiaBanVacXin)
VALUES
('VX00000001', N'Vaccine 5in1 (Chó)',        '2024-01-10', N'Phòng bệnh tổng hợp', 250000),
('VX00000002', N'Vaccine 7in1 (Chó)',        '2024-02-05', N'Gói nâng cao',        320000),
('VX00000003', N'Dại (Rabies) - Chó mèo',    '2024-01-20', N'Tiêm nhắc định kỳ',   180000),
('VX00000004', N'Care (Distemper) - Chó',    '2024-03-01', N'Bệnh truyền nhiễm',   200000),
('VX00000005', N'Parvo - Chó',               '2024-03-12', N'Bệnh đường ruột',     210000),
('VX00000006', N'Ho cũi chó (Kennel Cough)', '2024-04-02', N'Khuyến nghị tiêm',    190000),
('VX00000007', N'Lepto - Chó',               '2024-04-15', N'Bệnh xoắn khuẩn',     230000),
('VX00000008', N'Corona - Chó',              '2024-05-01', N'Bệnh virus',          170000),
('VX00000009', N'Viêm gan (Hepatitis) - Chó','2024-05-18', N'Bệnh truyền nhiễm',   220000),
('VX00000010', N'Giảm bạch cầu - Mèo',       '2024-01-08', N'Feline Panleukopenia',240000),
('VX00000011', N'Calici - Mèo',              '2024-02-14', N'Feline Calicivirus',  210000),
('VX00000012', N'Herpes - Mèo',              '2024-02-28', N'FHV-1',               210000),
('VX00000013', N'3in1 (Mèo)',                '2024-03-20', N'Combo cơ bản',        260000),
('VX00000014', N'4in1 (Mèo)',                '2024-04-10', N'Combo tiêu chuẩn',    300000),
('VX00000015', N'FeLV (Bạch cầu) - Mèo',     '2024-06-02', N'Khuyến nghị test trước',330000),
('VX00000016', N'FIP hỗ trợ - Mèo',          '2024-06-18', N'Chỉ định theo bác sĩ',350000),
('VX00000017', N'Ve tả (Chó)',               '2024-07-01', N'Booster',             160000),
('VX00000018', N'Pi (Parainfluenza) - Chó',  '2024-07-12', N'Tổ hợp hô hấp',       185000),
('VX00000019', N'Bordetella - Chó',          '2024-08-05', N'Ho cũi chó',          195000),
('VX00000020', N'Dại (Rabies) - Premium',    '2024-08-20', N'Loại premium',        220000);

INSERT INTO GOITIEM_VACXIN (MaGoiTiem, MaVacXin)
VALUES
-- GT00000001: cơ bản (1 mũi) - 6 options
('GT00000001', 'VX00000003'),
('GT00000001', 'VX00000001'),
('GT00000001', 'VX00000013'),
('GT00000001', 'VX00000010'),
('GT00000001', 'VX00000020'),
('GT00000001', 'VX00000017'),

-- GT00000002: tiêu chuẩn (2 mũi) - 7 options
('GT00000002', 'VX00000002'),
('GT00000002', 'VX00000003'),
('GT00000002', 'VX00000014'),
('GT00000002', 'VX00000004'),
('GT00000002', 'VX00000005'),
('GT00000002', 'VX00000011'),
('GT00000002', 'VX00000012'),

-- GT00000003: nâng cao (3 mũi) - 7 options
('GT00000003', 'VX00000002'),
('GT00000003', 'VX00000003'),
('GT00000003', 'VX00000006'),
('GT00000003', 'VX00000007'),
('GT00000003', 'VX00000009'),
('GT00000003', 'VX00000015'),
('GT00000003', 'VX00000018');

INSERT INTO VACXIN_CHINHANH (MaVacXin, MaChiNhanh, SoLuongTon)
VALUES
('VX00000001','CN01', 30),
('VX00000002','CN01', 25),
('VX00000003','CN01', 40),
('VX00000004','CN01', 20),
('VX00000005','CN01', 22),
('VX00000006','CN01', 18),
('VX00000007','CN01', 15),
('VX00000008','CN01', 16),
('VX00000009','CN01', 14),
('VX00000010','CN01', 28),
('VX00000011','CN01', 26),
('VX00000012','CN01', 24),
('VX00000013','CN01', 35),
('VX00000014','CN01', 23),
('VX00000015','CN01', 12),
('VX00000016','CN01', 10),
('VX00000017','CN01', 19),
('VX00000018','CN01', 17),
('VX00000019','CN01', 21),
('VX00000020','CN01', 27);


INSERT INTO TAIKHOAN (TenDangNhap, MatKhau, TrangThai)
VALUES ('BS00000003', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động'),
('BS00000004', '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui', N'Hoạt động')

INSERT INTO NHANVIEN (MaNhanVien, HoTen, NgaySinh, GioiTinh, NgayVaoLam, ChucVu, LuongCoBan, GioBatDau, GioKetThuc, MaChiNhanh, TenDangNhap)
VALUES 
('NVBS000003', N'Nguyễn Văn A', '1980-01-01', 'Nam', '2020-01-01', N'Bác sĩ', 15000000, '08:00:00', '17:00:00', 'CN01', 'BS00000003'),
('NVBS000004', N'Trần Thị B', '1985-05-05', N'Nữ', '2021-06-01', N'Bác sĩ', 16000000, '09:00:00', '18:00:00', 'CN01', 'BS00000004');

INSERT INTO THEHOIVIEN (MaThe, Cap, ChiTieuTrenNam, DiemLoyalty, MaKhachHang)
VALUES
('TH00000001', N'Cơ bản',     1000000,  100, 'KH00000001'),
('TH00000002', N'Cơ bản',     1200000,  120, 'KH00000002'),
('TH00000003', N'Cơ bản',     1500000,  150, 'KH00000003'),
('TH00000004', N'Cơ bản',     1800000,  180, 'KH00000004'),
('TH00000005', N'Cơ bản',     2000000,  200, 'KH00000005'),
('TH00000006', N'Cơ bản',     2300000,  230, 'KH00000006'),
('TH00000007', N'Cơ bản',     2600000,  260, 'KH00000007'),
('TH00000008', N'Cơ bản',     3000000,  300, 'KH00000008'),
('TH00000009', N'Cơ bản',     3300000,  330, 'KH00000009'),
('TH00000010', N'Cơ bản',     3600000,  360, 'KH00000010'),

('TH00000011', N'Thân thiết', 5000000,  500, 'KH00000011'),
('TH00000012', N'Thân thiết', 5500000,  550, 'KH00000012'),
('TH00000013', N'Thân thiết', 6000000,  600, 'KH00000013'),
('TH00000014', N'Thân thiết', 6500000,  650, 'KH00000014'),
('TH00000015', N'Thân thiết', 7000000,  700, 'KH00000015'),
('TH00000016', N'Thân thiết', 7500000,  750, 'KH00000016'),
('TH00000017', N'Thân thiết', 8000000,  800, 'KH00000017'),

('TH00000018', N'VIP',       12000000, 1200, 'KH00000018'),
('TH00000019', N'VIP',       15000000, 1500, 'KH00000019'),
('TH00000020', N'VIP',       18000000, 1800, 'KH00000020');

select * from THEHOIVIEN
select * from TAIKHOAN
select * from KHACHHANG
select * from THUCUNG
select * from NHANVIEN
select * from CHINHANH
select * from LICHHEN
where MaThuCung = 'TC00000052'
select * from PHIEUTIEMPHONG
select * from VACXIN
select * from GOITIEM_VACXIN
select * from HOADON
select * from PHIEU