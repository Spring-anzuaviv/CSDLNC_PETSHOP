USE PetShop;
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeTongQuanChiNhanh;
GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeTongQuanChiNhanh
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    -- Số nhân viên
    DECLARE @SoNhanVien INT = (SELECT COUNT(*) FROM NHANVIEN WHERE MaChiNhanh = @MaChiNhanh);

    -- Số phiếu dịch vụ
    DECLARE @SoPhieu INT = (SELECT COUNT(*) FROM PHIEU WHERE MaChiNhanh = @MaChiNhanh);

    -- Số hóa đơn
    DECLARE @SoHoaDon INT = (SELECT COUNT(DISTINCT MaHoaDon) FROM PHIEU WHERE MaChiNhanh = @MaChiNhanh);

    SELECT 
        @SoNhanVien AS SoNhanVien,
        @SoPhieu AS SoPhieuDichVu,
        @SoHoaDon AS SoHoaDon,
        CAST(@SoPhieu * 1.0 / NULLIF(@SoHoaDon,0) AS DECIMAL(10,2)) AS SoDichVu_HoaDonTB,

        -- Trung bình đánh giá nhân viên trên thang 5
        CAST(
            (SELECT ISNULL(AVG(DN.DiemDanhGia),0)
             FROM DANHGIA_NHANVIEN DN
             INNER JOIN NHANVIEN NV ON DN.MaNhanVien = NV.MaNhanVien
             WHERE NV.MaChiNhanh = @MaChiNhanh)
        AS DECIMAL(4,2)) AS TrungBinhDanhGiaNhanVien,

        -- Trung bình đánh giá phiếu dịch vụ trên thang 5
        CAST(
            (SELECT ISNULL(AVG(DP.DiemChatLuong),0)
             FROM DANHGIA DP
             INNER JOIN PHIEU P ON DP.MaPhieu = P.MaPhieu
             WHERE P.MaChiNhanh = @MaChiNhanh)
        AS DECIMAL(4,2)) AS TrungBinhDanhGiaPhieu;
END;
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeThuCungTheoLoai;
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
    WHERE (@MaChiNhanh IS NULL OR LH.MaChiNhanh = @MaChiNhanh)
    GROUP BY TC.Loai
    ORDER BY SoLuong DESC;
END;
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeHoiVienTheoHang;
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
    WHERE (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
    GROUP BY THV.Cap;
END;
GO


DROP PROCEDURE IF EXISTS SP_CN_ThongKeThuoc;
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
    WHERE (@MaChiNhanh IS NULL OR THC.MaChiNhanh = @MaChiNhanh)
    ORDER BY THC.SoLuong ASC;
END;
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeSanPham;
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
    WHERE (@MaChiNhanh IS NULL OR SPC.MaChiNhanh = @MaChiNhanh)
    ORDER BY SPC.SoLuong ASC;
END;
GO

GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeVacXin;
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
    WHERE (@MaChiNhanh IS NULL OR VXC.MaChiNhanh = @MaChiNhanh)
    ORDER BY VXC.SoLuongTon ASC;
END;
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeDichVu;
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
    WHERE (@MaChiNhanh IS NULL OR MaChiNhanh = @MaChiNhanh)
    GROUP BY LoaiDichVu;
END;
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeNhanVien;
GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeNhanVien
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT MaNhanVien, HoTen, ChucVu, NgayVaoLam, LuongCoBan
    FROM NHANVIEN
    WHERE (@MaChiNhanh IS NULL OR MaChiNhanh = @MaChiNhanh)
END;
GO


DROP PROCEDURE IF EXISTS SP_CN_TimKiemThuoc;
GO
CREATE OR ALTER PROCEDURE SP_CN_TimKiemThuoc
    @MaChiNhanh CHAR(10),
    @TenThuoc NVARCHAR(70) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TH.*,          -- tất cả các cột trong THUOC
           THC.SoLuong AS TonKho
    FROM THUOC TH
    LEFT JOIN THUOC_CHINHANH THC ON TH.MaThuoc = THC.MaThuoc
     WHERE (@MaChiNhanh IS NULL OR THC.MaChiNhanh = @MaChiNhanh)
      AND (@TenThuoc IS NULL OR TH.TenThuoc LIKE N'%' + @TenThuoc + N'%')
    ORDER BY THC.SoLuong ASC;
END;
GO

DROP PROCEDURE IF EXISTS SP_CN_TimKiemVacXin;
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
     WHERE (@MaChiNhanh IS NULL OR VXC.MaChiNhanh = @MaChiNhanh)
      AND (@TenVacXin IS NULL OR VX.TenVacXin LIKE N'%' + @TenVacXin + N'%')
    ORDER BY VXC.SoLuongTon ASC;
END;
GO

DROP PROCEDURE IF EXISTS SP_CN_TimKiemSanPham;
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
     WHERE (@MaChiNhanh IS NULL OR SPC.MaChiNhanh = @MaChiNhanh)
      AND (@TenSanPham IS NULL OR SP.TenHang LIKE N'%' + @TenSanPham + N'%')
    ORDER BY SPC.SoLuong ASC;
END;
GO

DROP PROCEDURE IF EXISTS SP_CN_TimKiemNhanVien;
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
    WHERE @HoTen IS NULL OR nv.HoTen LIKE N'%' + @HoTen + N'%' and (@MaChiNhanh IS NULL OR nv.MaChiNhanh = @MaChiNhanh)
    ORDER BY nv.HoTen
END
GO

DROP PROCEDURE IF EXISTS SP_CN_ThemNhanVien;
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
            MaNhanVien, HoTen, NgaySinh, GioiTinh, GioBatDau, GioKetThuc,
            NgayVaoLam, ChucVu, LuongCoBan, MaChiNhanh, TenDangNhap
        )
        VALUES (
            @MaNhanVien, @HoTen, @NgaySinh, @GioiTinh, '08:00:00', '21:00:00',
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


DROP PROCEDURE IF EXISTS SP_CN_ThongKeDoanhThuTheoDichVu;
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
    WHERE MONTH(p.NgayLap) = @Thang AND YEAR(p.NgayLap) = @Nam
		AND (@MaChiNhanh IS NULL OR p.MaChiNhanh = @MaChiNhanh)
    GROUP BY p.LoaiDichVu
    ORDER BY TongDoanhThu DESC
END
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeDoanhThu6ThangGanNhat;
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
    WHERE p.NgayLap >= DATEADD(MONTH, -5, GETDATE()) AND (@MaChiNhanh IS NULL OR p.MaChiNhanh = @MaChiNhanh)
    GROUP BY YEAR(p.NgayLap), MONTH(p.NgayLap)
    ORDER BY Nam DESC, Thang DESC
END
GO

exec SP_CN_ThongKeDoanhThu6ThangGanNhat NULL
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeDoanhThuThang;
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

DROP PROCEDURE IF EXISTS SP_CN_ThongKeSoLuongNhanVien;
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


DROP PROCEDURE IF EXISTS SP_CN_TaiKhoan_GetLoginInfo
GO

CREATE OR ALTER PROCEDURE SP_CN_TaiKhoan_GetLoginInfo
    @TenDangNhap CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        tk.TenDangNhap,
        tk.MatKhau,
        tk.TrangThai,

        -- Thông tin khách hàng (nếu là khách)
        kh.MaKhachHang,
        kh.HoTenKhachHang,
        kh.SoDienThoai,
        kh.Email,
        kh.CCCD,
        kh.GioiTinh     AS KH_GioiTinh,
        kh.NgaySinh     AS KH_NgaySinh,

        -- Thông tin nhân viên (nếu là NV)
        nv.MaNhanVien,
        nv.HoTen        AS NV_HoTen,
        nv.NgaySinh     AS NV_NgaySinh,
        nv.GioiTinh     AS NV_GioiTinh,
        nv.NgayVaoLam,
        nv.ChucVu,
        nv.MaChiNhanh,

        -- Cột role cho FE (backend vẫn có thể tự map nếu muốn)
        CASE 
            WHEN nv.MaNhanVien IS NOT NULL THEN
                CASE nv.ChucVu
                    WHEN N'Bác sĩ'              THEN 'veterinarian'
                    WHEN N'Tiếp tân - Bán hàng' THEN 'receptionist'
                    WHEN N'Quản lý'             THEN 'manager'
                    WHEN N'Giám đốc'            THEN 'director'
                    ELSE 'unknown'
                END
            WHEN kh.MaKhachHang IS NOT NULL THEN 'customer'
            ELSE 'unknown'
        END AS VaiTroHeThong
    FROM TAIKHOAN tk
    LEFT JOIN KHACHHANG kh 
        ON tk.TenDangNhap = kh.TenDangNhap
    LEFT JOIN NHANVIEN nv
        ON tk.TenDangNhap = nv.TenDangNhap
    WHERE tk.TenDangNhap = @TenDangNhap;
END;
GO

--------------------------------------------------------------------
DROP PROCEDURE IF EXISTS SP_CN_ThongKeTiemPhongBacSi;
GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeTiemPhongBacSi
    @MaChiNhanh CHAR(10),
    @Thang INT,
    @Nam INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        NV.MaNhanVien AS MaBacSi,
        NV.HoTen AS HoTenBacSi,
        COUNT(DISTINCT PT.MaPhieuTiemPhong) AS SoLuotTiem,
        SUM(PT.TongTienTiem) AS DoanhThu
    FROM PHIEUTIEMPHONG PT
    JOIN PHIEU P ON PT.MaPhieuTiemPhong = P.MaPhieu
    JOIN NHANVIEN NV ON P.MaNhanVienBacSi = NV.MaNhanVien
    WHERE (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
      AND P.LoaiDichVu = N'Tiêm phòng'
      AND MONTH(P.NgayLap) = @Thang
      AND YEAR(P.NgayLap) = @Nam
    GROUP BY NV.MaNhanVien, NV.HoTen
    ORDER BY DoanhThu DESC;
END
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeKhamBenhBacSi;
GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeKhamBenhBacSi
    @MaChiNhanh CHAR(10),
    @Thang INT,
    @Nam INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        NV.MaNhanVien AS MaBacSi,
        NV.HoTen AS HoTenBacSi,
        COUNT(DISTINCT P.MaPhieu) AS SoLuotKham,
        SUM(P.TongTienDichVu) AS DoanhThu
    FROM PHIEU P
    JOIN NHANVIEN NV ON P.MaNhanVienBacSi = NV.MaNhanVien
    WHERE (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
      AND P.LoaiDichVu = N'Khám bệnh'
      AND MONTH(P.NgayLap) = @Thang
      AND YEAR(P.NgayLap) = @Nam
    GROUP BY NV.MaNhanVien, NV.HoTen
    ORDER BY DoanhThu DESC;
END
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeDoanhThuSanPham;
GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeDoanhThuSanPham
    @MaChiNhanh CHAR(10),
    @Thang INT,
    @Nam INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        SP.MaSanPham,
        SP.TenHang,
        SUM(PMHSP.SoLuongMua) AS SoLuongBan,
        SUM(PMH.TongTienSanPham) AS DoanhThu
    FROM PHIEUMUAHANG_SANPHAM PMHSP
    JOIN PHIEUMUAHANG PMH ON PMHSP.MaPhieuMuaHang = PMH.MaPhieuMuaHang
    JOIN PHIEU P ON PMH.MaPhieuMuaHang = P.MaPhieu
    JOIN SANPHAM SP ON PMHSP.MaSanPham = SP.MaSanPham
     WHERE (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
      AND P.LoaiDichVu = N'Mua hàng'
      AND MONTH(P.NgayLap) = @Thang
      AND YEAR(P.NgayLap) = @Nam
    GROUP BY SP.MaSanPham, SP.TenHang
    ORDER BY DoanhThu DESC;
END
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeDoanhThuThuoc;
GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeDoanhThuThuoc
    @MaChiNhanh CHAR(10),
    @Thang INT,
    @Nam INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        T.MaThuoc,
        T.TenThuoc,
        SUM(CT.SoLuongThuocMua) AS SoLuongBan,
        SUM(CT.SoLuongThuocMua * T.GiaThuoc) AS DoanhThu
    FROM CHITIETTOATHUOC CT
    JOIN TOATHUOC TT ON CT.MaToaThuoc = TT.MaToaThuoc
    JOIN PHIEUKHAMBENH PK ON TT.MaPhieuKham = PK.MaPhieuKham
    JOIN PHIEU P ON PK.MaPhieuKham = P.MaPhieu
    JOIN THUOC T ON CT.MaThuoc = T.MaThuoc
     WHERE (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
      AND P.LoaiDichVu = N'Khám bệnh'
      AND MONTH(P.NgayLap) = @Thang
      AND YEAR(P.NgayLap) = @Nam
    GROUP BY T.MaThuoc, T.TenThuoc
    ORDER BY DoanhThu DESC;
END
GO

DROP PROCEDURE IF EXISTS SP_CN_ThongKeDoanhThuVacXin;
GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeDoanhThuVacXin
    @MaChiNhanh CHAR(10),
    @Thang INT,
    @Nam INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        VX.MaVacXin,
        VX.TenVacXin,
        COUNT(CT.MaVacXin) AS SoLuongBan,            -- số lần đã sử dụng
        COUNT(CT.MaVacXin) * VX.GiaBanVacXin AS DoanhThu  -- doanh thu = số lần * giá 1 liều
    FROM CHITIETPHIEUTIEM CT
    JOIN PHIEUTIEMPHONG PT ON CT.MaPhieuTiemPhong = PT.MaPhieuTiemPhong
    JOIN PHIEU P ON PT.MaPhieuTiemPhong = P.MaPhieu
    JOIN VACXIN VX ON CT.MaVacXin = VX.MaVacXin
     WHERE (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
      AND P.LoaiDichVu = N'Tiêm phòng'
      AND MONTH(P.NgayLap) = @Thang
      AND YEAR(P.NgayLap) = @Nam
    GROUP BY VX.MaVacXin, VX.TenVacXin, VX.GiaBanVacXin
    ORDER BY DoanhThu DESC;
END
GO

---------------------------------------------------------------------
DROP PROCEDURE IF EXISTS SP_CN_DanhSachThuCungTiem;
GO
CREATE or alter PROCEDURE SP_CN_TaoPhieuGiamGia_TheoCap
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
            N'Chưa sử dụng',
            null,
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
-------------------------------------
alter table KHUYENMAI
ALTER COLUMN MaHoaDon char(10) NULL;
