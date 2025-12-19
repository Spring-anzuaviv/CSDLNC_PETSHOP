"use client";
import { useEffect, useState } from "react";
import DataTable from "@/components/common/DataTable";

export default function BranchStats({ branchId }) {
  const [overview, setOverview] = useState({});
  const [petStats, setPetStats] = useState({});
  const [memberStats, setMemberStats] = useState({});
  const [vaccineStats, setVaccineStats] = useState([]);
  const [productStats, setProductStats] = useState([]);
  const [medicineStats, setMedicineStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const searchVaccines = async (keyword) => {
    try {
      if (!keyword?.trim()) {
        // load lại full list
        const res = await fetch(
          `http://localhost:5000/api/branches/${branchId}/stats`
        );
        const data = await res.json();
        setVaccineStats(data.vaccineStats || []);
        return;
      }

      const res = await fetch(
        `http://localhost:5000/api/branches/${branchId}/vaccines/search?name=${encodeURIComponent(
          keyword
        )}`
      );
      const data = await res.json();

      setVaccineStats(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.recordset)
          ? data.recordset
          : []
      );
    } catch (err) {
      console.error("Search vaccines error:", err);
    }
  };

  const searchMedicines = async (keyword) => {
    try {
      if (!keyword?.trim()) {
        const res = await fetch(
          `http://localhost:5000/api/branches/${branchId}/stats`
        );
        const data = await res.json();
        setMedicineStats(data.medicineStats || []);
        return;
      }

      const res = await fetch(
        `http://localhost:5000/api/branches/${branchId}/medicines/search?name=${encodeURIComponent(
          keyword
        )}`
      );
      const data = await res.json();

      setMedicineStats(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.recordset)
          ? data.recordset
          : []
      );
    } catch (err) {
      console.error("Search medicines error:", err);
    }
  };

  const searchProducts = async (keyword) => {
    try {
      if (!keyword?.trim()) {
        const res = await fetch(
          `http://localhost:5000/api/branches/${branchId}/stats`
        );
        const data = await res.json();
        setProductStats(data.productStats || []);
        return;
      }

      const res = await fetch(
        `http://localhost:5000/api/branches/${branchId}/products/search?name=${encodeURIComponent(
          keyword
        )}`
      );
      const data = await res.json();

      setProductStats(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.recordset)
          ? data.recordset
          : []
      );
    } catch (err) {
      console.error("Search products error:", err);
    }
  };

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(
          `http://localhost:5000/api/branches/${branchId}/stats`
        );
        const data = await res.json();

        setOverview(data.overview || {});
        setPetStats(data.petStats || {});
        setMemberStats(data.memberStats || {});
        setVaccineStats(data.vaccineStats || []);
        setProductStats(data.productStats || []);
        setMedicineStats(data.medicineStats || []);
      } catch (error) {
        console.error("Lỗi khi lấy dữ liệu:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [branchId]);

  if (loading) return <p>Đang tải dữ liệu...</p>;

  const vaccineColumns = [
    { key: "TenVacXin", label: "Tên vắc xin" },
    { key: "TonKho", label: "Tồn kho" },
  ];

  const productColumns = [
    { key: "TenHang", label: "Tên sản phẩm" },
    { key: "TonKho", label: "Tồn kho" },
  ];

  const medicineColumns = [
    { key: "TenThuoc", label: "Tên thuốc" },
    { key: "TonKho", label: "Tồn kho" },
  ];
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-foreground">
        Thống kê chi nhánh {branchId}
      </h2>
{/* SoDichVu_HoaDonTB
: 
1
SoHoaDon
: 
10
SoNhanVien
: 
11
SoPhieuDichVu
: 
10
TrungBinhDanhGiaNhanVien
: 
4
TrungBinhDanhGiaPhieu
: 
4 */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <div className="bg-primary text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng nhân viên</p>
          <p className="text-4xl font-bold mt-2">
            {overview.SoNhanVien || 0}
          </p>
        </div>
        <div className="bg-accent text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Tổng hóa đơn</p>
          <p className="text-4xl font-bold mt-2">
            {overview.SoHoaDon || 0}
          </p>
        </div>
        <div className="bg-success text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Số phiếu dịch vụ</p>
          <p className="text-4xl font-bold mt-2">{overview.SoPhieuDichVu || 0}</p>
        </div>
        <div className="bg-success text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Số phiếu/hóa đơn</p>
          <p className="text-4xl font-bold mt-2">{overview.SoDichVu_HoaDonTB || 0}</p>
        </div>
        <div className="bg-warning text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Đánh giá nhân viên</p>
          <p className="text-2xl font-bold mt-2">
            {overview.TrungBinhDanhGiaNhanVien || 0}
          </p>
        </div>
        <div className="bg-warning text-white rounded-lg p-6 shadow-md">
          <p className="text-sm opacity-80">Đánh giá dịch vụ</p>
          <p className="text-2xl font-bold mt-2">
            {overview.TrungBinhDanhGiaPhieu || 0}
          </p>
        </div>
      </div>

      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-4">
          Thống kê thú cưng theo loài
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(petStats).map(([key, value]) => (
            <div key={key} className="bg-muted rounded-lg p-4">
              <p className="text-sm text-muted-foreground">{key}</p>
              <p className="text-3xl font-bold text-primary mt-2">
                {value.SoLuong || 0}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-card rounded-lg shadow-md p-6 border border-border">
        <h3 className="text-xl font-semibold text-foreground mb-4">
          Thống kê hội viên theo hạng
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Object.entries(memberStats).map(([key, value]) => (
            <div key={key} className="bg-muted rounded-lg p-4">
              <p className="text-sm text-muted-foreground">{key}</p>
              <p className="text-3xl font-bold text-accent mt-2">
                {value.SoLuong || 0}
              </p>
            </div>
          ))}
        </div>
      </div>

      <DataTable
        title="Tồn kho vắc xin"
        columns={vaccineColumns}
        data={vaccineStats}
        searchable={true}
        paginated
        onSearch={searchVaccines}
      />
      <DataTable
        title="Tồn kho thuốc"
        columns={medicineColumns}
        data={medicineStats}
        searchable={true}
        paginated
        onSearch={searchMedicines}
      />
      <DataTable
        title="Tồn kho sản phẩm bán lẻ"
        columns={productColumns}
        data={productStats}
        searchable={true}
        paginated
        onSearch={searchProducts}
      />
    </div>
  );
}
