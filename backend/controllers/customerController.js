import { sql, poolPromise } from "../db.js";

// ================== LẤY THÔNG TIN CÁ NHÂN ==================
export const getProfile = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ success: false, message: "Thiếu mã khách hàng" });
    }

    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("MaKhachHang", sql.Char(10), id)
      .query("SELECT * FROM KHACHHANG WHERE MaKhachHang = @MaKhachHang");

    if (result.recordset.length === 0) {
      return res.status(404).json({ success: false, message: "Không tìm thấy khách hàng" });
    }

    res.json({
      success: true,
      data: result.recordset[0],
    });
  } catch (err) {
    console.error("❌ Lỗi lấy thông tin:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ================== CẬP NHẬT THÔNG TIN CÁ NHÂN ==================
export const updateProfile = async (req, res) => {
  try {
    const {
      customerId, // Lấy từ body hoặc params, hoặc req.user nếu muốn bảo mật hơn
      hoTen,
      soDienThoai,
      email,
      cccd,
      gioiTinh,
      ngaySinh,
    } = req.body;

    // Lấy customerId từ token (req.user) nếu có để đảm bảo bảo mật
    // const customerId = req.user.maKhachHang; 

    if (!customerId) {
        return res.status(400).json({
            success: false,
            message: "Thiếu mã khách hàng",
        });
    }

    const pool = await poolPromise;

    // Helper để xử lý string (tránh null/undefined và trim)
    const cleanString = (val, maxLen) => {
        if (!val) return null; // Hoặc "" tùy logic DB, ở đây DB allow null or specific handling? 
        // Trong SP, nếu NOT NULL thì phải có giá trị. Các cột trong KHACHHANG là NOT NULL?
        // Xem lại schema user gửi (NOT NULL hết). Vậy phải đảm bảo có giá trị hoặc string rỗng.
        // Tuy nhiên MaKhachHang, HoTenKhachHang, ... NOT NULL.
        // Nhưng nếu là update thì có thể user giữ nguyên? 
        // Code FE gửi toàn bộ các trường.
        
        let str = String(val).trim();
        if (maxLen && str.length > maxLen) {
            str = str.substring(0, maxLen);
        }
        return str;
    };

    const cleanDate = (val) => {
        if (!val) return new Date(); // Fallback? Hoặc throw error nếu required. 
        // KHACHHANG.NgaySinh is DATE NOT NULL.
        return val; 
    };

    // Chuẩn hóa dữ liệu
    const _customerId = cleanString(customerId, 10);
    const _hoTen = cleanString(hoTen, 50);
    const _soDienThoai = cleanString(soDienThoai, 10);
    const _email = cleanString(email, 50);
    const _cccd = cleanString(cccd, 12);
    const _gioiTinh = cleanString(gioiTinh, 3);
    const _ngaySinh = cleanDate(ngaySinh);

    await pool
      .request()
      .input("MaKhachHang", sql.Char(10), _customerId)
      .input("HoTenKhachHang", sql.NVarChar(50), _hoTen)
      .input("SoDienThoai", sql.Char(10), _soDienThoai)
      .input("Email", sql.VarChar(50), _email)
      .input("CCCD", sql.Char(12), _cccd)
      .input("GioiTinh", sql.NVarChar(3), _gioiTinh)
      .input("NgaySinh", sql.Date, _ngaySinh)
      .execute("sp_KhachHang_UpdateInfo");

    res.json({
      success: true,
      message: "Cập nhật thông tin thành công",
    });
  } catch (err) {
    console.error("❌ Lỗi cập nhật thông tin:", err);

    let message = "Lỗi server khi cập nhật thông tin";

    // Xử lý lỗi trùng lặp từ SQL (Unique constraint)
    if (err.number === 2627 || err.number === 2601) {
       if (err.message.includes("CCCD")) {
           message = "Số CCCD này đã tồn tại trong hệ thống.";
       } else if (err.message.includes("Email")) {
           message = "Email này đã được sử dụng.";
       } else if (err.message.includes("SoDienThoai")) {
           message = "Số điện thoại này đã được sử dụng.";
       } else {
           message = "Thông tin bị trùng lặp với người dùng khác.";
       }
    } 
    // Xử lý lỗi từ RAISERROR trong Stored Procedure (Custom error)
    else if (err.message) {
        message = err.message;
    }

    res.status(500).json({
      success: false,
      message: message,
    });
  }
};

// ================== LẤY DANH SÁCH THÚ CƯNG ==================
export const getPetsByCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { search } = req.query; // Nhận tham số search từ query string

    if (!id) {
      return res.status(400).json({ success: false, message: "Thiếu mã khách hàng" });
    }

    const pool = await poolPromise;
    const result = await pool
      .request()
      .input("MaKhachHang", sql.Char(10), id)
      .input("SearchTerm", sql.NVarChar(100), search || null) // Truyền vào SP
      .execute("sp_GetPetsByCustomer");

    res.json({
      success: true,
      data: result.recordset,
    });
  } catch (err) {
    console.error("❌ Lỗi lấy danh sách thú cưng:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ================== GỢI Ý TÌM KIẾM THÚ CƯNG (AUTOCOMPLETE) ==================
export const getPetSuggestionsByCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { search, limit = 8 } = req.query;

    if (!id) {
      return res.status(400).json({ success: false, message: "Thiếu mã khách hàng" });
    }

    // Nếu search rỗng, trả về mảng rỗng ngay
    if (!search || !search.trim()) {
      return res.json({ success: true, data: [] });
    }

    const pool = await poolPromise;
    const _limit = parseInt(limit) || 8;
    const _search = search.trim();

    // Query trực tiếp để tối ưu cho suggest, không cần SP phức tạp
    // Chỉ lấy các trường cần thiết để hiển thị gợi ý
    const query = `
      SELECT TOP (@Limit) 
        MaThuCung, 
        TenThuCung, 
        Loai, 
        Giong, 
        NgaySinh, 
        GioiTinh, 
        TinhTrangSucKhoe 
      FROM THUCUNG 
      WHERE MaKhachHang = @MaKhachHang 
        AND TenThuCung LIKE N'%' + @SearchTerm + N'%'
      ORDER BY TenThuCung
    `;

    const result = await pool
      .request()
      .input("MaKhachHang", sql.Char(10), id)
      .input("Limit", sql.Int, _limit)
      .input("SearchTerm", sql.NVarChar(100), _search)
      .query(query);

    res.json({
      success: true,
      data: result.recordset,
    });
  } catch (err) {
    console.error("❌ Lỗi gợi ý thú cưng:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ================== THÊM THÚ CƯNG ==================
export const addPet = async (req, res) => {
  try {
    const { id } = req.params;
    const { TenThuCung, Loai, Giong, NgaySinh, GioiTinh, TinhTrangSucKhoe } = req.body;

    if (!id) {
        return res.status(400).json({ success: false, message: "Thiếu mã khách hàng" });
    }
    if (!TenThuCung || !Loai || !GioiTinh) { // Validate required fields
        return res.status(400).json({ success: false, message: "Vui lòng nhập đầy đủ thông tin bắt buộc" });
    }

    const pool = await poolPromise;
    
    await pool.request()
        .input("MaKhachHang", sql.Char(10), id)
        .input("TenThuCung", sql.NVarChar(50), TenThuCung)
        .input("Loai", sql.NVarChar(20), Loai)
        .input("Giong", sql.NVarChar(50), Giong)
        .input("NgaySinh", sql.Date, NgaySinh)
        .input("GioiTinh", sql.NVarChar(10), GioiTinh)
        .input("TinhTrangSucKhoe", sql.NVarChar(50), TinhTrangSucKhoe)
        .execute("sp_AddPet");

    res.json({
        success: true,
        message: "Thêm thú cưng thành công",
    });

  } catch (err) {
    console.error("❌ Lỗi thêm thú cưng:", err);
    res.status(500).json({ success: false, message: "Lỗi server khi thêm thú cưng" });
  }
};

// ================== TÌM KIẾM LỊCH HẸN (SEARCH APPOINTMENTS) ==================
export const searchAppointments = async (req, res) => {
  try {
    const { id } = req.params;
    const { search, page = 1, pageSize = 20 } = req.query;

    if (!id) {
      return res.status(400).json({ success: false, message: "Thiếu mã khách hàng" });
    }

    const pool = await poolPromise;
    const result = await pool.request()
        .input("MaKhachHang", sql.Char(10), id)
        .input("SearchTerm", sql.NVarChar(100), search || null)
        .input("Page", sql.Int, parseInt(page))
        .input("PageSize", sql.Int, parseInt(pageSize))
        .execute("sp_SearchAppointments"); // New SP

    const items = result.recordset;
    const total = items.length > 0 ? items[0].Total : 0; // Total column from SP

    res.json({
        success: true,
        data: items,
        pagination: {
            page: parseInt(page),
            pageSize: parseInt(pageSize),
            total: total
        }
    });

  } catch (err) {
    console.error("❌ Lỗi tìm kiếm lịch hẹn:", err);
    res.status(500).json({ success: false, message: "Lỗi server" });
  }
};

// ================== GỢI Ý DỊCH VỤ (SUGGEST SERVICE TYPES) ==================
export const suggestServiceTypes = async (req, res) => {
    try {
        const { query } = req.query;
        if (!query || !query.trim()) {
            return res.json({ success: true, data: [] });
        }

        const lowerQ = query.toLowerCase();
        const services = ["Khám bệnh", "Tiêm phòng", "Mua hàng"];
        
        // Simple in-memory filter for service types since there are only 3
        // If user wants to suggest Appointments matching criteria, we might need DB query.
        // User request: "Gợi ý dịch vụ tương ứng (hoặc gợi ý kết quả lịch hẹn match)"
        // Let's prioritize Service Types as requested "Gợi ý khi gõ... UI sẽ gợi ý các dịch vụ tương ứng"
        
        const matches = services.filter(s => 
            s.toLowerCase().includes(lowerQ) || 
            (lowerQ === "kh" && s === "Khám bệnh") ||
            (lowerQ === "ti" && s === "Tiêm phòng") ||
            (lowerQ === "mu" && s === "Mua hàng")
        );

        // Map to object format if needed, or just strings
        res.json({
            success: true,
            data: matches.map(s => ({ value: s, label: s }))
        });

    } catch (err) {
        console.error("❌ Lỗi gợi ý dịch vụ:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// ================== ĐÁNH GIÁ - REVIEWABLE TICKETS ==================
export const getReviewableTickets = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, pageSize = 20 } = req.query;

        if (!id) {
            return res.status(400).json({ success: false, message: "Thiếu mã khách hàng" });
        }

        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaKhachHang", sql.Char(10), id)
            .input("Page", sql.Int, parseInt(page))
            .input("PageSize", sql.Int, parseInt(pageSize))
            .execute("sp_GetReviewableTickets");

        const items = result.recordset;
        const total = items.length > 0 ? items[0].Total : 0;

        res.json({
            success: true,
            data: items,
            pagination: {
                page: parseInt(page),
                pageSize: parseInt(pageSize),
                total: total
            }
        });

    } catch (err) {
        console.error("❌ Lỗi lấy danh sách phiếu có thể đánh giá:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// ================== ĐÁNH GIÁ - GET EMPLOYEES FOR TICKET ==================
export const getTicketEmployees = async (req, res) => {
    try {
        const { ticketId } = req.params;

        if (!ticketId) {
            return res.status(400).json({ success: false, message: "Thiếu mã phiếu" });
        }

        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaPhieu", sql.Char(10), ticketId)
            .execute("sp_GetTicketEmployees");

        res.json({
            success: true,
            data: result.recordset
        });

    } catch (err) {
        console.error("❌ Lỗi lấy danh sách nhân viên:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};

// ================== ĐÁNH GIÁ - SUBMIT REVIEW ==================
export const submitReview = async (req, res) => {
    try {
        const { id } = req.params; // Customer ID
        const { 
            maPhieu, 
            diemChatLuong, 
            mucDoHaiLong, 
            binhLuan, 
            employeeRatings // Array: [{MaNhanVien, DiemDanhGia, NhanXet}]
        } = req.body;

        if (!id || !maPhieu) {
            return res.status(400).json({ success: false, message: "Thiếu thông tin bắt buộc" });
        }

        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaKhachHang", sql.Char(10), id)
            .input("MaPhieu", sql.Char(10), maPhieu)
            .input("DiemChatLuong", sql.Int, diemChatLuong || 5)
            .input("MucDoHaiLong", sql.NVarChar(20), mucDoHaiLong || 'Hài lòng')
            .input("BinhLuan", sql.NVarChar(500), binhLuan || '')
            .input("EmployeeRatingsJSON", sql.NVarChar(sql.MAX), JSON.stringify(employeeRatings || []))
            .execute("sp_SubmitReview");

        res.json({
            success: true,
            message: "Gửi đánh giá thành công!",
            data: result.recordset[0]
        });

    } catch (err) {
        console.error("❌ Lỗi gửi đánh giá:", err);
        // Extract error message from SP
        const message = err.message?.includes("50000") 
            ? err.message.split(": ").pop() 
            : "Lỗi server khi gửi đánh giá";
        res.status(400).json({ success: false, message });
    }
};

// ================== DASHBOARD STATS ==================
export const getDashboardStats = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ success: false, message: "Thiếu mã khách hàng" });
        }

        const pool = await poolPromise;
        
        // 1. Count pets
        const petsResult = await pool.request()
            .input("MaKhachHang", sql.Char(10), id)
            .query("SELECT COUNT(*) AS SoLuong FROM THUCUNG WHERE MaKhachHang = @MaKhachHang");
        
        // 2. Count upcoming confirmed appointments
        const appointmentsResult = await pool.request()
            .input("MaKhachHang", sql.Char(10), id)
            .query(`
                SELECT COUNT(*) AS SoLuong 
                FROM LICHHEN 
                WHERE MaKhachHang = @MaKhachHang 
                AND TrangThai = N'Đã xác nhận'
                AND NgayGioHen >= GETDATE()
            `);
        
        // 3. Get loyalty points from THEHOIVIEN
        const loyaltyResult = await pool.request()
            .input("MaKhachHang", sql.Char(10), id)
            .query("SELECT DiemLoyalty, Cap FROM THEHOIVIEN WHERE MaKhachHang = @MaKhachHang");

        res.json({
            success: true,
            data: {
                soThuCung: petsResult.recordset[0]?.SoLuong || 0,
                lichHenSapToi: appointmentsResult.recordset[0]?.SoLuong || 0,
                diemLoyalty: loyaltyResult.recordset[0]?.DiemLoyalty || 0,
                capHoiVien: loyaltyResult.recordset[0]?.Cap || 'Chưa có'
            }
        });

    } catch (err) {
        console.error("❌ Lỗi lấy thống kê dashboard:", err);
        res.status(500).json({ success: false, message: "Lỗi server" });
    }
};
