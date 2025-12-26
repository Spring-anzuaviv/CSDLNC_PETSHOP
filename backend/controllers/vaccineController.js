import { sql, poolPromise } from "../db.js";

// 1. Search Packages
export const searchPackages = async (req, res) => {
  try {
    const { search, page = 1, pageSize = 20 } = req.query;
    const pool = await poolPromise;
    const result = await pool.request()
        .input("SearchTerm", sql.NVarChar(100), search || null)
        .input("Page", sql.Int, parseInt(page))
        .input("PageSize", sql.Int, parseInt(pageSize))
        .execute("sp_SearchGoiTiem");

    const items = result.recordset;
    const total = items.length > 0 ? items[0].Total : 0;

    res.json({
        success: true,
        data: items,
        pagination: { page: parseInt(page), pageSize: parseInt(pageSize), total: total }
    });
  } catch (err) {
    console.error("❌ Search Packages Error:", err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 2. Get Package Detail
export const getPackageDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const { branchId } = req.query; // Optional: for stock check
    const pool = await poolPromise;
    
    // We need 2 result sets from SP: [PackageInfo], [VaccineList]
    // However, node-mssql execute returns recordsets array.
    
    const result = await pool.request()
        .input("MaGoiTiem", sql.Char(10), id)
        .input("MaChiNhanh", sql.Char(10), branchId || null)
        .execute("sp_GetGoiTiemDetail");

    // result.recordsets[0] = Package Info (1 row)
    // result.recordsets[1] = Vaccine List (N rows)
    
    const pkg = result.recordsets[0][0];
    const vaccines = result.recordsets[1];

    if (!pkg) return res.status(404).json({ success: false, message: "Package not found" });

    res.json({
        success: true,
        data: {
            package: pkg,
            vaccines: vaccines
        }
    });

  } catch (err) {
    console.error("❌ Get Package Detail Error:", err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

// 3. Register Package
export const registerPackage = async (req, res) => {
    try {
        const { maKhachHang, maChiNhanh, maThuCung, maNhanVien, maGoiTiem, ngayGioHen } = req.body;

        if (!maKhachHang || !maChiNhanh || !maThuCung || !maNhanVien || !maGoiTiem || !ngayGioHen) {
            return res.status(400).json({ success: false, message: "Missing required fields" });
        }

        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaKhachHang", sql.Char(10), maKhachHang)
            .input("MaChiNhanh", sql.Char(10), maChiNhanh)
            .input("MaThuCung", sql.Char(10), maThuCung)
            .input("MaNhanVien", sql.Char(10), maNhanVien)
            .input("NgayGioHen", sql.DateTime, new Date(ngayGioHen)) // Ensure JS Date
            .input("MaGoiTiem", sql.Char(10), maGoiTiem)
            .execute("sp_RegisterVaccineAppointment");

        res.json({
            success: true,
            message: "Đăng ký gói tiêm thành công!",
            data: result.recordset[0]
        });

    } catch (err) {
        console.error("❌ Register Package Error:", err);
        // Handle custom SQL errors
        if (err.number === 50000) {
             return res.status(400).json({ success: false, message: err.message });
        }
        res.status(500).json({ success: false, message: "Database Error" });
    }
};

// 4. Get Customer Registered Packages
export const getCustomerPackages = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaKhachHang", sql.Char(10), id)
            .execute("sp_GetCustomerRegisteredPackages");

        res.json({
            success: true,
            data: result.recordset
        });
    } catch (err) {
        console.error("❌ Get Customer Packages Error:", err);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
