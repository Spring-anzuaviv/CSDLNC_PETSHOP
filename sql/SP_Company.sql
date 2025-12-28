use PetShop
go
CREATE OR ALTER PROCEDURE SP_ThongKeTungChiNhanh
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        C.MaChiNhanh,
        C.TenChiNhanh,
        ISNULL(COUNT(DISTINCT NV.MaNhanVien),0) AS SoNhanVien,
        ISNULL(COUNT(DISTINCT P.MaPhieu),0) AS SoPhieuDichVu,
        ISNULL(COUNT(DISTINCT H.MaHoaDon),0) AS SoHoaDon,
        -- Phiếu/Hóa đơn TB: nếu Hóa đơn = 0 thì chia cho 1, NULL = 0
        CAST(ISNULL(COUNT(DISTINCT P.MaPhieu) * 1.0 / NULLIF(COUNT(DISTINCT H.MaHoaDon),0), 
                    COUNT(DISTINCT P.MaPhieu) * 1.0 / 1) AS DECIMAL(10,2)) AS SoDichVu_HoaDonTB,
        -- Điểm đánh giá trung bình nhân viên
        CAST(ISNULL(AVG(DN.DiemDanhGia),0) AS DECIMAL(5,2)) AS TyLeDanhGiaNhanVien,
        -- Điểm đánh giá trung bình phiếu
        CAST(ISNULL(AVG(DP.DiemChatLuong),0) AS DECIMAL(5,2)) AS TyLeDanhGiaPhieu
    FROM CHINHANH C
    LEFT JOIN NHANVIEN NV ON NV.MaChiNhanh = C.MaChiNhanh
    LEFT JOIN PHIEU P ON P.MaChiNhanh = C.MaChiNhanh
    LEFT JOIN HOADON H ON H.MaHoaDon = P.MaHoaDon
    LEFT JOIN DANHGIA_NHANVIEN DN ON DN.MaNhanVien = NV.MaNhanVien
    LEFT JOIN DANHGIA DP ON DP.MaPhieu = P.MaPhieu -- giả sử bảng này lưu đánh giá phiếu
    GROUP BY C.MaChiNhanh, C.TenChiNhanh
    ORDER BY C.TenChiNhanh;
END
GO



CREATE OR ALTER PROCEDURE SP_ThongKeTongQuan_HeThong
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        -- Tổng chi nhánh
        (SELECT COUNT(*) FROM CHINHANH) AS SoChiNhanh,

        -- Tổng nhân viên
        (SELECT COUNT(*) FROM NHANVIEN) AS TongNhanVien,

        -- Tổng khách hàng
        (SELECT COUNT(*) FROM KHACHHANG) AS TongKhachHang,

        -- Tổng thú cưng
        (SELECT COUNT(*) FROM THUCUNG) AS TongThuCung,

        -- Số phiếu dịch vụ trong tháng
        (SELECT COUNT(*) 
         FROM PHIEU 
         ) AS SoPhieuDichVu,

        -- Số hóa đơn trong tháng
        (SELECT COUNT(DISTINCT MaHoaDon) 
         FROM PHIEU 
         ) AS SoHoaDon,

        -- Số phiếu trung bình trên 1 hóa đơn
        CAST(
            ISNULL(
                (SELECT COUNT(*) * 1.0 
                 FROM PHIEU 
                )
                / NULLIF((SELECT COUNT(DISTINCT MaHoaDon) 
                          FROM PHIEU 
                          ),0)
            ,0) AS DECIMAL(10,2)
        ) AS SoPhieuTrungBinh_HoaDon,

        -- Trung bình đánh giá nhân viên trên thang 5
        CAST(
            ISNULL(
                (SELECT AVG(DN.DiemDanhGia)
                 FROM DANHGIA_NHANVIEN DN),0
            ) AS DECIMAL(4,2)
        ) AS TrungBinhDanhGiaNhanVien,

        -- Trung bình đánh giá phiếu dịch vụ trên thang 5
        CAST(
            ISNULL(
                (SELECT AVG(DP.DiemChatLuong)
                 FROM DANHGIA DP),0
            ) AS DECIMAL(4,2)
        ) AS TrungBinhDanhGiaPhieu;
END;
GO

CREATE OR ALTER PROCEDURE SP_DoanhThu_TheoKhoangThoiGian
    @LoaiThoiGian NVARCHAR(10),  -- 'thang', 'tuan', 'quy'
    @Nam INT,
    @MaChiNhanh CHAR(10) = NULL  -- nếu NULL thì toàn hệ thống
AS
BEGIN
    SET NOCOUNT ON;

    IF @LoaiThoiGian = N'thang'
    BEGIN
        SELECT MONTH(P.NgayLap) AS Thang, SUM(H.ThanhTien) AS DoanhThu
        FROM PHIEU P
        JOIN HOADON H ON H.MaHoaDon = P.MaHoaDon
        WHERE YEAR(P.NgayLap) = @Nam
          AND (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
        GROUP BY MONTH(P.NgayLap)
        ORDER BY Thang;
    END
    ELSE IF @LoaiThoiGian = N'tuan'
    BEGIN
        SELECT DATEPART(WEEK, P.NgayLap) AS Tuan, SUM(H.ThanhTien) AS DoanhThu
        FROM PHIEU P
        JOIN HOADON H ON H.MaHoaDon = P.MaHoaDon
        WHERE YEAR(P.NgayLap) = @Nam
          AND (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
        GROUP BY DATEPART(WEEK, P.NgayLap)
        ORDER BY Tuan;
    END
    ELSE IF @LoaiThoiGian = N'quy'
    BEGIN
        SELECT DATEPART(QUARTER, P.NgayLap) AS Quy, SUM(H.ThanhTien) AS DoanhThu
        FROM PHIEU P
        JOIN HOADON H ON H.MaHoaDon = P.MaHoaDon
        WHERE YEAR(P.NgayLap) = @Nam
          AND (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
        GROUP BY DATEPART(QUARTER, P.NgayLap)
        ORDER BY Quy;
    END
END;
GO
go
CREATE OR ALTER PROCEDURE SP_DieuChinhGiaSanPham
    @MaSanPham CHAR(10),
    @GiaMoi DECIMAL(18,2)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Now DATETIME = GETDATE();

    -- Cập nhật giá sản phẩm
    UPDATE SANPHAM
    SET GiaBan = @GiaMoi
    WHERE MaSanPham = @MaSanPham;

    -- Đóng bản ghi lịch sử trước đó (nếu có)
    UPDATE LSGIASANPHAM
    SET NgayKetThuc = @Now
    WHERE MaSanPham = @MaSanPham AND NgayKetThuc IS NULL;

    -- Thêm bản ghi lịch sử mới
    INSERT INTO LSGIASANPHAM(MaSanPham, NgayBatDau, NgayKetThuc, Gia)
    VALUES(@MaSanPham, @Now, NULL, @GiaMoi);
END
GO
select * from SANPHAM
CREATE OR ALTER PROCEDURE SP_DieuChinhGiaThuoc
    @MaThuoc CHAR(10),
    @GiaMoi DECIMAL(18,2)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Now DATETIME = GETDATE();

    -- Cập nhật giá thuốc
    UPDATE THUOC
    SET GiaThuoc = @GiaMoi
    WHERE MaThuoc = @MaThuoc;

    -- Đóng bản ghi lịch sử trước đó (nếu có)
    UPDATE LSGIATHUOC
    SET NgayKetThuc = @Now
    WHERE MaThuoc = @MaThuoc AND NgayKetThuc IS NULL;

    -- Thêm bản ghi lịch sử mới
    INSERT INTO LSGIATHUOC(MaThuoc, NgayBatDau, NgayKetThuc, Gia)
    VALUES(@MaThuoc, @Now, NULL, @GiaMoi);
END
GO

CREATE OR ALTER PROCEDURE SP_DieuChinhGiaVacXin
    @MaVacXin CHAR(10),
    @GiaMoi DECIMAL(18,2)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Now DATETIME = GETDATE();

    -- Cập nhật giá vaccine
    UPDATE VACXIN
    SET GiaBanVacXin = @GiaMoi
    WHERE MaVacXin = @MaVacXin;

    -- Đóng bản ghi lịch sử trước đó (nếu có)
    UPDATE LSGIAVACXIN
    SET NgayKetThuc = @Now
    WHERE MaVacXin = @MaVacXin AND NgayKetThuc IS NULL;

    -- Thêm bản ghi lịch sử mới
    INSERT INTO LSGIAVACXIN(MaVacXin, NgayBatDau, NgayKetThuc, Gia)
    VALUES(@MaVacXin, @Now, NULL, @GiaMoi);
END
GO


CREATE OR ALTER PROCEDURE SP_DieuDongNhanVien
    @MaNhanVien CHAR(10),
    @MaChiNhanhMoi CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    -- Cập nhật Ngày kết thúc cho lịch sử điều động trước đó
    UPDATE LSDIEUDONG
    SET NgayKetThuc = GETDATE()
    WHERE MaNhanVien = @MaNhanVien AND NgayKetThuc IS NULL;

    -- Thêm lịch sử điều động mới
    INSERT INTO LSDIEUDONG(MaNhanVien, MaChiNhanh, NgayBatDau, NgayKetThuc)
    VALUES(@MaNhanVien, @MaChiNhanhMoi, GETDATE(), NULL);

    -- Cập nhật chi nhánh hiện tại của nhân viên
    UPDATE NHANVIEN
    SET MaChiNhanh = @MaChiNhanhMoi
    WHERE MaNhanVien = @MaNhanVien;
END
GO


CREATE OR ALTER PROCEDURE SP_DoanhThu6ThangGanNhat
AS
BEGIN
    SET NOCOUNT ON;

    SELECT FORMAT(NgayLap,'yyyy-MM') AS Thang, SUM(ThanhTien) AS DoanhThu
    FROM HOADON
    WHERE NgayLap >= DATEADD(MONTH, -6, GETDATE())
    GROUP BY FORMAT(NgayLap,'yyyy-MM')
    ORDER BY Thang;
END
GO

CREATE OR ALTER PROCEDURE SP_DoanhThuTheoDichVu
AS
BEGIN
    SET NOCOUNT ON;

    SELECT LoaiDichVu, SUM(TongTienDichVu) AS DoanhThu
    FROM PHIEU
    GROUP BY LoaiDichVu
    ORDER BY DoanhThu DESC;
END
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

GO
CREATE OR ALTER PROCEDURE SP_ThongKeNhanVien
AS
BEGIN
    SET NOCOUNT ON;

    SELECT MaNhanVien, HoTen, ChucVu, NgayVaoLam, LuongCoBan, MaChiNhanh
    FROM NHANVIEN
	ORDER BY MaChiNhanh DESC
END;
GO

GO
CREATE OR ALTER PROCEDURE SP_LichSuDieuDongNhanVien
AS
BEGIN 
	select nv.MaNhanVien as MaNhanVien, nv.HoTen as HoTen, ls.NgayBatDau as NgayBatDau,
	ls.NgayBatDau as NgayKetThuc, ls.MaChiNhanh as MaChiNhanh, cn.TenChiNhanh as TenChiNhanh
	FROM LSDIEUDONG ls join NHANVIEN nv on nv.MaNhanVien = ls.MaNhanVien
	join CHINHANH cn on cn.MaChiNhanh = ls.MaChiNhanh
	ORDER BY nv.MaNhanVien
END

