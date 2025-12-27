// backend/controllers/receptionController.js
import { sql, poolPromise } from "../db.js";

// TT1: Lấy danh sách lịch hẹn cần xử lý
export const getPendingAppointments = async (req, res) => {
    try {
        const { id } = req.params;
        const { date } = req.query;

        if (!id) {
            return res.status(400).json({ success: false, message: "Thiếu mã chi nhánh" });
        }

        const pool = await poolPromise;
        const request = pool.request();
        // 1. Xử lý Mã Chi Nhánh (Cần trim để tránh lỗi %20)
        request.input("MaChiNhanh", sql.Char(10), id.trim());

        // 2. Xử lý Ngày Hẹn (QUAN TRỌNG)
        // Nếu date không có giá trị hoặc là chuỗi rỗng, hãy gán hẳn là null
        const formattedDate = (date && date.trim() !== "") ? date : null;
        request.input("NgayHen", sql.Date, formattedDate);

        const result = await request.execute("sp_Reception_GetPendingAppointments");

        res.json({
            success: true,
            data: result.recordset
        });
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// TT2: Xác nhận lịch hẹn
export const confirmAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const maNhanVien = req.user?.maNhanVien || req.user?.id;

        const pool = await poolPromise;
        const result = await pool
            .request()
            .input("MaLichHen", sql.Char(10), appointmentId.trim())
            .input("MaNhanVien", sql.Char(10), maNhanVien)
            .execute("sp_Reception_ConfirmAppointment");

        if (result.recordset[0].RowsAffected > 0) {
            res.json({
                success: true,
                message: "Xác nhận lịch hẹn thành công"
            });
        } else {
            res.status(404).json({
                success: false,
                message: "Không tìm thấy lịch hẹn"
            });
        }
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// TT3: Tra cứu khách hàng
export const searchCustomer = async (req, res) => {
    try {
        const rawSearch = req.query.search;
        const searchTerm = (typeof rawSearch === 'string') ? rawSearch : "";

        const pool = await poolPromise;
        const result = await pool
            .request()
            .input("SearchTerm", sql.NVarChar(100), searchTerm)
            .execute("sp_Reception_SearchCustomer");

        res.json({
            success: true,
            data: result.recordset
        });
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// TT4: Lấy thú cưng theo khách hàng
export const getPetsByCustomer = async (req, res) => {
    try {
        const { customerId } = req.params;

        const pool = await poolPromise;
        const result = await pool
            .request()
            .input("MaKhachHang", sql.Char(10), customerId)
            .execute("sp_Reception_GetPetsByCustomer");

        res.json({
            success: true,
            data: result.recordset
        });
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// TT5: Tra cứu vacxin
export const searchVaccines = async (req, res) => {
    try {
        const { id } = req.params; // Lấy mã chi nhánh từ URL
        const { search } = req.query;

        const pool = await poolPromise;
        const result = await pool
            .request()
            .input("MaChiNhanh", sql.Char(10), id.trim())
            .input("SearchTerm", sql.NVarChar(100), search || null)
            .execute("sp_Reception_SearchVaccines");

        res.json({
            success: true,
            data: result.recordset
        });
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// TT6: Lấy danh sách gói tiêm
export const getVaccinePackages = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool
            .request()
            .execute("sp_Reception_GetVaccinePackages");

        res.json({
            success: true,
            data: result.recordset
        });
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// TT7: Lập phiếu từ lịch hẹn
export const createTicketFromAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { loaiDichVu, maBacSi } = req.body;
        const maNhanVien = req.user.maNhanVien;

        const pool = await poolPromise;
        const result = await pool
            .request()
            .input("MaLichHen", sql.Char(10), appointmentId)
            .input("LoaiDichVu", sql.NVarChar(20), loaiDichVu)
            .input("MaNhanVienTiepTan", sql.Char(10), maNhanVien)
            .input("MaNhanVienBacSi", sql.Char(10), maBacSi || null)
            .output("MaPhieuOut", sql.Char(10))
            .execute("sp_Reception_CreateTicketFromAppointment");

        res.json({
            success: true,
            message: "Tạo phiếu thành công",
            data: result.recordset[0]
        });
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// BH1: Lập phiếu mua hàng
export const createPurchaseReceipt = async (req, res) => {
    try {
        const { maKhachHang, sanPhamList } = req.body;
        const maNhanVien = req.user.maNhanVien;
        const maChiNhanh = req.user.maChiNhanh;

        if (!sanPhamList || sanPhamList.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng chọn ít nhất 1 sản phẩm"
            });
        }

        const pool = await poolPromise;
        const result = await pool
            .request()
            .input("MaKhachHang", sql.Char(10), maKhachHang)
            .input("MaChiNhanh", sql.Char(10), maChiNhanh)
            .input("MaNhanVien", sql.Char(10), maNhanVien)
            .input("SanPhamList", sql.NVarChar(sql.MAX), JSON.stringify(sanPhamList))
            .output("MaPhieuOut", sql.Char(10))
            .execute("sp_Sales_CreatePurchaseReceipt");

        res.json({
            success: true,
            message: "Tạo phiếu mua hàng thành công",
            data: result.recordset[0]
        });
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// BH2: Xem chi tiết sản phẩm
export const getProductDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const { search } = req.query;


        const pool = await poolPromise;
        const result = await pool
            .request()
            .input("MaChiNhanh", sql.Char(10), id.trim())
            .input("SearchTerm", sql.NVarChar(100), search || null)
            .execute("sp_Stock_GetProductDetails");

        res.json({
            success: true,
            data: result.recordset
        });
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// BH3: Xem chi tiết vacxin
export const getVaccineDetails = async (req, res) => {
    try {
        const { id } = req.query;

        const pool = await poolPromise;
        const result = await pool
            .request()
            .input("MaVacXin", sql.Char(10), id || null)
            .execute("sp_Stock_GetVaccineDetails");

        res.json({
            success: true,
            data: result.recordset
        });
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// BH4: Xem chi tiết thuốc
export const getDrugDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const { search } = req.query;

        const pool = await poolPromise;
        const result = await pool
            .request()
            .input("MaChiNhanh", sql.Char(10), id.trim())
            .input("SearchTerm", sql.NVarChar(100), search || null)
            .execute("sp_Stock_GetDrugDetails");

        res.json({
            success: true,
            data: result.recordset
        });
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// BH6: Cộng điểm loyalty sau thanh toán
export const addLoyaltyPoints = async (req, res) => {
    try {
        const { maKhachHang, soTien } = req.body;
        const pool = await poolPromise;
        const result = await pool
            .request()
            .input("MaKhachHang", sql.Char(10), maKhachHang)
            .input("SoTien", sql.Money, soTien)
            .execute("sp_AddLoyaltyPoints");

        res.json({
            success: true,
            message: `Đã cộng ${result.recordset[0].DiemCong} điểm loyalty`,
            data: result.recordset[0]
        });
    } catch (err) {
        console.error("❌ Lỗi:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};