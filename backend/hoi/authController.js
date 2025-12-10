// controllers/authController.js
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { sql, poolPromise } = require("../db");

// ================== ĐĂNG NHẬP ==================
exports.login = async (req, res) => {
  try {
    console.log("🚀 req.body =", req.body);
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({
        success: false,
        message:
          "Request body không hợp lệ. Hãy gửi JSON { username, password }",
      });
    }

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

    const user = result.recordset[0];

    // 3. Kiểm tra trạng thái tài khoản
    if (user.TrangThai !== "Hoạt động") {
      return res.status(403).json({
        success: false,
        message:
          "Tài khoản của bạn đang không hoạt động. Vui lòng liên hệ quản trị viên",
        field: "account",
      });
    }

    // 4. So sánh mật khẩu (MatKhau trong DB phải là HASH BCRYPT)
    const isPasswordValid = await bcrypt.compare(password, user.MatKhau);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Nhập sai mật khẩu",
        field: "password",
      });
    }

    // 5. Xác định ROLE dựa trên dữ liệu từ KHACHHANG / NHANVIEN
    const isCustomer = !!user.MaKhachHang; // có MaKhachHang => là khách
    const isEmployee = !!user.MaNhanVien; // có MaNhanVien  => là nhân viên

    let role = "customer"; // default

    if (isEmployee) {
      // Map ChucVu trong DB -> role trong hệ thống FE/BE
      const roleMapByChucVu = {
        "Bác sĩ": "veterinarian",
        "Tiếp tân - Bán hàng": "staff",

        // ⚠️ SAU NÀY MỞ RỘNG:
        // "Quản lý": "manager",
        // "Giám đốc": "director",
        // ...
      };

      role = roleMapByChucVu[user.ChucVu] || "staff";
    } else if (isCustomer) {
      role = "customer";
    }

    // 6. Tạo JWT token
    const tokenPayload = {
      username: user.TenDangNhap,
      role,
      customerId: user.MaKhachHang || null,
      employeeId: user.MaNhanVien || null,
      branchId: user.MaChiNhanh || null, // chi nhánh nhân viên, KH thì null
    };

    const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, {
      expiresIn: "24h",
    });

    // 7. Chuẩn hóa thông tin user trả về FE
    res.json({
      success: true,
      message: "Đăng nhập thành công!",
      token,
      user: {
        username: user.TenDangNhap,
        role,
        customerId: user.MaKhachHang || null,
        employeeId: user.MaNhanVien || null,
        branchId: user.MaChiNhanh || null,

        // Tên hiển thị: ưu tiên tên KH, nếu không có thì lấy tên NV
        name: user.HoTenKhachHang || user.NV_HoTen || user.HoTenHienThi,
        email: user.Email || null,
        phone: user.SoDienThoai || null,

        // Bạn có thể trả thêm nếu muốn
        cccd: user.CCCD || null,
        gioiTinhKhach: user.KH_GioiTinh || null,
        gioiTinhNhanVien: user.NV_GioiTinh || null,
      },
    });

    console.log(`✅ User ${username} đã đăng nhập với role: ${role}`);
  } catch (error) {
    console.error("❌ Lỗi đăng nhập:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server. Vui lòng thử lại sau",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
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
