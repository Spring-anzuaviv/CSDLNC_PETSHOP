import { sql, poolPromise } from "../db.js";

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
      .execute('SP_CN_ThongKeHoiVienTheoHang');

    const vaccineStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_TonKhoVacXin');

    const productStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_TonKhoSanPham');

      const medicineStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_TonKhoThuoc');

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
      medicineStats: medicineStatsResult.recordset,
      employeeStats: employeeStatsResult.recordset
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Lỗi khi lấy thống kê chi nhánh", details: error.message });
  }
};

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

export const updateMembershipTiers = async (req, res) => {
    try {
    const pool = await poolPromise;

    await pool.request().execute('SP_CN_CapNhatHangHoiVien');

    res.status(200).json({ 
      message: "Cập nhật hạng hội viên thành công!" 
    });
  } catch (error) {
    console.error("Lỗi khi cập nhật hạng hội viên:", error);
    res.status(500).json({ 
      error: "Lỗi khi cập nhật hạng hội viên", 
      details: error.message 
    });
  }
}
export const getBranchMembershipStats = async (req, res) => {
  try {
    const { branchId } = req.params;
    if (!branchId) return res.status(400).json({ error: "Mã chi nhánh không hợp lệ" });

    const pool = await poolPromise;

    const memberStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_CN_ThongKeHoiVienTheoHang');

    const memberStats = {};
    memberStatsResult.recordset.forEach(r => { memberStats[r.Cap] = r; });

    res.json(memberStats);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Lỗi khi lấy thống kê hội viên", details: error.message });
  }
};

export const getMembershipStats = async (req, res) => {
  try {
    const pool = await poolPromise;

    const result = await pool
      .request()
      .execute("SP_ThongKeHoiVienTheoHang");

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

    const result = await pool.request()
      .input('MucGiam', sql.Int, req.body.MucGiam)
      .input('Cap', sql.NVarChar(50), req.body.Cap)
      .execute('SP_CN_TaoPhieuGiamGia_TheoCap');

    res.json(result);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Lỗi khi tặng phiếu giảm giá", details: error.message });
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
