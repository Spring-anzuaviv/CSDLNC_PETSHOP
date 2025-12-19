USE PetShop;
GO

CREATE OR ALTER PROCEDURE SP_CN_ThongKeTongQuanChiNhanh
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        (SELECT COUNT(*) FROM NHANVIEN WHERE MaChiNhanh = @MaChiNhanh) AS TongNhanVien,
        (SELECT COUNT(DISTINCT MaKhachHang) FROM PHIEU WHERE MaChiNhanh = @MaChiNhanh) AS TongKhachHang,
        (SELECT COUNT(DISTINCT MaThuCung) FROM LICHHEN WHERE MaChiNhanh = @MaChiNhanh) AS TongThuCung,
        (SELECT ISNULL(SUM(HD.ThanhTien),0)
         FROM HOADON HD JOIN PHIEU P ON HD.MaHoaDon = P.MaHoaDon
         WHERE P.MaChiNhanh = @MaChiNhanh
           AND MONTH(HD.NgayLap)=MONTH(GETDATE())
           AND YEAR(HD.NgayLap)=YEAR(GETDATE())) AS DoanhThuThang,
        (SELECT ISNULL(SUM(HD.ThanhTien),0)
         FROM HOADON HD JOIN PHIEU P ON HD.MaHoaDon = P.MaHoaDon
         WHERE P.MaChiNhanh = @MaChiNhanh
           AND YEAR(HD.NgayLap)=YEAR(GETDATE())) AS DoanhThuNam;
END;
GO

CREATE OR ALTER PROCEDURE SP_CN_ThongKeThuCungTheoLoai
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TC.Loai,
           COUNT(*) AS SoLuong,
           COUNT(DISTINCT TC.MaKhachHang) AS SoKhachHang,
           AVG(DATEDIFF(YEAR, TC.NgaySinh, GETDATE())) AS TuoiTrungBinh
    FROM THUCUNG TC
    JOIN LICHHEN LH ON TC.MaThuCung = LH.MaThuCung
    WHERE LH.MaChiNhanh = @MaChiNhanh
    GROUP BY TC.Loai
    ORDER BY SoLuong DESC;
END;
GO

CREATE OR ALTER PROCEDURE SP_CN_ThongKeHoiVienTheoHang
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT THV.Cap,
           COUNT(DISTINCT THV.MaKhachHang) AS SoLuong,
           AVG(THV.DiemLoyalty) AS DiemTrungBinh,
           AVG(THV.ChiTieuTrenNam) AS ChiTieuTrungBinh,
           SUM(THV.ChiTieuTrenNam) AS TongChiTieu
    FROM THEHOIVIEN THV
    JOIN KHACHHANG KH ON THV.MaKhachHang = KH.MaKhachHang
    JOIN PHIEU P ON KH.MaKhachHang = P.MaKhachHang
    WHERE P.MaChiNhanh = @MaChiNhanh
    GROUP BY THV.Cap;
END;
GO

CREATE OR ALTER PROCEDURE SP_ThongKeHoiVienTheoHang
AS
BEGIN
    SET NOCOUNT ON;

    SELECT THV.Cap,
           COUNT(DISTINCT THV.MaKhachHang) AS SoLuong,
           AVG(THV.DiemLoyalty) AS DiemTrungBinh,
           AVG(THV.ChiTieuTrenNam) AS ChiTieuTrungBinh,
           SUM(THV.ChiTieuTrenNam) AS TongChiTieu
    FROM THEHOIVIEN THV
    JOIN KHACHHANG KH ON THV.MaKhachHang = KH.MaKhachHang
    GROUP BY THV.Cap;
END;
GO

CREATE OR ALTER PROCEDURE SP_CN_ThongKeThuoc
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TH.*,        -- tất cả cột từ bảng THUOC
           THC.SoLuong AS TonKho
    FROM THUOC TH
    JOIN THUOC_CHINHANH THC ON TH.MaThuoc = THC.MaThuoc
    WHERE THC.MaChiNhanh = @MaChiNhanh
    ORDER BY THC.SoLuong ASC;
END;
GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeSanPham
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT SP.*,        -- tất cả cột từ bảng SANPHAM
           SPC.SoLuong AS TonKho
    FROM SANPHAM SP
    JOIN SANPHAM_CHINHANH SPC ON SP.MaSanPham = SPC.MaSanPham
    WHERE SPC.MaChiNhanh = @MaChiNhanh
    ORDER BY SPC.SoLuong ASC;
END;
GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeVacXin
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT VX.*,        -- tất cả cột từ bảng VACXIN
           VXC.SoLuongTon AS TonKho
    FROM VACXIN VX
    JOIN VACXIN_CHINHANH VXC ON VX.MaVacXin = VXC.MaVacXin
    WHERE VXC.MaChiNhanh = @MaChiNhanh
    ORDER BY VXC.SoLuongTon ASC;
END;
GO

CREATE OR ALTER PROCEDURE SP_CN_ThongKeDichVu
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT LoaiDichVu,
           COUNT(*) AS SoLuong,
           SUM(TongTienDichVu) AS TongTien
    FROM PHIEU
    WHERE MaChiNhanh = @MaChiNhanh
    GROUP BY LoaiDichVu;
END;
GO

GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeNhanVien
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT MaNhanVien, HoTen, ChucVu, NgayVaoLam, LuongCoBan
    FROM NHANVIEN
    WHERE MaChiNhanh = @MaChiNhanh;
END;
GO

CREATE OR ALTER PROCEDURE SP_CapNhatHangHoiVien
AS
BEGIN
    BEGIN TRY
        
        -- 1. Lên hạng VIP: chi tiêu >= 12.000.000
        UPDATE THEHOIVIEN
        SET Cap = N'VIP'
        WHERE ChiTieuTrenNam >= 12000000 
        
        -- 2. Giữ VIP nếu chi tiêu >= 8.000.000 và < 12.000.000
        UPDATE THEHOIVIEN
        SET Cap = N'VIP'
        WHERE Cap = N'VIP' AND ChiTieuTrenNam >= 8000000 AND ChiTieuTrenNam < 12000000;
        
        -- 3. Hạ VIP xuống Thân thiết nếu chi tiêu từ 5.000.000 - 7.999.999
        UPDATE THEHOIVIEN
        SET Cap = N'Thân thiết'
        WHERE Cap = N'VIP' AND ChiTieuTrenNam >= 5000000 AND ChiTieuTrenNam < 8000000;
        
        -- 4. Lên hạng Thân thiết nếu chi tiêu >= 5.000.000 và chưa phải VIP
        UPDATE THEHOIVIEN
        SET Cap = N'Thân thiết'
        WHERE ChiTieuTrenNam >= 5000000 AND Cap NOT IN (N'VIP', N'Thân thiết');
        
        -- 5. Giữ Thân thiết nếu chi tiêu >= 3.000.000
        UPDATE THEHOIVIEN
        SET Cap = N'Thân thiết'
        WHERE Cap = N'Thân thiết' AND ChiTieuTrenNam >= 3000000 AND ChiTieuTrenNam < 5000000;
        
        -- 6. Hạ Thân thiết xuống Cơ bản nếu chi tiêu < 3.000.000
        UPDATE THEHOIVIEN
        SET Cap = N'Cơ bản'
        WHERE Cap = N'Thân thiết' AND ChiTieuTrenNam < 3000000;
        
        -- 7. Hạ VIP xuống Cơ bản nếu chi tiêu < 5.000.000
        UPDATE THEHOIVIEN
        SET Cap = N'Cơ bản'
        WHERE Cap = N'VIP' AND ChiTieuTrenNam < 5000000;
        
        PRINT N'Cập nhật hạng hội viên thành công!'
    END TRY
    BEGIN CATCH
        PRINT N'Lỗi: ' + ERROR_MESSAGE()
    END CATCH
END
GO

CREATE OR ALTER PROCEDURE SP_CN_TaoPhieuGiamGia_TheoCap
(
    @Cap NVARCHAR(20),              -- Cơ bản | Thân thiết | VIP
    @MucGiam DECIMAL(5,2)           
)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Kiểm tra cấp hội viên có tồn tại
        IF NOT EXISTS (SELECT 1 FROM THEHOIVIEN WHERE Cap = @Cap)
        BEGIN
            RAISERROR (N'Không tồn tại cấp hội viên này!', 16, 1);
            ROLLBACK TRANSACTION;
            RETURN;
        END

        -- Tạo phiếu giảm giá cho tất cả KH thuộc cấp đó
        INSERT INTO KHUYENMAI (MaKhuyenMai, MucGiam, TrangThai, MaHoaDon, MaKhachHang)
        SELECT 
            'KM' + RIGHT('00000' + CAST(
                ROW_NUMBER() OVER (ORDER BY KH.MaKhachHang) 
                + ISNULL((SELECT COUNT(*) FROM KHUYENMAI), 0)
            AS VARCHAR), 5),
            @MucGiam,
            N'Chưa dùng',
            'HD001',
            KH.MaKhachHang
        FROM THEHOIVIEN TV
        JOIN KHACHHANG KH ON TV.MaKhachHang = KH.MaKhachHang
        WHERE TV.Cap = @Cap;

        COMMIT TRANSACTION;
        PRINT N'Tạo phiếu giảm giá cho cấp ' + @Cap + N' thành công!';
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        PRINT N'Lỗi: ' + ERROR_MESSAGE();
    END CATCH
END;
GO

CREATE OR ALTER PROCEDURE SP_CN_TimKiemThuoc
    @MaChiNhanh CHAR(10),
    @TenThuoc NVARCHAR(70) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TH.*,         
           THC.SoLuong AS TonKho
    FROM THUOC TH
    LEFT JOIN THUOC_CHINHANH THC ON TH.MaThuoc = THC.MaThuoc
    WHERE THC.MaChiNhanh = @MaChiNhanh
      AND (@TenThuoc IS NULL OR TH.TenThuoc LIKE N'%' + @TenThuoc + N'%')
    ORDER BY THC.SoLuong ASC;
END;
GO

CREATE OR ALTER PROCEDURE SP_CN_TimKiemVacXin
    @MaChiNhanh CHAR(10),
    @TenVacXin NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT VX.*,           -- tất cả các cột trong VACXIN
           VXC.SoLuongTon AS TonKho
    FROM VACXIN VX
    LEFT JOIN VACXIN_CHINHANH VXC ON VX.MaVacXin = VXC.MaVacXin
    WHERE VXC.MaChiNhanh = @MaChiNhanh
      AND (@TenVacXin IS NULL OR VX.TenVacXin LIKE N'%' + @TenVacXin + N'%')
    ORDER BY VXC.SoLuongTon ASC;
END;
GO

CREATE OR ALTER PROCEDURE SP_CN_TimKiemSanPham
    @MaChiNhanh CHAR(10),
    @TenSanPham NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT SP.*,           -- tất cả các cột trong SANPHAM
           SPC.SoLuong AS TonKho
    FROM SANPHAM SP
    LEFT JOIN SANPHAM_CHINHANH SPC ON SP.MaSanPham = SPC.MaSanPham
    WHERE SPC.MaChiNhanh = @MaChiNhanh
      AND (@TenSanPham IS NULL OR SP.TenHang LIKE N'%' + @TenSanPham + N'%')
    ORDER BY SPC.SoLuong ASC;
END;
GO

CREATE OR ALTER PROCEDURE SP_CN_TimKiemNhanVien
    @HoTen NVARCHAR(50) = NULL, 
	@MaChiNhanh CHAR(10)
AS
BEGIN
    SELECT 
        nv.MaNhanVien,
        nv.HoTen,
        nv.NgaySinh,
        nv.GioiTinh,
        nv.NgayVaoLam,
        nv.ChucVu,
        nv.LuongCoBan
    FROM NHANVIEN nv
    WHERE @HoTen IS NULL OR nv.HoTen LIKE N'%' + @HoTen + N'%' and nv.MaChiNhanh = @MaChiNhanh
    ORDER BY nv.HoTen
END
GO

CREATE OR ALTER PROCEDURE SP_CN_ThemNhanVien
    @HoTen NVARCHAR(50),
    @NgaySinh DATE,
    @GioiTinh NVARCHAR(3),
    @ChucVu NVARCHAR(20),
    @LuongCoBan INT,
    @MaChiNhanh CHAR(10)
AS
BEGIN
    DECLARE @MaNhanVien CHAR(10)
    DECLARE @SoMoi INT

    BEGIN TRY
        BEGIN TRANSACTION

        SELECT @SoMoi = 
            ISNULL(MAX(CAST(SUBSTRING(MaNhanVien, 3, 10) AS INT)), 0) + 1
        FROM NHANVIEN
        WHERE MaNhanVien LIKE 'NV%'

        -- Tạo mã NVxxx
        SET @MaNhanVien = 'NV' + RIGHT('000' + CAST(@SoMoi AS VARCHAR), 3)

        IF NOT EXISTS (
            SELECT 1 FROM TAIKHOAN WHERE TenDangNhap = @MaNhanVien
        )
        BEGIN
            INSERT INTO TAIKHOAN (TenDangNhap, MatKhau, TrangThai)
            VALUES (
                @MaNhanVien,
                '$2b$10$wtKLpYmrVIzqxRGKBEhmU.ddplSWlM6TsAKs2HYLntRKqQrt6W/ui',
                N'Hoạt động'
            )
        END

        INSERT INTO NHANVIEN (
            MaNhanVien, HoTen, NgaySinh, GioiTinh,
            NgayVaoLam, ChucVu, LuongCoBan, MaChiNhanh, TenDangNhap
        )
        VALUES (
            @MaNhanVien, @HoTen, @NgaySinh, @GioiTinh,
            GETDATE(), @ChucVu, @LuongCoBan, @MaChiNhanh, @MaNhanVien
        )

        COMMIT TRANSACTION

        PRINT N'Thêm nhân viên thành công! Mã NV: ' + @MaNhanVien
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION
        PRINT N'Lỗi: ' + ERROR_MESSAGE()
    END CATCH
END
GO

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
    WHERE MONTH(p.NgayLap) = @Thang AND YEAR(p.NgayLap) = @Nam AND p.TrangThaiPhieu = N'Hoàn thành'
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
    WHERE p.NgayLap >= DATEADD(MONTH, -6, GETDATE()) AND p.MaChiNhanh = @MaChiNhanh AND p.TrangThaiPhieu = N'Hoàn thành'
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
    WHERE MONTH(p.NgayLap) = @Thang AND YEAR(p.NgayLap) = @Nam AND p.MaChiNhanh = @MaChiNhanh AND p.TrangThaiPhieu = N'Hoàn thành'
END
GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeSoLuongNhanVien
AS
BEGIN
    SELECT 
        cn.MaChiNhanh,
        cn.TenChiNhanh,
        COUNT(nv.MaNhanVien) AS TongNhanVien,
        SUM(CASE WHEN nv.ChucVu = N'Bác sĩ' THEN 1 ELSE 0 END) AS SoBacSi,
        SUM(nv.LuongCoBan) AS TongLuong,
        AVG(nv.LuongCoBan) AS LuongTrungBinh
    FROM CHINHANH cn
    LEFT JOIN NHANVIEN nv ON cn.MaChiNhanh = nv.MaChiNhanh
    GROUP BY cn.MaChiNhanh, cn.TenChiNhanh
    ORDER BY cn.TenChiNhanh
END
GO

