import { sql, poolPromise } from "../db.js";

// Thống kê chi nhánh
export const getBranchStats = async (req, res) => {
  try {
    const { branchId } = req.params;
    if (!branchId) return res.status(400).json({ error: "Mã chi nhánh không hợp lệ" });

    const pool = await poolPromise;

    const overviewResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_ThongKeTongQuanChiNhanh');

    const petStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_ThongKeThuCungTheoLoai');

    const memberStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_ThongKeHoiVienTheoHang');

    const vaccineStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_TonKhoVacXin');

    const productStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_TonKhoSanPham');

    const employeeStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_ThongKeNhanVien');

    const overview = overviewResult.recordset[0] || {};
    const petStats = {};
    petStatsResult.recordset.forEach(r => { petStats[r.Loai] = r; });
    const memberStats = {};
    memberStatsResult.recordset.forEach(r => { memberStats[r.Cap] = r; });

    res.json({
      overview,
      petStats,
      memberStats,
      vaccineStats: vaccineStatsResult.recordset,
      productStats: productStatsResult.recordset,
      employeeStats: employeeStatsResult.recordset
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Lỗi khi lấy thống kê chi nhánh", details: error.message });
  }
};

// Top khách hàng
export const getTopCustomers = async (req, res) => {
  try {
    const { branchId } = req.params;
    const { limit = 10 } = req.body;
    const pool = await poolPromise;

    const result = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .input('TopN', sql.Int, limit)
      .execute('SP_TopKhachHangChiTieu');

    res.json({ topCustomers: result.recordset });

  } catch (error) {
    res.status(500).json({ error: 'Lỗi khi lấy top khách hàng', details: error.message });
  }
};

// Lấy danh sách tất cả chi nhánh (cho dropdown đặt lịch)
export const getAllBranches = async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query("SELECT MaChiNhanh, TenChiNhanh, DiaChi FROM CHINHANH ORDER BY TenChiNhanh");
    res.json({ success: true, data: result.recordset });
  } catch (err) {
    console.error("❌ Lỗi lấy danh sách chi nhánh:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};
