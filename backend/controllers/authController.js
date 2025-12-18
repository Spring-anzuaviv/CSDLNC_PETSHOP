// controllers/authController.js
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { sql, poolPromise } from "../db.js";

// ================== ĐĂNG NHẬP ==================
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu",
        field: !username ? "username" : "password",
      });
    }

    const pool = await poolPromise;

    const result = await pool
      .request()
      .input("TenDangNhap", sql.Char(10), username)
      .execute("sp_TaiKhoan_GetLoginInfo");

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Tên đăng nhập không tồn tại",
        field: "username",
      });
    }

    const dbUser = result.recordset[0];

    if (dbUser.TrangThai !== "Hoạt động") {
      return res.status(403).json({
        success: false,
        message:
          "Tài khoản của bạn đang không hoạt động. Vui lòng liên hệ quản trị viên",
        field: "account",
      });
    }

    let isPasswordValid = false;

    if (typeof dbUser.MatKhau === "string" && dbUser.MatKhau.startsWith("$2")) {
      isPasswordValid = await bcrypt.compare(password, dbUser.MatKhau);
    } else {
      isPasswordValid = password === dbUser.MatKhau;
    }

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Nhập sai mật khẩu",
        field: "password",
      });
    }

    let role = "customer";

    if (dbUser.MaNhanVien) {
      const chucVu = (dbUser.ChucVu || "").trim();
      switch (chucVu) {
        case "Bác sĩ":
          role = "veterinarian";
          break;
        case "Tiếp tân - Bán hàng":
          role = "receptionist";
          break;
        case "Quản lý":
          role = "manager";
          break;
        case "Giám đốc":
          role = "director";
          break;
        default:
          role = "unknown";
      }
    } else if (dbUser.MaKhachHang) {
      role = "customer";
    }

    const displayName = dbUser.HoTenKhachHang || dbUser.NV_HoTen || username;

    const token = jwt.sign(
      {
        username: dbUser.TenDangNhap && dbUser.TenDangNhap.trim(),
        role,
        maKhachHang: dbUser.MaKhachHang || null,
        maNhanVien: dbUser.MaNhanVien || null,
        maChiNhanh: dbUser.MaChiNhanh || null,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    const responseUser = {
      username: dbUser.TenDangNhap && dbUser.TenDangNhap.trim(),
      TenDangNhap: dbUser.TenDangNhap && dbUser.TenDangNhap.trim(),
      role,
      HoTen: displayName,
      HoTenKhachHang: dbUser.HoTenKhachHang,
      NV_HoTen: dbUser.NV_HoTen,
      MaKhachHang: dbUser.MaKhachHang,
      MaNhanVien: dbUser.MaNhanVien,
      MaChiNhanh: dbUser.MaChiNhanh,
      Email: dbUser.Email,
      SoDienThoai: dbUser.SoDienThoai,
      CCCD: dbUser.CCCD,
      GioiTinh: dbUser.GioiTinh,
      NgaySinh: dbUser.NgaySinh,
    };

    return res.json({
      success: true,
      message: "Đăng nhập thành công",
      token,
      user: responseUser,
    });
  } catch (err) {
    console.error("Lỗi đăng nhập:", err);
    res.status(500).json({
      success: false,
      message: "Lỗi server. Vui lòng thử lại sau",
    });
  }
};

// ================== LẤY THÔNG TIN USER HIỆN TẠI ==================
export const getCurrentUser = async (req, res) => {
  try {
    const pool = await poolPromise;
    const username = req.user.username;

    const result = await pool
      .request()
      .input("TenDangNhap", sql.Char(10), username)
      .execute("sp_TaiKhoan_GetLoginInfo");

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy thông tin người dùng",
      });
    }

    const user = result.recordset[0];

    res.json({
      success: true,
      user: {
        username: user.TenDangNhap,
        role: req.user.role,
        customerId: user.MaKhachHang,
        name: user.HoTenKhachHang,
        email: user.Email,
        phone: user.SoDienThoai,
        cccd: user.CCCD,
        gender: user.GioiTinh,
        birthday: user.NgaySinh,
      },
    });
  } catch (error) {
    console.error("Lỗi lấy thông tin user:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
    });
  }
};

// ================== ĐĂNG XUẤT ==================
export const logout = async (req, res) => {
  res.json({
    success: true,
    message: "Đăng xuất thành công",
  });
};
