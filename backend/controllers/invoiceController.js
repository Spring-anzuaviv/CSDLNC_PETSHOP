import { sql, poolPromise } from "../db.js";

// 1. Get Customer Invoices
export const getCustomerInvoices = async (req, res) => {
    try {
        const { id } = req.params;
        const { page = 1, pageSize = 20 } = req.query;

        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaKhachHang", sql.Char(10), id)
            .input("Page", sql.Int, parseInt(page))
            .input("PageSize", sql.Int, parseInt(pageSize))
            .execute("sp_GetCustomerInvoices");

        const invoices = result.recordset;
        const total = invoices.length > 0 ? invoices[0].Total : 0;

        res.json({
            success: true,
            data: invoices,
            pagination: {
                page: parseInt(page),
                pageSize: parseInt(pageSize),
                total: total
            }
        });
    } catch (err) {
        console.error("❌ Get Customer Invoices Error:", err);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// 2. Get Invoice Tickets
export const getInvoiceTickets = async (req, res) => {
    try {
        const { invoiceId } = req.params;

        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaHoaDon", sql.Char(10), invoiceId)
            .execute("sp_GetInvoiceTickets");

        res.json({
            success: true,
            data: result.recordset
        });
    } catch (err) {
        console.error("❌ Get Invoice Tickets Error:", err);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// 3. Get Ticket Details
export const getTicketDetails = async (req, res) => {
    try {
        const { ticketId } = req.params;

        const pool = await poolPromise;
        const result = await pool.request()
            .input("MaPhieu", sql.Char(10), ticketId)
            .execute("sp_GetTicketDetails");

        // result.recordsets[0] = basic ticket info
        // result.recordsets[1] = specific details (exam/vaccination/purchase)
        
        res.json({
            success: true,
            data: {
                ticket: result.recordsets[0][0],
                details: result.recordsets[1] ? result.recordsets[1][0] : null
            }
        });
    } catch (err) {
        console.error("❌ Get Ticket Details Error:", err);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
