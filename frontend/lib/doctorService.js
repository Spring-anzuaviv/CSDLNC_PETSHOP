const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`, // Gửi kèm token xác thực
    };
};

// 1. Tìm kiếm thú cưng & Lịch sử
export async function searchPets(keyword) {
    const res = await fetch(`${API_BASE_URL}/api/doctor/pets?keyword=${keyword}`, {
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error("Lỗi tìm kiếm thú cưng");
    return res.json();
}

export async function getPetHistory(petId) {
    const res = await fetch(`${API_BASE_URL}/api/doctor/pets/${petId}/history`, {
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error("Lỗi lấy lịch sử khám");
    return res.json();
}

// 2. Quản lý Phiếu Khám
export async function searchExamRecords(keyword) {
    const res = await fetch(`${API_BASE_URL}/api/doctor/exams?keyword=${keyword}`, {
        headers: getAuthHeaders(),
    });
    return res.json();
}

export async function getExamDetail(examId) {
    const res = await fetch(`${API_BASE_URL}/api/doctor/exams/${examId}`, {
        headers: getAuthHeaders(),
    });
    return res.json();
}

export async function updateExamRecord(examId, data) {
    const res = await fetch(`${API_BASE_URL}/api/doctor/exams/${examId}`, {
        method: "PUT",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || "Lỗi cập nhật phiếu");
    return result;
}

// 3. Quản lý Vắc-xin & Tiêm phòng
export async function searchVaccines(keyword) {
    const res = await fetch(`${API_BASE_URL}/api/doctor/vaccines?keyword=${keyword}`, {
        headers: getAuthHeaders(),
    });
    return res.json();
}

export async function getVaccinationRecord(recordId) {
    const res = await fetch(`${API_BASE_URL}/api/doctor/vaccination-records/${recordId}`, {
        headers: getAuthHeaders(),
    });
    if (!res.ok) throw new Error("Lỗi lấy phiếu tiêm");
    return res.json();
}

export async function addVaccineItem(data) {
    const res = await fetch(`${API_BASE_URL}/api/doctor/vaccination-records/item`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message || "Lỗi thêm vắc xin");
    return result;
}

export async function deleteVaccineItem(maPhieu, maVacXin) {
    const res = await fetch(`${API_BASE_URL}/api/doctor/vaccination-records/item`, {
        method: "DELETE",
        headers: getAuthHeaders(),
        body: JSON.stringify({ maPhieuTiemPhong: maPhieu, maVacXin }),
    });
    return res.json();
}
export async function createPrescription(data) {
    const res = await fetch(`${API_BASE_URL}/api/doctor/prescriptions`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) throw new Error(result.message);
    return result;
}