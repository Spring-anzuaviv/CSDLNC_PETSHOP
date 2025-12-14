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