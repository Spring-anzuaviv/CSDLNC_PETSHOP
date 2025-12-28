import { sql, poolPromise } from "../db.js";

// ================== QUẢN LÝ THÚ CƯNG & BỆNH ÁN ==================

// 1. Tìm kiếm thú cưng (Cho màn hình "Hồ sơ bệnh án")
// SP: sp_TimKiemThuCung
export const searchPets = async (req, res) => {
    try {
        const { keyword } = req.query; // Lấy từ ?keyword=...
        const pool = await poolPromise;

        const result = await pool.request()
            .input("Keyword", sql.NVarChar(100), keyword || "")
            .execute("sp_TimKiemThuCung");

        res.json({
            success: true,
            data: result.recordset,
        });
    } catch (err) {
        console.error("❌ Lỗi tìm thú cưng:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// 2. Lấy lịch sử khám bệnh của thú cưng
// SP: sp_LayLichSuKhamCuaThuCung
export const getPetHistory = async (req, res) => {
    try {
        const { id } = req.params; // MaThuCung
        if (!id) return res.status(400).json({ success: false, message: "Thiếu mã thú cưng" });

        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaThuCung", sql.Char(10), id)
            .execute("sp_LayLichSuKhamCuaThuCung");

        res.json({
            success: true,
            data: result.recordset,
        });
    } catch (err) {
        console.error("❌ Lỗi lấy lịch sử khám:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// ================== QUẢN LÝ PHIẾU KHÁM BỆNH ==================

// 3. Tìm kiếm phiếu khám (Cho màn hình danh sách phiếu khám)
// SP: sp_TimKiemPhieuKham
export const searchExamRecords = async (req, res) => {
    try {
        const { keyword } = req.query;
        const pool = await poolPromise;

        const result = await pool.request()
            .input("Keyword", sql.NVarChar(100), keyword || "")
            .execute("sp_TimKiemPhieuKham");

        res.json({
            success: true,
            data: result.recordset,
        });
    } catch (err) {
        console.error("❌ Lỗi tìm phiếu khám:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// 4. Lấy chi tiết 1 phiếu khám (Để đổ dữ liệu vào form Cập nhật)
// SP: sp_LayChiTietPhieuKham
export const getExamRecordDetail = async (req, res) => {
    try {
        const { id } = req.params; // MaPhieuKham
        const pool = await poolPromise;

        const result = await pool.request()
            .input("MaPhieuKham", sql.Char(10), id)
            .execute("sp_LayChiTietPhieuKham");

        if (result.recordset.length === 0) {
            return res.status(404).json({ success: false, message: "Không tìm thấy phiếu khám" });
        }

        res.json({
            success: true,
            data: result.recordset[0], // Trả về object chi tiết
        });
    } catch (err) {
        console.error("❌ Lỗi lấy chi tiết phiếu:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// 5. Tạo toa thuốc (ĐÃ CẬP NHẬT LOGIC MỚI)
// SP: SP_BacSi_TaoToaThuoc
export const createPrescription = async (req, res) => {
    try {
        // 1. Lấy đủ dữ liệu từ Frontend gửi lên
        // (Lưu ý: 'danhSachThuoc' là Array, 'tongTienThuoc' là số)
        const { maPhieuKham, ghiChu, maChiNhanh, tongTienThuoc, danhSachThuoc } = req.body;

        // Log kiểm tra dữ liệu nhận được
        console.log("📍 API Tạo Toa - Data:", { maPhieuKham, maChiNhanh, tongTienThuoc, soThuoc: danhSachThuoc?.length });

        // Validate cơ bản
        if (!danhSachThuoc || danhSachThuoc.length === 0) {
            return res.status(400).json({ success: false, message: "Danh sách thuốc không được để trống" });
        }

        // 2. Chuyển Array thuốc thành JSON String
        // SQL Server cần chuỗi JSON để dùng hàm OPENJSON
        const jsonThuoc = JSON.stringify(danhSachThuoc);

        const pool = await poolPromise;

        // 3. Gọi Stored Procedure với đủ tham số
        const result = await pool.request()
            .input("MaPhieuKham", sql.Char(10), maPhieuKham)
            .input("NgayLap", sql.Date, new Date())        // Lấy ngày hiện tại
            .input("GhiChu", sql.NText, ghiChu)            // Dùng NText khớp với SQL
            .input("MaChiNhanh", sql.Char(10), maChiNhanh) // Để trừ kho đúng chỗ
            .input("DanhSachThuoc", sql.NVarChar(sql.MAX), jsonThuoc) // Truyền chuỗi JSON
            .input("TongTienThuoc", sql.Decimal(14, 2), tongTienThuoc)// Truyền tổng tiền
            .execute("SP_BacSi_TaoToaThuoc");              // Tên SP chuẩn trong SQL

        // 4. Lấy mã toa mới từ kết quả trả về của SQL
        const newID = result.recordset[0]?.NewPrescriptionID;

        res.json({
            success: true,
            message: "Tạo toa thuốc thành công!",
            maToa: newID
        });

    } catch (err) {
        console.error("❌ Lỗi tạo toa thuốc:", err.message);

        // Xử lý các lỗi logic từ SQL ném ra (THROW 51000)
        let message = err.message;
        if (message.includes("Phiếu khám này ĐÃ CÓ toa thuốc")) {
            return res.status(400).json({ success: false, message: "Phiếu này đã có toa thuốc rồi." });
        }
        if (message.includes("Số lượng thuốc trong kho không đủ")) {
            return res.status(400).json({ success: false, message: "Kho thuốc không đủ hàng để kê toa này." });
        }

        res.status(500).json({ success: false, message: "Lỗi Server: " + message });
    }
};

// 6. Cập nhật phiếu khám (Bác sĩ điền bệnh án & kê toa)
// SP: sp_CapNhatPhieuKhamBenh
export const updateExamRecord = async (req, res) => {
    try {
        const { id } = req.params;
        const { TrieuChung, ChanDoan, NgayHenTaiKham } = req.body;

        const pool = await poolPromise;
        await pool.request()
            .input("MaPhieuKham", sql.Char(10), id)
            .input("TrieuChung", sql.NVarChar(100), TrieuChung)
            .input("ChanDoan", sql.NVarChar(100), ChanDoan)
            .input("NgayHenTaiKham", sql.Date, NgayHenTaiKham ? new Date(NgayHenTaiKham) : null)
            .execute("sp_CapNhatPhieuKhamBenh");

        res.json({ success: true, message: "Lưu bệnh án thành công!" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ================== QUẢN LÝ TIÊM PHÒNG (VACCINE) ==================

// 7. Tìm kiếm danh sách vắc-xin (và xem tồn kho)
// SP: sp_TimKiemHienThiVacXin
export const searchVaccines = async (req, res) => {
    try {
        const { keyword } = req.query;
        const pool = await poolPromise;

        const result = await pool.request()
            .input("Keyword", sql.NVarChar(100), keyword || "")
            .execute("sp_TimKiemHienThiVacXin");

        res.json({
            success: true,
            data: result.recordset,
        });
    } catch (err) {
        console.error("❌ Lỗi tìm vắc-xin:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// 8. Lấy chi tiết phiếu tiêm phòng (Gồm thông tin chung và danh sách mũi tiêm)
// SP: sp_LayChiTietPhieuTiem
export const getVaccinationRecordDetail = async (req, res) => {
    try {
        const { id } = req.params; // MaPhieuTiemPhong
        const pool = await poolPromise;

        const result = await pool.request()
            .input("MaPhieuTiemPhong", sql.Char(10), id)
            .execute("sp_LayChiTietPhieuTiem");

        // Procedure này trả về 2 bảng:
        // recordsets[0] là thông tin chung (Header)
        // recordsets[1] là danh sách mũi tiêm (Details)

        if (!result.recordsets[0] || result.recordsets[0].length === 0) {
            return res.status(404).json({ success: false, message: "Không tìm thấy phiếu tiêm" });
        }

        res.json({
            success: true,
            info: result.recordsets[0][0], // Object thông tin phiếu
            items: result.recordsets[1] || [] // Mảng các mũi tiêm
        });
    } catch (err) {
        console.error("❌ Lỗi lấy chi tiết phiếu tiêm:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// 9. Thêm mũi tiêm vào phiếu (Lưu phiếu tiêm - Có trừ tồn kho)
// SP: sp_ThemMuiTiem
export const addVaccineItem = async (req, res) => {
    try {
        const { maPhieuTiemPhong, maVacXin, lieuLuong, ngayTiem } = req.body;

        const pool = await poolPromise;
        await pool.request()
            .input("MaPhieuTiemPhong", sql.Char(10), maPhieuTiemPhong)
            .input("MaVacXin", sql.Char(10), maVacXin)
            .input("LieuLuong", sql.Decimal(5, 2), lieuLuong)
            .input("NgayTiem", sql.Date, ngayTiem ? new Date(ngayTiem) : null)
            .execute("sp_ThemMuiTiem");

        res.json({
            success: true,
            message: "Thêm mũi tiêm thành công",
        });
    } catch (err) {
        console.error("❌ Lỗi thêm mũi tiêm:", err);
        // Bắt lỗi hết hàng từ SQL Trigger/Procedure
        if (err.message && err.message.includes("Lỗi:")) {
            return res.status(400).json({ success: false, message: err.message });
        }
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// 10. Xóa mũi tiêm (Hoàn lại tồn kho)
// SP: sp_XoaMuiTiem
export const deleteVaccineItem = async (req, res) => {
    try {
        // Lấy ID từ body hoặc query đều được, ở đây dùng body cho an toàn
        const { maPhieuTiemPhong, maVacXin } = req.body;

        const pool = await poolPromise;
        await pool.request()
            .input("MaPhieuTiemPhong", sql.Char(10), maPhieuTiemPhong)
            .input("MaVacXin", sql.Char(10), maVacXin)
            .execute("sp_XoaMuiTiem");

        res.json({
            success: true,
            message: "Xóa mũi tiêm thành công",
        });
    } catch (err) {
        console.error("❌ Lỗi xóa mũi tiêm:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// 11. Tìm kiếm phiếu tiêm phòng (MỚI)
// SP: sp_TimKiemPhieuTiem
export const searchVaccinationRecords = async (req, res) => {
    try {
        const { keyword } = req.query;
        const pool = await poolPromise;

        const result = await pool.request()
            .input("Keyword", sql.NVarChar(100), keyword || "")
            .execute("sp_TimKiemPhieuTiem");

        res.json({
            success: true,
            data: result.recordset,
        });
    } catch (err) {
        console.error("❌ Lỗi tìm phiếu tiêm:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};