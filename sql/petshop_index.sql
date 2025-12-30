use PetShop
go

--===================================KHACH HANG=======================================================
DROP INDEX IF EXISTS IX_SANPHAM_TenHang ON SANPHAM;
GO
CREATE NONCLUSTERED INDEX IX_SANPHAM_TenHang
ON SANPHAM (TenHang)
INCLUDE (GiaBan);

DROP INDEX IF EXISTS IDX_LICHHEN_Doctor_Schedule  ON LICHHEN;
GO
CREATE NONCLUSTERED INDEX IDX_LICHHEN_Doctor_Schedule 
ON LICHHEN (MaNhanVien, NgayGioHen) 
INCLUDE (TrangThai);

DROP INDEX IF EXISTS IDX_LICHHEN_Pet_Date  ON LICHHEN;
GO
CREATE NONCLUSTERED INDEX IDX_LICHHEN_Pet_Date 
ON LICHHEN (MaThuCung, NgayGioHen) 
INCLUDE (MaChiNhanh, TrangThai);

DROP INDEX IF EXISTS IDX_NHANVIEN_Branch ON NHANVIEN;
GO
CREATE NONCLUSTERED INDEX IDX_NHANVIEN_Branch 
ON NHANVIEN (MaChiNhanh) 
INCLUDE (GioBatDau, GioKetThuc);

--=================================TIEP TAN - BAN HANG===============================================
--không có index

--========================================BAC SI====================================================
DROP INDEX IF EXISTS IX_THUOC_CHINHANH_Search ON THUOC_CHINHANH;
CREATE NONCLUSTERED INDEX IX_THUOC_CHINHANH_Search 
ON THUOC_CHINHANH (MaChiNhanh, MaThuoc) 
INCLUDE (SoLuong);

DROP INDEX IF EXISTS IX_THUOC_TenThuoc ON THUOC;
CREATE NONCLUSTERED INDEX IX_THUOC_TenThuoc 
ON THUOC (TenThuoc)
INCLUDE (GiaThuoc, ThanhPhan);

DROP INDEX IF EXISTS IX_TOATHUOC_MaPhieuKham  ON TOATHUOC;
CREATE NONCLUSTERED INDEX IX_TOATHUOC_MaPhieuKham 
ON TOATHUOC (MaPhieuKham)
INCLUDE (MaToaThuoc, NgayLapToa);

DROP INDEX IF EXISTS IX_CHITIETTOATHUOC_Main  ON CHITIETTOATHUOC;
CREATE NONCLUSTERED INDEX IX_CHITIETTOATHUOC_Main 
ON CHITIETTOATHUOC (MaToaThuoc, MaThuoc)
INCLUDE (SoLuongThuocMua);

--======================================QUAN LY - GIAM DOC========================================
CREATE INDEX IX_PHIEU_NamThang_TrangThai
ON PHIEU (TrangThaiPhieu, NgayLap)
INCLUDE (TongTienDichVu, LoaiDichVu);

