import { sql, poolPromise } from "../db.js";

// Get Doctors by Branch
export const getDoctorsByBranch = async (req, res) => {
  try {
    const { branchId } = req.params;
    if (!branchId) return res.status(400).json({ success: false, message: "Thiếu Branch ID" });

    const pool = await poolPromise;
    const result = await pool.request()
        .input("MaChiNhanh", sql.Char(10), branchId)
        .execute("sp_GetDoctorsByBranch");
    
    res.json({ success: true, data: result.recordset });
  } catch (err) {
    console.error("❌ Link bác sĩ error:", err);
    res.status(500).json({ success: false, message: "Lỗi Server" });
  }
};

// Get Doctor Schedule
export const getDoctorSchedule = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query; // YYYY-MM-DD
    
    if (!doctorId || !date) return res.status(400).json({ success: false, message: "Thiếu thông tin bác sĩ hoặc ngày" });

    const pool = await poolPromise;
    const result = await pool.request()
        .input("MaNhanVien", sql.Char(10), doctorId)
        .input("Ngay", sql.Date, date)
        .execute("sp_GetDoctorSchedule");
    
    // Result set 0: Working Hours (1 row ideally)
    // Result set 1: Booked Slots
    
    const workingHours = result.recordsets[0][0]; // { GioBatDau, GioKetThuc }
    const bookedSlots = result.recordsets[1]; // [{ NgayGioHen }, ...]

    res.json({ 
        success: true, 
        data: {
            workingHours,
            bookedSlots: bookedSlots.map(s => s.NgayGioHen)
        }
    });

  } catch (err) {
    console.error("❌ Schedule error:", err);
    res.status(500).json({ success: false, message: "Lỗi Server" });
  }
};

export const createAppointment = async (req, res) => {
  try {
    const { maKhachHang, maChiNhanh, maThuCung, ngayGioHen, maNhanVien } = req.body;

    // Basic Validation
    if (!maKhachHang || !maChiNhanh || !maThuCung || !ngayGioHen || !maNhanVien) {
      return res.status(400).json({ success: false, message: "Vui lòng cung cấp đầy đủ thông tin (cả Bác sĩ)" });
    }

    const pool = await poolPromise;
    const result = await pool.request()
      .input("MaKhachHang", sql.Char(10), maKhachHang)
      .input("MaChiNhanh", sql.Char(10), maChiNhanh)
      .input("MaThuCung", sql.Char(10), maThuCung)
      .input("NgayGioHen", sql.DateTime, ngayGioHen)
      .input("MaNhanVien", sql.Char(10), maNhanVien)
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
        err.message.includes("đã có lịch hẹn") ||
        err.message.includes("thời gian làm việc")
    )) {
          return res.status(400).json({ success: false, message: err.message });
    }

    res.status(500).json({ success: false, message: "Lỗi server khi tạo lịch hẹn" });
  }
};
