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

// TT7: Lập phiếu khám bệnh
export const createMedicalTicket = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { maBacSi } = req.body;

        // Lấy thông tin nhân viên đăng nhập (từ Middleware)
        let maNhanVien = req.user?.maNhanVien || req.user?.id;

        if (!maNhanVien) {
            return res.status(401).json({
                success: false,
                message: "Không xác định được nhân viên. Vui lòng đăng nhập lại."
            });
        }

        maNhanVien = String(maNhanVien).trim();

        const pool = await poolPromise;
        const request = pool.request();
        request.timeout = 60000; // Tăng timeout cho nghiệp vụ nặng

        // Gán tham số đầu vào cho SP
        request.input("MaLichHen", sql.Char(10), appointmentId.trim());
        request.input("MaNhanVienTiepTan", sql.Char(10), maNhanVien);
        request.input("MaBacSi", sql.Char(10), maBacSi ? String(maBacSi).trim() : null);

        // Gán các tham số đầu ra
        request.output("MaPhieuOut", sql.Char(10));
        request.output("MaHoaDonOut", sql.Char(10));

        const result = await request.execute("sp_Reception_CreateMedicalTicket");

        if (result.recordset && result.recordset.length > 0) {
            res.json({
                success: true,
                message: "Tạo phiếu khám bệnh thành công",
                data: result.recordset[0]
            });
        } else {
            res.status(500).json({ success: false, message: "Không nhận được phản hồi từ DB" });
        }
    } catch (err) {
        console.error("❌ Lỗi tạo phiếu khám:", err);
        res.status(500).json({ success: false, message: err.message || "Lỗi server" });
    }
};

// TT2.1: Hủy lịch hẹn
export const cancelAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params;
        const { lyDoHuy } = req.body;
        const maNhanVien = req.user?.maNhanVien || req.user?.id;

        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaLichHen", sql.Char(10), appointmentId.trim())
            .input("MaNhanVien", sql.Char(10), maNhanVien)
            .input("LyDoHuy", sql.NVarChar(200), lyDoHuy || null)
            .execute("sp_Reception_CancelAppointment");

        if (result.recordset[0]?.RowsAffected > 0) {
            res.json({ success: true, message: "Hủy lịch hẹn thành công" });
        } else {
            res.status(404).json({ success: false, message: "Không tìm thấy lịch hẹn" });
        }
    } catch (err) {
        console.error("❌ Lỗi hủy lịch:", err);
        res.status(500).json({ success: false, message: err.message || "Lỗi server" });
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

//BH5: Lập hóa đơn
// Lấy danh sách hóa đơn đã lập của khách hàng (Để xem lịch sử)
export const getCustomerInvoices = async (req, res) => {
    try {
        const { customerId } = req.params;
        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaKhachHang", sql.Char(10), customerId.trim())
            .query("SELECT * FROM HOADON WHERE MaKhachHang = @MaKhachHang ORDER BY NgayLap DESC");

        res.json({ success: true, data: result.recordset });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Lấy danh sách phiếu chưa thanh toán (Dùng Stored Procedure sp_Invoice_GetUnpaidReceipts đã tạo ở bước trước)
export const getUnpaidReceipts = async (req, res) => {
    try {
        const { customerId } = req.params;
        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaKhachHang", sql.Char(10), customerId.trim())
            .execute("sp_Invoice_GetUnpaidReceipts");

        res.json({ success: true, data: result.recordset });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const getPendingCustomers = async (req, res) => {
    try {
        const { date, search } = req.query;
        // Nếu không gửi date, mặc định lấy ngày hôm nay
        const targetDate = date || new Date().toISOString().split('T')[0];

        const pool = await poolPromise;
        const result = await pool.request()
            .input("Ngay", sql.Date, targetDate)
            .input("SearchTerm", sql.NVarChar(100), search || "")
            .execute("sp_Invoice_GetPendingCustomersV2");

        res.json({ success: true, data: result.recordset });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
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

export const searchTicket = async (req, res) => {
    try {
        const rawSearch = req.query.search;
        const searchTerm = (typeof rawSearch === 'string') ? rawSearch : "";

        const pool = await poolPromise;
        const result = await pool
            .request()
            .input("SearchTerm", sql.NVarChar(100), searchTerm)
            .execute("sp_Reception_SearchTicket");

        res.json({
            success: true,
            data: result.recordset
        });
    } catch (err) {
        console.error("❌ Lỗi searchTicket:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// 2. Kích hoạt Phiếu Tiêm Phòng (Chuyển trạng thái & Trừ kho)
export const activateVaccination = async (req, res) => {
    try {
        const { maPhieu } = req.body;

        // Lấy thông tin từ Token (Đã qua authMiddleware)
        const maChiNhanh = req.user.maChiNhanh || req.user.branchId;
        const maNhanVien = req.user.maNhanVien || req.user.id;

        if (!maPhieu || !maChiNhanh) {
            return res.status(400).json({ success: false, message: "Thiếu thông tin phiếu hoặc chi nhánh" });
        }

        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaPhieu", sql.Char(10), maPhieu.trim())
            .input("MaChiNhanh", sql.Char(10), maChiNhanh.trim())
            .input("MaNhanVien", sql.Char(10), maNhanVien.trim())
            .execute("sp_Reception_ActivateVaccination");

        res.json({ success: true, message: "Kích hoạt phiếu tiêm thành công" });
    } catch (err) {
        console.error("❌ Lỗi kích hoạt phiếu tiêm:", err.message);
        res.status(500).json({ success: false, message: err.message });
    }
};

// 3. Kích hoạt Phiếu Mua Hàng (Chuyển trạng thái & Trừ kho)
export const activatePurchase = async (req, res) => {
    try {
        const { maPhieu } = req.body;

        const maChiNhanh = req.user.maChiNhanh || req.user.branchId;
        const maNhanVien = req.user.maNhanVien || req.user.id;

        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaPhieu", sql.Char(10), maPhieu.trim())
            .input("MaChiNhanh", sql.Char(10), maChiNhanh.trim())
            .input("MaNhanVien", sql.Char(10), maNhanVien.trim())
            .execute("sp_Reception_ActivatePurchase");

        res.json({ success: true, message: "Xác nhận phiếu mua hàng thành công" });
    } catch (err) {
        console.error("❌ Lỗi xác nhận phiếu mua hàng:", err.message);
        res.status(500).json({ success: false, message: err.message });
    }
};

// Lấy thông tin thẻ hội viên
export const getMemberInfo = async (req, res) => {
    try {
        const { customerId } = req.params;
        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaKhachHang", sql.Char(10), customerId)
            .execute("sp_Loyalty_GetMemberInfo");
        res.json({ success: true, data: result.recordset[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// Cộng điểm dựa trên Mã hóa đơn (Theo SP bạn cung cấp)
export const addLoyaltyPointsByInvoice = async (req, res) => {
    try {
        const { maHoaDon } = req.body;
        const pool = await poolPromise;
        await pool.request()
            .input("MaHoaDon", sql.Char(10), maHoaDon)
            .execute("sp_AddLoyaltyPoints");
        res.json({ success: true, message: "Đã cập nhật điểm thưởng thành công!" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const createFinalInvoice = async (req, res) => {
    try {
        const { maKhachHang, hinhThucThanhToan, giamGia, listPhieu } = req.body;
        const maNhanVien = req.user.maNhanVien || req.user.id;

        const pool = await poolPromise;
        const request = pool.request(); // Tạo đối tượng request

        // 1. Khai báo các tham số đầu vào (INPUT)
        request.input("MaKhachHang", sql.Char(10), maKhachHang);
        request.input("MaNhanVien", sql.Char(10), String(maNhanVien).trim());
        request.input("HinhThucThanhToan", sql.NVarChar(20), hinhThucThanhToan || 'Tiền mặt');
        request.input("GiamGia", sql.Decimal(14, 0), giamGia || 0);
        request.input("ListPhieu", sql.NVarChar(sql.MAX), JSON.stringify(listPhieu));

        // 2. PHẢI CÓ DÒNG NÀY: Khai báo tham số đầu ra (OUTPUT)
        // Đây chính là lý do gây ra lỗi "expects parameter @MaHoaDonOut"
        request.output("MaHoaDonOut", sql.Char(10));

        // 3. Thực thi Procedure
        const result = await request.execute("sp_Invoice_CreateFromReceipts");

        res.json({
            success: true,
            message: "Lập hóa đơn thành công",
            data: result.recordset[0] || { MaHoaDon: result.output.MaHoaDonOut }
        });
    } catch (err) {
        console.error("❌ Lỗi lập hóa đơn:", err.message);
        res.status(500).json({ success: false, message: err.message });
    }
};