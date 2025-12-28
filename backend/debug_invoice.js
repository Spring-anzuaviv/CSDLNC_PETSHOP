import { sql, poolPromise } from './db.js';

async function run() {
    try {
        const pool = await poolPromise;
        console.log("Connected. Querying inconsistencies...");

        // 1. Check for Invoices where Ticket Owner != Invoice Owner
        const result = await pool.request().query(`
            SELECT TOP 20
                HD.MaHoaDon, 
                HD.MaKhachHang AS HD_Cust, 
                PH.MaPhieu, 
                PH.MaKhachHang AS PH_Cust, 
                PH.TrangThaiPhieu
            FROM HOADON HD
            JOIN PHIEU PH ON HD.MaHoaDon = PH.MaHoaDon
            WHERE PH.MaKhachHang != HD.MaKhachHang
        `);

        if (result.recordset.length > 0) {
            console.log("⚠ MISMATCH FOUND (Ticket Owner != Invoice Owner):");
            console.log(JSON.stringify(result.recordset, null, 2));
        } else {
            console.log("✅ No mismatches found between HD.MaKhachHang and PH.MaKhachHang in top check.");
        }

        // 2. Check for Paid Invoices that would be hidden by the Strict Check
        const result2 = await pool.request().query(`
            SELECT TOP 20
                HD.MaHoaDon,
                HD.MaKhachHang AS InvoiceOwner,
                PH.MaPhieu,
                PH.TrangThaiPhieu,
                PH.MaKhachHang AS TicketOwner
            FROM HOADON HD
            JOIN PHIEU PH ON HD.MaHoaDon = PH.MaHoaDon
            WHERE PH.TrangThaiPhieu = N'Đã thanh toán'
        `);
        console.log("Samples of Paid Invoices:");
        console.log(JSON.stringify(result2.recordset, null, 2));


    } catch (err) {
        console.error("Error:", err);
    } finally {
        await sql.close(); // properly close connection
        process.exit(0);
    }
}

run();
