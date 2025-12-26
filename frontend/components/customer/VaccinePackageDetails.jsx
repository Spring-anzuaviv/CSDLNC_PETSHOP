"use client"
import { useState, useEffect } from "react"

export default function VaccinePackageDetails({ customerId, refreshKey }) {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!customerId) return

    const fetchPackages = async () => {
      setLoading(true)
      try {
        const res = await fetch(`http://localhost:5000/api/vaccine-packages/customer/${customerId}`, {
          headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
        })
        const json = await res.json()
        if (json.success) {
          setPackages(json.data)
        }
      } catch (err) {
        console.error("Failed to fetch customer packages", err)
      } finally {
        setLoading(false)
      }
    }

    fetchPackages()
  }, [customerId, refreshKey])

  if (loading) return <p className="text-center text-gray-500">Đang tải...</p>

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-gray-800 border-b pb-2">Đăng ký của bạn</h3>
      {packages.length === 0 ? (
        <p className="text-muted-foreground italic">Chưa đăng ký gói tiêm nào</p>
      ) : (
        packages.map((pkg) => (
          <div key={pkg.MaLichHen} className="bg-white border-l-4 border-l-primary rounded-lg p-4 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-lg text-primary">{pkg.TenGoi}</p>
                <p className="text-sm text-gray-600">Thú cưng: <span className="font-semibold">{pkg.TenThuCung}</span></p>
                <p className="text-sm text-gray-500">Ngày đăng ký: {new Date(pkg.NgayDangKy).toLocaleString()}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${pkg.TrangThai === 'Mới' ? 'bg-blue-100 text-blue-700' :
                  pkg.TrangThai === 'Đã hủy' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-700'
                }`}>
                {pkg.TrangThai}
              </span>
            </div>

            <div className="mt-3 pt-3 border-t border-dashed">
              <p className="text-sm text-gray-500">
                Gói bao gồm {pkg.TongMui} mũi. Chi tiết lịch trình sẽ được cập nhật khi đến khám.
              </p>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
