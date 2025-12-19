CREATE OR ALTER PROCEDURE SP_CN_ThongKeDoanhThuTheoDichVu
    @Thang INT,
    @Nam INT, 
	@MaChiNhanh CHAR(10)
AS
BEGIN
    SELECT 
        p.LoaiDichVu,
        COUNT(p.MaPhieu) AS SoLuongPhieu,
        SUM(p.TongTienDichVu) AS TongDoanhThu,
        AVG(p.TongTienDichVu) AS TrungBinhDoanhThu
    FROM PHIEU p
    WHERE MONTH(p.NgayLap) = @Thang AND YEAR(p.NgayLap) = @Nam
		AND p.MaChiNhanh = @MaChiNhanh
    GROUP BY p.LoaiDichVu
    ORDER BY TongDoanhThu DESC
END
GO


CREATE OR ALTER PROCEDURE SP_CN_ThongKeDoanhThu6ThangGanNhat
	@MaChiNhanh CHAR(10)
AS
BEGIN
    SELECT 
        YEAR(p.NgayLap) AS Nam,
        MONTH(p.NgayLap) AS Thang,
        COUNT(DISTINCT p.MaPhieu) AS SoPhieu,
        COUNT(DISTINCT p.MaKhachHang) AS SoKhachHang,
        SUM(p.TongTienDichVu) AS TongDoanhThu,
        AVG(p.TongTienDichVu) AS TrungBinhPhieu
    FROM PHIEU p
    WHERE p.NgayLap >= DATEADD(MONTH, -6, GETDATE()) AND p.MaChiNhanh = @MaChiNhanh
    GROUP BY YEAR(p.NgayLap), MONTH(p.NgayLap)
    ORDER BY Nam DESC, Thang DESC
END
GO


CREATE OR ALTER PROCEDURE SP_CN_ThongKeDoanhThuThang
    @Thang INT,
    @Nam INT,
	@MaChiNhanh CHAR(10)
AS
BEGIN
    SELECT 
        COUNT(DISTINCT p.MaPhieu) AS SoPhieu,
        COUNT(DISTINCT p.MaKhachHang) AS SoKhachHang,
        SUM(p.TongTienDichVu) AS TongDoanhThu,
        AVG(p.TongTienDichVu) AS TrungBinhMoiPhieu,
        SUM(CASE WHEN p.LoaiDichVu = N'Khám bệnh' THEN p.TongTienDichVu ELSE 0 END) AS DoanhThuKhamBenh,
        SUM(CASE WHEN p.LoaiDichVu = N'Tiêm phòng' THEN p.TongTienDichVu ELSE 0 END) AS DoanhThuTiemPhong,
        SUM(CASE WHEN p.LoaiDichVu = N'Mua hàng' THEN p.TongTienDichVu ELSE 0 END) AS DoanhThuMuaHang
    FROM PHIEU p
    WHERE MONTH(p.NgayLap) = @Thang AND YEAR(p.NgayLap) = @Nam AND p.MaChiNhanh = @MaChiNhanh
END
GO