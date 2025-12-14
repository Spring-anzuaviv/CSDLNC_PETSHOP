// controllers/authController.js
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { sql, poolPromise } = require("../db");

// ================== ĐĂNG NHẬP ==================
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // 1. Validate input
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu",
        field: !username ? "username" : "password",
      });
    }

    const pool = await poolPromise;

    // 2. Gọi SP trả thông tin KH + NV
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

    // user lấy từ DB
    const dbUser = result.recordset[0];

    // 3. Kiểm tra trạng thái tài khoản
    if (dbUser.TrangThai !== "Hoạt động") {
      return res.status(403).json({
        success: false,
        message:
          "Tài khoản của bạn đang không hoạt động. Vui lòng liên hệ quản trị viên",
        field: "account",
      });
    }

    // 4. So sánh mật khẩu
    let isPasswordValid = false;

    if (typeof dbUser.MatKhau === "string" && dbUser.MatKhau.startsWith("$2")) {
      // MatKhau là bcrypt hash
      isPasswordValid = await bcrypt.compare(password, dbUser.MatKhau);
    } else {
      // Tạm cho phép so sánh plaintext để test (sau này nên bỏ)
      isPasswordValid = password === dbUser.MatKhau;
    }

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Nhập sai mật khẩu",
        field: "password",
      });
    }

    // 5. Xác định ROLE dựa trên KHACHHANG / NHANVIEN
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

    // 6. Tạo token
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

    // 7. Chuẩn hoá user trả về FE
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

// ================== ĐĂNG KÝ ==================
// exports.register = async (req, res) => {
//   try {
//     // LƯU Ý: cần FE gửi đủ các field này
//     const {
//       username,
//       password,
//       email,
//       hoTen, // họ tên khách hàng
//       soDienThoai,
//       cccd,
//       gioiTinh, // 'Nam' hoặc 'Nữ'
//       ngaySinh, // dạng 'YYYY-MM-DD'
//     } = req.body;

//     // 1. Validate input cơ bản
//     if (
//       !username ||
//       !password ||
//       !email ||
//       !hoTen ||
//       !soDienThoai ||
//       !cccd ||
//       !gioiTinh ||
//       !ngaySinh
//     ) {
//       return res.status(400).json({
//         success: false,
//         message: "Vui lòng điền đầy đủ thông tin bắt buộc",
//         requiredFields: [
//           "username",
//           "password",
//           "email",
//           "hoTen",
//           "soDienThoai",
//           "cccd",
//           "gioiTinh",
//           "ngaySinh",
//         ],
//       });
//     }

//     // 2. Validate email format
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
//     if (!emailRegex.test(email)) {
//       return res.status(400).json({
//         success: false,
//         message: "Email không hợp lệ",
//         field: "email",
//       });
//     }

//     // 3. Validate password strength
//     if (password.length < 6) {
//       return res.status(400).json({
//         success: false,
//         message: "Mật khẩu phải có ít nhất 6 ký tự",
//         field: "password",
//       });
//     }

//     const pool = await poolPromise;

//     // 4. Hash mật khẩu
//     const hashedPassword = await bcrypt.hash(password, 10);

//     // 5. Gọi stored procedure sp_RegisterCustomer
//     //    SP đã tự kiểm tra trùng username, email, sđt, cccd, tự sinh MaKhachHang & dùng TRANSACTION
//     try {
//       await pool
//         .request()
//         .input("TenDangNhap", sql.Char(10), username)
//         .input("MatKhau", sql.VarChar(255), hashedPassword)
//         .input("HoTenKhachHang", sql.NVarChar(50), hoTen)
//         .input("SoDienThoai", sql.Char(10), soDienThoai)
//         .input("Email", sql.VarChar(50), email)
//         .input("CCCD", sql.Char(12), cccd)
//         .input("GioiTinh", sql.NVarChar(3), gioiTinh)
//         .input("NgaySinh", sql.Date, ngaySinh)
//         .execute("sp_RegisterCustomer");

//       // Nếu không lỗi → đăng ký thành công
//       res.status(201).json({
//         success: true,
//         message: "Đăng ký thành công! Vui lòng đăng nhập.",
//       });
//     } catch (err) {
//       // Nếu SP RAISERROR, mssql sẽ ném lỗi vào đây
//       console.error("❌ Lỗi từ SP sp_RegisterCustomer:", err);

//       // Có thể parse message cho đẹp hơn, tạm thời trả lại luôn err.message
//       return res.status(400).json({
//         success: false,
//         message: err.message || "Đăng ký thất bại (lỗi từ stored procedure).",
//       });
//     }
//   } catch (error) {
//     console.error("❌ Lỗi đăng ký:", error);
//     res.status(500).json({
//       success: false,
//       message: "Lỗi server. Vui lòng thử lại sau",
//       error: process.env.NODE_ENV === "development" ? error.message : undefined,
//     });
//   }
// };

// ================== LẤY THÔNG TIN USER HIỆN TẠI ==================
exports.getCurrentUser = async (req, res) => {
  try {
    const pool = await poolPromise;

    // req.user được set từ middleware auth (decode JWT)
    const username = req.user.username;

    // Tái sử dụng luôn SP login để lấy thông tin KH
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
        role: req.user.role, // lấy từ JWT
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
    console.error("❌ Lỗi lấy thông tin user:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server",
    });
  }
};

// ================== ĐĂNG XUẤT ==================
exports.logout = async (req, res) => {
  // Với JWT, đăng xuất chỉ cần client xóa token
  res.json({
    success: true,
    message: "Đăng xuất thành công",
  });
};
