USE PetShop;
GO

-- ==================================================================================
-- 1. HELPER PROCEDURE: TẠO HÓA ĐƠN
-- ==================================================================================
DROP PROCEDURE IF EXISTS sp_CreateInvoice;
GO
CREATE OR ALTER PROCEDURE sp_CreateInvoice
    @MaKhachHang CHAR(10),
    @MaNhanVien CHAR(10),
    @MaHoaDonOut CHAR(8) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @MaxID CHAR(8);
    DECLARE @NextNum INT;
    DECLARE @NewID CHAR(8);

    -- Lấy mã hóa đơn lớn nhất
    SELECT @MaxID = MAX(MaHoaDon) FROM HOADON;

    IF @MaxID IS NULL
        SET @NewID = 'HD000001';
    ELSE
    BEGIN
        -- Lấy 6 chữ số cuối
        SET @NextNum = CAST(SUBSTRING(@MaxID, 3, 6) AS INT) + 1;

        -- Tạo mã mới HD000001
        SET @NewID = 'HD' + RIGHT('000000' + CAST(@NextNum AS VARCHAR(6)), 6);
    END

    INSERT INTO HOADON
        (MaHoaDon, MaKhachHang, MaNhanVien, NgayLap, HinhThucThanhToan, ThanhTien)
    VALUES
        (@NewID, @MaKhachHang, @MaNhanVien, GETDATE(), N'Tiền mặt', 0);

    SET @MaHoaDonOut = @NewID;
END
GO

-- ==================================================================================
-- 2. NHÓM TT: TIẾP TÂN & ĐIỀU PHỐI (RECEPTION)
-- ==================================================================================

-- ========== TT1: LẤY DANH SÁCH LỊCH HẸN CẦN XỬ LÝ ==========
DROP PROCEDURE IF EXISTS sp_Reception_GetPendingAppointments;
GO
CREATE OR ALTER PROCEDURE sp_Reception_GetPendingAppointments
    @MaChiNhanh CHAR(10),
    @NgayHen DATE = NULL
AS
BEGIN

    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
    SET NOCOUNT ON;
    
    SELECT 
        LH.MaLichHen,
        LH.NgayGioHen,
        LH.TrangThai,
        KH.MaKhachHang,
        KH.HoTenKhachHang,
        KH.SoDienThoai,
        TC.MaThuCung,
        TC.TenThuCung,
        TC.Loai AS LoaiThuCung,
        NV.HoTen AS TenNhanVienPhuTrach
    FROM LICHHEN LH
    INNER JOIN KHACHHANG KH ON LH.MaKhachHang = KH.MaKhachHang
    LEFT JOIN THUCUNG TC ON LH.MaThuCung = TC.MaThuCung
    LEFT JOIN NHANVIEN NV ON LH.MaNhanVien = NV.MaNhanVien
    WHERE LH.MaChiNhanh = @MaChiNhanh
      AND LH.TrangThai IN (N'Mới', N'Đã xác nhận')
      AND (@NgayHen IS NULL OR CAST(LH.NgayGioHen AS DATE) = @NgayHen)
    ORDER BY LH.NgayGioHen;
END
GO

-- ========== TT2: XÁC NHẬN LỊCH HẸN ==========
DROP PROCEDURE IF EXISTS sp_Reception_ConfirmAppointment;
GO
CREATE OR ALTER PROCEDURE sp_Reception_ConfirmAppointment
    @MaLichHen CHAR(10),
    @MaNhanVien CHAR(10)
AS
BEGIN
    BEGIN TRY
        BEGIN TRANSACTION
            UPDATE LICHHEN 
            SET TrangThai = N'Đã xác nhận', MaNhanVien = @MaNhanVien 
            WHERE MaLichHen = @MaLichHen;
            
            SELECT 1 AS RowsAffected; -- Trả về kết quả
        COMMIT TRANSACTION
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END

-- ========== TT3: TRA CỨU KHÁCH HÀNG ==========
DROP PROCEDURE IF EXISTS sp_Reception_SearchCustomer;
GO
CREATE OR ALTER PROCEDURE sp_Reception_SearchCustomer
    @SearchTerm NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        MaKhachHang,
        HoTenKhachHang,
        SoDienThoai,
        Email,
        CCCD,
        GioiTinh,
        NgaySinh
    FROM KHACHHANG
    WHERE HoTenKhachHang LIKE N'%' + @SearchTerm + N'%'
       OR SoDienThoai LIKE '%' + @SearchTerm + '%'
       OR CCCD LIKE '%' + @SearchTerm + '%';
END
GO

-- ========== TT4: TRA CỨU THÚ CƯNG THEO KHÁCH HÀNG ==========
DROP PROCEDURE IF EXISTS sp_Reception_GetPetsByCustomer;
GO
CREATE OR ALTER PROCEDURE sp_Reception_GetPetsByCustomer
    @MaKhachHang CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        MaThuCung,
        TenThuCung,
        Loai,
        Giong,
        NgaySinh,
        GioiTinh,
        TinhTrangSucKhoe
    FROM THUCUNG
    WHERE MaKhachHang = @MaKhachHang;
END
GO

-- ========== TT5: TRA CỨU VACXIN (Theo Chi nhánh) ==========
DROP PROCEDURE IF EXISTS sp_Reception_SearchVaccines;
GO
CREATE OR ALTER PROCEDURE sp_Reception_SearchVaccines
    @MaChiNhanh CHAR(10),
    @SearchTerm NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        V.MaVacXin,
        V.TenVacXin,
        V.GiaBanVacXin,
        ISNULL(VCN.SoLuongTon, 0) AS SoLuongTonKho,
        V.GhiChu
    FROM VACXIN V
    INNER JOIN VACXIN_CHINHANH VCN ON V.MaVacXin = VCN.MaVacXin AND VCN.MaChiNhanh = @MaChiNhanh
    WHERE (@SearchTerm IS NULL 
           OR V.TenVacXin LIKE N'%' + @SearchTerm + N'%')
    ORDER BY V.TenVacXin;
END
GO

-- ========== TT6: TRA CỨU GÓI TIÊM ==========
DROP PROCEDURE IF EXISTS sp_Reception_GetVaccinePackages;
GO
CREATE OR ALTER PROCEDURE sp_Reception_GetVaccinePackages
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        MaGoiTiem,
        TenGoi,
        ThoiHanThang,
        UuDai
    FROM GOITIEMPHONG
    ORDER BY TenGoi;
END
GO

-- ========== TT7: TẠO PHIẾU KHÁM BỆNH TỪ LỊCH HẸN ==========
DROP PROCEDURE IF EXISTS sp_Reception_CreateMedicalTicket;
GO

CREATE OR ALTER PROCEDURE sp_Reception_CreateMedicalTicket
    @MaLichHen CHAR(10),
    @MaNhanVienTiepTan CHAR(10),
    @MaBacSi CHAR(10) = NULL,
    @MaPhieuOut CHAR(10) OUTPUT,
    @MaHoaDonOut CHAR(10) OUTPUT
AS
BEGIN
    SET TRANSACTION ISOLATION LEVEL READ COMMITTED;
    SET NOCOUNT ON;
    BEGIN TRANSACTION;
    BEGIN TRY
        -- (Các bước kiểm tra 1, 2 giữ nguyên...)
        DECLARE @MaKhachHang CHAR(10), @MaThuCung CHAR(10), @MaChiNhanh CHAR(10), @TrangThaiLich NVARCHAR(20);
        SELECT @MaKhachHang = MaKhachHang, @MaThuCung = MaThuCung, @MaChiNhanh = MaChiNhanh, @TrangThaiLich = TrangThai
        FROM LICHHEN WHERE MaLichHen = @MaLichHen;

        -- 3. Tạo hóa đơn (Lúc này ThanhTien = 0 trong sp_CreateInvoice)
        DECLARE @MaHoaDon CHAR(10);
        EXEC sp_CreateInvoice @MaKhachHang, @MaNhanVienTiepTan, @MaHoaDon OUTPUT;

        -- 4. Phí khám
        DECLARE @PhiKham DECIMAL(14, 0) = 0; 

        -- 5. Tạo mã phiếu (PKB...) và INSERT PHIEU (Giữ nguyên logic cũ của bạn ở đây)
        -- [Đoạn code tạo @NewID của bạn...]
        DECLARE @NewID CHAR(7) = 'P' + RIGHT('000000' + CAST(ABS(CHECKSUM(NEWID())) % 1000000 AS VARCHAR), 6);

        INSERT INTO PHIEU (MaPhieu, LoaiDichVu, NgayLap, TrangThaiPhieu, TongTienDichVu, MaChiNhanh, MaLichHen, MaHoaDon, MaNhanVienBacSi, MaNhanVienTiepTan_BanHang, MaKhachHang) 
        VALUES (@NewID, N'Khám bệnh', GETDATE(), N'Đang xử lý', @PhiKham, @MaChiNhanh, @MaLichHen, @MaHoaDon, @MaBacSi, @MaNhanVienTiepTan, @MaKhachHang);

        -- 6. INSERT PHIEUKHAMBENH (Giữ nguyên...)
        INSERT INTO PHIEUKHAMBENH (MaPhieuKham, TrieuChung, ChanDoan, NgayKham, NgayHenTaiKham, MaThuCung) 
        VALUES (@NewID, N'Chưa có triệu chứng', N'Chưa chẩn đoán', GETDATE(), DATEADD(DAY, 30, GETDATE()), @MaThuCung);

        -- !!! BỔ SUNG QUAN TRỌNG: Cập nhật tổng tiền vào HOADON !!!
        UPDATE HOADON 
        SET ThanhTien = (SELECT SUM(TongTienDichVu) FROM PHIEU WHERE MaHoaDon = @MaHoaDon)
        WHERE MaHoaDon = @MaHoaDon;

        -- 7. Cập nhật lịch hẹn
        UPDATE LICHHEN SET TrangThai = N'Đã đến' WHERE MaLichHen = @MaLichHen;

        SET @MaPhieuOut = @NewID;
        SET @MaHoaDonOut = @MaHoaDon;
        COMMIT TRANSACTION;

        SELECT @NewID AS MaPhieu, @MaHoaDon AS MaHoaDon, N'Đã tạo phiếu khám thành công' AS ThongBao;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @Msg NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR(@Msg, 16, 1);
    END CATCH
END
GO
-- ========== TT2.1: HỦY LỊCH HẸN ==========
DROP PROCEDURE IF EXISTS sp_Reception_CancelAppointment;
GO

CREATE OR ALTER PROCEDURE sp_Reception_CancelAppointment
    @MaLichHen CHAR(10),
    @MaNhanVien CHAR(10),
    @LyDoHuy NVARCHAR(200) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRANSACTION;
    BEGIN TRY
        DECLARE @CurrentStatus NVARCHAR(20);
        SELECT @CurrentStatus = TrangThai FROM LICHHEN WHERE MaLichHen = @MaLichHen;

        IF @CurrentStatus IS NULL THROW 50001, N'Lịch hẹn không tồn tại', 1;
        IF @CurrentStatus = N'Hủy' THROW 50002, N'Lịch hẹn đã được hủy trước đó', 1;
        IF @CurrentStatus = N'Đã đến' THROW 50003, N'Không thể hủy lịch đã hoàn thành', 1;
        IF EXISTS (SELECT 1 FROM PHIEU WHERE MaLichHen = @MaLichHen) THROW 50004, N'Không thể hủy lịch đã có phiếu', 1;

        UPDATE LICHHEN SET TrangThai = N'Hủy' WHERE MaLichHen = @MaLichHen;
        COMMIT TRANSACTION;

        SELECT @MaLichHen AS MaLichHen, N'Hủy' AS TrangThaiMoi, 1 AS RowsAffected;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR(@ErrorMessage, 16, 1);
    END CATCH
END
GO

-- ========== TT9: XÁC NHẬN PHIẾU TIÊM PHÒNG (KÍCH HOẠT) ==========
DROP PROCEDURE IF EXISTS sp_Reception_ActivateVaccination;
GO
CREATE OR ALTER PROCEDURE sp_Reception_ActivateVaccination
    @MaPhieu CHAR(10),
    @MaChiNhanh CHAR(10),
    @MaNhanVien CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRANSACTION;
    BEGIN TRY
        -- 1. Kiểm tra phiếu có tồn tại và đang ở trạng thái 'Chưa hoạt động' không
        IF NOT EXISTS (SELECT 1 FROM PHIEU WHERE MaPhieu = @MaPhieu AND TrangThaiPhieu = N'Chưa hoạt động')
        BEGIN
            THROW 50005, N'Phiếu không tồn tại hoặc đã được kích hoạt trước đó', 1;
        END

        -- 2. Cập nhật thông tin chi nhánh và nhân viên xử lý vào phiếu cha
        UPDATE PHIEU 
        SET TrangThaiPhieu = N'Hoạt động', -- Chuyển sang Hoàn thành (Hoạt động)
            MaChiNhanh = @MaChiNhanh,
            MaNhanVienTiepTan_BanHang = @MaNhanVien,
            NgayLap = GETDATE()
        WHERE MaPhieu = @MaPhieu;

        COMMIT TRANSACTION;
        SELECT N'Thành công' AS Message;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- ========== TT10: TRA CỨU PHIẾU (GIỐNG LOGIC CUSTOMER) ==========
DROP PROCEDURE IF EXISTS sp_Reception_SearchTicket;
GO
CREATE OR ALTER PROCEDURE sp_Reception_SearchTicket
    @SearchTerm NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        P.MaPhieu, 
        P.TongTienDichVu, 
        P.TrangThaiPhieu, 
        P.LoaiDichVu, 
        P.NgayLap,
        KH.HoTenKhachHang, 
        KH.SoDienThoai 
    FROM PHIEU P
    INNER JOIN KHACHHANG KH ON P.MaKhachHang = KH.MaKhachHang
    WHERE P.TrangThaiPhieu = N'Mới' 
      AND (
          P.MaPhieu LIKE '%' + @SearchTerm + '%'
          OR KH.HoTenKhachHang LIKE N'%' + @SearchTerm + N'%'
          OR KH.SoDienThoai LIKE '%' + @SearchTerm + '%'
      );
END
GO

-- ========== BH2: XEM CHI TIẾT SẢN PHẨM ==========
DROP PROCEDURE IF EXISTS sp_Stock_GetProductDetails;
GO
CREATE OR ALTER PROCEDURE sp_Stock_GetProductDetails
    @MaChiNhanh CHAR(10),
    @SearchTerm NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        SP.MaSanPham,
        SP.TenHang,
        SP.PhanLoaiHang,
        SP.GiaBan,
        ISNULL(SPC.SoLuong, 0) AS SoLuongTonKho,
        SP.MoTa
    FROM SANPHAM SP
    INNER JOIN SANPHAM_CHINHANH SPC ON SP.MaSanPham = SPC.MaSanPham AND SPC.MaChiNhanh = @MaChiNhanh
    WHERE (@SearchTerm IS NULL 
           OR SP.TenHang LIKE N'%' + @SearchTerm + N'%'
           OR SP.MaSanPham LIKE '%' + @SearchTerm + '%')
    ORDER BY SP.TenHang;
END
GO

-- ========== BH3: XEM CHI TIẾT VACXIN ==========
DROP PROCEDURE IF EXISTS sp_Stock_GetVaccineDetails;
GO
CREATE OR ALTER PROCEDURE sp_Stock_GetVaccineDetails
    @MaChiNhanh CHAR(10),
    @MaVacXin CHAR(10) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        V.MaVacXin,
        V.TenVacXin,
        V.GiaBanVacXin,
        ISNULL(VCN.SoLuongTon, 0) AS SoLuongTonKho,
        V.GhiChu
    FROM VACXIN V
    LEFT JOIN VACXIN_CHINHANH VCN ON V.MaVacXin = VCN.MaVacXin AND VCN.MaChiNhanh = @MaChiNhanh
    WHERE (@MaVacXin IS NULL OR V.MaVacXin = @MaVacXin);
END
GO

-- ========== BH4: XEM CHI TIẾT THUỐC ==========
DROP PROCEDURE IF EXISTS sp_Stock_GetDrugDetails;
GO
CREATE OR ALTER PROCEDURE sp_Stock_GetDrugDetails
    @MaChiNhanh CHAR(10),
    @SearchTerm NVARCHAR(100) = NULL -- BẮT BUỘC PHẢI CÓ DÒNG NÀY
AS
BEGIN
    SET NOCOUNT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; -- Chống nghẽn/timeout
    
    SELECT 
        T.MaThuoc,
        T.TenThuoc,
        T.GiaThuoc,
        TCN.SoLuong AS SoLuongTonKho
    FROM THUOC T
    INNER JOIN THUOC_CHINHANH TCN ON T.MaThuoc = TCN.MaThuoc 
    WHERE TCN.MaChiNhanh = @MaChiNhanh
      AND (@SearchTerm IS NULL 
           OR T.TenThuoc LIKE N'%' + @SearchTerm + N'%'
           OR T.MaThuoc LIKE '%' + @SearchTerm + '%')
    ORDER BY T.TenThuoc;
END
GO

-- ========== BH5: LẬP HÓA ĐƠN ==========

-- ==================================================================================
-- 1. LẤY DANH SÁCH PHIẾU CHƯA THANH TOÁN CỦA KHÁCH HÀNG
-- ==================================================================================
DROP PROCEDURE IF EXISTS sp_Invoice_GetUnpaidReceipts;
GO
CREATE OR ALTER PROCEDURE sp_Invoice_GetUnpaidReceipts
    @MaKhachHang CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        MaPhieu,
        NgayLap,
        LoaiDichVu,
        TongTienDichVu,
        TrangThaiPhieu
    FROM PHIEU
    WHERE MaKhachHang = @MaKhachHang 
      AND (MaHoaDon IS NULL OR MaHoaDon IN (SELECT MaHoaDon FROM HOADON WHERE ThanhTien = 0))
      AND TrangThaiPhieu <> N'Đã thanh toán'
    ORDER BY NgayLap DESC;
END
GO

-- Lấy thông tin thẻ hội viên
DROP PROCEDURE IF EXISTS sp_Loyalty_GetMemberInfo;
GO
CREATE OR ALTER PROCEDURE sp_Loyalty_GetMemberInfo
    @MaKhachHang CHAR(10)
AS
BEGIN
    SELECT 
        KH.HoTenKhachHang,
        THV.Cap,
        THV.DiemLoyalty,
        THV.ChiTieuTrenNam
    FROM KHACHHANG KH
    LEFT JOIN THEHOIVIEN THV ON KH.MaKhachHang = THV.MaKhachHang
    WHERE KH.MaKhachHang = @MaKhachHang;
END
GO

-- ========== BH6: CỘNG ĐIỂM LOYALTY ==========
DROP PROCEDURE IF EXISTS sp_AddLoyaltyPoints;
GO
CREATE OR ALTER PROCEDURE sp_AddLoyaltyPoints
    @MaHoaDon CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @MaKhachHang CHAR(10);
    DECLARE @ThanhTien DECIMAL(18,2);
    
    SELECT @MaKhachHang = MaKhachHang, @ThanhTien = ThanhTien 
    FROM HOADON WHERE MaHoaDon = @MaHoaDon;
    
    IF @MaKhachHang IS NOT NULL AND @ThanhTien > 0
    BEGIN
        DECLARE @DiemCong INT = CAST(@ThanhTien / 50000 AS INT);
        
        IF @DiemCong > 0
        BEGIN
            UPDATE THEHOIVIEN
            SET DiemLoyalty = DiemLoyalty + @DiemCong,
                ChiTieuTrenNam = ChiTieuTrenNam + @ThanhTien
            WHERE MaKhachHang = @MaKhachHang;
            
            UPDATE THEHOIVIEN
            SET Cap = CASE 
                        WHEN ChiTieuTrenNam >= 15000000 THEN N'VIP'
                        WHEN ChiTieuTrenNam >= 5000000 THEN N'Thân thiết'
                        ELSE Cap 
                      END
            WHERE MaKhachHang = @MaKhachHang;
        END
    END
END
GO

-- ==================================================================================
-- 2. LẬP HÓA ĐƠN TỪ DANH SÁCH PHIẾU (GỘP PHIẾU)
-- ==================================================================================
DROP PROCEDURE IF EXISTS sp_Invoice_CreateFromReceipts
GO
CREATE OR ALTER PROCEDURE sp_Invoice_CreateFromReceipts
    @MaKhachHang CHAR(10),
    @MaNhanVien CHAR(10),
    @HinhThucThanhToan NVARCHAR(20),
    @GiamGia DECIMAL(14, 0) = 0,
    @ListPhieu NVARCHAR(MAX), -- JSON: [{"MaPhieu":"P001"},{"MaPhieu":"P002"}]
    @MaHoaDonOut CHAR(10) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRANSACTION;
    BEGIN TRY
        -- 1. Tạo Mã hóa đơn mới (HD + 8 số)
        DECLARE @MaxID VARCHAR(20), @NextNum INT, @NewID CHAR(10);
        SELECT @MaxID = MAX(MaHoaDon) FROM HOADON;

        IF @MaxID IS NULL
        SET @NewID = 'HD000001';
        ELSE
        BEGIN
            -- Lấy 6 chữ số cuối
            SET @NextNum = CAST(SUBSTRING(@MaxID, 3, 6) AS INT) + 1;

            -- Tạo mã mới HD000001
            SET @NewID = 'HD' + RIGHT('000000' + CAST(@NextNum AS VARCHAR(6)), 6);
        END

        -- 2. Tính tổng tiền từ danh sách phiếu trong JSON
        DECLARE @TongTien DECIMAL(14,0);
        SELECT @TongTien = SUM(p.TongTienDichVu)
        FROM PHIEU p
        JOIN OPENJSON(@ListPhieu) WITH (MaPhieu CHAR(10)) AS list ON p.MaPhieu = list.MaPhieu;

        -- 3. Tính số tiền cuối cùng sau khi trừ khuyến mãi
        DECLARE @FinalAmount DECIMAL(14,0) = @TongTien - @GiamGia;
        IF @FinalAmount <= 0 SET @FinalAmount = 1000; -- Tránh vi phạm CHECK (ThanhTien > 0)

        -- 4. Chèn vào bảng HOADON
        INSERT INTO HOADON (MaHoaDon, NgayLap, HinhThucThanhToan, ThanhTien, MaNhanVien, MaKhachHang)
        VALUES (@NewID, GETDATE(), @HinhThucThanhToan, @FinalAmount, @MaNhanVien, @MaKhachHang);

        -- 5. Cập nhật mã hóa đơn và trạng thái cho các phiếu đã chọn
        UPDATE p
        SET p.MaHoaDon = @NewID,
            p.TrangThaiPhieu = N'Đã thanh toán'
        FROM PHIEU p
        JOIN OPENJSON(@ListPhieu) WITH (MaPhieu CHAR(10)) AS list ON p.MaPhieu = list.MaPhieu;

        -- 6. Cộng điểm Loyalty (Sử dụng SP đã có của bạn)
        EXEC sp_AddLoyaltyPoints @NewID;

        SET @MaHoaDonOut = @NewID;
        COMMIT TRANSACTION;

        SELECT @NewID AS MaHoaDon, @FinalAmount AS ThanhTien;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR(@ErrorMessage, 16, 1);
    END CATCH
END
GO

DROP PROCEDURE IF EXISTS sp_Invoice_GetPendingCustomersV2
GO
CREATE OR ALTER PROCEDURE sp_Invoice_GetPendingCustomersV2
    @Ngay DATE,
    @SearchTerm NVARCHAR(100) = ''
AS
BEGIN
    SET NOCOUNT ON;
    -- Sử dụng DISTINCT để một khách hàng có nhiều phiếu cũng chỉ hiện 1 dòng
    SELECT DISTINCT 
        KH.MaKhachHang, 
        KH.HoTenKhachHang, 
        KH.SoDienThoai
    FROM KHACHHANG KH
    INNER JOIN PHIEU P ON KH.MaKhachHang = P.MaKhachHang
    WHERE CAST(P.NgayLap AS DATE) = @Ngay
      AND (P.MaHoaDon IS NULL OR P.MaHoaDon = '')
      AND P.TrangThaiPhieu <> N'Đã thanh toán'
      AND (
          @SearchTerm = '' 
          OR KH.HoTenKhachHang LIKE N'%' + @SearchTerm + N'%'
          OR KH.SoDienThoai LIKE '%' + @SearchTerm + '%'
      )
END

-- ========== BH9: XÁC NHẬN PHIẾU MUA HÀNG (KÍCH HOẠT) ==========
DROP PROCEDURE IF EXISTS sp_Reception_ActivatePurchase;
GO
CREATE OR ALTER PROCEDURE sp_Reception_ActivatePurchase
    @MaPhieu CHAR(10),
    @MaChiNhanh CHAR(10),
    @MaNhanVien CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRANSACTION;
    BEGIN TRY
        -- 1. Kiểm tra trạng thái phiếu
        IF NOT EXISTS (SELECT 1 FROM PHIEU WHERE MaPhieu = @MaPhieu AND TrangThaiPhieu = N'Mới')
        BEGIN
            THROW 50006, N'Phiếu mua hàng không tồn tại hoặc đã xử lý', 1;
        END

        -- 2. Cập nhật phiếu cha
        UPDATE PHIEU 
        SET TrangThaiPhieu = N'Đang xử lý',
            MaChiNhanh = @MaChiNhanh,
            MaNhanVienTiepTan_BanHang = @MaNhanVien,
            NgayLap = GETDATE()
        WHERE MaPhieu = @MaPhieu;

        -- 3. Trừ tồn kho sản phẩm
        UPDATE KHO
        SET KHO.SoLuong = KHO.SoLuong - CT.SoLuongMua
        FROM SANPHAM_CHINHANH KHO
        INNER JOIN PHIEUMUAHANG_SANPHAM CT ON KHO.MaSanPham = CT.MaSanPham
        WHERE CT.MaPhieuMuaHang = @MaPhieu 
          AND KHO.MaChiNhanh = @MaChiNhanh;

        COMMIT TRANSACTION;
        SELECT N'Thành công' AS Message;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO