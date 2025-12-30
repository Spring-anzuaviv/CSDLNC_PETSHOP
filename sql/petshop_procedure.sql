use PetShop
go

--====================================================KHACH HANG=====================================================================
------------------------------------LOGIN--------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_TaiKhoan_GetLoginInfo
GO
CREATE OR ALTER PROCEDURE sp_TaiKhoan_GetLoginInfo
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


--=========================SP_KHACHHANG==================================================
DROP PROCEDURE IF EXISTS sp_KhachHang_UpdateInfo
GO
CREATE OR ALTER PROCEDURE sp_KhachHang_UpdateInfo
    @MaKhachHang CHAR(10),
    @HoTenKhachHang NVARCHAR(50),
    @SoDienThoai CHAR(10),
    @Email VARCHAR(50),
    @CCCD CHAR(12),
    @GioiTinh NVARCHAR(3),
    @NgaySinh DATE
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Kiểm tra trùng CCCD (ngoại trừ chính khách hàng này)
    IF EXISTS (SELECT 1 FROM KHACHHANG WHERE CCCD = @CCCD AND MaKhachHang != @MaKhachHang)
    BEGIN
        RAISERROR(N'CCCD này đã được sử dụng bởi khách hàng khác.', 16, 1);
        RETURN;
    END

    -- 2. Kiểm tra trùng Email (ngoại trừ chính khách hàng này)
    IF EXISTS (SELECT 1 FROM KHACHHANG WHERE Email = @Email AND MaKhachHang != @MaKhachHang)
    BEGIN
        RAISERROR(N'Email này đã được sử dụng bởi khách hàng khác.', 16, 1);
        RETURN;
    END

    -- 3. Kiểm tra trùng SĐT (ngoại trừ chính khách hàng này)
    IF EXISTS (SELECT 1 FROM KHACHHANG WHERE SoDienThoai = @SoDienThoai AND MaKhachHang != @MaKhachHang)
    BEGIN
        RAISERROR(N'Số điện thoại này đã được sử dụng bởi khách hàng khác.', 16, 1);
        RETURN;
    END

    -- 4. Nếu không trùng thì Update
    UPDATE KHACHHANG
    SET 
        HoTenKhachHang = @HoTenKhachHang,
        SoDienThoai = @SoDienThoai,
        Email = @Email,
        CCCD = @CCCD,
        GioiTinh = @GioiTinh,
        NgaySinh = @NgaySinh
    WHERE MaKhachHang = @MaKhachHang;

    IF @@ROWCOUNT = 0
    BEGIN
        RAISERROR(N'Không tìm thấy khách hàng để cập nhật.', 16, 1);
        RETURN;
    END
END
GO

--===============TÌM KIẾM THÚ CƯNG THEO TÊN============================================================
DROP PROCEDURE IF EXISTS sp_GetPetsByCustomer
GO
CREATE OR ALTER PROCEDURE sp_GetPetsByCustomer
    @MaKhachHang CHAR(10),
	@SearchTerm NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    -- Select identifying info and fields required by UI
    SELECT 
        MaThuCung,
        TenThuCung,
        Loai,
        Giong,
        NgaySinh,
        GioiTinh,
        TinhTrangSucKhoe
    FROM THUCUNG
    WHERE MaKhachHang = @MaKhachHang and (@SearchTerm IS NULL OR TenThuCung LIKE N'%' + @SearchTerm + N'%');
END
go

--thêm thú cưng
DROP PROCEDURE IF EXISTS sp_AddPet
GO
CREATE OR ALTER PROCEDURE sp_AddPet
    @MaKhachHang CHAR(10),
    @TenThuCung NVARCHAR(50),
    @Loai NVARCHAR(20),
    @Giong NVARCHAR(50),
    @NgaySinh DATE,
    @GioiTinh NVARCHAR(10),
    @TinhTrangSucKhoe NVARCHAR(50)
AS
BEGIN
    SET NOCOUNT ON;
          
    DECLARE @NewID CHAR(10);
    DECLARE @IsUnique BIT = 0;

    WHILE @IsUnique = 0
    BEGIN
        -- Random 8 digit number
        DECLARE @RandomNum INT = ABS(CHECKSUM(NEWID())) % 100000000;
        SET @NewID = 'TC' + RIGHT('00000000' + CAST(@RandomNum AS VARCHAR(8)), 8);
        
        -- Check uniqueness
        IF NOT EXISTS (SELECT 1 FROM THUCUNG WHERE MaThuCung = @NewID)
        BEGIN
            SET @IsUnique = 1;
        END
    END

    INSERT INTO THUCUNG (MaThuCung, MaKhachHang, TenThuCung, Loai, Giong, NgaySinh, GioiTinh, TinhTrangSucKhoe)
    VALUES (@NewID, @MaKhachHang, @TenThuCung, @Loai, @Giong, @NgaySinh, @GioiTinh, @TinhTrangSucKhoe);

    SELECT @NewID AS NewID;
END

--================TÌM KIẾM + THÊM LỊCH HẸN================================================
--sp
DROP PROCEDURE IF EXISTS sp_SearchAppointmentsByService
GO
CREATE OR ALTER PROCEDURE sp_SearchAppointments
    @MaKhachHang CHAR(10),
    @SearchTerm NVARCHAR(100) = NULL, -- Search by MaLichHen or TenThuCung
    @Page INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Offset INT = (@Page - 1) * @PageSize;

    ;WITH CTE_Appointments AS (
        SELECT 
            LH.MaLichHen,
            LH.NgayGioHen,
            LH.TrangThai,
            TC.TenThuCung, -- Return Pet Name instead of Service Type
            CASE LH.TrangThai
                WHEN N'Mới' THEN 1
                WHEN N'Đã xác nhận' THEN 2
                WHEN N'Hủy' THEN 3
                WHEN N'Đã đến' THEN 4
                ELSE 5
            END AS StatusPriority
        FROM dbo.LICHHEN LH
        LEFT JOIN dbo.THUCUNG TC ON LH.MaThuCung = TC.MaThuCung
        WHERE LH.MaKhachHang = @MaKhachHang 
        AND (@SearchTerm IS NULL OR TC.TenThuCung LIKE N'%' + @SearchTerm + '%')
    ),
    CTE_Total AS (
        SELECT COUNT(*) as Total FROM CTE_Appointments
    )
    SELECT 
        A.MaLichHen,
        A.NgayGioHen,
        A.TrangThai,
        A.TenThuCung,
        T.Total
    FROM CTE_Appointments A
    CROSS JOIN CTE_Total T
    ORDER BY 
        A.NgayGioHen DESC,
        A.StatusPriority ASC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- thêm lịch hẹn
DROP PROCEDURE IF EXISTS sp_CreateAppointment
GO
CREATE OR ALTER PROCEDURE sp_CreateAppointment
    @MaKhachHang CHAR(10),
    @MaChiNhanh CHAR(10),
    @MaThuCung CHAR(10),
    @NgayGioHen DATETIME,
    @MaNhanVien CHAR(10) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Validate Inputs
        IF NOT EXISTS (SELECT 1 FROM KHACHHANG WHERE MaKhachHang = @MaKhachHang)
            RAISERROR (N'Không tồn tại khách hàng', 16, 1);

        IF NOT EXISTS (SELECT 1 FROM CHINHANH WHERE MaChiNhanh = @MaChiNhanh)
            RAISERROR (N'Không tồn tại chi nhánh', 16, 1);

        IF NOT EXISTS (SELECT 1 FROM THUCUNG WHERE MaThuCung = @MaThuCung AND MaKhachHang = @MaKhachHang)
            RAISERROR (N'Thú cưng không thuộc khách hàng này', 16, 1);

        IF @NgayGioHen < GETDATE()
            RAISERROR (N'Không thể đặt lịch hẹn ở quá khứ', 16, 1);

        IF EXISTS (SELECT 1 FROM LICHHEN WHERE MaChiNhanh = @MaChiNhanh AND MaThuCung = @MaThuCung AND NgayGioHen = @NgayGioHen AND TrangThai != N'Hủy')
            RAISERROR (N'Bạn đã có lịch hẹn cho thú cưng này tại chi nhánh vào khung giờ này', 16, 1);

        -- Generate Random ID (LH + 8 digits)
        DECLARE @NewID CHAR(10);
        DECLARE @IsUnique BIT = 0;

        WHILE @IsUnique = 0
        BEGIN
            -- Generate random number between 0 and 99999999
            -- CHECKSUM(NEWID()) provides good randomness distribution
            DECLARE @RandomNum INT = ABS(CHECKSUM(NEWID())) % 100000000;
            SET @NewID = 'LH' + RIGHT('00000000' + CAST(@RandomNum AS VARCHAR(8)), 8);

            -- Check if ID exists
            IF NOT EXISTS (SELECT 1 FROM LICHHEN WHERE MaLichHen = @NewID)
            BEGIN
                SET @IsUnique = 1;
            END
        END

        -- Insert Record
        INSERT INTO LICHHEN (MaLichHen, NgayGioHen, TrangThai, MaChiNhanh, MaThuCung, MaKhachHang, MaNhanVien)
        VALUES (@NewID, @NgayGioHen, N'Mới', @MaChiNhanh, @MaThuCung, @MaKhachHang, @MaNhanVien);

        -- Return new record
        SELECT * FROM LICHHEN WHERE MaLichHen = @NewID;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

--sp -- tra cứu lịch bác sĩ
GO
IF OBJECT_ID('sp_GetDoctorsByBranch', 'P') IS NOT NULL DROP PROC sp_GetDoctorsByBranch
GO
CREATE PROCEDURE sp_GetDoctorsByBranch
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SELECT MaNhanVien, HoTen 
    FROM NHANVIEN 
    WHERE MaChiNhanh = @MaChiNhanh AND ChucVu = N'Bác sĩ'
END
GO

IF OBJECT_ID('sp_GetDoctorSchedule', 'P') IS NOT NULL DROP PROC sp_GetDoctorSchedule
GO
CREATE PROCEDURE sp_GetDoctorSchedule
    @MaNhanVien CHAR(10),
    @Ngay DATE
AS
BEGIN
    -- 1. Get Effective Working Hours (Intersection of Branch and Doctor)
    SELECT 
        CASE 
            WHEN CAST(NV.GioBatDau AS TIME) > CAST(CN.ThoiGianMo AS TIME) THEN CAST(NV.GioBatDau AS TIME) 
            ELSE CAST(CN.ThoiGianMo AS TIME) 
        END AS GioBatDau,
        CASE 
            WHEN CAST(NV.GioKetThuc AS TIME) < CAST(CN.ThoiGianDong AS TIME) THEN CAST(NV.GioKetThuc AS TIME) 
            ELSE CAST(CN.ThoiGianDong AS TIME) 
        END AS GioKetThuc
    FROM NHANVIEN NV
    JOIN CHINHANH CN ON NV.MaChiNhanh = CN.MaChiNhanh
    WHERE NV.MaNhanVien = @MaNhanVien

    -- 2. Get Booked Slots (SARGable)
    DECLARE @StartDateTime DATETIME = CAST(@Ngay AS DATETIME);
    DECLARE @EndDateTime DATETIME = DATEADD(DAY, 1, @StartDateTime);

    SELECT NgayGioHen 
    FROM LICHHEN 
    WHERE MaNhanVien = @MaNhanVien 
    AND NgayGioHen >= @StartDateTime 
    AND NgayGioHen < @EndDateTime
    AND TrangThai != N'Hủy'
END
GO

--=======================================GÓI TIÊM + DANH SÁCH GÓI TIÊM + ĐĂNG KÝ GÓI TIÊM====================================
-- 2. Search Vaccine Packages (Pagination)
IF OBJECT_ID('sp_SearchGoiTiem', 'P') IS NOT NULL DROP PROC sp_SearchGoiTiem
GO
CREATE PROCEDURE sp_SearchGoiTiem
    @SearchTerm NVARCHAR(100) = NULL,
    @Page INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@Page - 1) * @PageSize;

    SELECT 
        MaGoiTiem, 
        TenGoi, 
        ThoiHanThang, 
        UuDai,
        COUNT(*) OVER() AS Total
    FROM GOITIEMPHONG
    WHERE (@SearchTerm IS NULL OR TenGoi LIKE N'%' + @SearchTerm + '%')
    ORDER BY TenGoi
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- 3. Get Package Detail with Stock Check
IF OBJECT_ID('sp_GetGoiTiemDetail', 'P') IS NOT NULL DROP PROC sp_GetGoiTiemDetail
GO
CREATE PROCEDURE sp_GetGoiTiemDetail
    @MaGoiTiem CHAR(10),
    @MaChiNhanh CHAR(10) = NULL -- If provided, check stock
AS
BEGIN
    SET NOCOUNT ON;

    -- Package Info
    SELECT * FROM GOITIEMPHONG WHERE MaGoiTiem = @MaGoiTiem;

    -- Vaccines in Package + Stock (if branch provided)
    SELECT 
        V.MaVacXin,
        V.TenVacXin,
        V.GiaBanVacXin,
        ISNULL(VC.SoLuongTon, 0) AS SoLuongTon,
        CASE 
            WHEN @MaChiNhanh IS NOT NULL AND ISNULL(VC.SoLuongTon, 0) > 0 THEN 1 
            ELSE 0 
        END AS IsAvailable
    FROM GOITIEM_VACXIN GV
    JOIN VACXIN V ON GV.MaVacXin = V.MaVacXin
    LEFT JOIN VACXIN_CHINHANH VC ON V.MaVacXin = VC.MaVacXin AND VC.MaChiNhanh = @MaChiNhanh
    WHERE GV.MaGoiTiem = @MaGoiTiem;
END
GO

-- 4. Register Vaccine Package (Booking - No HOADON)
IF OBJECT_ID('sp_RegisterVaccineAppointment', 'P') IS NOT NULL DROP PROC sp_RegisterVaccineAppointment
GO
CREATE PROCEDURE sp_RegisterVaccineAppointment
    @MaKhachHang CHAR(10),
    @MaChiNhanh CHAR(10),
    @MaThuCung CHAR(10),
    @MaNhanVien CHAR(10),
    @NgayGioHen DATETIME,
    @MaGoiTiem CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- 1. Validate Inputs
        IF NOT EXISTS (SELECT 1 FROM KHACHHANG WHERE MaKhachHang = @MaKhachHang)
            THROW 50000, N'Khách hàng không tồn tại', 1;
            
        -- 2. Validate Branch Hours
        DECLARE @Time TIME = CAST(@NgayGioHen AS TIME);
        IF NOT EXISTS (
            SELECT 1 FROM CHINHANH 
            WHERE MaChiNhanh = @MaChiNhanh 
            AND @Time >= ThoiGianMo AND @Time <= ThoiGianDong
        )
            THROW 50000, N'Chi nhánh không hoạt động vào giờ này', 1;

        -- 3. Validate Doctor Availability
        IF EXISTS (
            SELECT 1 FROM LICHHEN 
            WHERE MaNhanVien = @MaNhanVien AND NgayGioHen = @NgayGioHen AND TrangThai != N'Hủy'
        )
            THROW 50000, N'Bác sĩ đã có lịch hẹn vào giờ này', 1;

        -- 4. Validate Stock
        IF EXISTS (
            SELECT 1
            FROM GOITIEM_VACXIN GV
            LEFT JOIN VACXIN_CHINHANH VC ON GV.MaVacXin = VC.MaVacXin AND VC.MaChiNhanh = @MaChiNhanh
            WHERE GV.MaGoiTiem = @MaGoiTiem
            AND ISNULL(VC.SoLuongTon, 0) < 1
        )
        BEGIN
            THROW 50000, N'Một số vắc-xin trong gói đã hết hàng tại chi nhánh này.', 1;
        END

        -- 5. Calculate Total Price
        DECLARE @TongTien DECIMAL(14, 0);
        SELECT @TongTien = SUM(V.GiaBanVacXin)
        FROM GOITIEM_VACXIN GV
        JOIN VACXIN V ON GV.MaVacXin = V.MaVacXin
        WHERE GV.MaGoiTiem = @MaGoiTiem;

        IF @TongTien IS NULL SET @TongTien = 0;
        
        -- Apply Discount from Package UuDai
        DECLARE @UuDai INT;
        SELECT @UuDai = UuDai FROM GOITIEMPHONG WHERE MaGoiTiem = @MaGoiTiem;
        IF @UuDai IS NOT NULL AND @UuDai > 0
            SET @TongTien = @TongTien * (100 - @UuDai) / 100;

        -- 6. Generate IDs (Random & Unique)
        DECLARE @MaLichHen CHAR(10), @MaPhieu CHAR(10);
        DECLARE @IsUnique BIT = 0;

        -- Generate ID LICHHEN
        WHILE @IsUnique = 0
        BEGIN
            DECLARE @RandomNumLH INT = ABS(CHECKSUM(NEWID())) % 100000000;
            SET @MaLichHen = 'LH' + RIGHT('00000000' + CAST(@RandomNumLH AS VARCHAR(8)), 8);
            
            IF NOT EXISTS (SELECT 1 FROM LICHHEN WHERE MaLichHen = @MaLichHen)
            BEGIN
                SET @IsUnique = 1;
            END
        END

        -- Generate ID PHIEU
        SET @IsUnique = 0;
        WHILE @IsUnique = 0
        BEGIN
            DECLARE @RandomNumPH INT = ABS(CHECKSUM(NEWID())) % 100000000;
            SET @MaPhieu = 'PH' + RIGHT('00000000' + CAST(@RandomNumPH AS VARCHAR(8)), 8);
            
            IF NOT EXISTS (SELECT 1 FROM PHIEU WHERE MaPhieu = @MaPhieu)
            BEGIN
                SET @IsUnique = 1;
            END
        END

        
        -- 7. Insert Records
        
        -- LICHHEN
        INSERT INTO LICHHEN (MaLichHen, NgayGioHen, TrangThai, MaChiNhanh, MaThuCung, MaKhachHang, MaNhanVien)
        VALUES (@MaLichHen, @NgayGioHen, N'Mới', @MaChiNhanh, @MaThuCung, @MaKhachHang, @MaNhanVien);

        -- PHIEU (MaHoaDon = NULL)
        INSERT INTO PHIEU (MaPhieu, LoaiDichVu, NgayLap, TrangThaiPhieu, TongTienDichVu, MaChiNhanh, MaLichHen, MaHoaDon, MaNhanVienBacSi, MaKhachHang)
        VALUES (@MaPhieu, N'Tiêm phòng', CAST(GETDATE() AS DATE), N'Mới', @TongTien, @MaChiNhanh, @MaLichHen, NULL, @MaNhanVien, @MaKhachHang);

        -- PHIEUTIEMPHONG (Vaccination Detail - Linked 1:1 with PHIEU)
        INSERT INTO PHIEUTIEMPHONG (MaPhieuTiemPhong, TongTienTiem, MaThuCung, MaGoiTiem)
        VALUES (@MaPhieu, @TongTien, @MaThuCung, @MaGoiTiem);

        -- Return Success Data
        SELECT 
            @MaLichHen AS MaLichHen,
            @MaPhieu AS MaPhieu,
            @MaGoiTiem AS MaGoiTiem,
            @TongTien AS TongTien;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

-- 5. Get Customer Registered Packages
IF OBJECT_ID('sp_GetCustomerRegisteredPackages', 'P') IS NOT NULL DROP PROC sp_GetCustomerRegisteredPackages
GO
CREATE PROCEDURE sp_GetCustomerRegisteredPackages
    @MaKhachHang CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        LH.MaLichHen,
        LH.NgayGioHen AS NgayDangKy,
        PH.TrangThaiPhieu AS TrangThai, 
        GT.MaGoiTiem,
        GT.TenGoi,
        TC.MaThuCung,
        TC.TenThuCung,
        PH.MaChiNhanh,
        
        -- Count shots in package
        (SELECT COUNT(*) FROM GOITIEM_VACXIN WHERE MaGoiTiem = GT.MaGoiTiem) AS TongMui,
        0 AS MuiDaTiem

    FROM PHIEUTIEMPHONG PTP
    JOIN PHIEU PH ON PTP.MaPhieuTiemPhong = PH.MaPhieu
    JOIN LICHHEN LH ON PH.MaLichHen = LH.MaLichHen
    JOIN GOITIEMPHONG GT ON PTP.MaGoiTiem = GT.MaGoiTiem
    JOIN THUCUNG TC ON PTP.MaThuCung = TC.MaThuCung
    WHERE LH.MaKhachHang = @MaKhachHang
    ORDER BY LH.NgayGioHen DESC
END
GO

--=======================================LỊCH SỬ HÓA ĐƠN KHÁCH HÀNG====================================
-- 1. Get Customer Invoices (Paginated)
IF OBJECT_ID('sp_GetCustomerInvoices', 'P') IS NOT NULL DROP PROC sp_GetCustomerInvoices
GO
CREATE PROCEDURE sp_GetCustomerInvoices
    @MaKhachHang CHAR(10),
    @Page INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@Page - 1) * @PageSize;

    -- Get invoices with total count (Only where at least one ticket is 'Đã thanh toán' or Invoice is paid)
    SELECT 
        HD.MaHoaDon,
        HD.NgayLap,
        HD.ThanhTien,
        HD.HinhThucThanhToan,
        -- Calculate discount (if KHUYENMAI exists)
        ISNULL((SELECT SUM(MucGiam) FROM KHUYENMAI WHERE MaHoaDon = HD.MaHoaDon), 0) AS TongGiamGia,
        COUNT(*) OVER() AS Total
    FROM HOADON HD
    WHERE HD.MaKhachHang = @MaKhachHang
    AND EXISTS (
        SELECT 1 FROM PHIEU PH 
        WHERE PH.MaHoaDon = HD.MaHoaDon 
        AND PH.TrangThaiPhieu = N'Đã thanh toán'
    )
    ORDER BY HD.NgayLap DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- 2. Get Invoice Tickets (All tickets for an invoice)
IF OBJECT_ID('sp_GetInvoiceTickets', 'P') IS NOT NULL DROP PROC sp_GetInvoiceTickets
GO
CREATE PROCEDURE sp_GetInvoiceTickets
    @MaHoaDon CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        MaPhieu,
        LoaiDichVu,
        TrangThaiPhieu,
        TongTienDichVu,
        NgayLap,
        MaChiNhanh
    FROM PHIEU
    WHERE MaHoaDon = @MaHoaDon
    ORDER BY NgayLap DESC;
END
GO

-- 3. Get Ticket Details (Based on ticket type)
IF OBJECT_ID('sp_GetTicketDetails', 'P') IS NOT NULL DROP PROC sp_GetTicketDetails
GO
CREATE PROCEDURE sp_GetTicketDetails
    @MaPhieu CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    -- Get basic ticket info
    DECLARE @LoaiDichVu NVARCHAR(20);
    SELECT @LoaiDichVu = LoaiDichVu FROM PHIEU WHERE MaPhieu = @MaPhieu;

    -- Return ticket basic info
    SELECT 
        P.MaPhieu,
        P.LoaiDichVu,
        P.NgayLap,
        P.TrangThaiPhieu,
        P.TongTienDichVu,
        P.MaChiNhanh,
        CN.TenChiNhanh,
        P.MaKhachHang
    FROM PHIEU P
    JOIN CHINHANH CN ON P.MaChiNhanh = CN.MaChiNhanh
    WHERE P.MaPhieu = @MaPhieu;

    -- Return specific details based on ticket type
    IF @LoaiDichVu = N'Khám bệnh'
    BEGIN
        SELECT 
            PKB.MaPhieuKham,
            PKB.TrieuChung,
            PKB.ChanDoan,
            PKB.NgayKham,
            PKB.NgayHenTaiKham,
            TC.MaThuCung,
            TC.TenThuCung
        FROM PHIEUKHAMBENH PKB
        JOIN THUCUNG TC ON PKB.MaThuCung = TC.MaThuCung
        WHERE PKB.MaPhieuKham = @MaPhieu;
    END
    ELSE IF @LoaiDichVu = N'Tiêm phòng'
    BEGIN
        SELECT 
            PTP.MaPhieuTiemPhong,
            PTP.DanDo,
            PTP.TongTienTiem,
            TC.MaThuCung,
            TC.TenThuCung,
            GT.MaGoiTiem,
            GT.TenGoi
        FROM PHIEUTIEMPHONG PTP
        JOIN THUCUNG TC ON PTP.MaThuCung = TC.MaThuCung
        LEFT JOIN GOITIEMPHONG GT ON PTP.MaGoiTiem = GT.MaGoiTiem
        WHERE PTP.MaPhieuTiemPhong = @MaPhieu;
    END
    ELSE IF @LoaiDichVu = N'Mua hàng'
    BEGIN
        SELECT 
            PMH.MaPhieuMuaHang,
            PMH.GhiChu,
            PMH.TongTienSanPham,
            PMH.TrangThaiDatHang
        FROM PHIEUMUAHANG PMH
        WHERE PMH.MaPhieuMuaHang = @MaPhieu;
    END
END
GO

-------------------------CHI TIẾT PHIEU TIEM - PHIEU KHÁM BỆNH-------------------------
-- 1. Get Exam Receipts (Phieu Kham Benh)
IF OBJECT_ID('sp_GetExamReceipts', 'P') IS NOT NULL DROP PROC sp_GetExamReceipts
GO
CREATE PROCEDURE sp_GetExamReceipts
    @MaKhachHang CHAR(10),
    @Search NVARCHAR(100) = NULL,
    @Page INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@Page - 1) * @PageSize;

    SELECT 
        PK.MaPhieuKham AS MaPhieu,
        TC.TenThuCung,
        PK.TrieuChung,
        PK.ChanDoan,
        PK.NgayKham,
        PK.NgayHenTaiKham,
        COUNT(*) OVER() AS Total
    FROM PHIEUKHAMBENH PK
    JOIN PHIEU P ON PK.MaPhieuKham = P.MaPhieu
    JOIN THUCUNG TC ON PK.MaThuCung = TC.MaThuCung
    WHERE P.MaKhachHang = @MaKhachHang
    AND P.TrangThaiPhieu = N'Đã thanh toán' -- Only Paid
    AND TC.MaKhachHang = @MaKhachHang -- Strict Check: Pet must belong to customer
    AND (@Search IS NULL OR TC.TenThuCung LIKE N'%' + @Search + N'%')
    ORDER BY PK.NgayKham DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- 2. Get Vaccine Receipts (Phieu Tiem Phong)
IF OBJECT_ID('sp_GetVaccineReceipts', 'P') IS NOT NULL DROP PROC sp_GetVaccineReceipts
GO
CREATE PROCEDURE sp_GetVaccineReceipts
    @MaKhachHang CHAR(10),
    @Search NVARCHAR(100) = NULL,
    @Page INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@Page - 1) * @PageSize;

    SELECT 
        PTP.MaPhieuTiemPhong AS MaPhieu,
        TC.TenThuCung,
        P.NgayLap AS NgayTiem,
        GT.TenGoi,
        PTP.TongTienTiem AS TongTien,
        -- Aggregate Vaccines
        (
            SELECT STRING_AGG(V.TenVacXin, ', ') WITHIN GROUP (ORDER BY V.TenVacXin)
            FROM GOITIEM_VACXIN GV
            JOIN VACXIN V ON GV.MaVacXin = V.MaVacXin
            WHERE GV.MaGoiTiem = PTP.MaGoiTiem
        ) AS VaccinesSummary,
        COUNT(*) OVER() AS Total
    FROM PHIEUTIEMPHONG PTP
    JOIN PHIEU P ON PTP.MaPhieuTiemPhong = P.MaPhieu
    JOIN THUCUNG TC ON PTP.MaThuCung = TC.MaThuCung
    LEFT JOIN GOITIEMPHONG GT ON PTP.MaGoiTiem = GT.MaGoiTiem
    WHERE P.MaKhachHang = @MaKhachHang
    AND P.TrangThaiPhieu = N'Đã thanh toán' -- Only Paid
    AND TC.MaKhachHang = @MaKhachHang -- Strict Check: Pet must belong to customer
    AND (@Search IS NULL OR TC.TenThuCung LIKE N'%' + @Search + N'%')
    ORDER BY P.NgayLap DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-------------------------------------THẺ HỘI VIÊN------------------------------------
-- 1. Get Membership Info
IF OBJECT_ID('sp_GetCustomerMembership', 'P') IS NOT NULL DROP PROC sp_GetCustomerMembership
GO
CREATE PROCEDURE sp_GetCustomerMembership
    @MaKhachHang CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        MaThe,
        Cap,
        ChiTieuTrenNam,
        DiemLoyalty
    FROM THEHOIVIEN
    WHERE MaKhachHang = @MaKhachHang;
END
GO

--========================================TÌM KIẾM SẢN PHẨM + DANH SÁCH SẢN PHẨM + ĐẶT MUA SẢN PHẨM========================================
-- 1. Search Products
IF OBJECT_ID('sp_SearchProducts', 'P') IS NOT NULL DROP PROC sp_SearchProducts
GO
CREATE PROCEDURE sp_SearchProducts
    @Keyword NVARCHAR(100) = NULL,
    @Page INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@Page - 1) * @PageSize;

    -- 1. Count
    DECLARE @Total INT = 0;

    SELECT @Total = COUNT(*) 
    FROM SANPHAM 
    WHERE (@Keyword IS NULL OR @Keyword = '' OR TenHang LIKE N'%' + @Keyword + '%');

    SELECT @Total AS Total;

    -- 2. Optimized Data Select (Exclude MoTa)
    SELECT 
        MaSanPham, 
        TenHang, 
        PhanLoaiHang, 
        GiaBan
        -- MoTa removed for list performance
    FROM SANPHAM
    WHERE (@Keyword IS NULL OR @Keyword = '' OR TenHang LIKE N'%' + @Keyword + '%')
    ORDER BY TenHang
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- 2. Get Product Detail & Stock
IF OBJECT_ID('sp_GetProductDetail', 'P') IS NOT NULL DROP PROC sp_GetProductDetail
GO
CREATE PROCEDURE sp_GetProductDetail
    @MaSanPham CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    -- Product Info
    SELECT * FROM SANPHAM WHERE MaSanPham = @MaSanPham;

    -- Stock Info
    SELECT 
        s.MaChiNhanh,
        c.TenChiNhanh,
        c.DiaChi,
        s.SoLuong,
        c.ThoiGianMo AS ThoiGianMo,
        c.ThoiGianDong AS ThoiGianDong
    FROM SANPHAM_CHINHANH s
    JOIN CHINHANH c ON s.MaChiNhanh = c.MaChiNhanh
    WHERE s.MaSanPham = @MaSanPham
    ORDER BY s.SoLuong DESC;
END
GO

-- 3. Register Product Purchase (Simplified - Only PHIEU + PHIEUMUAHANG)
IF OBJECT_ID('sp_RegisterProductPurchase', 'P') IS NOT NULL DROP PROC sp_RegisterProductPurchase
GO
CREATE PROCEDURE sp_RegisterProductPurchase
    @MaKhachHang CHAR(10),
    @MaChiNhanh CHAR(10),
    @MaSanPham CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- 1. Validate Stock
        DECLARE @Stock INT;
        SELECT @Stock = SoLuong FROM SANPHAM_CHINHANH WHERE MaSanPham = @MaSanPham AND MaChiNhanh = @MaChiNhanh;
        
        IF @Stock IS NULL OR @Stock <= 0
        BEGIN
            THROW 50000, N'Sản phẩm đã hết hàng tại chi nhánh này.', 1;
        END

        -- 2. Get Product Price
        DECLARE @Price DECIMAL(18,2);
        SELECT @Price = GiaBan FROM SANPHAM WHERE MaSanPham = @MaSanPham;
        
        IF @Price IS NULL
        BEGIN
            THROW 50000, N'Không tìm thấy sản phẩm.', 1;
        END

        -- 3. Generate PHIEU ID (Random & Unique)
        DECLARE @MaPhieu CHAR(10);
        DECLARE @IsUnique BIT = 0;

        WHILE @IsUnique = 0
        BEGIN
            DECLARE @RandomNumPH INT = ABS(CHECKSUM(NEWID())) % 100000000;
            SET @MaPhieu = 'PH' + RIGHT('00000000' + CAST(@RandomNumPH AS VARCHAR(8)), 8);
            
            IF NOT EXISTS (SELECT 1 FROM PHIEU WHERE MaPhieu = @MaPhieu)
            BEGIN
                SET @IsUnique = 1;
            END
        END

        -- 4. Insert PHIEU (MaLichHen = NULL, MaHoaDon = NULL)
        INSERT INTO PHIEU (MaPhieu, LoaiDichVu, NgayLap, TrangThaiPhieu, TongTienDichVu, MaChiNhanh, MaLichHen, MaHoaDon, MaNhanVienBacSi, MaNhanVienTiepTan_BanHang, MaKhachHang)
        VALUES (@MaPhieu, N'Mua hàng', CAST(GETDATE() AS DATE), N'Mới', @Price, @MaChiNhanh, NULL, NULL, NULL, NULL, @MaKhachHang);

        -- 5. Insert PHIEUMUAHANG
        INSERT INTO PHIEUMUAHANG (MaPhieuMuaHang, GhiChu, TongTienSanPham, TrangThaiDatHang)
        VALUES (@MaPhieu, N'Đơn hàng online - Chờ khách đến nhận', @Price, N'Mới');

        -- 6. Insert PHIEUMUAHANG_SANPHAM
        INSERT INTO PHIEUMUAHANG_SANPHAM (MaPhieuMuaHang, MaSanPham, SoLuongMua)
        VALUES (@MaPhieu, @MaSanPham, 1);

        -- 7. Decrease Stock
        UPDATE SANPHAM_CHINHANH 
        SET SoLuong = SoLuong - 1 
        WHERE MaSanPham = @MaSanPham AND MaChiNhanh = @MaChiNhanh;

        -- 8. Return Result
        SELECT @MaPhieu AS MaPhieu, @Price AS TongTien;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

--========================================ĐÁNH GIÁ========================================
-- 1. Get Reviewable Tickets for Customer (completed but not yet reviewed)
IF OBJECT_ID('sp_GetReviewableTickets', 'P') IS NOT NULL DROP PROC sp_GetReviewableTickets
GO
CREATE PROCEDURE sp_GetReviewableTickets
    @MaKhachHang CHAR(10),
    @Page INT = 1,
    @PageSize INT = 20
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Offset INT = (@Page - 1) * @PageSize;

    SELECT 
        P.MaPhieu,
        P.LoaiDichVu,
        P.NgayLap,
        P.TongTienDichVu,
        P.TrangThaiPhieu,
        P.MaChiNhanh,
        CN.TenChiNhanh,
        -- Doctor info
        NV_BS.MaNhanVien AS MaBacSi,
        NV_BS.HoTen AS TenBacSi,
        -- Receptionist info  
        NV_TT.MaNhanVien AS MaTiepTan,
        NV_TT.HoTen AS TenTiepTan,
        -- Check if already reviewed
        CASE WHEN D.MaDanhGia IS NOT NULL THEN 1 ELSE 0 END AS DaDanhGia,
        D.MaDanhGia,
        COUNT(*) OVER() AS Total
    FROM PHIEU P
    JOIN CHINHANH CN ON P.MaChiNhanh = CN.MaChiNhanh
    LEFT JOIN NHANVIEN NV_BS ON P.MaNhanVienBacSi = NV_BS.MaNhanVien
    LEFT JOIN NHANVIEN NV_TT ON P.MaNhanVienTiepTan_BanHang = NV_TT.MaNhanVien
    LEFT JOIN DANHGIA D ON P.MaPhieu = D.MaPhieu AND D.MaKhachHang = @MaKhachHang
    WHERE P.MaKhachHang = @MaKhachHang
    AND P.TrangThaiPhieu = N'Đã thanh toán' -- Only completed tickets
    ORDER BY P.NgayLap DESC
    OFFSET @Offset ROWS
    FETCH NEXT @PageSize ROWS ONLY;
END
GO

-- 2. Get Employees for a specific Ticket
IF OBJECT_ID('sp_GetTicketEmployees', 'P') IS NOT NULL DROP PROC sp_GetTicketEmployees
GO
CREATE PROCEDURE sp_GetTicketEmployees
    @MaPhieu CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        NV.MaNhanVien,
        NV.HoTen,
        NV.ChucVu,
        CASE 
            WHEN P.MaNhanVienBacSi = NV.MaNhanVien THEN N'Bác sĩ'
            WHEN P.MaNhanVienTiepTan_BanHang = NV.MaNhanVien THEN N'Tiếp tân'
            ELSE NV.ChucVu
        END AS VaiTro
    FROM PHIEU P
    JOIN NHANVIEN NV ON NV.MaNhanVien IN (P.MaNhanVienBacSi, P.MaNhanVienTiepTan_BanHang)
    WHERE P.MaPhieu = @MaPhieu
    AND (P.MaNhanVienBacSi IS NOT NULL OR P.MaNhanVienTiepTan_BanHang IS NOT NULL);
END
GO

-- 3. Submit Review (with employee ratings)
IF OBJECT_ID('sp_SubmitReview', 'P') IS NOT NULL DROP PROC sp_SubmitReview
GO
CREATE PROCEDURE sp_SubmitReview
    @MaKhachHang CHAR(10),
    @MaPhieu CHAR(10),
    @DiemChatLuong INT, -- 1-5
    @MucDoHaiLong NVARCHAR(20), -- 'Hài lòng', 'Bình thường', 'Không hài lòng'
    @BinhLuan NVARCHAR(500),
    @EmployeeRatingsJSON NVARCHAR(MAX) -- JSON: [{"MaNhanVien": "...", "DiemDanhGia": 5, "NhanXet": "..."}]
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- 1. Check if already reviewed
        IF EXISTS (SELECT 1 FROM DANHGIA WHERE MaPhieu = @MaPhieu AND MaKhachHang = @MaKhachHang)
        BEGIN
            THROW 50000, N'Bạn đã đánh giá phiếu này rồi.', 1;
        END

        -- 2. Validate ticket belongs to customer and is completed
        IF NOT EXISTS (
            SELECT 1 FROM PHIEU 
            WHERE MaPhieu = @MaPhieu 
            AND MaKhachHang = @MaKhachHang 
            AND TrangThaiPhieu = N'Đã thanh toán'
        )
        BEGIN
            THROW 50000, N'Phiếu không hợp lệ hoặc chưa hoàn thành.', 1;
        END

        -- 3. Generate Review ID (Random & Unique)
        DECLARE @MaDanhGia CHAR(10);
        DECLARE @IsUnique BIT = 0;

        WHILE @IsUnique = 0
        BEGIN
            DECLARE @RandomNum INT = ABS(CHECKSUM(NEWID())) % 100000000;
            SET @MaDanhGia = 'DG' + RIGHT('00000000' + CAST(@RandomNum AS VARCHAR(8)), 8);
            
            IF NOT EXISTS (SELECT 1 FROM DANHGIA WHERE MaDanhGia = @MaDanhGia)
            BEGIN
                SET @IsUnique = 1;
            END
        END

        -- 4. Insert Main Review
        INSERT INTO DANHGIA (MaDanhGia, DiemChatLuong, MucDoHaiLong, BinhLuan, MaKhachHang, MaPhieu)
        VALUES (@MaDanhGia, @DiemChatLuong, @MucDoHaiLong, @BinhLuan, @MaKhachHang, @MaPhieu);

        -- 5. Insert Employee Ratings from JSON
        INSERT INTO DANHGIA_NHANVIEN (MaNhanVien, MaDanhGia, DiemDanhGia, NhanXet)
        SELECT 
            JSON_VALUE(value, '$.MaNhanVien'),
            @MaDanhGia,
            CAST(JSON_VALUE(value, '$.DiemDanhGia') AS INT),
            JSON_VALUE(value, '$.NhanXet')
        FROM OPENJSON(@EmployeeRatingsJSON);

        -- 6. Return success
        SELECT @MaDanhGia AS MaDanhGia;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END
GO

---=====================================================TIEP TAN - BAN HANG========================================================================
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
FROM LICHHEN LH WITH (NOLOCK)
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

DISABLE TRIGGER ALL ON PHIEU;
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

ENABLE TRIGGER ALL ON PHIEU;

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

        DISABLE TRIGGER ALL ON LICHHEN;
UPDATE LICHHEN SET TrangThai = N'Hủy' WHERE MaLichHen = @MaLichHen;
ENABLE TRIGGER ALL ON LICHHEN;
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
DISABLE TRIGGER ALL ON PHIEU;

        IF NOT EXISTS (SELECT 1 FROM PHIEU WHERE MaPhieu = @MaPhieu AND TrangThaiPhieu = N'Mới')
BEGIN
            THROW 50005, N'Phiếu không tồn tại hoặc đã được kích hoạt trước đó', 1;
END

        -- 2. Cập nhật thông tin chi nhánh và nhân viên xử lý vào phiếu cha
UPDATE PHIEU
SET TrangThaiPhieu = N'Đang xử lý', -- Chuyển sang Hoàn thành (Hoạt động)
    MaChiNhanh = @MaChiNhanh,
    MaNhanVienTiepTan_BanHang = @MaNhanVien,
    NgayLap = CAST(GETDATE() AS DATE)
WHERE MaPhieu = @MaPhieu;

UPDATE VCN
SET VCN.SoLuongTon = VCN.SoLuongTon - 1
    FROM VACXIN_CHINHANH VCN
        INNER JOIN dbo.CHITIETPHIEUTIEM CT ON VCN.MaVacXin = CT.MaVacXin
WHERE CT.MaPhieuTiemPhong = @MaPhieu
  AND VCN.MaChiNhanh = @MaChiNhanh;


ENABLE TRIGGER ALL ON PHIEU;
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
DISABLE TRIGGER ALL ON PHIEU;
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
    NgayLap = CAST(GETDATE() AS DATE)
WHERE MaPhieu = @MaPhieu;

-- 3. Trừ tồn kho sản phẩm
UPDATE KHO
SET KHO.SoLuong = KHO.SoLuong - CT.SoLuongMua
    FROM SANPHAM_CHINHANH KHO
        INNER JOIN PHIEUMUAHANG_SANPHAM CT ON KHO.MaSanPham = CT.MaSanPham
WHERE CT.MaPhieuMuaHang = @MaPhieu
  AND KHO.MaChiNhanh = @MaChiNhanh;

ENABLE TRIGGER ALL ON PHIEU;
COMMIT TRANSACTION;
SELECT N'Thành công' AS Message;
END TRY
BEGIN CATCH
IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW;
END CATCH
END
GO

DROP INDEX IF EXISTS IX_LICHHEN_MaCN_NgayHen_TrangThai
ON LICHHEN;
CREATE NONCLUSTERED INDEX IX_LICHHEN_MaCN_NgayHen_TrangThai
ON LICHHEN (MaChiNhanh, NgayGioHen, TrangThai)
INCLUDE (MaKhachHang, MaThuCung, MaNhanVien);
GO


-- Trên bảng gốc
DROP INDEX IF EXISTS IX_SANPHAM_TenHang_MaSP
ON SANPHAM;
CREATE NONCLUSTERED INDEX IX_SANPHAM_TenHang_MaSP
ON SANPHAM (TenHang, MaSanPham)
INCLUDE (GiaBan, PhanLoaiHang);

-- Trên bảng quan hệ (Chi nhánh) - Hỗ trợ JOIN cực nhanh
DROP INDEX IF EXISTS IX_SPCN_MaCN_MaSP
ON SANPHAM_CHINHANH;
CREATE NONCLUSTERED INDEX IX_SPCN_MaCN_MaSP
ON SANPHAM_CHINHANH (MaChiNhanh, MaSanPham)
INCLUDE (SoLuong);

---======================================================BAC SI==================================================================
-- 1. Tim kiem thú cưng
IF OBJECT_ID('sp_TimKiemThuCung', 'P') IS NOT NULL
    DROP PROCEDURE sp_TimKiemThuCung;
GO

CREATE PROCEDURE sp_TimKiemThuCung
    @Keyword NVARCHAR(100) = NULL -- Nếu null hoặc rỗng thì hiện tất cả
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        TC.MaThuCung,
        TC.TenThuCung,
        TC.Loai,
        TC.Giong,
        TC.TinhTrangSucKhoe,
        TC.NgaySinh,
        TC.GioiTinh,
        KH.HoTenKhachHang,
        KH.SoDienThoai
    FROM 
        THUCUNG TC
    JOIN 
        KHACHHANG KH ON TC.MaKhachHang = KH.MaKhachHang
    WHERE 
        (@Keyword IS NULL OR @Keyword = '')
        OR (TC.TenThuCung LIKE N'%' + @Keyword + N'%')
        OR (KH.HoTenKhachHang LIKE N'%' + @Keyword + N'%')
        OR (TC.Loai LIKE N'%' + @Keyword + N'%');
END;
GO

-- 2. Lấy danh sách các lần khám cũ
IF OBJECT_ID('sp_LayLichSuKhamCuaThuCung', 'P') IS NOT NULL
    DROP PROCEDURE sp_LayLichSuKhamCuaThuCung;
GO

CREATE PROCEDURE sp_LayLichSuKhamCuaThuCung
    @MaThuCung CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        PK.MaPhieuKham,
        PK.TrieuChung,
        PK.ChanDoan,
        PK.NgayKham,
        PK.NgayHenTaiKham,
        P.TrangThaiPhieu
    FROM 
        PHIEUKHAMBENH PK
    JOIN 
        PHIEU P ON PK.MaPhieuKham = P.MaPhieu
    WHERE 
        PK.MaThuCung = @MaThuCung
    ORDER BY 
        PK.NgayKham DESC; -- Lần khám mới nhất lên đầu
END;
GO

-- 3. Tìm kiếm phiếu khám bệnh chung
IF OBJECT_ID('sp_TimKiemPhieuKham', 'P') IS NOT NULL
    DROP PROCEDURE sp_TimKiemPhieuKham;
GO

CREATE PROCEDURE sp_TimKiemPhieuKham
    @Keyword NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        PK.MaPhieuKham,
        TC.TenThuCung,
        KH.HoTenKhachHang AS TenChu,
        PK.TrieuChung,
        PK.ChanDoan,
        PK.NgayKham,
        PK.NgayHenTaiKham,
        NV.HoTen AS BacSiPhuTrach,
        P.TrangThaiPhieu
    FROM 
        PHIEUKHAMBENH PK
    JOIN 
        THUCUNG TC ON PK.MaThuCung = TC.MaThuCung
    JOIN 
        KHACHHANG KH ON TC.MaKhachHang = KH.MaKhachHang
    JOIN 
        PHIEU P ON PK.MaPhieuKham = P.MaPhieu
    LEFT JOIN 
        NHANVIEN NV ON P.MaNhanVienBacSi = NV.MaNhanVien
    WHERE 
        (@Keyword IS NULL OR @Keyword = '')
        OR (PK.MaPhieuKham LIKE '%' + @Keyword + '%')
        OR (TC.TenThuCung LIKE N'%' + @Keyword + N'%')
        OR (NV.HoTen LIKE N'%' + @Keyword + N'%');
END;
GO

-- 4. Lấy toàn bộ thông tin chi tiết của 1 phiếu khám
IF OBJECT_ID('sp_LayChiTietPhieuKham', 'P') IS NOT NULL
    DROP PROCEDURE sp_LayChiTietPhieuKham;
GO

CREATE PROCEDURE sp_LayChiTietPhieuKham
    @MaPhieuKham CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        PK.MaPhieuKham,
        TC.MaThuCung,
        TC.TenThuCung,
        PK.NgayKham,
        PK.TrieuChung,
        PK.ChanDoan,
        PK.NgayHenTaiKham,
        P.TrangThaiPhieu,
        NV.HoTen AS BacSiPhuTrach,
        -- Có thể lấy thêm đơn thuốc nếu cần (cần JOIN bảng TOATHUOC)
        TT.GhiChu AS GhiChuToaThuoc 
    FROM 
        PHIEUKHAMBENH PK
    JOIN 
        PHIEU P ON PK.MaPhieuKham = P.MaPhieu
    JOIN 
        THUCUNG TC ON PK.MaThuCung = TC.MaThuCung
    LEFT JOIN 
        NHANVIEN NV ON P.MaNhanVienBacSi = NV.MaNhanVien
    LEFT JOIN
        TOATHUOC TT ON PK.MaPhieuKham = TT.MaPhieuKham
    WHERE 
        PK.MaPhieuKham = @MaPhieuKham;
END;
GO

-- 5. Tìm kiếm và xem tồn kho vắc-xin
IF OBJECT_ID('sp_TimKiemHienThiVacXin', 'P') IS NOT NULL
    DROP PROCEDURE sp_TimKiemHienThiVacXin;
GO

CREATE PROCEDURE sp_TimKiemHienThiVacXin
    @Keyword NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    -- Lấy thông tin Vắc-xin kèm số lượng tồn từ bảng VACXIN_CHINHANH (nếu cần tổng tồn kho)
    SELECT TOP 50
        VX.MaVacXin,
        VX.TenVacXin,
        VX.NgaySanXuat,
        VX.GiaBanVacXin,
        VX.GhiChu,
        ISNULL(SUM(VXC.SoLuongTon), 0) AS TongTonKho -- Tính tổng tồn kho ở tất cả chi nhánh
    FROM 
        VACXIN VX
    LEFT JOIN 
        VACXIN_CHINHANH VXC ON VX.MaVacXin = VXC.MaVacXin
    WHERE 
        (@Keyword IS NULL OR @Keyword = '')
        OR (VX.TenVacXin LIKE N'%' + @Keyword + N'%')
    GROUP BY 
        VX.MaVacXin, VX.TenVacXin, VX.NgaySanXuat, VX.GiaBanVacXin, VX.GhiChu;
END;
GO

-- 6. Cập nhật thông tin khám bệnh (lưu phiếu khám)
IF OBJECT_ID('sp_CapNhatPhieuKhamBenh', 'P') IS NOT NULL
    DROP PROCEDURE sp_CapNhatPhieuKhamBenh;
GO

CREATE PROCEDURE sp_CapNhatPhieuKhamBenh
    @MaPhieuKham CHAR(10),
    @TrieuChung NVARCHAR(100),
    @ChanDoan NVARCHAR(100),
    @NgayHenTaiKham DATE = NULL,
    @GhiChuToaThuoc NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @TrangThaiHienTai NVARCHAR(50);
    BEGIN TRY
        BEGIN TRANSACTION;

            SELECT @TrangThaiHienTai = TrangThaiPhieu 
            FROM PHIEU 
             WHERE MaPhieu = @MaPhieuKham;
            -- 1. Cập nhật bảng PHIEU khi trạng thái phiếu là "Mới" 
            IF @TrangThaiHienTai = N'Mới'
            BEGIN
                UPDATE PHIEU
                SET TrangThaiPhieu = N'Đang xử lý', LoaiDichVu = N'Khám bệnh'
                 WHERE MaPhieu = @MaPhieuKham;
            END

            -- 2. Update bảng con PHIEUKHAMBENH
            UPDATE PHIEUKHAMBENH
            SET TrieuChung = @TrieuChung, ChanDoan = @ChanDoan, NgayHenTaiKham = @NgayHenTaiKham
            WHERE MaPhieuKham = @MaPhieuKham;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        
        -- Trả về thông báo lỗi rõ ràng
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR(@ErrorMessage, 16, 1);
    END CATCH
END;
GO

-- 7. Xem chi tiết phiếu tiêm
IF OBJECT_ID('sp_LayChiTietPhieuTiem', 'P') IS NOT NULL
    DROP PROCEDURE sp_LayChiTietPhieuTiem;
GO

CREATE PROCEDURE sp_LayChiTietPhieuTiem
    @MaPhieuTiemPhong CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    -- 1. Lấy thông tin chung của Phiếu và Thú cưng (Header)
    SELECT 
        PTP.MaPhieuTiemPhong,
        TC.TenThuCung,
        TC.Loai,
        TC.Giong,
        KH.HoTenKhachHang,
        P.NgayLap,
        PTP.DanDo,
        PTP.TongTienTiem,
        ISNULL(GT.TenGoi, N'Tiêm lẻ') AS TenGoi,
        P.TrangThaiPhieu
    FROM PHIEUTIEMPHONG PTP
    JOIN PHIEU P ON PTP.MaPhieuTiemPhong = P.MaPhieu
    JOIN THUCUNG TC ON PTP.MaThuCung = TC.MaThuCung
    JOIN KHACHHANG KH ON TC.MaKhachHang = KH.MaKhachHang
    LEFT JOIN GOITIEMPHONG GT ON PTP.MaGoiTiem = GT.MaGoiTiem
    WHERE PTP.MaPhieuTiemPhong = @MaPhieuTiemPhong;

    -- 2. Lấy danh sách các mũi vắc-xin chi tiết (Detail List)
    SELECT 
        CT.MaVacXin,
        VX.TenVacXin,
        CT.LieuLuong,
        CT.NgayTiem,
        CT.TrangThaiTiem,
        VX.GiaBanVacXin
    FROM CHITIETPHIEUTIEM CT
    JOIN VACXIN VX ON CT.MaVacXin = VX.MaVacXin
    WHERE CT.MaPhieuTiemPhong = @MaPhieuTiemPhong;
END;
GO

-- 8. Update phiếu tiêm/Thêm vắc-xin
IF OBJECT_ID('sp_ThemMuiTiem', 'P') IS NOT NULL
    DROP PROCEDURE sp_ThemMuiTiem;
GO

CREATE PROCEDURE sp_ThemMuiTiem
    @MaPhieuTiemPhong CHAR(10),
    @MaVacXin CHAR(10),
    @LieuLuong DECIMAL(5,2),
    @NgayTiem DATE = NULL -- Nếu NULL thì trạng thái là 'Chưa tiêm'
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;

        -- Bước 1: Xác định trạng thái dựa vào ngày tiêm
        DECLARE @TrangThai NVARCHAR(20);
        IF @NgayTiem IS NOT NULL 
            SET @TrangThai = N'Đã tiêm';
        ELSE 
            SET @TrangThai = N'Chưa tiêm';

        -- Bước 2: Lấy Mã Chi Nhánh từ Phiếu Tổng (để biết trừ kho ở đâu)
        DECLARE @MaChiNhanh CHAR(10);
        SELECT @MaChiNhanh = P.MaChiNhanh
        FROM PHIEU P
        WHERE P.MaPhieu = @MaPhieuTiemPhong;

        -- Bước 3: Kiểm tra tồn kho
        DECLARE @TonKho INT;
        SELECT @TonKho = SoLuongTon 
        FROM VACXIN_CHINHANH 
        WHERE MaVacXin = @MaVacXin AND MaChiNhanh = @MaChiNhanh;

        IF @TonKho IS NULL OR @TonKho< 1
        BEGIN
            THROW 50001, N'Lỗi: Vắc-xin này đã hết hàng tại chi nhánh hiện tại.', 1;
        END

        -- Bước 4: Thêm vào bảng Chi Tiết (Trigger sẽ tự tính lại Tổng tiền)
        INSERT INTO CHITIETPHIEUTIEM (MaPhieuTiemPhong, MaVacXin, LieuLuong, NgayTiem, TrangThaiTiem)
        VALUES (@MaPhieuTiemPhong, @MaVacXin, @LieuLuong, @NgayTiem, @TrangThai);

        -- Bước 5: Trừ tồn kho
        UPDATE VACXIN_CHINHANH
        SET SoLuongTon = SoLuongTon - 1
        WHERE MaVacXin = @MaVacXin AND MaChiNhanh = @MaChiNhanh;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- 9. Xóa mũi tiêm
IF OBJECT_ID('sp_XoaMuiTiem', 'P') IS NOT NULL
    DROP PROCEDURE sp_XoaMuiTiem;
GO

CREATE PROCEDURE sp_XoaMuiTiem
    @MaPhieuTiemPhong CHAR(10),
    @MaVacXin CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- Bước 1: Kiểm tra xem dòng này có tồn tại không
        IF NOT EXISTS (SELECT 1 FROM CHITIETPHIEUTIEM WHERE MaPhieuTiemPhong = @MaPhieuTiemPhong AND MaVacXin = @MaVacXin)
        BEGIN
            THROW 50002, N'Lỗi: Không tìm thấy mũi tiêm cần xóa.', 1;
        END

        -- Bước 2: Lấy Mã Chi Nhánh để trả kho
        DECLARE @MaChiNhanh CHAR(10);
        SELECT @MaChiNhanh = P.MaChiNhanh
        FROM PHIEU P
        WHERE P.MaPhieu = @MaPhieuTiemPhong;

        -- Bước 3: Xóa dòng chi tiết (Trigger sẽ tự tính lại Tổng tiền giảm đi)
        DELETE FROM CHITIETPHIEUTIEM 
        WHERE MaPhieuTiemPhong = @MaPhieuTiemPhong AND MaVacXin = @MaVacXin;

        -- Bước 4: Cộng lại tồn kho (Hoàn kho)
        UPDATE VACXIN_CHINHANH
        SET SoLuongTon = SoLuongTon + 1
        WHERE MaVacXin = @MaVacXin AND MaChiNhanh = @MaChiNhanh;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        THROW;
    END CATCH
END;
GO

-- 10. Tìm kiếm phiếu tiêm phòng 
IF OBJECT_ID('sp_TimKiemPhieuTiem', 'P') IS NOT NULL
    DROP PROCEDURE sp_TimKiemPhieuTiem;
GO

CREATE PROCEDURE sp_TimKiemPhieuTiem
    @Keyword NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TOP 50
        PTP.MaPhieuTiemPhong,
        TC.TenThuCung,
        KH.HoTenKhachHang AS TenChu,
        P.NgayLap,
        P.TrangThaiPhieu,
        PTP.TongTienTiem
    FROM 
        PHIEUTIEMPHONG PTP
    JOIN 
        PHIEU P ON PTP.MaPhieuTiemPhong = P.MaPhieu
    JOIN 
        THUCUNG TC ON PTP.MaThuCung = TC.MaThuCung
    JOIN 
        KHACHHANG KH ON TC.MaKhachHang = KH.MaKhachHang
    WHERE 
        (@Keyword IS NULL OR @Keyword = '')
        OR (PTP.MaPhieuTiemPhong LIKE '%' + @Keyword + '%')
        OR (TC.TenThuCung LIKE N'%' + @Keyword + N'%')
        OR (KH.HoTenKhachHang LIKE N'%' + @Keyword + N'%')
    ORDER BY 
        P.NgayLap DESC;
END;
GO



-- 11. Tạo mới toa thuốc
IF OBJECT_ID('SP_BacSi_TaoToaThuoc', 'P') IS NOT NULL
    DROP PROCEDURE SP_BacSi_TaoToaThuoc;
GO
CREATE PROCEDURE SP_BacSi_TaoToaThuoc
    @MaPhieuKham CHAR(10),
    @NgayLap DATE,
    @GhiChu NTEXT,
    @MaChiNhanh CHAR(10),
    @DanhSachThuoc NVARCHAR(MAX), 
    @TongTienThuoc DECIMAL(14, 2) 
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;

        -- 1. [MỚI] Kiểm tra xem Phiếu khám này đã có Toa thuốc chưa
        IF EXISTS (SELECT 1 FROM TOATHUOC WHERE MaPhieuKham = @MaPhieuKham)
        BEGIN
            ROLLBACK TRANSACTION;
            -- Trả về lỗi để Frontend bắt được
            THROW 51000, N'Phiếu khám này ĐÃ CÓ toa thuốc. Vui lòng chỉnh sửa toa cũ thay vì tạo mới.', 1;
            RETURN;
        END

        -- 2. Tạo mã Toa Thuốc tự động
        DECLARE @MaToaThuoc CHAR(10);
        DECLARE @MaxID INT;
        SELECT @MaxID = ISNULL(MAX(CAST(SUBSTRING(MaToaThuoc, 3, 8) AS INT)), 0) + 1 FROM TOATHUOC;
        SET @MaToaThuoc = 'TT' + RIGHT('00000000' + CAST(@MaxID AS VARCHAR), 8);

        -- 3. Insert vào bảng TOATHUOC
        INSERT INTO TOATHUOC (MaToaThuoc, MaPhieuKham, NgayLapToa, GhiChu, TongTienThuoc)
        VALUES (@MaToaThuoc, @MaPhieuKham, @NgayLap, @GhiChu, @TongTienThuoc);

        -- 4. Insert chi tiết và Trừ tồn kho 
        INSERT INTO CHITIETTOATHUOC (MaToaThuoc, MaThuoc, SoLuongThuocMua)
        SELECT @MaToaThuoc, MaThuoc, SoLuong
        FROM OPENJSON(@DanhSachThuoc) WITH (MaThuoc CHAR(10) '$.MaThuoc', SoLuong INT '$.SoLuong');

        UPDATE TC
        SET TC.SoLuong = TC.SoLuong - J.SoLuong
        FROM THUOC_CHINHANH TC
        INNER JOIN OPENJSON(@DanhSachThuoc) WITH (MaThuoc CHAR(10) '$.MaThuoc', SoLuong INT '$.SoLuong') J 
        ON TC.MaThuoc = J.MaThuoc
        WHERE TC.MaChiNhanh = @MaChiNhanh;

        -- Kiểm tra tồn kho âm
        IF EXISTS (SELECT 1 FROM THUOC_CHINHANH WHERE MaChiNhanh = @MaChiNhanh AND SoLuong < 0)
        BEGIN
            ROLLBACK TRANSACTION;
            THROW 51000, N'Số lượng thuốc trong kho không đủ.', 1;
            RETURN;
        END

        COMMIT TRANSACTION;
        SELECT 1 AS Success, @MaToaThuoc AS NewPrescriptionID;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        THROW; -- Ném lỗi ra để Frontend hiển thị alert
    END CATCH
END;
GO

--=======================================================QUAN LY=======================================================================================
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

GO

CREATE OR ALTER PROCEDURE SP_CN_ThongKeThuCungTheoLoai
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TC.Loai,
           COUNT(*) AS SoLuong
    FROM THUCUNG TC
    JOIN LICHHEN LH ON TC.MaThuCung = LH.MaThuCung
    WHERE (@MaChiNhanh IS NULL OR LH.MaChiNhanh = @MaChiNhanh)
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
           COUNT(DISTINCT THV.MaKhachHang) AS SoLuong
    FROM THEHOIVIEN THV
    JOIN KHACHHANG KH ON THV.MaKhachHang = KH.MaKhachHang
    JOIN PHIEU P ON KH.MaKhachHang = P.MaKhachHang
    WHERE (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
    GROUP BY THV.Cap;
END;
GO


GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeThuoc
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT TH.TenThuoc, TH.ThanhPhan, TH.ChiDinh, TH.GiaThuoc    ,   
           THC.SoLuong AS TonKho
    FROM THUOC TH
    JOIN THUOC_CHINHANH THC ON TH.MaThuoc = THC.MaThuoc
    WHERE (@MaChiNhanh IS NULL OR THC.MaChiNhanh = @MaChiNhanh)
    ORDER BY THC.SoLuong ASC;
END;
GO

CREATE OR ALTER PROCEDURE SP_CN_ThongKeSanPham
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT SP.TenHang, SP.PhanLoaiHang, SP.GiaBan,       
           SPC.SoLuong AS TonKho
    FROM SANPHAM SP
    JOIN SANPHAM_CHINHANH SPC ON SP.MaSanPham = SPC.MaSanPham
    WHERE (@MaChiNhanh IS NULL OR SPC.MaChiNhanh = @MaChiNhanh)
    ORDER BY SPC.SoLuong ASC;
END;
GO

GO
CREATE OR ALTER PROCEDURE SP_CN_ThongKeVacXin
    @MaChiNhanh CHAR(10)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT VX.TenVacXin, VX.GiaBanVacXin,        
           VXC.SoLuongTon AS TonKho
    FROM VACXIN VX
    JOIN VACXIN_CHINHANH VXC ON VX.MaVacXin = VXC.MaVacXin
    WHERE (@MaChiNhanh IS NULL OR VXC.MaChiNhanh = @MaChiNhanh)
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
    WHERE (@MaChiNhanh IS NULL OR MaChiNhanh = @MaChiNhanh)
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
    WHERE (@MaChiNhanh IS NULL OR MaChiNhanh = @MaChiNhanh)
END;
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

CREATE OR ALTER PROCEDURE SP_CN_ThongKeDoanhThu6ThangGanNhat
	@MaChiNhanh CHAR(10)
AS
BEGIN
    SELECT 
        YEAR(p.NgayLap) AS Nam,
        MONTH(p.NgayLap) AS Thang,
        SUM(p.TongTienDichVu) AS TongDoanhThu
    FROM PHIEU p
    WHERE p.NgayLap >= DATEADD(MONTH, -5, GETDATE()) AND (@MaChiNhanh IS NULL OR p.MaChiNhanh = @MaChiNhanh)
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

--======================================================GIAM DOC=========================================================================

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
        SELECT MONTH(P.NgayLap) AS Thang, SUM(P.TongTienDichVu) AS DoanhThu
        FROM PHIEU P
        WHERE YEAR(P.NgayLap) = @Nam
          AND (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
		  AND P.TrangThaiPhieu = N'Đã thanh toán'
        GROUP BY MONTH(P.NgayLap)
        ORDER BY Thang;
    END
    ELSE IF @LoaiThoiGian = N'tuan'
    BEGIN
        SELECT DATEPART(WEEK, P.NgayLap) AS Tuan, SUM(P.TongTienDichVu) AS DoanhThu
        FROM PHIEU P
        WHERE YEAR(P.NgayLap) = @Nam
          AND (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
		  AND P.TrangThaiPhieu = N'Đã thanh toán'
        GROUP BY DATEPART(WEEK, P.NgayLap)
        ORDER BY Tuan;
    END
    ELSE IF @LoaiThoiGian = N'quy'
    BEGIN
        SELECT DATEPART(QUARTER, P.NgayLap) AS Quy, SUM(P.TongTienDichVu) AS DoanhThu
        FROM PHIEU P
        WHERE YEAR(P.NgayLap) = @Nam
          AND (@MaChiNhanh IS NULL OR P.MaChiNhanh = @MaChiNhanh)
		  AND P.TrangThaiPhieu = N'Đã thanh toán'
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
go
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
    WHERE NgayLap >= DATEADD(MONTH, -5, GETDATE())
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
	ls.NgayKetThuc as NgayKetThuc, ls.MaChiNhanh as MaChiNhanh, cn.TenChiNhanh as TenChiNhanh
	FROM LSDIEUDONG ls join NHANVIEN nv on nv.MaNhanVien = ls.MaNhanVien
	join CHINHANH cn on cn.MaChiNhanh = ls.MaChiNhanh
	ORDER BY nv.MaNhanVien
END

go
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

use PetShop
IF OBJECT_ID('SP_CN_TaoPhieuGiamGia_TheoCap', 'P') IS NOT NULL
    DROP PROCEDURE SP_CN_TaoPhieuGiamGia_TheoCap;
go
CREATE or alter PROCEDURE SP_CN_TaoPhieuGiamGia_TheoCap_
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

GO
IF OBJECT_ID('SP_ThongKeTungChiNhanh', 'P') IS NOT NULL
    DROP PROCEDURE SP_ThongKeTungChiNhanh;
go
CREATE OR ALTER PROCEDURE SP_ThongKeTungChiNhanh_
AS
BEGIN
    SET NOCOUNT ON;

    ;WITH NV AS (
        SELECT MaChiNhanh, COUNT(*) AS SoNhanVien
        FROM NHANVIEN
        GROUP BY MaChiNhanh
    ),
    P AS (
        SELECT MaChiNhanh, COUNT(*) AS SoPhieuDichVu
        FROM PHIEU
        GROUP BY MaChiNhanh
    ),
    H AS (
        SELECT P.MaChiNhanh, COUNT(DISTINCT H.MaHoaDon) AS SoHoaDon
        FROM PHIEU P
        JOIN HOADON H ON H.MaHoaDon = P.MaHoaDon
        GROUP BY P.MaChiNhanh
    ),
    DG_NV AS (
        SELECT NV.MaChiNhanh, AVG(DN.DiemDanhGia) AS TyLeDanhGiaNhanVien
        FROM NHANVIEN NV
        JOIN DANHGIA_NHANVIEN DN ON DN.MaNhanVien = NV.MaNhanVien
        GROUP BY NV.MaChiNhanh
    ),
    DG_P AS (
        SELECT P.MaChiNhanh, AVG(DP.DiemChatLuong) AS TyLeDanhGiaPhieu
        FROM PHIEU P
        JOIN DANHGIA DP ON DP.MaPhieu = P.MaPhieu
        GROUP BY P.MaChiNhanh
    )
    SELECT
        C.MaChiNhanh,
        C.TenChiNhanh,
        ISNULL(NV.SoNhanVien,0) AS SoNhanVien,
        ISNULL(P.SoPhieuDichVu,0) AS SoPhieuDichVu,
        ISNULL(H.SoHoaDon,0) AS SoHoaDon,
        CAST(
            ISNULL(P.SoPhieuDichVu * 1.0 / NULLIF(H.SoHoaDon,0),0)
            AS DECIMAL(10,2)
        ) AS SoDichVu_HoaDonTB,
        CAST(ISNULL(DG_NV.TyLeDanhGiaNhanVien,0) AS DECIMAL(5,2)) AS TyLeDanhGiaNhanVien,
        CAST(ISNULL(DG_P.TyLeDanhGiaPhieu,0) AS DECIMAL(5,2)) AS TyLeDanhGiaPhieu
    FROM CHINHANH C
    LEFT JOIN NV ON NV.MaChiNhanh = C.MaChiNhanh
    LEFT JOIN P ON P.MaChiNhanh = C.MaChiNhanh
    LEFT JOIN H ON H.MaChiNhanh = C.MaChiNhanh
    LEFT JOIN DG_NV ON DG_NV.MaChiNhanh = C.MaChiNhanh
    LEFT JOIN DG_P ON DG_P.MaChiNhanh = C.MaChiNhanh
    ORDER BY C.TenChiNhanh;
END
GO
