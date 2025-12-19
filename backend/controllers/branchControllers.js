import { sql, poolPromise } from "../db.js";

export const getBranchStats = async (req, res) => {
  try {
    const { branchId } = req.params;
    if (!branchId) return res.status(400).json({ error: "Mã chi nhánh không hợp lệ" });

    const pool = await poolPromise;

    const overviewResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_CN_ThongKeTongQuanChiNhanh');

    const petStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_ThongKeThuCungTheoLoai');

    const memberStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_CN_ThongKeHoiVienTheoHang');

    const vaccineStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_CN_ThongKeVacXin');

    const productStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_CN_ThongKeSanPham');

      const medicineStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_CN_ThongKeThuoc');

    const employeeStatsResult = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_CN_ThongKeNhanVien');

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

export const getBranchEmployeesList = async (req, res) => {
  try {
    const pool = await poolPromise
    const result = await pool.request()
      .input("MaChiNhanh", sql.Char(10), req.params.branchId)
      .execute("SP_CN_ThongKeNhanVien")

    res.json(result.recordset)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Lỗi khi lấy danh sách nhân viên" })
  }
}

// Thêm nhân viên vào chi nhánh
export const addEmployeeToBranch = async (req, res) => {
  try {
    const pool = await poolPromise
    await pool.request()
      .input("HoTen", sql.NVarChar(100), req.body.HoTen)
      .input("NgaySinh", sql.Date, req.body.NgaySinh)
      .input("GioiTinh", sql.NVarChar(10), req.body.GioiTinh)
      .input("ChucVu", sql.NVarChar(50), req.body.ChucVu)
      .input("LuongCoBan", sql.Money, req.body.LuongCoBan)
      .input("MaChiNhanh", sql.Char(10), req.body.MaChiNhanh)
      .execute("SP_CN_ThemNhanVien")

    res.status(201).json({ message: "Thêm nhân viên thành công" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Lỗi khi thêm nhân viên" })
  }
}

// Thống kê số lượng nhân viên
export const getEmployeeStats = async (req, res) => {
  try {
    const pool = await poolPromise
    const result = await pool.request()
      .input("MaChiNhanh", sql.Char(10), req.params.branchId)
      .execute("SP_CN_ThongKeSoLuongNhanVien")

    res.json(result.recordset)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Lỗi khi lấy thống kê nhân viên" })
  }
}

// Doanh thu theo dịch vụ (theo tháng + năm)
export const getBranchRevenueByService = async (req, res) => {
  try {
    const { month, year } = req.query

    const pool = await poolPromise
    const result = await pool.request()
      .input("MaChiNhanh", sql.Char(10), req.params.branchId)
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeDoanhThuTheoDichVu")

    res.json(result.recordset)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Lỗi khi lấy doanh thu theo dịch vụ" })
  }
}

// Doanh thu 6 tháng gần nhất
export const getBranchRevenue6Months = async (req, res) => {
  try {
    const pool = await poolPromise
    const result = await pool.request()
      .input("MaChiNhanh", sql.Char(10), req.params.branchId)
      .execute("SP_CN_ThongKeDoanhThu6ThangGanNhat")

    res.json(result.recordset)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Lỗi khi lấy doanh thu 6 tháng gần nhất" })
  }
}

// Tổng quan doanh thu theo tháng
export const getBranchRevenueSummary = async (req, res) => {
  try {
    const { month, year } = req.query

    const pool = await poolPromise
    const result = await pool.request()
      .input("MaChiNhanh", sql.Char(10), req.params.branchId)
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeDoanhThuThang")

    res.json(result.recordset[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: "Lỗi khi lấy tổng quan doanh thu" })
  }
}
/*CREATE OR ALTER PROCEDURE SP_CN_TimKiemThuoc
    @TenThuoc NVARCHAR(70) = NULL
AS
BEGIN
    SELECT MaThuoc, TenThuoc, ThanhPhan, ChiDinh, ChongChiDinh, TacDungPhu, GiaThuoc
    FROM THUOC
    WHERE @TenThuoc IS NULL OR TenThuoc LIKE N'%' + @TenThuoc + N'%'
    ORDER BY TenThuoc
END
GO

CREATE OR ALTER PROCEDURE SP_CN_TimKiemVacXin
    @TenVacXin NVARCHAR(100) = NULL
AS
BEGIN
    SELECT MaVacXin, TenVacXin, NgaySanXuat, GhiChu, GiaBanVacXin
    FROM VACXIN
    WHERE @TenVacXin IS NULL OR TenVacXin LIKE N'%' + @TenVacXin + N'%'
    ORDER BY TenVacXin
END
GO

CREATE OR ALTER PROCEDURE SP_CN_TimKiemSanPham
    @TenSanPham NVARCHAR(100) = NULL,
	@MaChiNhanh char(10)
AS
BEGIN
    SELECT MaSanPham, TenHang, PhanLoaiHang, GiaBan, MoTa
    FROM SANPHAM
    WHERE @TenSanPham IS NULL OR TenHang LIKE N'%' + @TenSanPham + N'%'
	
    ORDER BY TenHang
END
GO

CREATE OR ALTER PROCEDURE SP_CN_TimKiemNhanVien
    @HoTen NVARCHAR(50) = NULL, 
	@MaChiNhanh CHAR(10)
AS
BEGIN
    SELECT 
        nv.MaNhanVien,
        nv.HoTen,
        nv.NgaySinh,
        nv.GioiTinh,
        nv.NgayVaoLam,
        nv.ChucVu,
        nv.LuongCoBan
    FROM NHANVIEN nv
    WHERE @HoTen IS NULL OR nv.HoTen LIKE N'%' + @HoTen + N'%' and nv.MaChiNhanh = @MaChiNhanh
    ORDER BY nv.HoTen
END
GO */
export const findEmployees = async (req, res) => {
  try {
    const { branchId } = req.params;
    const { name } = req.query;
    const pool = await poolPromise;

    const result = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .input('HoTen', sql.NVarChar(50), name || null)
      .execute('SP_CN_TimKiemNhanVien');  
    res.json(result.recordset);
  } catch (error) { 
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi tìm kiếm nhân viên' });
  }
};

export const findMedicines = async (req, res) => {
  try {
    const { name } = req.query;
    const { branchId } = req.params;
    const pool = await poolPromise;
    const result = await pool.request()
      .input('TenThuoc', sql.NVarChar(70), name || null)
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_CN_TimKiemThuoc');
    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi tìm kiếm thuốc' });
  }     

};  

export const findVaccines = async (req, res) => {
  try {
    const { name } = req.query;
    const { branchId } = req.params;
    const pool = await poolPromise;
    const result = await pool.request()
      .input('TenVacXin', sql.NVarChar(100), name || null)
      .input('MaChiNhanh', sql.Char(10), branchId)
      .execute('SP_CN_TimKiemVacXin');
    res.json(result.recordset);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi tìm kiếm vắc xin' });
  }   
};

export const findProducts = async (req, res) => {
  try {
    const { branchId } = req.params;
    const { name } = req.query;
    const pool = await poolPromise;
    const result = await pool.request()
      .input('MaChiNhanh', sql.Char(10), branchId)
      .input('TenSanPham', sql.NVarChar(100), name || null)
      .execute('SP_CN_TimKiemSanPham');
    res.json(result.recordset);
  }
  catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi tìm kiếm sản phẩm' });
  }
};

/*CREATE OR ALTER PROCEDURE SP_CN_ThongKeTiemPhongBacSi
    @MaChiNhanh CHAR(10),
    @Thang INT,
    @Nam INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        NV.MaNhanVien AS MaBacSi,
        NV.HoTen AS HoTenBacSi,
        COUNT(DISTINCT PT.MaPhieuTiemPhong) AS SoLuotTiem,
        SUM(PT.TongTienTiem) AS DoanhThu
    FROM PHIEUTIEMPHONG PT
    JOIN PHIEU P ON PT.MaPhieuTiemPhong = P.MaPhieu
    JOIN NHANVIEN NV ON P.MaNhanVienBacSi = NV.MaNhanVien
    WHERE P.MaChiNhanh = @MaChiNhanh
      AND P.LoaiDichVu = N'Tiêm phòng'
      AND MONTH(P.NgayLap) = @Thang
      AND YEAR(P.NgayLap) = @Nam
    GROUP BY NV.MaNhanVien, NV.HoTen
    ORDER BY DoanhThu DESC;
END
GO

CREATE OR ALTER PROCEDURE SP_CN_ThongKeKhamBenhBacSi
    @MaChiNhanh CHAR(10),
    @Thang INT,
    @Nam INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        NV.MaNhanVien AS MaBacSi,
        NV.HoTen AS HoTenBacSi,
        COUNT(DISTINCT P.MaPhieu) AS SoLuotKham,
        SUM(P.TongTienDichVu) AS DoanhThu
    FROM PHIEU P
    JOIN NHANVIEN NV ON P.MaNhanVienBacSi = NV.MaNhanVien
    WHERE P.MaChiNhanh = @MaChiNhanh
      AND P.LoaiDichVu = N'Khám bệnh'
      AND MONTH(P.NgayLap) = @Thang
      AND YEAR(P.NgayLap) = @Nam
    GROUP BY NV.MaNhanVien, NV.HoTen
    ORDER BY DoanhThu DESC;
END
GO


CREATE OR ALTER PROCEDURE SP_CN_ThongKeSanPham
    @MaChiNhanh CHAR(10),
    @Thang INT,
    @Nam INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        SP.MaSanPham,
        SP.TenHang,
        SUM(PMHSP.SoLuongMua) AS SoLuongBan,
        SUM(PMH.TongTienSanPham) AS DoanhThu
    FROM PHIEUMUAHANG_SANPHAM PMHSP
    JOIN PHIEUMUAHANG PMH ON PMHSP.MaPhieuMuaHang = PMH.MaPhieuMuaHang
    JOIN PHIEU P ON PMH.MaPhieuMuaHang = P.MaPhieu
    JOIN SANPHAM SP ON PMHSP.MaSanPham = SP.MaSanPham
    WHERE P.MaChiNhanh = @MaChiNhanh
      AND P.LoaiDichVu = N'Mua hàng'
      AND MONTH(P.NgayLap) = @Thang
      AND YEAR(P.NgayLap) = @Nam
    GROUP BY SP.MaSanPham, SP.TenHang
    ORDER BY DoanhThu DESC;
END
GO

CREATE OR ALTER PROCEDURE SP_CN_ThongKeThuoc
    @MaChiNhanh CHAR(10),
    @Thang INT,
    @Nam INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        T.MaThuoc,
        T.TenThuoc,
        SUM(CT.SoLuongThuocMua) AS SoLuongBan,
        SUM(CT.SoLuongThuocMua * T.GiaThuoc) AS DoanhThu
    FROM CHITIETTOATHUOC CT
    JOIN TOATHUOC TT ON CT.MaToaThuoc = TT.MaToaThuoc
    JOIN PHIEUKHAMBENH PK ON TT.MaPhieuKham = PK.MaPhieuKham
    JOIN PHIEU P ON PK.MaPhieuKham = P.MaPhieu
    JOIN THUOC T ON CT.MaThuoc = T.MaThuoc
    WHERE P.MaChiNhanh = @MaChiNhanh
      AND P.LoaiDichVu = N'Khám bệnh'
      AND MONTH(P.NgayLap) = @Thang
      AND YEAR(P.NgayLap) = @Nam
    GROUP BY T.MaThuoc, T.TenThuoc
    ORDER BY DoanhThu DESC;
END
GO


CREATE OR ALTER PROCEDURE SP_CN_ThongKeVacXin
    @MaChiNhanh CHAR(10),
    @Thang INT,
    @Nam INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT 
        VX.MaVacXin,
        VX.TenVacXin,
        COUNT(CT.MaVacXin) AS SoLanTiem,            -- số lần đã sử dụng
        COUNT(CT.MaVacXin) * VX.GiaBanVacXin AS DoanhThu  -- doanh thu = số lần * giá 1 liều
    FROM CHITIETPHIEUTIEM CT
    JOIN PHIEUTIEMPHONG PT ON CT.MaPhieuTiemPhong = PT.MaPhieuTiemPhong
    JOIN PHIEU P ON PT.MaPhieuTiemPhong = P.MaPhieu
    JOIN VACXIN VX ON CT.MaVacXin = VX.MaVacXin
    WHERE P.MaChiNhanh = @MaChiNhanh
      AND P.LoaiDichVu = N'Tiêm phòng'
      AND MONTH(P.NgayLap) = @Thang
      AND YEAR(P.NgayLap) = @Nam
    GROUP BY VX.MaVacXin, VX.TenVacXin, VX.GiaBanVacXin
    ORDER BY DoanhThu DESC;
END
GO

 */
export const getBranchDoctorRevenueStats = async (req, res) => {
  try {
    const { branchId } = req.params;
    const { month, year } = req.query;
    const pool = await poolPromise;
    const tiemPhongResult = await pool.request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .input("Thang", sql.Int, Number(month)) 
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeTiemPhongBacSi");
    const khamBenhResult = await pool.request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeKhamBenhBacSi");
    res.json({
      tiemPhongStats: tiemPhongResult.recordset,
      khamBenhStats: khamBenhResult.recordset
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi lấy thống kê doanh thu bác sĩ" });
  } 
};

export const getBranchProductRevenueStats = async (req, res) => {
  try {
    const { branchId } = req.params;
    const { month, year } = req.query;
    const pool = await poolPromise;
    const productResult = await pool.request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeDoanhThuSanPham");
    const medicineResult = await pool.request()
      .input("MaChiNhanh", sql.Char(10), branchId)  
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeDoanhThuThuoc");
    const vaccineResult = await pool.request()
      .input("MaChiNhanh", sql.Char(10), branchId)
      .input("Thang", sql.Int, Number(month))
      .input("Nam", sql.Int, Number(year))
      .execute("SP_CN_ThongKeDoanhThuVacXin");
    res.json({
      productStats: productResult.recordset,
      medicineStats: medicineResult.recordset,
      vaccineStats: vaccineResult.recordset
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Lỗi khi lấy thống kê doanh thu sản phẩm" });
  }
};

/*CREATE OR ALTER PROCEDURE SP_CN_DanhSachThuCungTiem
    @MaChiNhanh CHAR(10),
    @Thang INT,
    @Nam INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT DISTINCT 
        TC.MaThuCung,
        TC.TenThuCung,
        TC.Loai,
        TC.Giong,
        TC.NgaySinh,
        TC.GioiTinh,
        PT.NgayGioHen AS NgayTiem,
        GX.TenGoi AS GoiTiem
    FROM PHIEUTIEMPHONG PTP
    INNER JOIN PHIEU P ON PTP.MaPhieuTiemPhong = P.MaPhieu
    INNER JOIN LICHHEN PT ON PT.MaLichHen = P.MaLichHen
    INNER JOIN THUCUNG TC ON TC.MaThuCung = PTP.MaThuCung
    INNER JOIN GOITIEMPHONG GX ON GX.MaGoiTiem = PTP.MaGoiTiem
    WHERE P.MaChiNhanh = @MaChiNhanh
      AND MONTH(P.NgayLap) = @Thang
      AND YEAR(P.NgayLap) = @Nam
    ORDER BY TC.TenThuCung;
END
GO */
export const getBranchVaccinatedPets = async (req, res) => {
  try {
    const { branchId } = req.params;
    const { month, year } = req.query;
    const pool = await poolPromise;
    const result = await pool.request()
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