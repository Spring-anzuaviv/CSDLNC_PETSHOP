USE PetShop
GO 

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

EXEC sp_TaiKhoan_GetLoginInfo 'GD00000002';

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
--index
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_THUCUNG_MaKhachHang' AND object_id = OBJECT_ID('THUCUNG'))
BEGIN
    CREATE NONCLUSTERED INDEX IX_THUCUNG_MaKhachHang 
    ON THUCUNG (MaKhachHang);
END
GO

--sp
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
          
    DECLARE @MaxID VARCHAR(20);
    DECLARE @NextNum INT;
    DECLARE @NewID VARCHAR(10);
          
    -- Lấy ID lớn nhất hiện tại. Nhanh nếu MaThuCung là PK (Clustered Index).
    SELECT @MaxID = MAX(MaThuCung) FROM THUCUNG;

    IF @MaxID IS NULL
        SET @NewID = 'TC00000001';
    ELSE
    BEGIN
        -- Giả sử định dạng chuẩn TC + 8 số (TC00000001)
        -- Cắt bỏ 2 ký tự đầu 'TC', lấy phần còn lại convert sang INT
        -- Dùng TRY_CAST để an toàn hơn nếu có dữ liệu rác
        SET @NextNum = CAST(RIGHT(@MaxID, 8) AS INT) + 1;
              
        -- Ghép lại chuỗi
        SET @NewID = 'TC' + RIGHT('00000000' + CAST(@NextNum AS VARCHAR(10)), 8);
    END

    INSERT INTO THUCUNG (MaThuCung, MaKhachHang, TenThuCung, Loai, Giong, NgaySinh, GioiTinh, TinhTrangSucKhoe)
    VALUES (@NewID, @MaKhachHang, @TenThuCung, @Loai, @Giong, @NgaySinh, @GioiTinh, @TinhTrangSucKhoe);

    SELECT @NewID AS NewID;
END

--================TÌM KIẾM + THÊM LỊCH HẸN================================================
--partition
IF NOT EXISTS (SELECT * FROM sys.partition_functions WHERE name = 'pf_AppointmentDate')
BEGIN
    CREATE PARTITION FUNCTION pf_AppointmentDate (DATETIME)
    AS RANGE RIGHT FOR VALUES 
    ('2020-01-01', '2021-01-01', '2022-01-01', '2023-01-01', 
     '2024-01-01', '2025-01-01', '2026-01-01', '2027-01-01');
END
GO

IF NOT EXISTS (SELECT * FROM sys.partition_schemes WHERE name = 'ps_AppointmentDate')
BEGIN
    CREATE PARTITION SCHEME ps_AppointmentDate
    AS PARTITION pf_AppointmentDate
    ALL TO ([PRIMARY]);
END
GO

--sp
DROP PROCEDURE IF EXISTS sp_SearchAppointmentsByService
GO
-- New Search Procedure: ID or Pet Name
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
DROP TRIGGER IF EXISTS TG_Check_GioHen_Trong_GioLamViec_v2
GO
CREATE OR ALTER TRIGGER TG_Check_GioHen_Trong_GioLamViec_v2
ON LICHHEN
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 
        FROM Inserted i
        JOIN CHINHANH c ON i.MaChiNhanh = c.MaChiNhanh
        WHERE 
            CAST(i.NgayGioHen AS TIME) < CAST(c.ThoiGianMo AS TIME)
            OR 
            CAST(i.NgayGioHen AS TIME) > CAST(c.ThoiGianDong AS TIME)
    )
    BEGIN
        -- Error message matching what Frontend expects
        RAISERROR (N'Lỗi: Giờ hẹn phải nằm trong khoảng thời gian làm việc của chi nhánh.', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END
END
GO

--index
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_THUCUNG_Customer' AND object_id = OBJECT_ID('THUCUNG'))
BEGIN
    CREATE INDEX IX_THUCUNG_Customer ON THUCUNG
    (
        MaKhachHang ASC
    )
    INCLUDE (MaThuCung, TenThuCung, Loai, Giong, NgaySinh, GioiTinh)
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_LICHHEN_Customer_Date' AND object_id = OBJECT_ID('LICHHEN'))
BEGIN
    CREATE INDEX IX_LICHHEN_Customer_Date ON LICHHEN
    (
        MaKhachHang ASC,
        NgayGioHen DESC
    )
    INCLUDE (TrangThai, MaChiNhanh, MaThuCung, MaNhanVien)
END
GO

--sp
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

        -- Generate ID (Safe Concurrency)
        DECLARE @NewID CHAR(10);
        
        WITH CTE_ID AS (
            SELECT TOP 1 MaLichHen FROM LICHHEN WITH (UPDLOCK, SERIALIZABLE) ORDER BY MaLichHen DESC
        )
        SELECT @NewID = CASE 
            WHEN (SELECT COUNT(*) FROM CTE_ID) = 0 THEN 'LH00000001'
            ELSE 'LH' + RIGHT('00000000' + CAST(CAST(SUBSTRING(MaLichHen, 3, 8) AS INT) + 1 AS VARCHAR(8)), 8)
        END
        FROM CTE_ID;
        
        IF @NewID IS NULL SET @NewID = 'LH00000001';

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

--chọn giờ hẹn theo giờ chi nhánh + giờ làm việc bác sĩ
-- 1. Index for Doctors by Branch
IF NOT EXISTS (SELECT name FROM sys.indexes WHERE name = N'IDX_NHANVIEN_Performance')
    CREATE NONCLUSTERED INDEX IDX_NHANVIEN_Performance 
    ON NHANVIEN (MaChiNhanh, ChucVu);
GO

-- 2. Index for Doctor Schedule
IF NOT EXISTS (SELECT name FROM sys.indexes WHERE name = N'IDX_LICHHEN_Performance')
    CREATE NONCLUSTERED INDEX IDX_LICHHEN_Performance 
    ON LICHHEN (MaNhanVien, NgayGioHen);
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
GO

-- 1. Index for Searching Packages by Name
IF NOT EXISTS (SELECT name FROM sys.indexes WHERE name = N'IDX_GOITIEM_TenGoi')
    CREATE NONCLUSTERED INDEX IDX_GOITIEM_TenGoi 
    ON GOITIEMPHONG (TenGoi);
GO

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

        -- 6. Generate IDs (No HOADON)
        DECLARE @MaLichHen CHAR(10), @MaPhieu CHAR(10);
        
        -- ID LICHHEN
        SELECT TOP 1 @MaLichHen = MaLichHen FROM LICHHEN WITH (UPDLOCK, SERIALIZABLE) ORDER BY MaLichHen DESC;
        SET @MaLichHen = CASE WHEN @MaLichHen IS NULL THEN 'LH00000001' ELSE 'LH' + RIGHT('00000000' + CAST(CAST(SUBSTRING(@MaLichHen, 3, 8) AS INT) + 1 AS VARCHAR(8)), 8) END;
        
        -- ID PHIEU
        SELECT TOP 1 @MaPhieu = MaPhieu FROM PHIEU WITH (UPDLOCK, SERIALIZABLE) ORDER BY MaPhieu DESC;
        SET @MaPhieu = CASE WHEN @MaPhieu IS NULL THEN 'PH00000001' ELSE 'PH' + RIGHT('00000000' + CAST(CAST(SUBSTRING(@MaPhieu, 3, 8) AS INT) + 1 AS VARCHAR(8)), 8) END;

        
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
-- Index for Customer Invoices (Critical for 70k+ records)
IF NOT EXISTS (SELECT name FROM sys.indexes WHERE name = N'IDX_HOADON_Customer_Date')
    CREATE NONCLUSTERED INDEX IDX_HOADON_Customer_Date 
    ON HOADON (MaKhachHang, NgayLap DESC)
    INCLUDE (MaHoaDon, ThanhTien, HinhThucThanhToan);
GO

-- Index for Invoice Tickets
IF NOT EXISTS (SELECT name FROM sys.indexes WHERE name = N'IDX_PHIEU_Invoice')
    CREATE NONCLUSTERED INDEX IDX_PHIEU_Invoice 
    ON PHIEU (MaHoaDon, LoaiDichVu)
    INCLUDE (MaPhieu, TrangThaiPhieu, TongTienDichVu, MaChiNhanh);
GO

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

-- 2. Membership Index (Lightweight)
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IDX_THEHOIVIEN_Customer' AND object_id = OBJECT_ID('THEHOIVIEN'))
BEGIN
    CREATE NONCLUSTERED INDEX [IDX_THEHOIVIEN_Customer] ON [dbo].[THEHOIVIEN]
    (
        [MaKhachHang] ASC
    )
END
GO

--  Indexes
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IDX_PHIEU_Customer' AND object_id = OBJECT_ID('PHIEU'))
BEGIN
    CREATE NONCLUSTERED INDEX [IDX_PHIEU_Customer] ON [dbo].[PHIEU]
    (
        [MaKhachHang] ASC,
        [NgayLap] DESC
    )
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

    -- 1. Optimized Count
    DECLARE @Total INT = 0;
    
    IF @Keyword IS NULL OR @Keyword = ''
    BEGIN
        -- Fast count from metadata for full list
        SELECT @Total = SUM(row_count) 
        FROM sys.dm_db_partition_stats 
        WHERE object_id = OBJECT_ID('SANPHAM') AND (index_id = 0 or index_id = 1);
    END
    ELSE
    BEGIN
        -- Filtered count
        SELECT @Total = COUNT(*) 
        FROM SANPHAM 
        WHERE TenHang LIKE N'%' + @Keyword + '%';
    END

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

        -- 3. Generate PHIEU ID (Thread-safe)
        DECLARE @MaPhieu CHAR(10);
        
        SELECT TOP 1 @MaPhieu = MaPhieu FROM PHIEU WITH (UPDLOCK, SERIALIZABLE) ORDER BY MaPhieu DESC;
        SET @MaPhieu = CASE WHEN @MaPhieu IS NULL THEN 'PH00000001' ELSE 'PH' + RIGHT('00000000' + CAST(CAST(SUBSTRING(@MaPhieu, 3, 8) AS INT) + 1 AS VARCHAR(8)), 8) END;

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

-- 4. Indexes
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IDX_SANPHAM_TenHang' AND object_id = OBJECT_ID('SANPHAM'))
BEGIN
    CREATE NONCLUSTERED INDEX IDX_SANPHAM_TenHang 
	ON SANPHAM(TenHang)
	INCLUDE (MaSanPham, GiaBan);
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IDX_SPCN_Product' AND object_id = OBJECT_ID('SANPHAM_CHINHANH'))
BEGIN
    CREATE NONCLUSTERED INDEX IDX_SPCN_Product ON SANPHAM_CHINHANH(MaSanPham) INCLUDE (SoLuong);
END
GO


--========================================ĐÁNH GIÁ========================================
-- Index for faster lookups
IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IDX_PHIEU_Customer_Status' AND object_id = OBJECT_ID('PHIEU'))
BEGIN
    CREATE NONCLUSTERED INDEX IDX_PHIEU_Customer_Status ON PHIEU(MaKhachHang, TrangThaiPhieu)
    INCLUDE (MaPhieu, LoaiDichVu, NgayLap, TongTienDichVu, MaNhanVienBacSi, MaNhanVienTiepTan_BanHang, MaChiNhanh);
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IDX_DANHGIA_Phieu' AND object_id = OBJECT_ID('DANHGIA'))
BEGIN
    CREATE NONCLUSTERED INDEX IDX_DANHGIA_Phieu ON DANHGIA(MaPhieu);
END
GO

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

        -- 3. Generate Review ID
        DECLARE @MaDanhGia CHAR(10);
        SELECT TOP 1 @MaDanhGia = MaDanhGia FROM DANHGIA WITH (UPDLOCK, SERIALIZABLE) ORDER BY MaDanhGia DESC;
        SET @MaDanhGia = CASE WHEN @MaDanhGia IS NULL THEN 'DG00000001' ELSE 'DG' + RIGHT('00000000' + CAST(CAST(SUBSTRING(@MaDanhGia, 3, 8) AS INT) + 1 AS VARCHAR(8)), 8) END;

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
