import { sql, poolPromise } from '../db.js';

export const getMembership = async (req, res) => {
    try {
        const { id } = req.params; // Customer ID

        const pool = await poolPromise;
        const result = await pool.request()
            .input('MaKhachHang', sql.Char(10), id)
            .execute('sp_GetCustomerMembership');

        if (result.recordset.length === 0) {
            return res.json({ success: true, data: null });
        }

        res.json({
            success: true,
            data: result.recordset[0]
        });
    } catch (error) {
        console.error('Get Membership Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
