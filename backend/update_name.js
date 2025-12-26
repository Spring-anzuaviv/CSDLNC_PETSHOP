import { sql, poolPromise } from './db.js';

async function updateName() {
    try {
        const pool = await poolPromise;
        const customerId = 'KH00000002'; 
        const newName = 'Đinh My';

        console.log(`🛠 UPDATE HoTenKhachHang for ${customerId} to '${newName}'...`);

        await pool.request()
            .query(`UPDATE KHACHHANG SET HoTenKhachHang = N'${newName}' WHERE MaKhachHang = '${customerId}'`);

        console.log("✅ Update Success!");
        process.exit(0);
    } catch (err) {
        console.error("❌ Error:", err);
        process.exit(1);
    }
}

updateName();
