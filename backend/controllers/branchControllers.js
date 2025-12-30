import { sql, poolPromise } from "../db.js";

export const getBranchStats = async (req, res) => {
  try {
    const { branchId } = req.params;
    if (!branchId)
      return res.status(400).json({ error: "Mã chi nhánh không hợp lệ" });

    const pool = await poolPromise;

    const overviewResult = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .execute("SP_CN_ThongKeTongQuanChiNhanh");

    const petStatsResult = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .execute("SP_CN_ThongKeThuCungTheoLoai");

    const memberStatsResult = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .execute("SP_CN_ThongKeHoiVienTheoHang");

    const vaccineStatsResult = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .execute("SP_CN_ThongKeVacXin");

    const productStatsResult = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .execute("SP_CN_ThongKeSanPham");

    const medicineStatsResult = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .execute("SP_CN_ThongKeThuoc");

    const employeeStatsResult = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .execute("SP_CN_ThongKeNhanVien");

    const overview = overviewResult.recordset[0] || {};
    const petStats = {};
    petStatsResult.recordset.forEach((r) => {
      petStats[r.Loai] = r;
    });
    const memberStats = {};
    memberStatsResult.recordset.forEach((r) => {
      memberStats[r.Cap] = r;
    });

    res.json({
      overview,
      petStats,
      memberStats,
      vaccineStats: vaccineStatsResult.recordset,
      productStats: productStatsResult.recordset,
      medicineStats: medicineStatsResult.recordset,
      employeeStats: employeeStatsResult.recordset,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({
        error: "Lỗi khi lấy thống kê chi nhánh",
        details: error.message,
      });
  }
};

export const getTopCustomers = async (req, res) => {
  try {
    const { branchId } = req.params;
    const { limit = 10 } = req.body;
    const pool = await poolPromise;

    const result = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .input("TopN", sql.Int, limit)
      .execute("SP_TopKhachHangChiTieu");

    res.json({ topCustomers: result.recordset });
  } catch (error) {
    res
      .status(500)
      .json({ error: "Lỗi khi lấy top khách hàng", details: error.message });
  }
};

export const updateMembershipTiers = async (req, res) => {
  try {
    const pool = await poolPromise;

    await pool.request().execute("SP_CapNhatHangHoiVien");

    res.status(200).json({
      message: "Cập nhật hạng hội viên thành công!",
    });
  } catch (error) {
    console.error("Lỗi khi cập nhật hạng hội viên:", error);
    res.status(500).json({
      error: "Lỗi khi cập nhật hạng hội viên",
      details: error.message,
    });
  }
};
export const getBranchMembershipStats = async (req, res) => {
  try {
    const { branchId } = req.params;
    if (!branchId)
      return res.status(400).json({ error: "Mã chi nhánh không hợp lệ" });

    const pool = await poolPromise;

    const memberStatsResult = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .execute("SP_CN_ThongKeHoiVienTheoHang");

    const memberStats = {};
    memberStatsResult.recordset.forEach((r) => {
      memberStats[r.Cap] = r;
    });

    res.json(memberStats);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "Lỗi khi lấy thống kê hội viên", details: error.message });
  }
};

export const getMembershipStats = async (req, res) => {
  try {
    const pool = await poolPromise;

    const result = await pool.request().execute("SP_ThongKeHoiVienTheoHang");

    console.log("Recordset:", result.recordset);

    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Lỗi khi lấy thống kê hội viên",
      details: error.message,
    });
  }
};

export const giftVounchers = async (req, res) => {
  try {
    // const { branchId } = req.params;
    // if (!branchId) return res.status(400).json({ error: "Mã chi nhánh không hợp lệ" });

    const pool = await poolPromise;

    const result = await pool
      .request()
      .input("MucGiam", sql.Int, req.body.MucGiam)
      .input("Cap", sql.NVarChar(50), req.body.Cap)
      .execute("SP_CN_TaoPhieuGiamGia_TheoCap_");

    res.json(result);
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ error: "Lỗi khi tặng phiếu giảm giá", details: error.message });
  }
};

// Lấy danh sách tất cả chi nhánh (đầy đủ thông tin)
export const getAllBranches = async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query(`
      SELECT 
        MaChiNhanh, 
        TenChiNhanh, 
        DiaChi, 
        SoDienThoai,
        CONVERT(VARCHAR(5), ThoiGianMo, 108) AS ThoiGianMo,
        CONVERT(VARCHAR(5), ThoiGianDong, 108) AS ThoiGianDong
      FROM CHINHANH 
      ORDER BY TenChiNhanh
    `);
    res.json({ success: true, data: result.recordset });
  } catch (err) {
    console.error("❌ Lỗi lấy danh sách chi nhánh:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

export const getBranchEmployeesList = async (req, res) => {
  try {
    const pool = await poolPromise;
    const branchId = req.params.branchId;
    const branchparam = !branchId || branchId === "all" ? null : branchId;
    const result = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .execute("SP_CN_ThongKeNhanVien");

    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi lấy danh sách nhân viên" });
  }
};

// Thêm nhân viên vào chi nhánh
export const addEmployeeToBranch = async (req, res) => {
  try {
    const pool = await poolPromise;
    await pool
      .request()
      .input("HoTen", sql.NVarChar(100), req.body.HoTen)
      .input("NgaySinh", sql.Date, req.body.NgaySinh)
      .input("GioiTinh", sql.NVarChar(10), req.body.GioiTinh)
      .input("ChucVu", sql.NVarChar(50), req.body.ChucVu)
      .input("LuongCoBan", sql.Money, req.body.LuongCoBan)
      .input("MaChiNhanh", sql.Char(10), req.body.MaChiNhanh)
      .execute("SP_CN_ThemNhanVien");

    res.status(201).json({ message: "Thêm nhân viên thành công" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi thêm nhân viên" });
  }
};

// Thống kê số lượng nhân viên
export const getEmployeeStats = async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), req.params.branchId)
      .execute("SP_CN_ThongKeSoLuongNhanVien");

    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi lấy thống kê nhân viên" });
  }
};

// Doanh thu theo dịch vụ (theo tháng + năm)
export const getBranchRevenueByService = async (req, res) => {
  try {
    const { month, year } = req.query;
    const branchId = req.params.branchId;
    const branchParam = !branchId || branchId === "all" ? null : branchId;
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeDoanhThuTheoDichVu");

    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi lấy doanh thu theo dịch vụ" });
  }
};

// Doanh thu 6 tháng gần nhất
export const getBranchRevenue6Months = async (req, res) => {
  try {
    const pool = await poolPromise;
    const { branchId } = req.params;
    const branchParam = !branchId || branchId === "all" ? null : branchId;
    const result = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .execute("SP_CN_ThongKeDoanhThu6ThangGanNhat");

    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi lấy doanh thu 6 tháng gần nhất" });
  }
};

// Tổng quan doanh thu theo tháng
export const getBranchRevenueSummary = async (req, res) => {
  try {
    const { month, year } = req.query;

    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), req.params.branchId)
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeDoanhThuThang");

    res.json(result.recordset[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi lấy tổng quan doanh thu" });
  }
};

/////////////////////////////////////////
export const findEmployees = async (req, res) => {
  try {
    const { branchId } = req.params;
    const branchParam = !branchId || branchId === "all" ? null : branchId;
    const { name } = req.query;
    const pool = await poolPromise;

    const result = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .input("HoTen", sql.NVarChar(50), name || null)
      .execute("SP_CN_TimKiemNhanVien");
    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi tìm kiếm nhân viên" });
  }
};

export const findMedicines = async (req, res) => {
  try {
    const { name } = req.query;
    const { branchId } = req.params;
    const branchParam = !branchId || branchId === "all" ? null : branchId;
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("TenThuoc", sql.NVarChar(70), name || null)
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .execute("SP_CN_TimKiemThuoc");
    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi tìm kiếm thuốc" });
  }
};

export const findVaccines = async (req, res) => {
  try {
    const { name } = req.query;
    const { branchId } = req.params;
    const branchParam = !branchId || branchId === "all" ? null : branchId;
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("TenVacXin", sql.NVarChar(100), name || null)
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .execute("SP_CN_TimKiemVacXin");
    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi tìm kiếm vắc xin" });
  }
};

export const findProducts = async (req, res) => {
  try {
    const { branchId } = req.params;
    const branchParam = !branchId || branchId === "all" ? null : branchId;
    const { name } = req.query;
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .input("TenSanPham", sql.NVarChar(100), name || null)
      .execute("SP_CN_TimKiemSanPham");
    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi tìm kiếm sản phẩm" });
  }
};

export const getBranchDoctorRevenueStats = async (req, res) => {
  try {
    const { branchId } = req.params;
    const branchParam = !branchId || branchId === "all" ? null : branchId;
    const { month, year } = req.query;
    const pool = await poolPromise;
    const tiemPhongResult = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeTiemPhongBacSi");
    const khamBenhResult = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeKhamBenhBacSi");
    res.json({
      tiemPhongStats: tiemPhongResult.recordset,
      khamBenhStats: khamBenhResult.recordset,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi lấy thống kê doanh thu bác sĩ" });
  }
};

export const getBranchProductRevenueStats = async (req, res) => {
  try {
    const { branchId } = req.params;

    const branchParam = !branchId || branchId === "all" ? null : branchId;
    const { month, year } = req.query;
    const pool = await poolPromise;
    const productResult = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeDoanhThuSanPham");
    const medicineResult = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeDoanhThuThuoc");
    const vaccineResult = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeDoanhThuVacXin");
    res.json({
      productStats: productResult.recordset,
      medicineStats: medicineResult.recordset,
      vaccineStats: vaccineResult.recordset,
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Lỗi khi lấy thống kê doanh thu sản phẩm" });
  }
};

export const getBranchVaccinatedPets = async (req, res) => {
  try {
    const { branchId } = req.params;

    const { month, year } = req.query;
    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_DanhSachThuCungTiem");
    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi lấy danh sách thú cưng đã tiêm" });
  }
};

export const getBranchInventoryStats = async (req, res) => {
  try {
    const { branchId } = req.params;
    const branchParam = !branchId || branchId === "all" ? null : branchId;

    const pool = await poolPromise;

    // Thống kê thuốc
    const medicineResult = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .execute("SP_CN_ThongKeThuoc");

    // Thống kê sản phẩm
    const productResult = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .execute("SP_CN_ThongKeSanPham");

    // Thống kê vắc xin
    const vaccineResult = await pool
      .request()
      .input(
        "MaChiNhanh",
        sql.Char(10),
        !branchId || branchId === "all" ? null : branchId
      )
      .execute("SP_CN_ThongKeVacXin");

    res.json({
      medicines: medicineResult.recordset,
      products: productResult.recordset,
      vaccines: vaccineResult.recordset,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Lỗi khi lấy thống kê kho",
      details: error.message,
    });
  }
};
export const createPrescription = async (req, res) => {
  try {
    const { branchId } = req.params;
    // 1. Nhận thêm tongTienThuoc từ Frontend
    const { maPhieuKham, ngayLap, GhiChu, danhSachThuoc, tongTienThuoc } =
      req.body;

    // Validate dữ liệu cơ bản
    if (
      !maPhieuKham ||
      !danhSachThuoc ||
      !Array.isArray(danhSachThuoc) ||
      danhSachThuoc.length === 0
    ) {
      return res
        .status(400)
        .json({
          error:
            "Dữ liệu không hợp lệ. Cần có mã phiếu khám và danh sách thuốc.",
        });
    }

    const pool = await poolPromise;

    // Chuyển mảng thuốc thành chuỗi JSON
    const jsonThuoc = JSON.stringify(danhSachThuoc);

    await pool
      .request()
      .input("MaPhieuKham", sql.Char(10), maPhieuKham)
      .input("NgayLap", sql.Date, ngayLap || new Date())
      .input("GhiChu", sql.NText, GhiChu || "")
      .input("MaChiNhanh", sql.Char(10), branchId)
      .input("DanhSachThuoc", sql.NVarChar(sql.MAX), jsonThuoc)

      // 👇👇👇 BỔ SUNG DÒNG NÀY ĐỂ HẾT LỖI 👇👇👇
      .input("TongTienThuoc", sql.Decimal(18, 0), tongTienThuoc)

      .execute("SP_BacSi_TaoToaThuoc");

    res.json({ message: "Tạo toa thuốc thành công!" });
  } catch (error) {
    console.error("Lỗi tạo toa thuốc:", error);

    // Xử lý thông báo lỗi thân thiện hơn
    let message = error.message;
    if (message.includes("Phiếu khám này ĐÃ CÓ toa thuốc")) {
      return res.status(400).json({ error: "Phiếu này đã có toa thuốc rồi." });
    }

    res.status(500).json({ error: "Lỗi khi tạo toa thuốc", details: message });
  }
};

export const searchVaccinationRecords = async (req, res) => {
  try {
    const { keyword } = req.query;
    const pool = await poolPromise;

    const result = await pool
      .request()
      .input("Keyword", sql.NVarChar(100), keyword || "")
      .execute("sp_TimKiemPhieuTiem"); // Gọi procedure vừa sửa

    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi tìm kiếm phiếu tiêm" });
  }
};
