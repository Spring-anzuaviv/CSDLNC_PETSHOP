import { sql, poolPromise } from '../db.js';

async function updateReceiptSPs() {
    try {
        const pool = await poolPromise;
        
        console.log("🚀 Updating Receipt SPs to filter 'Đã thanh toán'...");

        // 1. Update sp_GetExamReceipts
        await pool.request().query(`
            CREATE OR ALTER PROCEDURE sp_GetExamReceipts
                @MaKhachHang CHAR(10),
                @Search NVARCHAR(100) = NULL,
                @Page INT = 1,
                @PageSize INT = 20
            AS
            BEGIN
                SET NOCOUNT ON;
                DECLARE @Offset INT = (@Page - 1) * @PageSize;

                SELECT 
                    PK.MaPhieuKham AS MaPhieu,
                    TC.TenThuCung,
                    PK.TrieuChung,
                    PK.ChanDoan,
                    PK.NgayKham,
                    PK.NgayHenTaiKham,
                    COUNT(*) OVER() AS Total
                FROM PHIEUKHAMBENH PK
                JOIN PHIEU P ON PK.MaPhieuKham = P.MaPhieu
                JOIN THUCUNG TC ON PK.MaThuCung = TC.MaThuCung
                WHERE P.MaKhachHang = @MaKhachHang
                AND P.TrangThaiPhieu = N'Đã thanh toán' -- Only Paid
                AND (@Search IS NULL OR TC.TenThuCung LIKE N'%' + @Search + N'%')
                ORDER BY PK.NgayKham DESC
                OFFSET @Offset ROWS
                FETCH NEXT @PageSize ROWS ONLY;
            END
        `);

        // 2. Update sp_GetVaccineReceipts
        await pool.request().query(`
            CREATE OR ALTER PROCEDURE sp_GetVaccineReceipts
                @MaKhachHang CHAR(10),
                @Search NVARCHAR(100) = NULL,
                @Page INT = 1,
                @PageSize INT = 20
            AS
            BEGIN
                SET NOCOUNT ON;
                DECLARE @Offset INT = (@Page - 1) * @PageSize;

                SELECT 
                    PTP.MaPhieuTiemPhong AS MaPhieu,
                    TC.TenThuCung,
                    P.NgayLap AS NgayTiem,
                    GT.TenGoi,
                    PTP.TongTienTiem AS TongTien,
                    (
                        SELECT STRING_AGG(V.TenVacXin, ', ') WITHIN GROUP (ORDER BY V.TenVacXin)
                        FROM GOITIEM_VACXIN GV
                        JOIN VACXIN V ON GV.MaVacXin = V.MaVacXin
                        WHERE GV.MaGoiTiem = PTP.MaGoiTiem
                    ) AS VaccinesSummary,
                    COUNT(*) OVER() AS Total
                FROM PHIEUTIEMPHONG PTP
                JOIN PHIEU P ON PTP.MaPhieuTiemPhong = P.MaPhieu
                JOIN THUCUNG TC ON PTP.MaThuCung = TC.MaThuCung
                LEFT JOIN GOITIEMPHONG GT ON PTP.MaGoiTiem = GT.MaGoiTiem
                WHERE P.MaKhachHang = @MaKhachHang
                AND P.TrangThaiPhieu = N'Đã thanh toán' -- Only Paid
                AND (@Search IS NULL OR TC.TenThuCung LIKE N'%' + @Search + N'%')
                ORDER BY P.NgayLap DESC
                OFFSET @Offset ROWS
                FETCH NEXT @PageSize ROWS ONLY;
            END
        `);

        console.log("✅ SPs Updated Successfully!");
        process.exit(0);
    } catch (err) {
        console.error("❌ Update Failed:", err);
        process.exit(1);
    }
}

updateReceiptSPs();
