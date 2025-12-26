import { sql, poolPromise } from './db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function applyCustomerSQL() {
    try {
        const pool = await poolPromise;
        const sqlFilePath = path.join(__dirname, '../database/sp_KHACHHANG.sql');
        const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');

        // Extract just sp_SearchProducts part if possible, or run all. Running all is safer for consistency.
        // Or split by GO
        const commands = sqlContent.split(/^\s*GO\s*$/gm);

        for (const cmd of commands) {
            if (cmd.includes('sp_SearchProducts')) {
                 try {
                    await pool.request().query(cmd);
                    console.log("✅ sp_SearchProducts Updated.");
                } catch (e) {
                    console.warn("⚠️ Warning on command:", e.message);
                }
            }
        }
        
        process.exit(0);
    } catch (err) {
        console.error("❌ Failed:", err);
        process.exit(1);
    }
}

applyCustomerSQL();
