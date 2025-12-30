import {sql, poolPromise} from '../db.js';

export const getSystemOverviewStats = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().execute('SP_ThongKeTongQuan_HeThong');
        res.json(result.recordset[0]);
    } catch (error) {
        console.error('Lỗi khi lấy thống kê tổng quan hệ thống:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }  
};
export const getEachBranchStats = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool
            .request()
            .execute('SP_ThongKeTungChiNhanh_'); // trả về tất cả chi nhánh
        res.json({ recordset: result.recordset }); // trả về object với key recordset để consistent với fetch
    } catch (error) {
        console.error('Lỗi khi lấy thống kê chi nhánh:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

export const getRevenueByTimeRange = async (req, res) => {
    try {
        const { timeRange, year, branchId } = req.query;
        const branchParam = !branchId || branchId === "all" ? null : branchId
        const pool = await poolPromise;
        const result = await pool
            .request()
            .input('LoaiThoiGian', sql.NVarChar(10), timeRange)
            .input('Nam', sql.Int, parseInt(year))
            .input('MaChiNhanh', sql.Char(10), !branchId || branchId === "all" ? null : branchId)
            .execute('SP_DoanhThu_TheoKhoangThoiGian');
        res.json(result.recordset);
    } catch (error) {
        console.error('Lỗi khi lấy doanh thu theo khoảng thời gian:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }       
};

export const getBranchRevenueByService = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().execute('SP_DoanhThuTheoDichVu');
        res.json(result.recordset);
    }
    catch (error) {
        console.error('Lỗi khi lấy doanh thu theo dịch vụ:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};
export const updateProductPrice = async (req, res) => {
    try {   
        const { productId } = req.params;
        const { newPrice } = req.body;
        const pool = await poolPromise;
        await pool
            .request()
            .input('MaSanPham', sql.Char(10), productId)
            .input('GiaMoi', sql.Decimal(18, 2), newPrice)
            .execute('SP_DieuChinhGiaSanPham');
        res.json({ message: 'Cập nhật giá sản phẩm thành công' });
    } catch (error) {
        console.error('Lỗi khi cập nhật giá sản phẩm:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

export const updateMedicinePrice = async (req, res) => {
    try {
        const { medicineId } = req.params;
        const { newPrice } = req.body;
        const pool = await poolPromise;
        await pool
            .request()
            .input('MaThuoc', sql.Char(10), medicineId)
            .input('GiaMoi', sql.Decimal(18, 2), newPrice)
            .execute('SP_DieuChinhGiaThuoc');
        res.json({ message: 'Cập nhật giá thuốc thành công' });
    } catch (error) {
        console.error('Lỗi khi cập nhật giá thuốc:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};
export const updateVaccinePrice = async (req, res) => {
    try {
        const { vaccineId } = req.params;
        const { newPrice } = req.body;
        const pool = await poolPromise;
        await pool
            .request()
            .input('MaVacXin', sql.Char(10), vaccineId)
            .input('GiaMoi', sql.Decimal(18, 2), newPrice)
            .execute('SP_DieuChinhGiaVacXin');
        res.json({ message: 'Cập nhật giá vắc xin thành công' });
    } catch (error) {
        console.error('Lỗi khi cập nhật giá vắc xin:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

export const transferEmployee = async (req, res) => {
    try {
        const { employeeId, newBranchId } = req.body;
        const pool = await poolPromise;
        await pool
            .request()
            .input('MaNhanVien', sql.Char(10), employeeId)
            .input('MaChiNhanhMoi', sql.Char(10), newBranchId)  
            .execute('SP_DieuDongNhanVien');
        res.json({ message: 'Điều động nhân viên thành công' });
    }
    catch (error) {
        console.error('Lỗi khi điều động nhân viên:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};

export const getSystemEmployeesList = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().execute('SP_ThongKeNhanVien');
        res.json(result.recordset);
    } catch (error) {
        console.error('Lỗi khi lấy danh sách nhân viên hệ thống:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};
/*select * from LSDIEUDONG
*/
export const getSystemEmployeeTransfers = async (req, res) => {
    try {
        const pool = await poolPromise;
        const result = await pool.request().execute('SP_LichSuDieuDongNhanVien');
        res.json(result.recordset);
    } catch (error) {
        console.error('Lỗi khi lấy lịch sử điều động nhân viên:', error);
        res.status(500).json({ message: 'Lỗi server' });
    }
};