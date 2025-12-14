-- stored procedure sửa lỗi trùng CCCD/Email/SĐT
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
