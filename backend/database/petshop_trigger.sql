USE PetShop
go

--======================================================
/*TG01: Ngày vào làm của nhân viên phải trước ngày điều động. 
Không thể tạo bản ghi điều động có ngày bắt đầu sớm hơn ngày nhân viên đó chính thức vào làm.*/
--======================================================
--Trigger trên LSDIEUDONG (INSERT/UPDATE NgayBatDau):
DROP TRIGGER IF EXISTS TG_Check_NgayVaoLam_vs_DieuDong
GO
CREATE OR ALTER TRIGGER TG_Check_NgayVaoLam_vs_DieuDong
ON LSDIEUDONG
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    -- Chỉ cần check khi có dữ liệu mới hoặc NgayBatDau bị sửa
    IF NOT EXISTS (SELECT 1 FROM inserted) RETURN;
    IF EXISTS (
        SELECT 1
        FROM inserted i
        JOIN NHANVIEN n ON n.MaNhanVien = i.MaNhanVien
        WHERE i.NgayBatDau IS NOT NULL
          AND n.NgayVaoLam IS NOT NULL
          AND i.NgayBatDau < n.NgayVaoLam)
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50001, N'Lỗi: Ngày bắt đầu điều động không được trước ngày nhân viên vào làm.', 1;
    END
END;
GO

--Trigger trên NHANVIEN (UPDATE NgayVaoLam)
DROP TRIGGER IF EXISTS TG_Check_Update_NgayVaoLam_vs_DieuDong
GO
CREATE OR ALTER TRIGGER TG_Check_Update_NgayVaoLam_vs_DieuDong
ON NHANVIEN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    -- Chỉ check khi có update cột NgayVaoLam
    IF NOT UPDATE(NgayVaoLam) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted n
        CROSS APPLY (
            SELECT MIN(ld.NgayBatDau) AS MinNgayBatDau
            FROM LSDIEUDONG ld
            WHERE ld.MaNhanVien = n.MaNhanVien
        ) x
        WHERE n.NgayVaoLam IS NOT NULL AND x.MinNgayBatDau IS NOT NULL
          AND n.NgayVaoLam > x.MinNgayBatDau)
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 50002, N'Lỗi: Ngày vào làm phải trước hoặc bằng ngày bắt đầu điều động sớm nhất của nhân viên.', 1;
    END
END;
GO

--==========================================================================================
/*TG02: Giá hiện tại của sản phẩm là giá hợp lệ nằm trong khoảng thời gian có hiệu lực giá 
trong lịch sử thay đổi giá (thời điểm hiện tại không sau ngày kết thúc).*/
--===========================================================================================
--Trigger trên SANPHAM: khi sửa Gia phải có bản ghi “đang hiệu lực” tương ứng trong LSGIASANPHAM
DROP TRIGGER IF EXISTS TG_Check_SanPham_Gia_PhaiHopLe
GO
CREATE OR ALTER TRIGGER TG_Check_SanPham_Gia_PhaiHopLe
ON SANPHAM
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT UPDATE(GiaBan) RETURN;
    DECLARE @Now DATETIME = GETDATE();
    IF EXISTS (
        SELECT 1
        FROM inserted sp
        WHERE NOT EXISTS (
            SELECT 1
            FROM LSGIASANPHAM ls
            WHERE ls.MaSanPham = sp.MaSanPham
              AND ls.Gia = sp.GiaBan
              AND @Now >= ls.NgayBatDau
              AND @Now <= ISNULL(ls.NgayKetThuc, '9999-12-31')
        )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 51001, N'Lỗi: Giá hiện tại của sản phẩm phải trùng với một mức giá đang còn hiệu lực trong LSGIASANPHAM.', 1;
    END
END;
GO

--Trigger trên LSGIASANPHAM: khi thêm/xóa/sửa lịch sử giá phải đảm bảo SANPHAM.Gia vẫn là “giá hợp lệ hiện tại”
DROP TRIGGER IF EXISTS TG_Check_LSGia_AnhHuongGiaHienTai
GO
CREATE OR ALTER TRIGGER TG_Check_LSGia_AnhHuongGiaHienTai
ON LSGIASANPHAM
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Now DATETIME = GETDATE();

    -- 1) Lấy danh sách MaSanPham bị ảnh hưởng
    DECLARE @ChangedSP TABLE (MaSanPham CHAR(10) PRIMARY KEY);
    INSERT INTO @ChangedSP(MaSanPham)
    SELECT DISTINCT MaSanPham FROM inserted
    WHERE MaSanPham IS NOT NULL
    UNION
    SELECT DISTINCT MaSanPham FROM deleted
    WHERE MaSanPham IS NOT NULL;
    -- Nếu không có sản phẩm nào bị ảnh hưởng thì thôi
    IF NOT EXISTS (SELECT 1 FROM @ChangedSP) RETURN;

    -- 2) Lấy các dòng giá đang hiệu lực hiện tại cho những SP bị ảnh hưởng
    DECLARE @CurrentPriceRows TABLE
    (
        MaSanPham CHAR(10) NOT NULL,
        Gia DECIMAL(14,0) NOT NULL
    );

    INSERT INTO @CurrentPriceRows(MaSanPham, Gia)
    SELECT ls.MaSanPham, ls.Gia
    FROM LSGIASANPHAM ls
    JOIN @ChangedSP c ON c.MaSanPham = ls.MaSanPham
    WHERE @Now >= ls.NgayBatDau
      AND @Now <= ISNULL(ls.NgayKetThuc, CONVERT(date,'9999-12-31'));

    -- (A) Mỗi SP phải có ít nhất 1 mức giá đang hiệu lực
    IF EXISTS (
        SELECT 1
        FROM @ChangedSP c
        WHERE NOT EXISTS (
            SELECT 1 FROM @CurrentPriceRows p WHERE p.MaSanPham = c.MaSanPham
        )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 51002, N'Lỗi: Mỗi sản phẩm phải có ít nhất 1 mức giá đang hiệu lực tại thời điểm hiện tại trong LSGIASANPHAM.', 1;
    END

    -- (B) SANPHAM.Gia phải trùng với 1 mức giá đang hiệu lực
    IF EXISTS (
        SELECT 1
        FROM SANPHAM sp
        JOIN @ChangedSP c ON c.MaSanPham = sp.MaSanPham
        WHERE NOT EXISTS (
            SELECT 1
            FROM @CurrentPriceRows p
            WHERE p.MaSanPham = sp.MaSanPham
              AND p.Gia = sp.GiaBan
        )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 51003, N'Lỗi: Lịch sử giá thay đổi làm cho SANPHAM.Gia không còn là giá hợp lệ (đang hiệu lực) ở thời điểm hiện tại.', 1;
    END

    -- (C) Không cho phép >1 mức giá đang hiệu lực cùng lúc
    IF EXISTS (
        SELECT 1
        FROM @CurrentPriceRows
        GROUP BY MaSanPham
        HAVING COUNT(*) > 1
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 51004, N'Lỗi: Không được có nhiều hơn 1 mức giá đang hiệu lực cùng lúc cho cùng một sản phẩm.', 1;
    END
END;
GO


--==========================================================================================
/*TG03: Giá hiện tại của thuốc là giá hợp lệ nằm trong khoảng thời gian có hiệu lực giá trong 
lịch sử thay đổi giá (thời điểm hiện tại không sau ngày kết thúc)..*/
--===========================================================================================
--Trigger trên THUOC: update Gia phải khớp 1 dòng giá đang hiệu lực trong LSGIATHUOC
DROP TRIGGER IF EXISTS TG_Check_Thuoc_Gia_PhaiHopLe
GO
CREATE OR ALTER TRIGGER TG_Check_Thuoc_Gia_PhaiHopLe
ON THUOC
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT UPDATE(GiaThuoc) RETURN;
    DECLARE @Now DATETIME = GETDATE();

    IF EXISTS (
        SELECT 1
        FROM inserted t
        WHERE NOT EXISTS (
            SELECT 1
            FROM LSGIATHUOC ls
            WHERE ls.MaThuoc = t.MaThuoc
              AND ls.Gia = t.GiaThuoc
              AND @Now >= ls.NgayBatDau
              AND @Now <= ISNULL(ls.NgayKetThuc, '9999-12-31')
        )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 52001, N'Lỗi: Giá hiện tại của thuốc phải trùng với một mức giá đang còn hiệu lực trong LSGIATHUOC.', 1;
    END
END;
GO

--Trigger trên LSGIATHUOC: thêm/xóa/sửa lịch sử giá không được làm “giá hiện tại” của THUOC bị sai
DROP TRIGGER IF EXISTS TG_Check_LSGiaThuoc_AnhHuongGiaHienTai
GO
CREATE OR ALTER TRIGGER TG_Check_LSGiaThuoc_AnhHuongGiaHienTai
ON LSGIATHUOC
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @Now DATETIME = GETDATE();

    -- 1) Thuốc bị ảnh hưởng
    DECLARE @ChangedT TABLE (MaThuoc CHAR(10) PRIMARY KEY);

    INSERT INTO @ChangedT(MaThuoc)
    SELECT DISTINCT MaThuoc
    FROM inserted
    WHERE MaThuoc IS NOT NULL
    UNION
    SELECT DISTINCT MaThuoc
    FROM deleted
    WHERE MaThuoc IS NOT NULL;

    IF NOT EXISTS (SELECT 1 FROM @ChangedT) RETURN;

    -- 2) Giá đang hiệu lực hiện tại của các thuốc bị ảnh hưởng
    DECLARE @CurrentPriceRows TABLE
    (
        MaThuoc CHAR(10) NOT NULL,
        Gia     DECIMAL(14,0) NOT NULL
    );

    INSERT INTO @CurrentPriceRows(MaThuoc, Gia)
    SELECT ls.MaThuoc, ls.Gia
    FROM LSGIATHUOC ls
    JOIN @ChangedT c ON c.MaThuoc = ls.MaThuoc
    WHERE @Now >= ls.NgayBatDau
      AND @Now <= ISNULL(ls.NgayKetThuc, CONVERT(date,'9999-12-31'));

    -- (A) Hiện tại phải có ít nhất 1 mức giá đang hiệu lực
    IF EXISTS (
        SELECT 1
        FROM @ChangedT c
        WHERE NOT EXISTS (
            SELECT 1
            FROM @CurrentPriceRows p
            WHERE p.MaThuoc = c.MaThuoc
        )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 52002, N'Lỗi: Mỗi thuốc phải có ít nhất 1 mức giá đang hiệu lực tại thời điểm hiện tại trong LSGIATHUOC.', 1;
    END

    -- (B) THUOC.Gia phải nằm trong các mức giá đang hiệu lực
    IF EXISTS (
        SELECT 1
        FROM THUOC t
        JOIN @ChangedT c ON c.MaThuoc = t.MaThuoc
        WHERE NOT EXISTS (
            SELECT 1
            FROM @CurrentPriceRows p
            WHERE p.MaThuoc = t.MaThuoc
              AND p.Gia     = t.GiaThuoc
        )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 52003, N'Lỗi: Lịch sử giá thay đổi làm cho THUOC.Gia không còn là giá hợp lệ (đang hiệu lực) ở thời điểm hiện tại.', 1;
    END
END;
GO


--==========================================================================================
/*TG04: Giá hiện tại của vắc xin là giá hợp lệ nằm trong khoảng thời gian có hiệu lực giá 
trong lịch sử thay đổi giá (thời điểm hiện tại không sau ngày kết thúc)*/
--===========================================================================================
--Trigger trên VACXIN: update Gia phải khớp 1 dòng giá đang hiệu lực trong LSGIAVACXIN
DROP TRIGGER IF EXISTS TG_Check_VacXin_Gia_PhaiHopLe
GO
CREATE OR ALTER TRIGGER TG_Check_VacXin_Gia_PhaiHopLe
ON VACXIN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT UPDATE(GiaBanVacXin) RETURN;
    DECLARE @Now DATETIME = GETDATE();
    IF EXISTS (
        SELECT 1
        FROM inserted v
        WHERE NOT EXISTS (
            SELECT 1
            FROM LSGIAVACXIN ls
            WHERE ls.MaVacXin = v.MaVacXin
              AND ls.Gia = v.GiaBanVacXin
              AND @Now >= ls.NgayBatDau
              AND @Now <= ISNULL(ls.NgayKetThuc, '9999-12-31')
        )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 53001, N'Lỗi: Giá hiện tại của vắc xin phải trùng với một mức giá đang còn hiệu lực trong LSGIAVACXIN.', 1;
    END
END;
GO

--Trigger trên LSGIAVACXIN: thêm/xóa/sửa lịch sử giá không được làm “giá hiện tại” của VACXIN bị sai
DROP TRIGGER IF EXISTS TG_Check_LSGiaVacXin_AnhHuongGiaHienTai
GO
CREATE OR ALTER TRIGGER TG_Check_LSGiaVacXin_AnhHuongGiaHienTai
ON LSGIAVACXIN
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Now DATETIME = GETDATE();
    -- 1) VACXIN bị ảnh hưởng
    DECLARE @ChangedV TABLE (MaVacXin CHAR(10) PRIMARY KEY);

    INSERT INTO @ChangedV(MaVacXin)
    SELECT DISTINCT MaVacXin
    FROM inserted
    WHERE MaVacXin IS NOT NULL
    UNION
    SELECT DISTINCT MaVacXin
    FROM deleted
    WHERE MaVacXin IS NOT NULL;

    IF NOT EXISTS (SELECT 1 FROM @ChangedV) RETURN;

    -- 2) Các mức giá đang hiệu lực tại thời điểm hiện tại
    DECLARE @CurrentPriceRows TABLE
    (
        MaVacXin CHAR(10) NOT NULL,
        Gia      DECIMAL(14,0) NOT NULL
    );

    INSERT INTO @CurrentPriceRows(MaVacXin, Gia)
    SELECT ls.MaVacXin, ls.Gia
    FROM LSGIAVACXIN ls
    JOIN @ChangedV c ON c.MaVacXin = ls.MaVacXin
    WHERE @Now >= ls.NgayBatDau
      AND @Now <= ISNULL(ls.NgayKetThuc, CONVERT(date,'9999-12-31'));

    -- (A) Hiện tại phải có ít nhất 1 mức giá đang hiệu lực
    IF EXISTS (
        SELECT 1
        FROM @ChangedV c
        WHERE NOT EXISTS (
            SELECT 1
            FROM @CurrentPriceRows p
            WHERE p.MaVacXin = c.MaVacXin
        )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 53002, N'Lỗi: Mỗi vắc xin phải có ít nhất 1 mức giá đang hiệu lực tại thời điểm hiện tại trong LSGIAVACXIN.', 1;
    END

    -- (B) VACXIN.GiaBanVacXin phải nằm trong các mức giá đang hiệu lực
    IF EXISTS (
        SELECT 1
        FROM VACXIN v
        JOIN @ChangedV c ON c.MaVacXin = v.MaVacXin
        WHERE NOT EXISTS (
            SELECT 1
            FROM @CurrentPriceRows p
            WHERE p.MaVacXin = v.MaVacXin
              AND p.Gia      = v.GiaBanVacXin
        )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 53003, N'Lỗi: Lịch sử giá thay đổi làm cho VACXIN.Gia không còn là giá hợp lệ (đang hiệu lực) ở thời điểm hiện tại.', 1;
    END
END;
GO


--==========================================================================================
/*TG05: Lịch hẹn phải được tạo trước ngày thực hiện dịch vụ (ngày lập phiếu dịch vụ).*/
--===========================================================================================
--Trigger trên PHIEU (Thêm + Sửa NgayLap / MaLichHen)
DROP TRIGGER IF EXISTS TG_PHIEU_Check_NgayLap_vs_LichHen
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_NgayLap_vs_LichHen
ON PHIEU
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    -- Nếu là UPDATE nhưng không đổi NgayLap/MaLichHen thì bỏ qua.
    IF EXISTS (SELECT 1 FROM deleted)
       AND NOT (UPDATE(NgayLap) OR UPDATE(MaLichHen))
        RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN LICHHEN lh ON lh.MaLichHen = p.MaLichHen
        WHERE p.MaLichHen IS NOT NULL
          AND p.NgayLap < CONVERT(date, lh.NgayGioHen)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 54001, N'Lỗi: Lịch hẹn phải có trước (hoặc cùng ngày) ngày lập phiếu dịch vụ.', 1;
    END
END;
GO


--Trigger trên LICHHEN (Sửa NgayGioHen) — để không sửa lịch hẹn làm PHIEU bị sai
DROP TRIGGER IF EXISTS TG_LICHHEN_Check_UpdateNgayGioHen_vs_Phieu
GO
CREATE OR ALTER TRIGGER TG_LICHHEN_Check_UpdateNgayGioHen_vs_Phieu
ON LICHHEN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(NgayGioHen) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted lh
        JOIN PHIEU p ON p.MaLichHen = lh.MaLichHen
        WHERE p.NgayLap < CONVERT(date, lh.NgayGioHen)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 54002, N'Lỗi: Không thể sửa ngày/giờ hẹn sau ngày lập phiếu đã gắn với lịch hẹn này.', 1;
    END
END;
GO

--==========================================================================================
/*TG06: Chỉ nhân viên ở chi nhánh đó mới được thực hiện, phục vụ phiếu tại chi nhánh đó.*/
--===========================================================================================
--Trigger trên PHIEU (INSERT/UPDATE): nhân viên gán vào phiếu phải cùng chi nhánh
DROP TRIGGER IF EXISTS TG_PHIEU_Check_NhanVien_CungChiNhanh
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_NhanVien_CungChiNhanh
ON PHIEU
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Check khi có thể ảnh hưởng
    IF NOT (UPDATE(MaChiNhanh) OR UPDATE(MaNhanVienBacSi) OR UPDATE(MaNhanVienTiepTan_BanHang))
       AND NOT EXISTS (SELECT 1 FROM inserted)
        RETURN;

    -- (A) Check bác sĩ
    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN NHANVIEN nv ON nv.MaNhanVien = p.MaNhanVienBacSi
        WHERE p.MaNhanVienBacSi IS NOT NULL
          AND nv.MaChiNhanh <> p.MaChiNhanh
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 55001, N'Lỗi: Bác sĩ được gán vào phiếu phải thuộc đúng chi nhánh của phiếu.', 1;
    END

    -- (B) Check tiếp tân / bán hàng
    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN NHANVIEN nv ON nv.MaNhanVien = p.MaNhanVienTiepTan_BanHang
        WHERE p.MaNhanVienTiepTan_BanHang IS NOT NULL
          AND nv.MaChiNhanh <> p.MaChiNhanh
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 55002, N'Lỗi: Nhân viên tiếp tân/bán hàng được gán vào phiếu phải thuộc đúng chi nhánh của phiếu.', 1;
    END
END;
GO

--Trigger trên NHANVIEN (UPDATE MaChiNhanh): đổi chi nhánh nhân viên không được làm phiếu cũ bị “lệch chi nhánh”
DROP TRIGGER IF EXISTS TG_NHANVIEN_Check_UpdateChiNhanh_vs_Phieu
GO
CREATE OR ALTER TRIGGER TG_NHANVIEN_Check_UpdateChiNhanh_vs_Phieu
ON NHANVIEN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(MaChiNhanh) RETURN;

    -- (A) Nhân viên đang là bác sĩ trong PHIEU
    IF EXISTS (
        SELECT 1
        FROM inserted nv
        JOIN PHIEU p ON p.MaNhanVienBacSi = nv.MaNhanVien
        WHERE p.MaChiNhanh <> nv.MaChiNhanh
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 55003, N'Lỗi: Không thể đổi chi nhánh nhân viên vì nhân viên đang được gán (vai trò bác sĩ) cho phiếu ở chi nhánh khác.', 1;
    END

    -- (B) Nhân viên đang là tiếp tân/bán hàng trong PHIEU
    IF EXISTS (
        SELECT 1
        FROM inserted nv
        JOIN PHIEU p ON p.MaNhanVienTiepTan_BanHang = nv.MaNhanVien
        WHERE p.MaChiNhanh <> nv.MaChiNhanh
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 55004, N'Lỗi: Không thể đổi chi nhánh nhân viên vì nhân viên đang được gán (vai trò tiếp tân/bán hàng) cho phiếu ở chi nhánh khác.', 1;
    END
END;
GO

--==========================================================================================
/*TG07: Chỉ nhân viên với chức vụ ‘Tiếp tân - Bán hàng’ ở chi nhánh đó mới được lập phiếu.*/
--===========================================================================================
--Trigger trên PHIEU (INSERT/UPDATE): chỉ TT-BH đúng chi nhánh mới được gán “lập phiếu”
DROP TRIGGER IF EXISTS TG_PHIEU_Check_TT_BH_LapPhieu
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_TT_BH_LapPhieu
ON PHIEU
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Check khi insert hoặc khi sửa NV_TT_BH / chi nhánh phiếu
    IF NOT (UPDATE(MaNhanVienTiepTan_BanHang) OR UPDATE(MaChiNhanh))
       AND NOT EXISTS (SELECT 1 FROM inserted)
        RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN NHANVIEN nv ON nv.MaNhanVien = p.MaNhanVienTiepTan_BanHang
        WHERE p.MaNhanVienTiepTan_BanHang IS NOT NULL
          AND (
                nv.MaChiNhanh <> p.MaChiNhanh
                OR nv.ChucVu <> N'Tiếp tân - Bán hàng'
              )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 56001, N'Lỗi: Chỉ nhân viên chức vụ "Tiếp tân - Bán hàng" thuộc đúng chi nhánh mới được lập phiếu.', 1;
    END
END;
GO

--Trigger trên NHANVIEN (UPDATE ChucVu): đổi chức vụ không được làm “phiếu đã gán” bị sai
DROP TRIGGER IF EXISTS TG_NHANVIEN_Check_UpdateChucVu_vs_Phieu
GO
CREATE OR ALTER TRIGGER TG_NHANVIEN_Check_UpdateChucVu_vs_Phieu
ON NHANVIEN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(ChucVu) RETURN;

    -- Nếu nhân viên đang được gán làm NV_TT_BH trong bất kỳ phiếu nào
    -- thì ChucVu phải vẫn là "Tiếp tân - Bán hàng"
    IF EXISTS (
        SELECT 1
        FROM inserted nv
        JOIN PHIEU p ON p.MaNhanVienTiepTan_BanHang = nv.MaNhanVien
        WHERE nv.ChucVu <> N'Tiếp tân - Bán hàng'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 56002, N'Lỗi: Không thể đổi chức vụ nhân viên vì nhân viên đang là "Tiếp tân - Bán hàng" được gán lập phiếu.', 1;
    END
END;
GO

--==========================================================================================
/*TG08: Chỉ nhân viên với chức vụ ‘Tiếp tân - Bán hàng’ mới được lập hóa đơn.*/
--===========================================================================================
--Trigger trên HOADON: chỉ TT-BH mới được set MaNV
DROP TRIGGER IF EXISTS TG_HOADON_Check_NV_TT_BH
GO
CREATE OR ALTER TRIGGER TG_HOADON_Check_NV_TT_BH
ON HOADON
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    -- check khi insert hoặc khi sửa MaNV
    IF NOT UPDATE(MaNhanVien) AND NOT EXISTS (SELECT 1 FROM inserted)
        RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted hd
        JOIN NHANVIEN nv ON nv.MaNhanVien = hd.MaNhanVien
        WHERE hd.MaNhanVien IS NOT NULL
          AND nv.ChucVu <> N'Tiếp tân - Bán hàng'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 57001, N'Lỗi: Chỉ nhân viên chức vụ "Tiếp tân - Bán hàng" mới được lập hóa đơn.', 1;
    END
END;
GO

--Trigger trên NHANVIEN: không cho đổi ChucVu nếu NV đã được gán lập hóa đơn
DROP TRIGGER IF EXISTS TG_NHANVIEN_Check_UpdateChucVu_vs_HoaDon
GO
CREATE OR ALTER TRIGGER TG_NHANVIEN_Check_UpdateChucVu_vs_HoaDon
ON NHANVIEN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT UPDATE(ChucVu) RETURN;
    IF EXISTS (
        SELECT 1
        FROM inserted nv
        JOIN HOADON hd ON hd.MaNhanVien = nv.MaNhanVien
        WHERE nv.ChucVu <> N'Tiếp tân - Bán hàng'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 57002, N'Lỗi: Không thể đổi chức vụ vì nhân viên đang là người lập hóa đơn.', 1;
    END
END;
GO

--==========================================================================================
/*TG09: Chỉ nhân viên với chức vụ ‘Tiếp tân - Bán hàng’ mới được tiếp nhận lịch hẹn.*/
--===========================================================================================
--Trigger trên LICHHEN: khi UPDATE MaNV (NV tiếp nhận) thì phải là “Tiếp tân - Bán hàng”
DROP TRIGGER IF EXISTS TG_LICHHEN_Check_NV_TiepNhan_TT_BH
GO
CREATE OR ALTER TRIGGER TG_LICHHEN_Check_NV_TiepNhan_TT_BH
ON LICHHEN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- chỉ check khi sửa cột MaNV (nhân viên tiếp nhận)
    IF NOT UPDATE(MaNhanVien) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted lh
        JOIN NHANVIEN nv ON nv.MaNhanVien = lh.MaNhanVien
        WHERE lh.MaNhanVien IS NOT NULL
          AND nv.ChucVu <> N'Tiếp tân - Bán hàng'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 58001, N'Lỗi: Chỉ nhân viên chức vụ "Tiếp tân - Bán hàng" mới được tiếp nhận lịch hẹn.', 1;
    END
END;
GO

--Trigger trên NHANVIEN: không cho đổi ChucVu nếu NV đang là người tiếp nhận lịch hẹn
DROP TRIGGER IF EXISTS TG_NHANVIEN_Check_UpdateChucVu_vs_LichHen
GO
CREATE OR ALTER TRIGGER TG_NHANVIEN_Check_UpdateChucVu_vs_LichHen
ON NHANVIEN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(ChucVu) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted nv
        JOIN LICHHEN lh ON lh.MaNhanVien = nv.MaNhanVien
        WHERE nv.ChucVu <> N'Tiếp tân - Bán hàng'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 58002, N'Lỗi: Không thể đổi chức vụ vì nhân viên đang là người tiếp nhận lịch hẹn.', 1;
    END
END;
GO

--==========================================================================================
/*TG10: Chỉ nhân viên với chức vụ ‘Bác sĩ’ mới được phục vụ các phiếu tiêm, phiếu khám bệnh*/
--===========================================================================================
--Trigger trên PHIEU: Khi INSERT / UPDATE MaNhanVienBacSi, chỉ bác sĩ mới được phục vụ phiếu khám / tiêm
DROP TRIGGER IF EXISTS TG_PHIEU_Check_BacSi_PhuVu
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_BacSi_PhuVu
ON PHIEU
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Chỉ kiểm tra khi có gán/sửa bác sĩ
    IF NOT (UPDATE(MaNhanVienBacSi) OR EXISTS (SELECT 1 FROM inserted))
        RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN NHANVIEN nv 
            ON nv.MaNhanVien = p.MaNhanVienBacSi
        WHERE p.MaNhanVienBacSi IS NOT NULL
          AND p.LoaiDichVu IN (N'Khám bệnh', N'Tiêm phòng')
          AND nv.ChucVu <> N'Bác sĩ'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 59001, 
              N'Lỗi: Chỉ nhân viên có chức vụ "Bác sĩ" mới được phục vụ phiếu khám bệnh hoặc tiêm phòng.', 
              1;
    END
END;
GO

--Trigger trên NHANVIEN: Không cho đổi chức vụ khỏi “Bác sĩ” nếu NV đang phục vụ phiếu khám / tiêm
DROP TRIGGER IF EXISTS TG_NHANVIEN_Check_UpdateChucVu_vs_PhieuBacSi
GO
CREATE OR ALTER TRIGGER TG_NHANVIEN_Check_UpdateChucVu_vs_PhieuBacSi
ON NHANVIEN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(ChucVu) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted nv
        JOIN PHIEU p 
            ON p.MaNhanVienBacSi = nv.MaNhanVien
        WHERE p.LoaiDichVu IN (N'Khám bệnh', N'Tiêm phòng')
          AND nv.ChucVu <> N'Bác sĩ'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 59002, 
              N'Lỗi: Không thể đổi chức vụ vì nhân viên đang phục vụ phiếu khám bệnh/tiêm phòng với vai trò bác sĩ.', 
              1;
    END
END;
GO

--==========================================================================================
/*TG11: Chỉ khách hàng mua phiếu dịch vụ mới được đánh giá phiếu dịch vụ đó*/
--===========================================================================================
--Trigger trên DANHGIA (INSERT/UPDATE): khách đánh giá phải đúng là khách của phiếu
DROP TRIGGER IF EXISTS TG_DANHGIA_Check_KhachHang_DungPhieu
GO
CREATE OR ALTER TRIGGER TG_DANHGIA_Check_KhachHang_DungPhieu
ON DANHGIA
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM inserted dg
        JOIN PHIEU p ON p.MaPhieu = dg.MaPhieu
        WHERE p.MaKhachHang <> dg.MaKhachHang
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60001, N'Lỗi: Chỉ khách hàng đã mua/đứng tên phiếu dịch vụ mới được đánh giá phiếu đó.', 1;
    END
END;
GO

--Trigger trên PHIEU (UPDATE MaKhachHang): đổi chủ phiếu không được làm các đánh giá cũ bị sai
DROP TRIGGER IF EXISTS TG_PHIEU_Check_UpdateMaKH_vs_DanhGia
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_UpdateMaKH_vs_DanhGia
ON PHIEU
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(MaKhachHang) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN DANHGIA dg ON dg.MaPhieu = p.MaPhieu
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60002, N'Lỗi: Không thể đổi khách hàng của phiếu vì phiếu đã có đánh giá.', 1;
    END
END;
GO

--==========================================================================================
/*TG12: Khách hàng chỉ được đánh giá nhân viên liên quan đến phiếu dịch vụ mà họ mua*/
--===========================================================================================
--Trigger trên DANHGIA_NHANVIEN (INSERT): NV phải thuộc phiếu của đánh giá
DROP TRIGGER IF EXISTS TG_DANHGIA_NHANVIEN_Check_NV_LienQuan_Phieu
GO
CREATE OR ALTER TRIGGER TG_DANHGIA_NHANVIEN_Check_NV_LienQuan_Phieu
ON DANHGIA_NHANVIEN
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    -- 1) Nhân viên được đánh giá phải thuộc đúng PHIEU của DANHGIA
    IF EXISTS (
        SELECT 1
        FROM inserted dgnv
        JOIN DANHGIA dg  ON dg.MaDanhGia = dgnv.MaDanhGia
        JOIN PHIEU   p   ON p.MaPhieu    = dg.MaPhieu
        WHERE
            -- nếu muốn chặt: khách của đánh giá phải đúng khách của phiếu (đã có trigger trước đó)
            p.MaKhachHang <> dg.MaKhachHang
            OR
            -- NV được đánh giá phải là 1 trong 2 NV liên quan của phiếu
            (
                dgnv.MaNhanVien <> p.MaNhanVienBacSi
                AND dgnv.MaNhanVien <> p.MaNhanVienTiepTan_BanHang
            )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60011, N'Lỗi: Chỉ được đánh giá nhân viên (bác sĩ/tiếp tân-bán hàng) liên quan đến phiếu dịch vụ mà bạn đã mua.', 1;
    END
END;
GO

--Trigger trên DANHGIA (UPDATE MaPhieu): đổi phiếu không làm sai đánh giá nhân viên
DROP TRIGGER IF EXISTS TG_DANHGIA_Check_UpdateMaPhieu_vs_DanhGiaNhanVien
GO
CREATE OR ALTER TRIGGER TG_DANHGIA_Check_UpdateMaPhieu_vs_DanhGiaNhanVien
ON DANHGIA
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(MaPhieu) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted dg
        JOIN PHIEU p ON p.MaPhieu = dg.MaPhieu
        JOIN DANHGIA_NHANVIEN dgnv ON dgnv.MaDanhGia = dg.MaDanhGia
        WHERE
            -- khách của phiếu phải khớp khách đánh giá (an toàn)
            p.MaKhachHang <> dg.MaKhachHang
            OR
            -- nhân viên đã được đánh giá phải thuộc NV của phiếu mới
            (
                dgnv.MaNhanVien <> p.MaNhanVienBacSi
                AND dgnv.MaNhanVien <> p.MaNhanVienTiepTan_BanHang
            )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60012, N'Lỗi: Không thể đổi phiếu cho đánh giá vì đã có đánh giá nhân viên không thuộc phiếu mới.', 1;
    END
END;
GO

--Trigger trên PHIEU (UPDATE MANV_BS / MANV_TT_BH): đổi NV không làm sai đánh giá NV
DROP TRIGGER IF EXISTS TG_PHIEU_Check_UpdateNV_vs_DanhGiaNhanVien
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_UpdateNV_vs_DanhGiaNhanVien
ON PHIEU
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT (UPDATE(MaNhanVienBacSi) OR UPDATE(MaNhanVienTiepTan_BanHang))
        RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN DANHGIA dg ON dg.MaPhieu = p.MaPhieu
        JOIN DANHGIA_NHANVIEN dgnv ON dgnv.MaDanhGia = dg.MaDanhGia
        WHERE
            -- nhân viên đã được đánh giá phải vẫn thuộc 1 trong 2 NV của phiếu sau khi update
            (
                dgnv.MaNhanVien <> p.MaNhanVienBacSi
                AND dgnv.MaNhanVien <> p.MaNhanVienTiepTan_BanHang
            )
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60013, N'Lỗi: Không thể đổi nhân viên của phiếu vì đã tồn tại đánh giá nhân viên liên quan trước đó.', 1;
    END
END;
GO

--=======================================================================================================
/*TG13: Khách hàng không được mua hàng sản phẩm có phân loại là ‘Thuốc’, thuốc chỉ được do bác sĩ kê. */
--=======================================================================================================
--Trigger trên PHIEUMUAHANG_SANPHAM (INSERT): chặn mua “Thuốc”
DROP TRIGGER IF EXISTS TG_PHIEUMUAHANG_SANPHAM_Block_Thuoc
GO
CREATE OR ALTER TRIGGER TG_PHIEUMUAHANG_SANPHAM_Block_Thuoc
ON PHIEUMUAHANG_SANPHAM
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM inserted ct
        JOIN SANPHAM sp ON sp.MaSanPham = ct.MaSanPham
        WHERE sp.PhanLoaiHang = N'Thuốc'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60021, N'Lỗi: Không thể mua sản phẩm phân loại "Thuốc". Thuốc chỉ được bác sĩ kê.', 1;
    END
END;
GO

--Trigger trên SANPHAM (UPDATE PhanLoai): không cho đổi sang “Thuốc” nếu đã từng được bán theo phiếu mua hàng
DROP TRIGGER IF EXISTS TG_SANPHAM_Check_UpdatePhanLoai_Thuoc
GO
CREATE OR ALTER TRIGGER TG_SANPHAM_Check_UpdatePhanLoai_Thuoc
ON SANPHAM
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(PhanLoaiHang) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted sp
        JOIN PHIEUMUAHANG_SANPHAM ct ON ct.MaSanPham = sp.MaSanPham
        WHERE sp.PhanLoaiHang = N'Thuốc'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60022, N'Lỗi: Không thể đổi phân loại sản phẩm sang "Thuốc" vì sản phẩm đã xuất hiện trong phiếu mua hàng.', 1;
    END
END;
GO

--==========================================================================================================================
/*TG14: Tổng tiền trên hóa đơn = (tổng tiền dịch vụ của tất cả các phiếu thuộc hóa đơn đó) * (1- mức giảm mã khuyến mãi /100) */
--==========================================================================================================================
--Trigger trên PHIEU: khi INSERT/DELETE/UPDATE TongTienDichVu hoặc MaHoaDon → cập nhật HOADON.TongTien
DROP TRIGGER IF EXISTS TG_PHIEU_Recalc_HOADON_TongTien
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Recalc_HOADON_TongTien
ON PHIEU
AFTER INSERT, DELETE, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Chỉ bỏ qua khi là UPDATE và không đổi 2 cột liên quan
    IF EXISTS (SELECT 1 FROM inserted) AND EXISTS (SELECT 1 FROM deleted)
       AND NOT (UPDATE(MaHoaDon) OR UPDATE(TongTienDichVu))
        RETURN;

    ;WITH Affected AS (
        SELECT DISTINCT MaHoaDon FROM inserted WHERE MaHoaDon IS NOT NULL
        UNION
        SELECT DISTINCT MaHoaDon FROM deleted  WHERE MaHoaDon IS NOT NULL
    ),
    SumPhieu AS (
        SELECT p.MaHoaDon,
               SUM(CAST(p.TongTienDichVu AS DECIMAL(18,2))) AS TongTienPhieu
        FROM PHIEU p
        JOIN Affected a ON a.MaHoaDon = p.MaHoaDon
        GROUP BY p.MaHoaDon
    ),
    KmPick AS (
        SELECT a.MaHoaDon,
               COALESCE(
                   -- Ưu tiên KM đang áp dụng
                   (SELECT TOP 1 CAST(km.MucGiam AS DECIMAL(18,2))
                    FROM KHUYENMAI km
                    WHERE km.MaHoaDon = a.MaHoaDon
                      AND km.TrangThai = N'Chưa áp dụng'
                    ORDER BY km.MucGiam DESC),
                   -- Nếu không có "Đang áp dụng" thì lấy mức giảm lớn nhất
                   (SELECT MAX(CAST(km2.MucGiam AS DECIMAL(18,2)))
                    FROM KHUYENMAI km2
                    WHERE km2.MaHoaDon = a.MaHoaDon),
                   0
               ) AS MucGiam
        FROM Affected a
    )
    UPDATE hd
    SET hd.ThanhTien =
        COALESCE(sp.TongTienPhieu, 0) * (100 - COALESCE(km.MucGiam, 0)) / 100
    FROM HOADON hd
    JOIN Affected a ON a.MaHoaDon = hd.MaHoaDon
    LEFT JOIN SumPhieu sp ON sp.MaHoaDon = hd.MaHoaDon
    LEFT JOIN KmPick km ON km.MaHoaDon = hd.MaHoaDon;
END;
GO

--Trigger trên KHUYENMAI: khi INSERT/DELETE/UPDATE (MaHoaDon, MucGiam, TrangThai) → cập nhật HOADON.TongTien
DROP TRIGGER IF EXISTS TG_KHUYENMAI_Recalc_HOADON_TongTien;
GO
CREATE OR ALTER TRIGGER TG_KHUYENMAI_Recalc_HOADON_TongTien
ON KHUYENMAI
AFTER INSERT, DELETE, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    -- Nếu là UPDATE nhưng không đổi các cột ảnh hưởng thì bỏ qua
    IF EXISTS (SELECT 1 FROM inserted) AND EXISTS (SELECT 1 FROM deleted)
       AND NOT (UPDATE(MaHoaDon) OR UPDATE(MucGiam) OR UPDATE(TrangThai))
        RETURN;

    ;WITH Affected AS (
        SELECT DISTINCT MaHoaDon FROM inserted WHERE MaHoaDon IS NOT NULL
        UNION
        SELECT DISTINCT MaHoaDon FROM deleted  WHERE MaHoaDon IS NOT NULL
    ),
    SumPhieu AS (
        SELECT p.MaHoaDon,
               SUM(CAST(p.TongTienDichVu AS DECIMAL(18,2))) AS TongTienPhieu
        FROM PHIEU p
        JOIN Affected a ON a.MaHoaDon = p.MaHoaDon
        GROUP BY p.MaHoaDon
    ),
    KmPick AS (
        SELECT a.MaHoaDon,
               COALESCE(
                   (SELECT TOP 1 CAST(km.MucGiam AS DECIMAL(18,2))
                    FROM KHUYENMAI km
                    WHERE km.MaHoaDon = a.MaHoaDon
                      AND km.TrangThai = N'Chưa áp dụng'
                    ORDER BY km.MucGiam DESC),
                   (SELECT MAX(CAST(km2.MucGiam AS DECIMAL(18,2)))
                    FROM KHUYENMAI km2
                    WHERE km2.MaHoaDon = a.MaHoaDon),
                   0
               ) AS MucGiam
        FROM Affected a
    )
    UPDATE hd
    SET hd.ThanhTien =
        COALESCE(sp.TongTienPhieu, 0) * (100 - COALESCE(km.MucGiam, 0)) / 100
    FROM HOADON hd
    JOIN Affected a ON a.MaHoaDon = hd.MaHoaDon
    LEFT JOIN SumPhieu sp ON sp.MaHoaDon = hd.MaHoaDon
    LEFT JOIN KmPick km ON km.MaHoaDon = hd.MaHoaDon;
END;
GO

--==========================================================================================================================
/*TG15: Tổng tiền thuốc trên toa thuốc bằng tổng của tất cả giá nhân với số lượng của của từng thuốc nằm trong toa thuốc*/
--==========================================================================================================================
--Trigger trên CHITIETTOATHUOC (INSERT/DELETE/UPDATE): tự tính lại TOATHUOC.TongTienThuoc
DROP TRIGGER IF EXISTS TG_CTTT_Recalc_ToaTongTien
GO
CREATE OR ALTER TRIGGER TG_CTTT_Recalc_ToaTongTien
ON CHITIETTOATHUOC
AFTER INSERT, DELETE, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Lấy danh sách toa bị ảnh hưởng (inserted + deleted)
    ;WITH Affected AS (
        SELECT DISTINCT MaToaThuoc FROM inserted
        UNION
        SELECT DISTINCT MaToaThuoc FROM deleted
    ),
    SumTien AS (
        SELECT
            ct.MaToaThuoc,
            SUM(CAST(ct.SoLuongThuocMua AS DECIMAL(18,2)) * CAST(t.GiaThuoc AS DECIMAL(18,2))) AS TongTien
        FROM CHITIETTOATHUOC ct
        JOIN THUOC t ON t.MaThuoc = ct.MaThuoc
        JOIN Affected a ON a.MaToaThuoc = ct.MaToaThuoc
        GROUP BY ct.MaToaThuoc
    )
    UPDATE tt
    SET tt.TongTienThuoc = CAST(COALESCE(st.TongTien, 0) AS DECIMAL(18,2))
    FROM TOATHUOC tt
    JOIN Affected a ON a.MaToaThuoc = tt.MaToaThuoc
    LEFT JOIN SumTien st ON st.MaToaThuoc = tt.MaToaThuoc;
END;
GO

--Trigger trên THUOC (UPDATE GiaThuoc): đổi giá → cập nhật lại các toa đang có thuốc đó
DROP TRIGGER IF EXISTS TG_THUOC_UpdateGia_Recalc_ToaTongTien
GO
CREATE OR ALTER TRIGGER TG_THUOC_UpdateGia_Recalc_ToaTongTien
ON THUOC
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(GiaThuoc) RETURN;

    ;WITH Affected AS (
        SELECT DISTINCT ct.MaToaThuoc
        FROM CHITIETTOATHUOC ct
        JOIN inserted t ON t.MaThuoc = ct.MaThuoc
    ),
    SumTien AS (
        SELECT
            ct.MaToaThuoc,
            SUM(CAST(ct.SoLuongThuocMua AS DECIMAL(18,2)) * CAST(t.GiaThuoc AS DECIMAL(18,2))) AS TongTien
        FROM CHITIETTOATHUOC ct
        JOIN THUOC t ON t.MaThuoc = ct.MaThuoc
        JOIN Affected a ON a.MaToaThuoc = ct.MaToaThuoc
        GROUP BY ct.MaToaThuoc
    )
    UPDATE tt
    SET tt.TongTienThuoc = CAST(COALESCE(st.TongTien, 0) AS DECIMAL(18,2))
    FROM TOATHUOC tt
    JOIN Affected a ON a.MaToaThuoc = tt.MaToaThuoc
    LEFT JOIN SumTien st ON st.MaToaThuoc = tt.MaToaThuoc;
END;
GO

--Trigger trên TOATHUOC: chặn sửa tay TongTienThuoc (vì phải auto-calc)
DROP TRIGGER IF EXISTS TG_TOATHUOC_Block_Manual_UpdateTongTienThuoc
GO
CREATE OR ALTER TRIGGER TG_TOATHUOC_Block_Manual_UpdateTongTienThuoc
ON TOATHUOC
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF UPDATE(TongTienThuoc)
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60081, N'Lỗi: TongTienThuoc được hệ thống tự tính từ CHITIETTOATHUOC và THUOC, không được cập nhật thủ công.', 1;
    END
END;
GO

--==========================================================================================================================
/*TG16: Tổng tiền trên phiếu mua hàng bằng tổng của tất cả giá nhân với số lượng của của từng sản phẩm nằm trong phiếu 
mua hàng*/
--==========================================================================================================================
--Trigger trên PHIEUMUAHANG_SANPHAM (INSERT/DELETE/UPDATE): tự tính lại TongTienSanPham
DROP TRIGGER IF EXISTS TG_PMHSP_Recalc_PhieuMuaHang_TongTien
GO
CREATE OR ALTER TRIGGER TG_PMHSP_Recalc_PhieuMuaHang_TongTien
ON PHIEUMUAHANG_SANPHAM
AFTER INSERT, DELETE, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    ;WITH Affected AS (
        SELECT DISTINCT MaPhieuMuaHang FROM inserted
        UNION
        SELECT DISTINCT MaPhieuMuaHang FROM deleted
    ),
    SumTien AS (
        SELECT
            ct.MaPhieuMuaHang,
            SUM(CAST(ct.SoLuongMua AS DECIMAL(18,2)) * CAST(sp.GiaBan AS DECIMAL(18,2))) AS TongTien
        FROM PHIEUMUAHANG_SANPHAM ct
        JOIN SANPHAM sp ON sp.MaSanPham = ct.MaSanPham
        JOIN Affected a ON a.MaPhieuMuaHang = ct.MaPhieuMuaHang
        GROUP BY ct.MaPhieuMuaHang
    )
    UPDATE pmh
    SET pmh.TongTienSanPham = CAST(COALESCE(st.TongTien, 0) AS DECIMAL(18,2))
    FROM PHIEUMUAHANG pmh
    JOIN Affected a ON a.MaPhieuMuaHang = pmh.MaPhieuMuaHang
    LEFT JOIN SumTien st ON st.MaPhieuMuaHang = pmh.MaPhieuMuaHang;
END;
GO

--Trigger trên SANPHAM (UPDATE GiaBan): đổi giá → cập nhật các phiếu mua hàng có chứa sản phẩm đó
DROP TRIGGER IF EXISTS TG_SANPHAM_UpdateGia_Recalc_PhieuMuaHang
GO
CREATE OR ALTER TRIGGER TG_SANPHAM_UpdateGia_Recalc_PhieuMuaHang
ON SANPHAM
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(GiaBan) RETURN;

    ;WITH Affected AS (
        SELECT DISTINCT ct.MaPhieuMuaHang
        FROM PHIEUMUAHANG_SANPHAM ct
        JOIN inserted sp ON sp.MaSanPham = ct.MaSanPham
    ),
    SumTien AS (
        SELECT
            ct.MaPhieuMuaHang,
            SUM(CAST(ct.SoLuongMua AS DECIMAL(18,2)) * CAST(sp.GiaBan AS DECIMAL(18,2))) AS TongTien
        FROM PHIEUMUAHANG_SANPHAM ct
        JOIN SANPHAM sp ON sp.MaSanPham = ct.MaSanPham
        JOIN Affected a ON a.MaPhieuMuaHang = ct.MaPhieuMuaHang
        GROUP BY ct.MaPhieuMuaHang
    )
    UPDATE pmh
    SET pmh.TongTienSanPham = CAST(COALESCE(st.TongTien, 0) AS DECIMAL(18,2))
    FROM PHIEUMUAHANG pmh
    JOIN Affected a ON a.MaPhieuMuaHang = pmh.MaPhieuMuaHang
    LEFT JOIN SumTien st ON st.MaPhieuMuaHang = pmh.MaPhieuMuaHang;
END;
GO

--==========================================================================================================================
/*TG17: Các phiếu tiêm phòng mà mua gói tiêm phải có chi tiết phiếu gồm đúng các mũi tiêm của vắc xin thuộc gói tiêm đó*/
--==========================================================================================================================
--Trigger trên CHITIETPHIEUTIEM: chỉ cho vaccine nằm trong gói của phiếu
DROP TRIGGER IF EXISTS TG_CTTIEM_Check_VacXin_ThuocGoiTiem
GO
CREATE OR ALTER TRIGGER TG_CTTIEM_Check_VacXin_ThuocGoiTiem
ON CHITIETPHIEUTIEM
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Nếu có bất kỳ dòng nào có VacXin không thuộc gói của phiếu -> lỗi
    IF EXISTS (
        SELECT 1
        FROM inserted ct
        JOIN PHIEUTIEMPHONG pt ON pt.MaPhieuTiemPhong = ct.MaPhieuTiemPhong
        LEFT JOIN GOITIEM_VACXIN gv
               ON gv.MaGoiTiem = pt.MaGoiTiem
              AND gv.MaVacXin = ct.MaVacXin
        WHERE gv.MaVacXin IS NULL
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60101, N'Lỗi: VacXin trong chi tiết phiếu tiêm phải thuộc gói tiêm của phiếu.', 1;
    END
END;
GO

--Trigger trên PHIEUTIEMPHONG: đổi MaGoiTiem không được làm chi tiết tiêm bị “lạc gói”
DROP TRIGGER IF EXISTS TG_PHIEUTIEMPHONG_Check_UpdateGoiTiem
GO
CREATE OR ALTER TRIGGER TG_PHIEUTIEMPHONG_Check_UpdateGoiTiem
ON PHIEUTIEMPHONG
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(MaGoiTiem) RETURN;

    -- Nếu đổi gói mà có VacXin đã tiêm không thuộc gói mới -> lỗi
    IF EXISTS (
        SELECT 1
        FROM inserted pt
        JOIN CHITIETPHIEUTIEM ct ON ct.MaPhieuTiemPhong = pt.MaPhieuTiemPhong
        LEFT JOIN GOITIEM_VACXIN gv
               ON gv.MaGoiTiem = pt.MaGoiTiem
              AND gv.MaVacXin = ct.MaVacXin
        WHERE gv.MaVacXin IS NULL
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60102, N'Lỗi: Không thể đổi gói tiêm vì đã có chi tiết VacXin không thuộc gói mới.', 1;
    END
END;
GO

--Trigger trên GOITIEM_VACXIN: không cho xóa vaccine khỏi gói nếu đã có phiếu tiêm dùng gói đó và đã có chi tiết vaccine đó
DROP TRIGGER IF EXISTS TG_GOITIEM_VACXIN_Block_Delete_When_Used
GO
CREATE OR ALTER TRIGGER TG_GOITIEM_VACXIN_Block_Delete_When_Used
ON GOITIEM_VACXIN
AFTER DELETE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM deleted d
        JOIN PHIEUTIEMPHONG pt
             ON pt.MaGoiTiem = d.MaGoiTiem
        JOIN CHITIETPHIEUTIEM ct
             ON ct.MaPhieuTiemPhong = pt.MaPhieuTiemPhong
            AND ct.MaVacXin = d.MaVacXin
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60103, N'Lỗi: Không thể xóa VacXin khỏi gói vì đã có phiếu tiêm và chi tiết tiêm đang sử dụng VacXin này.', 1;
    END
END;
GO

--==========================================================================================================================
/*TG18: Tổng tiền trên phiếu tiêm bằng tổng của tất cả giá nhân với số lượng của của từng vắc xin nằm trong phiếu tiêm
(sau khuyến mãi nếu mua gói tiêm)*/
--==========================================================================================================================
--Trigger trên CHITIETPHIEUTIEM: thêm/xóa/sửa “số lượng” → cập nhật TongTienTiem
DROP TRIGGER IF EXISTS TG_CTTIEM_Recalc_TongTienTiem
GO
CREATE OR ALTER TRIGGER TG_CTTIEM_Recalc_TongTienTiem
ON CHITIETPHIEUTIEM
AFTER INSERT, DELETE, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    ;WITH Affected AS (
        SELECT DISTINCT MaPhieuTiemPhong FROM inserted
        UNION
        SELECT DISTINCT MaPhieuTiemPhong FROM deleted
    ),
    SumBeforeDiscount AS (
        SELECT
            ct.MaPhieuTiemPhong,
            SUM(CAST(ct.LieuLuong AS DECIMAL(18,2)) * CAST(vx.GiaBanVacXin AS DECIMAL(18,2))) AS TongTruocGiam
        FROM CHITIETPHIEUTIEM ct
        JOIN VACXIN vx ON vx.MaVacXin = ct.MaVacXin
        JOIN Affected a ON a.MaPhieuTiemPhong = ct.MaPhieuTiemPhong
        GROUP BY ct.MaPhieuTiemPhong
    )
    UPDATE pt
    SET pt.TongTienTiem =
        CAST(COALESCE(s.TongTruocGiam, 0) * (100 - CAST(gt.UuDai AS DECIMAL(18,2))) / 100 AS DECIMAL(14,0))
        -- Nếu bạn muốn đúng kiểu "tiền giảm" (không phải tiền phải trả) thì đổi dòng trên thành:
        -- CAST(COALESCE(s.TongTruocGiam, 0) * CAST(gt.UuDai AS DECIMAL(18,2)) / 100 AS DECIMAL(14,0))
    FROM PHIEUTIEMPHONG pt
    JOIN Affected a ON a.MaPhieuTiemPhong = pt.MaPhieuTiemPhong
    JOIN GOITIEMPHONG gt ON gt.MaGoiTiem = pt.MaGoiTiem
    LEFT JOIN SumBeforeDiscount s ON s.MaPhieuTiemPhong = pt.MaPhieuTiemPhong;
END;
GO

--Trigger trên PHIEUTIEMPHONG: đổi gói tiêm (MaGoiTiem) → cập nhật lại TongTienTiem
DROP TRIGGER IF EXISTS TG_PHIEUTIEMPHONG_UpdateGoi_Recalc_TongTienTiem
GO
CREATE OR ALTER TRIGGER TG_PHIEUTIEMPHONG_UpdateGoi_Recalc_TongTienTiem
ON PHIEUTIEMPHONG
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(MaGoiTiem) RETURN;

    ;WITH Affected AS (
        SELECT DISTINCT MaPhieuTiemPhong FROM inserted
    ),
    SumBeforeDiscount AS (
        SELECT
            ct.MaPhieuTiemPhong,
            SUM(CAST(ct.LieuLuong AS DECIMAL(18,2)) * CAST(vx.GiaBanVacXin AS DECIMAL(18,2))) AS TongTruocGiam
        FROM CHITIETPHIEUTIEM ct
        JOIN VACXIN vx ON vx.MaVacXin = ct.MaVacXin
        JOIN Affected a ON a.MaPhieuTiemPhong = ct.MaPhieuTiemPhong
        GROUP BY ct.MaPhieuTiemPhong
    )
    UPDATE pt
    SET pt.TongTienTiem =
        CAST(COALESCE(s.TongTruocGiam, 0) * (100 - CAST(gt.UuDai AS DECIMAL(18,2))) / 100 AS DECIMAL(14,0))
    FROM PHIEUTIEMPHONG pt
    JOIN Affected a ON a.MaPhieuTiemPhong = pt.MaPhieuTiemPhong
    JOIN GOITIEMPHONG gt ON gt.MaGoiTiem = pt.MaGoiTiem
    LEFT JOIN SumBeforeDiscount s ON s.MaPhieuTiemPhong = pt.MaPhieuTiemPhong;
END;
GO

--Trigger trên VACXIN: đổi giá → cập nhật các phiếu tiêm có dùng vacxin đó
DROP TRIGGER IF EXISTS TG_VACXIN_UpdateGia_Recalc_TongTienTiem
GO
CREATE OR ALTER TRIGGER TG_VACXIN_UpdateGia_Recalc_TongTienTiem
ON VACXIN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(GiaBanVacXin) RETURN;

    ;WITH Affected AS (
        SELECT DISTINCT ct.MaPhieuTiemPhong
        FROM CHITIETPHIEUTIEM ct
        JOIN inserted vx ON vx.MaVacXin = ct.MaVacXin
    ),
    SumBeforeDiscount AS (
        SELECT
            ct.MaPhieuTiemPhong,
            SUM(CAST(ct.LieuLuong AS DECIMAL(18,2)) * CAST(vx.GiaBanVacXin AS DECIMAL(18,2))) AS TongTruocGiam
        FROM CHITIETPHIEUTIEM ct
        JOIN VACXIN vx ON vx.MaVacXin = ct.MaVacXin
        JOIN Affected a ON a.MaPhieuTiemPhong = ct.MaPhieuTiemPhong
        GROUP BY ct.MaPhieuTiemPhong
    )
    UPDATE pt
    SET pt.TongTienTiem = CAST(COALESCE(s.TongTruocGiam, 0) * (100 - CAST(gt.UuDai AS DECIMAL(18,2))) / 100 AS DECIMAL(14,0))
    FROM PHIEUTIEMPHONG pt
    JOIN Affected a ON a.MaPhieuTiemPhong = pt.MaPhieuTiemPhong
    JOIN GOITIEMPHONG gt ON gt.MaGoiTiem = pt.MaGoiTiem
    LEFT JOIN SumBeforeDiscount s ON s.MaPhieuTiemPhong = pt.MaPhieuTiemPhong;
END;
GO

--Trigger trên GOITIEMPHONG: đổi ưu đãi → cập nhật các phiếu tiêm thuộc gói đó
DROP TRIGGER IF EXISTS TG_GOITIEM_UpdateUuDai_Recalc_TongTienTiem
GO
CREATE OR ALTER TRIGGER TG_GOITIEM_UpdateUuDai_Recalc_TongTienTiem
ON GOITIEMPHONG
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(UuDai) RETURN;

    ;WITH Affected AS (
        SELECT DISTINCT pt.MaPhieuTiemPhong
        FROM PHIEUTIEMPHONG pt
        JOIN inserted gt ON gt.MaGoiTiem = pt.MaGoiTiem
    ),
    SumBeforeDiscount AS (
        SELECT
            ct.MaPhieuTiemPhong,
            SUM(CAST(ct.LieuLuong AS DECIMAL(18,2)) * CAST(vx.GiaBanVacXin AS DECIMAL(18,2))) AS TongTruocGiam
        FROM CHITIETPHIEUTIEM ct
        JOIN VACXIN vx ON vx.MaVacXin = ct.MaVacXin
        JOIN Affected a ON a.MaPhieuTiemPhong = ct.MaPhieuTiemPhong
        GROUP BY ct.MaPhieuTiemPhong
    )
    UPDATE pt
    SET pt.TongTienTiem =
        CAST(COALESCE(s.TongTruocGiam, 0) * (100 - CAST(gt.UuDai AS DECIMAL(18,2))) / 100 AS DECIMAL(14,0))
    FROM PHIEUTIEMPHONG pt
    JOIN Affected a ON a.MaPhieuTiemPhong = pt.MaPhieuTiemPhong
    JOIN GOITIEMPHONG gt ON gt.MaGoiTiem = pt.MaGoiTiem
    LEFT JOIN SumBeforeDiscount s ON s.MaPhieuTiemPhong = pt.MaPhieuTiemPhong;
END;
GO

--==========================================================================================================================
/*TG19: Ngày hẹn tái khám không được sớm hơn ngày lập phiếu khám bệnh*/
--==========================================================================================================================
--Trigger trên PHIEUKHAMBENH (INSERT/UPDATE NgayHenTaiKham)
DROP TRIGGER IF EXISTS TG_PHIEUKHAMBENH_Check_NgayHenTaiKham
GO
CREATE OR ALTER TRIGGER TG_PHIEUKHAMBENH_Check_NgayHenTaiKham
ON PHIEUKHAMBENH
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Chỉ check khi insert hoặc khi sửa NgayHenTaiKham
    IF NOT (EXISTS (SELECT 1 FROM inserted) AND (UPDATE(NgayHenTaiKham) OR NOT EXISTS (SELECT 1 FROM deleted)))
        RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted pkb
        JOIN PHIEU p ON p.MaPhieu = pkb.MaPhieuKham
        WHERE pkb.NgayHenTaiKham IS NOT NULL
          AND pkb.NgayHenTaiKham < p.NgayLap
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60301, N'Lỗi: Ngày hẹn tái khám không được sớm hơn ngày lập phiếu khám bệnh.', 1;
    END
END;
GO

--Trigger trên PHIEU (UPDATE NgayLap)
DROP TRIGGER IF EXISTS TG_PHIEU_Check_UpdateNgayLap_vs_TaiKham
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_UpdateNgayLap_vs_TaiKham
ON PHIEU
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(NgayLap) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN PHIEUKHAMBENH pkb ON pkb.MaPhieuKham = p.MaPhieu
        WHERE pkb.NgayHenTaiKham IS NOT NULL
          AND pkb.NgayHenTaiKham < p.NgayLap
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60302, N'Lỗi: Không thể cập nhật NgayLap vì sẽ làm Ngày hẹn tái khám sớm hơn ngày lập phiếu khám.', 1;
    END
END;
GO

--==========================================================================================================================
/*TG20: Ngày lập toa thuốc không được sớm hơn ngày lập phiếu khám bệnh và sau ngày lập phiếu trễ nhất 2 ngày*/
--==========================================================================================================================
--Trigger trên TOATHUOC (INSERT/UPDATE)
DROP TRIGGER IF EXISTS TG_TOATHUOC_Check_NgayLapToa_Trong2Ngay
GO
CREATE OR ALTER TRIGGER TG_TOATHUOC_Check_NgayLapToa_Trong2Ngay
ON TOATHUOC
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Chỉ check khi insert hoặc sửa NgayLapToa/MaPhieuKham
    IF NOT (EXISTS (SELECT 1 FROM inserted) AND (UPDATE(NgayLapToa) OR UPDATE(MaPhieuKham) OR NOT EXISTS (SELECT 1 FROM deleted)))
        RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted tt
        JOIN PHIEU p ON p.MaPhieu = tt.MaPhieuKham
        WHERE
            tt.NgayLapToa < p.NgayLap
            OR tt.NgayLapToa > DATEADD(DAY, 2, p.NgayLap)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60401, N'Lỗi: Ngày lập toa thuốc phải từ ngày lập phiếu khám đến tối đa 2 ngày sau.', 1;
    END
END;
GO

--Trigger trên PHIEU (UPDATE NgayLap)
DROP TRIGGER IF EXISTS TG_PHIEU_Check_UpdateNgayLap_vs_ToaThuoc
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_UpdateNgayLap_vs_ToaThuoc
ON PHIEU
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(NgayLap) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN TOATHUOC tt ON tt.MaPhieuKham = p.MaPhieu
        WHERE
            tt.NgayLapToa < p.NgayLap
            OR tt.NgayLapToa > DATEADD(DAY, 2, p.NgayLap)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60402, N'Lỗi: Không thể cập nhật NgayLap vì sẽ làm Ngày lập toa thuốc nằm ngoài khoảng [NgayLap, NgayLap+2].', 1;
    END
END;
GO

--==========================================================================================================================
/*TG21: Giờ hẹn của lịch hẹn phải nằm trong khoảng thời gian mở cửa của chi nhánh được đặt lịch*/
--==========================================================================================================================
--Trigger trên LICHHEN (INSERT/UPDATE NgayGioHen): chặn đặt ngoài giờ mở cửa
DROP TRIGGER IF EXISTS TG_LICHHEN_Check_GioHen_TrongGioMoCua
GO
CREATE OR ALTER TRIGGER TG_LICHHEN_Check_GioHen_TrongGioMoCua
ON LICHHEN
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Chỉ check khi insert hoặc khi sửa NgayGioHen / MaChiNhanh
    IF NOT (EXISTS (SELECT 1 FROM inserted) AND (UPDATE(NgayGioHen) OR UPDATE(MaChiNhanh) OR NOT EXISTS (SELECT 1 FROM deleted)))
        RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted lh
        JOIN CHINHANH cn ON cn.MaChiNhanh = lh.MaChiNhanh
        WHERE
            CAST(lh.NgayGioHen AS TIME(0)) < cn.ThoiGianMo
            OR CAST(lh.NgayGioHen AS TIME(0)) > cn.ThoiGianDong
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60501, N'Lỗi: Giờ hẹn phải nằm trong thời gian mở cửa của chi nhánh.', 1;
    END
END;
GO

--Trigger trên CHINHANH (UPDATE ThoiGianMo/ThoiGianDong): chặn sửa giờ làm khiến lịch hẹn hiện có bị “ngoài giờ”
DROP TRIGGER IF EXISTS TG_CHINHANH_Check_UpdateGioMoDong_vs_LichHen
GO
CREATE OR ALTER TRIGGER TG_CHINHANH_Check_UpdateGioMoDong_vs_LichHen
ON CHINHANH
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT (UPDATE(ThoiGianMo) OR UPDATE(ThoiGianDong)) RETURN;

    -- Option: chặn dữ liệu giờ mở/đóng vô lý (mở > đóng)
    IF EXISTS (
        SELECT 1
        FROM inserted cn
        WHERE cn.ThoiGianMo > cn.ThoiGianDong
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60502, N'Lỗi: Thời gian mở cửa không thể lớn hơn thời gian đóng cửa.', 1;
    END

    -- Chặn nếu có lịch hẹn của chi nhánh bị ngoài giờ sau khi update
    IF EXISTS (
        SELECT 1
        FROM inserted cn
        JOIN LICHHEN lh ON lh.MaChiNhanh = cn.MaChiNhanh
        WHERE
            CAST(lh.NgayGioHen AS TIME(0)) < cn.ThoiGianMo
            OR CAST(lh.NgayGioHen AS TIME(0)) > cn.ThoiGianDong
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60503, N'Lỗi: Không thể cập nhật giờ mở/đóng vì sẽ làm một số lịch hẹn hiện có nằm ngoài giờ hoạt động.', 1;
    END
END;
GO

--==========================================================================================================================
/*TG22: Thời điểm đặt lịch hẹn phải trước thời điểm lập của phiếu dịch vụ của lịch hẹn đó*/
--==========================================================================================================================
--Trigger trên PHIEU (INSERT/UPDATE NgayLap hoặc MaLichHen)
DROP TRIGGER IF EXISTS TG_PHIEU_Check_NgayLap_vs_LichHen
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_NgayLap_vs_LichHen
ON PHIEU
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT (EXISTS (SELECT 1 FROM inserted)) RETURN;

    IF NOT (UPDATE(NgayLap) OR UPDATE(MaLichHen) OR NOT EXISTS (SELECT 1 FROM deleted))
        RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN LICHHEN lh ON lh.MaLichHen = p.MaLichHen
        WHERE p.MaLichHen IS NOT NULL
          AND CAST(lh.NgayGioHen AS DATE) > p.NgayLap
          -- nghĩa là: lịch hẹn xảy ra trước ngày lập phiếu -> sai
    )
    BEGIN




        ROLLBACK TRANSACTION;
        THROW 60601, N'Lỗi: Ngày/giờ hẹn phải trước hoặc bằng ngày lập phiếu dịch vụ của lịch hẹn đó.', 1;
    END
END;
GO

--Trigger trên LICHHEN (UPDATE NgayGioHen)
DROP TRIGGER IF EXISTS TG_LICHHEN_Check_UpdateNgayGioHen_vs_Phieu
GO
CREATE OR ALTER TRIGGER TG_LICHHEN_Check_UpdateNgayGioHen_vs_Phieu
ON LICHHEN
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(NgayGioHen) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted lh
        JOIN PHIEU p ON p.MaLichHen = lh.MaLichHen
        WHERE CAST(lh.NgayGioHen AS DATE) < p.NgayLap
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60602, N'Lỗi: Không thể cập nhật Ngày/giờ hẹn vì sẽ sớm hơn ngày lập phiếu dịch vụ liên quan.', 1;
    END
END;
GO

--==========================================================================================================================
/*TG23: Thời điểm lập hóa đơn phải sau thời điểm lập của tất cả phiếu dịch vụ trong hóa đơn đó*/
--==========================================================================================================================
--Trigger trên HOADON (INSERT/UPDATE NgayLap)
DROP TRIGGER IF EXISTS TG_HOADON_Check_NgayLap_vs_Phieu
GO
CREATE OR ALTER TRIGGER TG_HOADON_Check_NgayLap_vs_Phieu
ON HOADON
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT (EXISTS (SELECT 1 FROM inserted)) RETURN;
    IF NOT (UPDATE(NgayLap) OR NOT EXISTS (SELECT 1 FROM deleted)) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted hd
        JOIN PHIEU p ON p.MaHoaDon = hd.MaHoaDon
        WHERE hd.NgayLap < p.NgayLap
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60701, N'Lỗi: Ngày lập hóa đơn phải sau hoặc bằng ngày lập của tất cả phiếu thuộc hóa đơn.', 1;
    END
END;
GO

--Trigger trên PHIEU (UPDATE NgayLap hoặc MaHoaDon)
DROP TRIGGER IF EXISTS TG_PHIEU_Check_UpdateNgayLap_MaHoaDon_vs_HoaDon
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_UpdateNgayLap_MaHoaDon_vs_HoaDon
ON PHIEU
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT (UPDATE(NgayLap) OR UPDATE(MaHoaDon)) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN HOADON hd ON hd.MaHoaDon = p.MaHoaDon
        WHERE p.MaHoaDon IS NOT NULL
          AND hd.NgayLap < p.NgayLap
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60702, N'Lỗi: Không thể cập nhật vì Ngày lập hóa đơn đang sớm hơn Ngày lập phiếu.', 1;
    END
END;
GO

--==========================================================================================================================
/*TG24: Khách hàng không được phục vụ mũi tiêm đã hết thời hạn trong gói đã mua, tức là các gói tiêm hết hạn 
không được chuyển sang trạng thái “Đã tiêm”*/
--==========================================================================================================================
--Trigger trên CHITIETPHIEUTIEM (UPDATE TrangThaiTiem / NgayTiem
DROP TRIGGER IF EXISTS TG_CTTIEM_Block_DaTiem_When_Expired
GO
CREATE OR ALTER TRIGGER TG_CTTIEM_Block_DaTiem_When_Expired
ON CHITIETPHIEUTIEM
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT (UPDATE(TrangThaiTiem) OR UPDATE(NgayTiem)) RETURN;
    IF EXISTS (
        SELECT 1
        FROM inserted ct
        JOIN PHIEUTIEMPHONG pt ON pt.MaPhieuTiemPhong = ct.MaPhieuTiemPhong
        JOIN GOITIEMPHONG gt ON gt.MaGoiTiem = pt.MaGoiTiem
        JOIN PHIEU p ON p.MaPhieu = pt.MaPhieuTiemPhong
        WHERE ct.TrangThaiTiem = N'Đã tiêm'
          AND ct.NgayTiem > DATEADD(MONTH, gt.ThoiHanThang, p.NgayLap)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60801, N'Lỗi: Không thể chuyển sang "Đã tiêm" vì gói tiêm đã hết hạn.', 1;
    END
END;
GO

--Trigger trên PHIEUTIEMPHONG (UPDATE MaGoiTiem)
DROP TRIGGER IF EXISTS TG_PHIEUTIEMPHONG_Block_UpdateGoi_When_Invalid
GO
CREATE OR ALTER TRIGGER TG_PHIEUTIEMPHONG_Block_UpdateGoi_When_Invalid
ON PHIEUTIEMPHONG
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(MaGoiTiem) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted pt
        JOIN GOITIEMPHONG gt ON gt.MaGoiTiem = pt.MaGoiTiem
        JOIN PHIEU p ON p.MaPhieu = pt.MaPhieuTiemPhong
        JOIN CHITIETPHIEUTIEM ct ON ct.MaPhieuTiemPhong = pt.MaPhieuTiemPhong
        WHERE ct.TrangThaiTiem = N'Đã tiêm'
          AND ct.NgayTiem > DATEADD(MONTH, gt.ThoiHanThang, p.NgayLap)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60802, N'Lỗi: Không thể đổi gói tiêm vì sẽ làm một số mũi "Đã tiêm" vượt quá hạn gói.', 1;
    END
END;
GO

--Trigger trên GOITIEMPHONG (UPDATE ThoiHanThang)
DROP TRIGGER IF EXISTS TG_GOITIEMPHONG_Block_UpdateThoiHan_When_Invalid
GO
CREATE OR ALTER TRIGGER TG_GOITIEMPHONG_Block_UpdateThoiHan_When_Invalid
ON GOITIEMPHONG
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(ThoiHanThang) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted gt
        JOIN PHIEUTIEMPHONG pt ON pt.MaGoiTiem = gt.MaGoiTiem
        JOIN PHIEU p ON p.MaPhieu = pt.MaPhieuTiemPhong
        JOIN CHITIETPHIEUTIEM ct ON ct.MaPhieuTiemPhong = pt.MaPhieuTiemPhong
        WHERE ct.TrangThaiTiem = N'Đã tiêm'
          AND ct.NgayTiem > DATEADD(MONTH, gt.ThoiHanThang, p.NgayLap)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60803, N'Lỗi: Không thể cập nhật thời hạn gói vì sẽ làm một số mũi "Đã tiêm" vượt quá hạn.', 1;
    END
END;
GO

--==========================================================================================================================
/*TG25: Thời điểm tiêm phải sau thời điểm lập phiếu tiêm*/
--==========================================================================================================================
--Trigger trên CHITIETPHIEUTIEM (INSERT/UPDATE NgayTiem)
DROP TRIGGER IF EXISTS TG_CTTIEM_Check_NgayTiem_SauNgayLapPhieu
GO
CREATE OR ALTER TRIGGER TG_CTTIEM_Check_NgayTiem_SauNgayLapPhieu
ON CHITIETPHIEUTIEM
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Check khi insert hoặc khi sửa NgayTiem / MaPhieuTiemPhong
    IF NOT (EXISTS (SELECT 1 FROM inserted) AND (UPDATE(NgayTiem) OR UPDATE(MaPhieuTiemPhong) OR NOT EXISTS (SELECT 1 FROM deleted)))
        RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted ct
        JOIN PHIEU p ON p.MaPhieu = ct.MaPhieuTiemPhong
        WHERE ct.NgayTiem < p.NgayLap
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60901, N'Lỗi: Ngày tiêm phải sau hoặc bằng ngày lập phiếu tiêm.', 1;
    END
END;
GO

--Trigger trên PHIEU (UPDATE NgayLap) — chỉ áp dụng cho phiếu tiêm
DROP TRIGGER IF EXISTS TG_PHIEU_Check_UpdateNgayLap_vs_NgayTiem
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_UpdateNgayLap_vs_NgayTiem
ON PHIEU
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(NgayLap) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN PHIEUTIEMPHONG pt ON pt.MaPhieuTiemPhong = p.MaPhieu
        JOIN CHITIETPHIEUTIEM ct ON ct.MaPhieuTiemPhong = pt.MaPhieuTiemPhong
        WHERE ct.NgayTiem < p.NgayLap
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 60902, N'Lỗi: Không thể cập nhật ngày lập phiếu tiêm vì sẽ làm Ngày tiêm sớm hơn ngày lập phiếu.', 1;
    END
END;
GO

--==========================================================================================================================
/*TG26: Ngày khám phải sau ngày lập phiếu tối đa 2 ngày*/
--==========================================================================================================================
--Trigger trên PHIEUKHAMBENH (INSERT/UPDATE NgayKham)
DROP TRIGGER IF EXISTS TG_PHIEUKHAMBENH_Check_NgayKham_Trong2Ngay
GO
CREATE OR ALTER TRIGGER TG_PHIEUKHAMBENH_Check_NgayKham_Trong2Ngay
ON PHIEUKHAMBENH
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Check khi insert hoặc khi sửa NgayKham / MaPhieuKham
    IF NOT (EXISTS (SELECT 1 FROM inserted) AND (UPDATE(NgayKham) OR UPDATE(MaPhieuKham) OR NOT EXISTS (SELECT 1 FROM deleted)))
        RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted pkb
        JOIN PHIEU p ON p.MaPhieu = pkb.MaPhieuKham
        WHERE pkb.NgayKham < p.NgayLap
           OR pkb.NgayKham > DATEADD(DAY, 2, p.NgayLap)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 61001, N'Lỗi: Ngày khám phải từ ngày lập phiếu đến tối đa 2 ngày sau.', 1;
    END
END;
GO

--Trigger trên PHIEU (UPDATE NgayLap)
DROP TRIGGER IF EXISTS TG_PHIEU_Check_UpdateNgayLap_vs_NgayKham
GO
CREATE OR ALTER TRIGGER TG_PHIEU_Check_UpdateNgayLap_vs_NgayKham
ON PHIEU
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    IF NOT UPDATE(NgayLap) RETURN;

    IF EXISTS (
        SELECT 1
        FROM inserted p
        JOIN PHIEUKHAMBENH pkb ON pkb.MaPhieuKham = p.MaPhieu
        WHERE pkb.NgayKham < p.NgayLap
           OR pkb.NgayKham > DATEADD(DAY, 2, p.NgayLap)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 61002, N'Lỗi: Không thể cập nhật Ngày lập phiếu vì sẽ làm Ngày khám nằm ngoài khoảng cho phép (0–2 ngày).', 1;
    END
END;
GO

--==========================================================================================================================
/*TG27: Trạng thái của mũi tiêm (chi tiết phiếu tiêm) phải là “Đã tiêm” nếu ngày tiêm không null*/
--==========================================================================================================================
DROP TRIGGER IF EXISTS TG_CHITIETPHIEUTIEM_CheckNgayTiem_TrangThai
GO
CREATE OR ALTER TRIGGER TG_CHITIETPHIEUTIEM_CheckNgayTiem_TrangThai
ON CHITIETPHIEUTIEM
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1
        FROM inserted i
        WHERE i.NgayTiem IS NOT NULL
          AND i.TrangThaiTiem <> N'Đã tiêm'
    )
    BEGIN
		ROLLBACK TRANSACTION;
        THROW 50001, N'Lỗi: Nếu NgayTiem không NULL thì TrangThaiTiem phải là N''Đã tiêm''.', 1;
        RETURN;
    END
END
GO

--==========================================================================================================================
/*TG28: Phiếu khám bệnh phải có duy nhất 1 bản ghi phiếu với loại dịch vụ là “Khám bệnh”*/
--==========================================================================================================================
--Trigger trên PHIEUKHAMBENH (Thêm/Xóa):
--(A) AFTER INSERT: thêm phiếu khám bệnh ⇒ PHIEU phải tồn tại & LoaiDichVu = “Khám bệnh”, và mỗi MaPhieu chỉ được 1 dòng PHIEUKHAMBENH
DROP TRIGGER IF EXISTS TG_PHIEUKHAMBENH_AI
GO
CREATE OR ALTER TRIGGER TG_PHIEUKHAMBENH_AI
ON PHIEUKHAMBENH
AFTER INSERT
AS
BEGIN
    SET NOCOUNT ON;
    -- 1) PHIEU phải tồn tại và đúng loại dịch vụ "Khám bệnh"
    IF EXISTS (
        SELECT 1
        FROM inserted i
        LEFT JOIN PHIEU p ON p.MaPhieu = i.MaPhieuKham
        WHERE p.MaPhieu IS NULL
           OR p.LoaiDichVu <> N'Khám bệnh'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 51001, N'Lỗi: Thêm PHIEUKHAMBENH yêu cầu PHIEU tồn tại và LoaiDichVu = N''Khám bệnh''.', 1;
    END

    -- 2a) Không cho phép trùng MaPhieu ngay trong batch insert
    IF EXISTS (
        SELECT 1
        FROM inserted
        GROUP BY MaPhieuKham
        HAVING COUNT(*) > 1
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 51002, N'Lỗi: Mỗi phiếu khám bệnh chỉ được có đúng 1 bản ghi trong PHIEUKHAMBENH (trùng trong batch insert).', 1;
    END

    -- 2b) Không cho phép MaPhieu đã tồn tại trước đó
    IF EXISTS (
        SELECT 1
        FROM inserted i
        JOIN PHIEUKHAMBENH k ON k.MaPhieuKham = i.MaPhieuKham
        WHERE k.MaPhieuKham IS NOT NULL
        -- sau insert thì luôn match, nên phải check theo cách khác:
        -- cách đúng: kiểm tra số lượng > 1 sau insert
    )
    BEGIN
        -- (Để tránh bị "luôn đúng" do insert xong đã tồn tại,
        -- ta kiểm tra count trong bảng với các MaPhieu vừa insert)
        IF EXISTS (
            SELECT 1
            FROM PHIEUKHAMBENH k
            JOIN (SELECT DISTINCT MaPhieuKham FROM inserted) i ON i.MaPhieuKham = k.MaPhieuKham
            GROUP BY k.MaPhieuKham
            HAVING COUNT(*) > 1
        )
        BEGIN
            ROLLBACK TRANSACTION;
            THROW 51002, N'Lỗi: Mỗi phiếu khám bệnh chỉ được có đúng 1 bản ghi trong PHIEUKHAMBENH.', 1;
        END
    END
END
GO


--(B) AFTER DELETE: xóa PHIEUKHAMBENH ⇒ nếu PHIEU vẫn là “Khám bệnh” thì không được (vì sẽ mất bản ghi bắt buộc)
DROP TRIGGER IF EXISTS TG_PHIEUKHAMBENH_AD
GO
CREATE OR ALTER TRIGGER TG_PHIEUKHAMBENH_AD
ON PHIEUKHAMBENH
AFTER DELETE
AS
BEGIN
    SET NOCOUNT ON;

    IF EXISTS (
        SELECT 1
        FROM deleted d
        JOIN PHIEU p ON p.MaPhieu = d.MaPhieuKham
        WHERE p.LoaiDichVu = N'Khám bệnh'
    )
    BEGIN
		ROLLBACK TRANSACTION;
        THROW 51003, N'Lỗi: Không thể xóa PHIEUKHAMBENH khi PHIEU vẫn có LoaiDichVu = N''Khám bệnh''.', 1;
        RETURN;
    END
END
GO

--Trigger trên PHIEU (Thêm/Xóa/Sửa LoaiDichVu)
DROP TRIGGER IF EXISTS TG_PHIEU_AIUD_LoaiDichVu
GO
CREATE OR ALTER TRIGGER TG_PHIEU_AIUD_LoaiDichVu
ON PHIEU
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    -- Danh sách phiếu bị ảnh hưởng
    DECLARE @Affected TABLE (MaPhieu CHAR(10) PRIMARY KEY);

    INSERT INTO @Affected(MaPhieu)
    SELECT DISTINCT MaPhieu FROM inserted WHERE MaPhieu IS NOT NULL
    UNION
    SELECT DISTINCT MaPhieu FROM deleted  WHERE MaPhieu IS NOT NULL;

    IF NOT EXISTS (SELECT 1 FROM @Affected) RETURN;

    -- 1) Nếu PHIEU là "Khám bệnh" thì phải có đúng 1 PHIEUKHAMBENH
    IF EXISTS (
        SELECT 1
        FROM @Affected a
        JOIN PHIEU p ON p.MaPhieu = a.MaPhieu
        WHERE p.LoaiDichVu = N'Khám bệnh'
          AND (SELECT COUNT(*) FROM PHIEUKHAMBENH k WHERE k.MaPhieuKham = p.MaPhieu) <> 1
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 51004, N'Lỗi: PHIEU loại N''Khám bệnh'' phải có đúng 1 bản ghi tương ứng trong PHIEUKHAMBENH.', 1;
    END

    -- 2) Nếu PHIEU không phải "Khám bệnh" (hoặc đã bị xóa) thì không được có PHIEUKHAMBENH
    IF EXISTS (
        SELECT 1
        FROM @Affected a
        LEFT JOIN PHIEU p ON p.MaPhieu = a.MaPhieu
        WHERE (p.MaPhieu IS NULL OR p.LoaiDichVu <> N'Khám bệnh')
          AND EXISTS (SELECT 1 FROM PHIEUKHAMBENH k WHERE k.MaPhieuKham = a.MaPhieu)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 51005, N'Lỗi: Chỉ PHIEU loại N''Khám bệnh'' mới được có bản ghi trong PHIEUKHAMBENH.', 1;
    END
END
GO

--==========================================================================================================================
/*TG29: Phiếu tiêm phải có duy nhất 1 bản ghi phiếu với loại dịch vụ là “Tiêm phòng”*/
--==========================================================================================================================
--Trigger cho PHIEUTIEMPHONG (INSERT/DELETE)
DROP TRIGGER IF EXISTS TG_PHIEUTIEMPHONG_IUD
GO
CREATE OR ALTER TRIGGER TG_PHIEUTIEMPHONG_IUD
ON PHIEUTIEMPHONG
AFTER INSERT, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    -- (1) Khi thêm PHIEUTIEMPHONG: PHIEU phải tồn tại và LoaiDichVu = 'Tiêm phòng'
    IF EXISTS (
        SELECT 1
        FROM inserted i
        LEFT JOIN PHIEU p ON p.MaPhieu = i.MaPhieuTiemPhong
        WHERE p.MaPhieu IS NULL
           OR p.LoaiDichVu <> N'Tiêm phòng'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 52001, N'Lỗi: PHIEUTIEMPHONG yêu cầu PHIEU tồn tại và LoaiDichVu = N''Tiêm phòng''.', 1;
    END

    -- (2) Mỗi PHIEU loại 'Tiêm phòng' phải có đúng 1 PHIEUTIEMPHONG
    DECLARE @Affected TABLE (MaPhieu CHAR(10) PRIMARY KEY);

    INSERT INTO @Affected(MaPhieu)
    SELECT DISTINCT MaPhieuTiemPhong FROM inserted WHERE MaPhieuTiemPhong IS NOT NULL
    UNION
    SELECT DISTINCT MaPhieuTiemPhong FROM deleted  WHERE MaPhieuTiemPhong IS NOT NULL;

    IF EXISTS (
        SELECT 1
        FROM @Affected a
        JOIN PHIEU p ON p.MaPhieu = a.MaPhieu
        WHERE p.LoaiDichVu = N'Tiêm phòng'
          AND (SELECT COUNT(*) FROM PHIEUTIEMPHONG t WHERE t.MaPhieuTiemPhong = a.MaPhieu) <> 1
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 52002, N'Lỗi: PHIEU loại N''Tiêm phòng'' phải có đúng 1 bản ghi trong PHIEUTIEMPHONG.', 1;
    END
END
GO


--Trigger cho PHIEU (INSERT/UPDATE/DELETE) – chỉ cần quan tâm LoaiDichVu
DROP TRIGGER IF EXISTS TG_PHIEU_IUD_TiemPhong
GO
CREATE OR ALTER TRIGGER TG_PHIEU_IUD_TiemPhong
ON PHIEU
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    -- Danh sách phiếu bị ảnh hưởng
    DECLARE @Affected TABLE (MaPhieu CHAR(10) PRIMARY KEY);

    INSERT INTO @Affected(MaPhieu)
    SELECT DISTINCT MaPhieu FROM inserted WHERE MaPhieu IS NOT NULL
    UNION
    SELECT DISTINCT MaPhieu FROM deleted  WHERE MaPhieu IS NOT NULL;

    IF NOT EXISTS (SELECT 1 FROM @Affected) RETURN;

    -- (1) Nếu PHIEU là 'Tiêm phòng' => phải có đúng 1 PHIEUTIEMPHONG
    IF EXISTS (
        SELECT 1
        FROM @Affected a
        JOIN PHIEU p ON p.MaPhieu = a.MaPhieu
        WHERE p.LoaiDichVu = N'Tiêm phòng'
          AND (SELECT COUNT(*) FROM PHIEUTIEMPHONG t WHERE t.MaPhieuTiemPhong = a.MaPhieu) <> 1
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 52003, N'Lỗi: PHIEU loại N''Tiêm phòng'' phải có đúng 1 bản ghi tương ứng trong PHIEUTIEMPHONG.', 1;
    END

    -- (2) Nếu PHIEU không phải 'Tiêm phòng' (hoặc bị xóa) => không được có PHIEUTIEMPHONG
    IF EXISTS (
        SELECT 1
        FROM @Affected a
        LEFT JOIN PHIEU p ON p.MaPhieu = a.MaPhieu
        WHERE (p.MaPhieu IS NULL OR p.LoaiDichVu <> N'Tiêm phòng')
          AND EXISTS (SELECT 1 FROM PHIEUTIEMPHONG t WHERE t.MaPhieuTiemPhong = a.MaPhieu)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 52004, N'Lỗi: Chỉ PHIEU loại N''Tiêm phòng'' mới được có bản ghi trong PHIEUTIEMPHONG.', 1;
    END
END
GO


--==========================================================================================================================
/*TG30: Phiếu mua hàng phải có duy nhất 1 bản ghi phiếu với dịch vụ là “Mua hàng”*/
--==========================================================================================================================
--Trigger cho PHIEUMUAHANG (Thêm/Xóa)
DROP TRIGGER IF EXISTS TG_PHIEUMUAHANG_IUD
GO
CREATE OR ALTER TRIGGER TG_PHIEUMUAHANG_IUD
ON PHIEUMUAHANG
AFTER INSERT, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    -- (1) Nếu PHIEUMUAHANG được thêm thì PHIEU phải tồn tại và LoaiDichVu = 'Mua hàng'
    IF EXISTS (
        SELECT 1
        FROM inserted i
        LEFT JOIN PHIEU p ON p.MaPhieu = i.MaPhieuMuaHang
        WHERE p.MaPhieu IS NULL
           OR p.LoaiDichVu <> N'Mua hàng'
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 53001, N'Lỗi: PHIEUMUAHANG yêu cầu PHIEU tồn tại và LoaiDichVu = N''Mua hàng''.', 1;
    END

    -- Affected keys (MaPhieu liên quan)
    DECLARE @Affected TABLE (MaPhieu CHAR(10) PRIMARY KEY);

    INSERT INTO @Affected(MaPhieu)
    SELECT DISTINCT MaPhieuMuaHang FROM inserted WHERE MaPhieuMuaHang IS NOT NULL
    UNION
    SELECT DISTINCT MaPhieuMuaHang FROM deleted  WHERE MaPhieuMuaHang IS NOT NULL;

    IF NOT EXISTS (SELECT 1 FROM @Affected) RETURN;

    -- (2) Nếu PHIEU là 'Mua hàng' thì phải có đúng 1 PHIEUMUAHANG (sau khi insert/delete)
    IF EXISTS (
        SELECT 1
        FROM @Affected a
        JOIN PHIEU p ON p.MaPhieu = a.MaPhieu
        WHERE p.LoaiDichVu = N'Mua hàng'
          AND (SELECT COUNT(*) FROM PHIEUMUAHANG mh WHERE mh.MaPhieuMuaHang = a.MaPhieu) <> 1
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 53002, N'Lỗi: PHIEU loại N''Mua hàng'' phải có đúng 1 bản ghi trong PHIEUMUAHANG.', 1;
    END

    -- (3) Nếu PHIEU không phải 'Mua hàng' (hoặc không còn PHIEU) thì không được có PHIEUMUAHANG
    IF EXISTS (
        SELECT 1
        FROM @Affected a
        LEFT JOIN PHIEU p ON p.MaPhieu = a.MaPhieu
        WHERE (p.MaPhieu IS NULL OR p.LoaiDichVu <> N'Mua hàng')
          AND EXISTS (SELECT 1 FROM PHIEUMUAHANG mh WHERE mh.MaPhieuMuaHang = a.MaPhieu)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 53003, N'Lỗi: Chỉ PHIEU loại N''Mua hàng'' mới được có bản ghi trong PHIEUMUAHANG.', 1;
    END
END
GO

--Trigger cho PHIEU (Thêm/Xóa/Sửa LoaiDichVu)
DROP TRIGGER IF EXISTS TG_PHIEU_IUD_MuaHang
GO
CREATE OR ALTER TRIGGER TG_PHIEU_IUD_MuaHang
ON PHIEU
AFTER INSERT, UPDATE, DELETE
AS
BEGIN
    SET NOCOUNT ON;

    -- Danh sách phiếu bị ảnh hưởng
    DECLARE @Affected TABLE (MaPhieu CHAR(10) PRIMARY KEY);

    INSERT INTO @Affected(MaPhieu)
    SELECT DISTINCT MaPhieu FROM inserted WHERE MaPhieu IS NOT NULL
    UNION
    SELECT DISTINCT MaPhieu FROM deleted  WHERE MaPhieu IS NOT NULL;

    IF NOT EXISTS (SELECT 1 FROM @Affected) RETURN;

    -- (1) Nếu PHIEU là 'Mua hàng' => phải có đúng 1 PHIEUMUAHANG
    IF EXISTS (
        SELECT 1
        FROM @Affected a
        JOIN PHIEU p ON p.MaPhieu = a.MaPhieu
        WHERE p.LoaiDichVu = N'Mua hàng'
          AND (SELECT COUNT(*) FROM PHIEUMUAHANG mh WHERE mh.MaPhieuMuaHang = a.MaPhieu) <> 1
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 53004, N'Lỗi: PHIEU loại N''Mua hàng'' phải có đúng 1 bản ghi tương ứng trong PHIEUMUAHANG.', 1;
    END

    -- (2) Nếu PHIEU không phải 'Mua hàng' (hoặc PHIEU bị xóa) => không được có PHIEUMUAHANG
    IF EXISTS (
        SELECT 1
        FROM @Affected a
        LEFT JOIN PHIEU p ON p.MaPhieu = a.MaPhieu
        WHERE (p.MaPhieu IS NULL OR p.LoaiDichVu <> N'Mua hàng')
          AND EXISTS (SELECT 1 FROM PHIEUMUAHANG mh WHERE mh.MaPhieuMuaHang = a.MaPhieu)
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 53005, N'Lỗi: PHIEUMUAHANG chỉ được tồn tại khi PHIEU có LoaiDichVu = N''Mua hàng''.', 1;
    END
END
GO

--==========================================================================================================================
/*TG31: Giờ mở cửa của chi nhánh phải trước giờ đóng cửa */
--==========================================================================================================================
DROP TRIGGER IF EXISTS TG_CHINHANH_CheckGioMoDong
GO
CREATE OR ALTER TRIGGER TG_CHINHANH_CheckGioMoDong
ON CHINHANH
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Kiểm tra các dòng vừa INSERT/UPDATE
    IF EXISTS (
        SELECT 1
        FROM inserted i
        WHERE i.ThoiGianMo >= i.ThoiGianDong
    )
    BEGIN
		ROLLBACK TRANSACTION;
        THROW 53001, N'Lỗi: Giờ mở cửa (ThoiGianMo) phải trước giờ đóng cửa (ThoiGianDong).', 1;
        RETURN;
    END
END
GO

--==========================================================================================================================
/*TG32: Mã khuyến mãi của khách hàng chỉ áp dụng trên hóa đơn của khách hàng đó */
--==========================================================================================================================
--Trigger trên KHUYENMAI (khi đổi MaHoaDon hoặc MaKhachHang)
DROP TRIGGER IF EXISTS TG_KHUYENMAI_CheckKhachHang_HoaDon
GO
CREATE OR ALTER TRIGGER TG_KHUYENMAI_CheckKhachHang_HoaDon
ON KHUYENMAI
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Rule: KHUYENMAI.MaKhachHang phải trùng HOADON.MaKhachHang của hóa đơn đó
    IF EXISTS (
        SELECT 1
        FROM inserted i
        JOIN HOADON h ON h.MaHoaDon = i.MaHoaDon
        WHERE h.MaKhachHang IS NULL              -- hóa đơn chưa gán khách -> không thể áp KM
           OR i.MaKhachHang <> h.MaKhachHang     -- khác khách -> sai rule
    )
    BEGIN
		ROLLBACK TRANSACTION;
        THROW 53011, N'Lỗi: Khuyến mãi chỉ được áp dụng cho hóa đơn thuộc đúng khách hàng của khuyến mãi.', 1;
        RETURN;
    END
END
GO

--Trigger trên HOADON (khi đổi MaKhachHang)
DROP TRIGGER IF EXISTS TG_HOADON_UpdateKhachHang_CheckKhuyenMai
GO
CREATE OR ALTER TRIGGER TG_HOADON_UpdateKhachHang_CheckKhuyenMai
ON HOADON
AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;

    -- Chỉ quan tâm khi MaKhachHang bị sửa
    IF NOT UPDATE(MaKhachHang)
        RETURN;

    DECLARE @Affected TABLE (MaHoaDon CHAR(10) PRIMARY KEY);

    INSERT INTO @Affected(MaHoaDon)
    SELECT DISTINCT MaHoaDon FROM inserted WHERE MaHoaDon IS NOT NULL
    UNION
    SELECT DISTINCT MaHoaDon FROM deleted  WHERE MaHoaDon IS NOT NULL;

    -- Nếu hóa đơn có khuyến mãi nhưng MaKhachHang của hóa đơn != MaKhachHang của khuyến mãi => lỗi
    IF EXISTS (
        SELECT 1
        FROM @Affected a
        JOIN HOADON h     ON h.MaHoaDon = a.MaHoaDon
        JOIN KHUYENMAI km ON km.MaHoaDon = a.MaHoaDon
        WHERE h.MaKhachHang IS NULL
           OR km.MaKhachHang <> h.MaKhachHang
    )
    BEGIN
        ROLLBACK TRANSACTION;
        THROW 53012, N'Lỗi: Không thể đổi khách hàng của hóa đơn vì hóa đơn đang gắn khuyến mãi của khách hàng khác.', 1;
    END
END
GO

