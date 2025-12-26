import { sql, poolPromise } from '../db.js';

// 1. Search Products
export const searchProducts = async (req, res) => {
    try {
        const { search, page = 1, limit = 20 } = req.query;
        const pool = await poolPromise;
        
        // Using sp_SearchProducts (returns 2 datasets: Total, Data)
        // Wait, mssql driver returns multiple recordsets if SP does.
        // My SP did queries separately? No, it did two SELECTs.
        const result = await pool.request()
            .input('Keyword', sql.NVarChar(100), search || null)
            .input('Page', sql.Int, parseInt(page))
            .input('PageSize', sql.Int, parseInt(limit))
            .execute('sp_SearchProducts');

        // result.recordsets[0] is COUNT, recordsets[1] is DATA
        const total = result.recordsets[0][0].Total;
        const products = result.recordsets[1];

        res.json({
            success: true,
            data: products,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Search Product Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// 2. Get Detail & Stock
export const getProductDetail = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = await poolPromise;

        const result = await pool.request()
            .input('MaSanPham', sql.Char(10), id)
            .execute('sp_GetProductDetail');

        // recordsets[0] = Product Info, recordsets[1] = Stock Info
        if (result.recordsets[0].length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.json({
            success: true,
            data: {
                product: result.recordsets[0][0],
                stock: result.recordsets[1]
            }
        });
    } catch (error) {
        console.error('Get Product Detail Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// 3. Register Purchase (Simplified - No Appointment)
export const registerPurchase = async (req, res) => {
    try {
        const { customerId, branchId, productId } = req.body;
        console.log("Register Purchase Request:", { customerId, branchId, productId });

        if (!customerId || !branchId || !productId) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        const pool = await poolPromise;
        const result = await pool.request()
            .input('MaKhachHang', sql.Char(10), customerId)
            .input('MaChiNhanh', sql.Char(10), branchId?.trim())
            .input('MaSanPham', sql.Char(10), productId)
            .execute('sp_RegisterProductPurchase');

        const data = result.recordset[0];
        res.status(201).json({ 
            success: true, 
            message: 'Đặt hàng thành công! Vui lòng đến chi nhánh để nhận hàng.',
            data 
        });
    } catch (error) {
        console.error('Register Purchase Error:', error);
        const message = error.originalError?.info?.message || 'Server error';
        res.status(500).json({ success: false, message });
    }
};
