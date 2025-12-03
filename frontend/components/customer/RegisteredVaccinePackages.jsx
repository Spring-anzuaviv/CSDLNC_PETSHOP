"use client"
import { mockRegisteredVaccinations, mockPets, mockVaccines, mockChiTietPhieuTiem } from "@/lib/mockData"

export default function RegisteredVaccinePackages({ customerId }) {
  const packages = mockRegisteredVaccinations.filter((pkg) => pkg.ID_KhachHang === customerId)

  const getVaccineName = (vaccineId) => {
    const vaccine = mockVaccines.find((v) => v.ID_VacXin === vaccineId)
    return vaccine?.TenVacXin || `Vắc xin #${vaccineId}`
  }

  const getVaccineDetails = (vaccineId) => {
    return mockChiTietPhieuTiem.find((c) => c.ID_VacXin === vaccineId)
  }

  return (
    <div className="space-y-4">
      {packages.length === 0 ? (
        <p className="text-muted-foreground">Chưa đăng ký gói tiêm nào</p>
      ) : (
        packages.map((pkg) => {
          const pet = mockPets.find((p) => p.ID_ThuCung === pkg.ID_ThuCung)
          const completedShots = pkg.MuiTiem.filter((m) => m.TrangThai === "Đã tiêm").length
          const totalShots = pkg.MuiTiem.length
          const progress = (completedShots / totalShots) * 100

          return (
            <div key={pkg.ID_GoiTiem} className="bg-card border-l-4 border-l-primary rounded-lg p-4 shadow-md">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-semibold text-lg text-foreground">Gói tiêm cơ bản</p>
                  <p className="text-sm text-muted-foreground">Thú cưng: {pet?.TenThuCung}</p>
                  <p className="text-sm text-muted-foreground">Đăng ký: {pkg.NgayDangKy}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-sm font-medium text-white bg-success">
                  {pkg.TrangThai}
                </span>
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-foreground font-medium">Tiến độ tiêm phòng</span>
                  <span className="text-foreground font-medium">
                    {completedShots}/{totalShots} mũi
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div className="h-2 rounded-full transition-all bg-primary" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium text-foreground mb-2">Tình trạng từng mũi tiêm:</p>
                {pkg.MuiTiem.map((muiTiem, idx) => {
                  const vaccineDetails = getVaccineDetails(muiTiem.ID_VacXin)
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-sm p-3 bg-muted rounded border border-border"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{getVaccineName(muiTiem.ID_VacXin)}</p>
                        <p className="text-xs text-muted-foreground">Vắc xin ID: {muiTiem.ID_VacXin}</p>
                        {vaccineDetails && (
                          <p className="text-xs text-muted-foreground">Liều lượng: {vaccineDetails.LieuLuong}</p>
                        )}
                      </div>
                      <div className="text-right">
                        <span
                          className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                            muiTiem.TrangThai === "Đã tiêm"
                              ? "bg-green-100 text-success"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {muiTiem.TrangThai}
                        </span>
                        {vaccineDetails?.NgayTiem && (
                          <p className="text-xs text-muted-foreground mt-1">{vaccineDetails.NgayTiem}</p>
                        )}
                        {!vaccineDetails?.NgayTiem && muiTiem.NgayTiem && (
                          <p className="text-xs text-muted-foreground mt-1">{muiTiem.NgayTiem}</p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
