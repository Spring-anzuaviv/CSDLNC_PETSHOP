import { sql, poolPromise } from '../db.js';

export const getExamReceipts = async (req, res) => {
    try {
        const { id } = req.params; // Customer ID
        const { search, page = 1, pageSize = 20 } = req.query;

        const pool = await poolPromise;
        const result = await pool.request()
            .input('MaKhachHang', sql.Char(10), id)
            .input('Search', sql.NVarChar(100), search || null)
            .input('Page', sql.Int, parseInt(page))
            .input('PageSize', sql.Int, parseInt(pageSize))
            .execute('sp_GetExamReceipts');

        const total = result.recordset.length > 0 ? result.recordset[0].Total : 0;

        res.json({
            success: true,
            data: result.recordset,
            pagination: {
                page: parseInt(page),
                pageSize: parseInt(pageSize),
                total
            }
        });
    } catch (error) {
        console.error('Get Exam Receipts Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export const getVaccineReceipts = async (req, res) => {
    try {
        const { id } = req.params;
        const { search, page = 1, pageSize = 20 } = req.query;

        const pool = await poolPromise;
        const result = await pool.request()
            .input('MaKhachHang', sql.Char(10), id)
            .input('Search', sql.NVarChar(100), search || null)
            .input('Page', sql.Int, parseInt(page))
            .input('PageSize', sql.Int, parseInt(pageSize))
            .execute('sp_GetVaccineReceipts');

        const total = result.recordset.length > 0 ? result.recordset[0].Total : 0;

        res.json({
            success: true,
            data: result.recordset,
            pagination: {
                page: parseInt(page),
                pageSize: parseInt(pageSize),
                total
            }
        });
    } catch (error) {
        console.error('Get Vaccine Receipts Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
