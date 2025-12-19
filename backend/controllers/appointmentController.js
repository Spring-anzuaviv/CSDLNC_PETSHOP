import { sql, poolPromise } from "../db.js";

export const createAppointment = async (req, res) => {
  try {
    const { maKhachHang, maChiNhanh, maThuCung, ngayGioHen, maNhanVien } = req.body;

    // Basic Validation
    if (!maKhachHang || !maChiNhanh || !maThuCung || !ngayGioHen) {
      return res.status(400).json({ success: false, message: "Vui lòng cung cấp đầy đủ thông tin" });
    }

    const pool = await poolPromise;
    const result = await pool.request()
      .input("MaKhachHang", sql.Char(10), maKhachHang)
      .input("MaChiNhanh", sql.Char(10), maChiNhanh)
      .input("MaThuCung", sql.Char(10), maThuCung)
      .input("NgayGioHen", sql.DateTime, ngayGioHen)
      .input("MaNhanVien", sql.Char(10), maNhanVien || null)
      .execute("sp_CreateAppointment");

    res.status(201).json({
      success: true,
      data: result.recordset[0],
      message: "Đặt lịch thành công"
    });

  } catch (err) {
    console.error("❌ Lỗi tạo lịch hẹn:", err);
    if (err.message && (
        err.message.includes("Không tồn tại") || 
        err.message.includes("không thuộc") || 
        err.message.includes("quá khứ") || 
        err.message.includes("trùng lịch") ||
        err.message.includes("thời gian làm việc")
    )) {
          return res.status(400).json({ success: false, message: err.message });
    }

    res.status(500).json({ success: false, message: "Lỗi server khi tạo lịch hẹn" });
  }
};
