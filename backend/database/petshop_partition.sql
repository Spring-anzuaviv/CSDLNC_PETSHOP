USE PetShop;
GO

SELECT
	fg.name AS filegroupName,
	mf.name as logicalFileName,
	mf.physical_name as physicalFilePath, 
	mf.size / 128 as sizeinMB
FROM sys.filegroups fg join sys.master_files mf on fg.data_space_id = mf.data_space_id
WHERE mf.database_id = DB_ID('PetShop')

-- ==========================================================================================
-- 1. TẠO FILEGROUPS VÀ FILES
-- ==========================================================================================
IF NOT EXISTS (SELECT name FROM sys.filegroups WHERE name = 'FG_HISTORY') ALTER DATABASE PetShop ADD FILEGROUP FG_HISTORY;
IF NOT EXISTS (SELECT name FROM sys.filegroups WHERE name = 'FG_2024')    ALTER DATABASE PetShop ADD FILEGROUP FG_2024;
IF NOT EXISTS (SELECT name FROM sys.filegroups WHERE name = 'FG_2025')    ALTER DATABASE PetShop ADD FILEGROUP FG_2025;
IF NOT EXISTS (SELECT name FROM sys.filegroups WHERE name = 'FG_FUTURE')  ALTER DATABASE PetShop ADD FILEGROUP FG_FUTURE;
GO

ALTER DATABASE PetShop ADD FILE (NAME = N'PetShop_History', FILENAME = N'/var/opt/mssql/data/PetShop_History.ndf') TO FILEGROUP FG_HISTORY;
ALTER DATABASE PetShop ADD FILE (NAME = N'PetShop_2024',    FILENAME = N'/var/opt/mssql/data/PetShop_2024.ndf')    TO FILEGROUP FG_2024;
ALTER DATABASE PetShop ADD FILE (NAME = N'PetShop_2025',    FILENAME = N'/var/opt/mssql/data/PetShop_2025.ndf')    TO FILEGROUP FG_2025;
ALTER DATABASE PetShop ADD FILE (NAME = N'PetShop_Future',  FILENAME = N'/var/opt/mssql/data/PetShop_Future.ndf')  TO FILEGROUP FG_FUTURE;
GO


-- ==========================================================================================
-- 2. TẠO PARTITION FUNCTIONS & SCHEMES MỚI
-- ==========================================================================================
-- Xóa Function/Scheme PHIEU nếu đã tồn tại (để chạy lại không lỗi)
IF EXISTS (SELECT 1 FROM sys.partition_schemes WHERE name = 'ps_YearPartition_D')
    DROP PARTITION SCHEME ps_YearPartition_D;
IF EXISTS (SELECT 1 FROM sys.partition_functions WHERE name = 'pf_YearPartition_D')
    DROP PARTITION FUNCTION pf_YearPartition_D;
GO

CREATE PARTITION FUNCTION pf_YearPartition_D (DATE)
AS RANGE RIGHT FOR VALUES ('2024-01-01', '2025-01-01', '2026-01-01');
GO

CREATE PARTITION SCHEME ps_YearPartition_D
AS PARTITION pf_YearPartition_D
TO (FG_HISTORY, FG_2024, FG_2025, FG_FUTURE);
GO

-- ==========================================================================================
-- 3. PARTITION TABLE: PHIEU (NgayLap - DATE)
-- ==========================================================================================
-- A. Drop các FK trỏ tới PHIEU trước khi đổi clustered index
IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE object_id = OBJECT_ID(N'FK_PHIEUKHAMBENH_PHIEU'))
    ALTER TABLE PHIEUKHAMBENH DROP CONSTRAINT FK_PHIEUKHAMBENH_PHIEU;

IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE object_id = OBJECT_ID(N'FK_PHIEUTIEMPHONG_PHIEU'))
    ALTER TABLE PHIEUTIEMPHONG DROP CONSTRAINT FK_PHIEUTIEMPHONG_PHIEU;

IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE object_id = OBJECT_ID(N'FK_PHIEUMUAHANG_PHIEU'))
    ALTER TABLE PHIEUMUAHANG DROP CONSTRAINT FK_PHIEUMUAHANG_PHIEU;

IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE object_id = OBJECT_ID(N'FK_DANHGIA_PHIEU'))
    ALTER TABLE DANHGIA DROP CONSTRAINT FK_DANHGIA_PHIEU;
GO

-- B. Drop PK cũ
IF OBJECT_ID(N'PK_PHIEU', N'PK') IS NOT NULL
    ALTER TABLE PHIEU DROP CONSTRAINT PK_PHIEU;
GO

-- C. Drop clustered index partition cũ (nếu có)
IF EXISTS (
    SELECT 1
    FROM sys.indexes
    WHERE name = 'CI_PHIEU_Partition'
      AND object_id = OBJECT_ID(N'PHIEU')
)
    DROP INDEX CI_PHIEU_Partition ON PHIEU;
GO

-- D. Tạo Clustered Index mới trên Partition Scheme -> CHUYỂN DỮ LIỆU
CREATE CLUSTERED INDEX CI_PHIEU_Partition
ON PHIEU (NgayLap, MaPhieu)
ON ps_YearPartition_D(NgayLap);
GO

-- E. Tạo lại PK Non-Clustered
IF OBJECT_ID(N'PK_PHIEU', N'PK') IS NULL
BEGIN
    ALTER TABLE PHIEU
    ADD CONSTRAINT PK_PHIEU PRIMARY KEY NONCLUSTERED (MaPhieu) ON [PRIMARY];
END
GO


-- ==========================================================================================
-- 4. KHÔI PHỤC FK
-- ==========================================================================================
IF OBJECT_ID(N'FK_PHIEUKHAMBENH_PHIEU', N'F') IS NULL
    ALTER TABLE PHIEUKHAMBENH
    ADD CONSTRAINT FK_PHIEUKHAMBENH_PHIEU
    FOREIGN KEY (MaPhieuKham) REFERENCES PHIEU (MaPhieu);

IF OBJECT_ID(N'FK_PHIEUTIEMPHONG_PHIEU', N'F') IS NULL
    ALTER TABLE PHIEUTIEMPHONG
    ADD CONSTRAINT FK_PHIEUTIEMPHONG_PHIEU
    FOREIGN KEY (MaPhieuTiemPhong) REFERENCES PHIEU (MaPhieu);

IF OBJECT_ID(N'FK_PHIEUMUAHANG_PHIEU', N'F') IS NULL
    ALTER TABLE PHIEUMUAHANG
    ADD CONSTRAINT FK_PHIEUMUAHANG_PHIEU
    FOREIGN KEY (MaPhieuMuaHang) REFERENCES PHIEU (MaPhieu);

IF OBJECT_ID(N'FK_DANHGIA_PHIEU', N'F') IS NULL
    ALTER TABLE DANHGIA
    ADD CONSTRAINT FK_DANHGIA_PHIEU
    FOREIGN KEY (MaPhieu) REFERENCES PHIEU (MaPhieu);
GO



-- ==========================================================================================
-- 5. (TUỲ CHỌN) DỌN DẸP SCHEME CŨ (NẾU TRƯỚC ĐÓ BẠN TỪNG DÙNG ps_YearPartition/pf_YearPartition)
-- CHỈ DROP ĐƯỢC KHI KHÔNG CÒN INDEX NÀO DÙNG SCHEME CŨ
-- ==========================================================================================
IF EXISTS (SELECT 1 FROM sys.partition_schemes WHERE name = 'ps_YearPartition')
BEGIN
    -- nếu có index cũ của PHIEU trên scheme cũ thì drop (tên index có thể khác tuỳ bạn)
    IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'CI_PHIEU_Partition' AND object_id = OBJECT_ID(N'PHIEU'))
        DROP INDEX CI_PHIEU_Partition ON PHIEU;

    DROP PARTITION SCHEME ps_YearPartition;
END

IF EXISTS (SELECT 1 FROM sys.partition_functions WHERE name = 'pf_YearPartition')
BEGIN
    DROP PARTITION FUNCTION pf_YearPartition;
END
GO