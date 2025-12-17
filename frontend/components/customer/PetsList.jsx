"use client"
import { useState, useEffect, useRef } from "react"
import DataTable from "@/components/common/DataTable"
import FormField from "@/components/common/FormField"

export default function PetsList() {
  const [showForm, setShowForm] = useState(false)
  const [pets, setPets] = useState([])
  const [loading, setLoading] = useState(true)
  /* State for Search & Suggestions */
  const [searchTerm, setSearchTerm] = useState("")
  const [suggestions, setSuggestions] = useState([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState(null)
  const searchWrapperRef = useRef(null)

  const [formData, setFormData] = useState({
    TenThuCung: "",
    Loai: "",
    Giong: "",
    NgaySinh: "",
    GioiTinh: "",
    TinhTrangSucKhoe: "",
  })

  // Function to fetch pets with optional search term
  const fetchPets = async (search = "") => {
    setLoading(true)
    try {
      const userStr = localStorage.getItem("user")
      if (!userStr) return

      const user = JSON.parse(userStr)
      const customerId = user.MaKhachHang || user.id

      if (!customerId) return

      // Append search query if present
      const url = `http://localhost:5000/api/customers/${customerId}/pets${search ? `?search=${encodeURIComponent(search)}` : ""}`

      const res = await fetch(url, {
        headers: {
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        }
      })

      const data = await res.json()
      if (data.success) {
        setPets(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch pets:", error)
    } finally {
      setLoading(false)
    }
  }

  // Initial fetch
  useEffect(() => {
    fetchPets()
  }, [])


  /* Handle Click Outside to Close Dropdown */
  useEffect(() => {
    function handleClickOutside(event) {
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(event.target)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  /* Fetch Suggestions with Debounce */
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!searchTerm.trim()) {
        setSuggestions([])
        setShowSuggestions(false)
        return
      }

      try {
        const userStr = localStorage.getItem("user")
        if (!userStr) return
        const user = JSON.parse(userStr)
        const customerId = user.MaKhachHang || user.id

        if (!customerId) return

        const res = await fetch(`http://localhost:5000/api/customers/${customerId}/pets/suggest?search=${encodeURIComponent(searchTerm)}`, {
          headers: {
            "Authorization": `Bearer ${localStorage.getItem("token")}`
          }
        })
        const data = await res.json()
        if (data.success) {
          setSuggestions(data.data)
          setShowSuggestions(true)
        }
      } catch (error) {
        console.error("Failed to fetch suggestions:", error)
        // Fail silently for suggestions
      }
    }

    const timerId = setTimeout(() => {
      fetchSuggestions()
    }, 300)

    return () => clearTimeout(timerId)
  }, [searchTerm])


  // Handle Search Input Change
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value)
  }

  // Handle Search Submit (Enter key or Button)
  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setShowSuggestions(false) // Close dropdown on submit
    fetchPets(searchTerm)
  }

  // Handle Suggestion Click
  const handleSuggestionClick = (pet) => {
    setSearchTerm(pet.TenThuCung)
    setShowSuggestions(false)
    // Optional: Auto submit or just fill? User said "auto fill and close dropdown".
    // "không bắt buộc tự submit, nhưng nếu bạn thấy UX tốt thì có thể tự submit luôn"
    // Let's auto submit for better UX
    fetchPets(pet.TenThuCung)
  }

  const handleAddPet = async (e) => {
    e.preventDefault()
    setSaved(false)
    setError(null)

    try {
      const userStr = localStorage.getItem("user")
      if (!userStr) return
      const user = JSON.parse(userStr)
      const customerId = user.MaKhachHang || user.id

      if (!customerId) {
        setError("Lỗi: Không tìm thấy thông tin khách hàng")
        return
      }

      const res = await fetch(`http://localhost:5000/api/customers/${customerId}/pets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("token")}`
        },
        body: JSON.stringify(formData)
      })

      const data = await res.json()
      if (data.success) {
        setSaved(true)
        setShowForm(false)
        // Reset form
        setFormData({
          TenThuCung: "",
          Loai: "",
          Giong: "",
          NgaySinh: "",
          GioiTinh: "",
          TinhTrangSucKhoe: "",
        })
        // Refresh list
        fetchPets(searchTerm)
        setTimeout(() => setSaved(false), 3000)
      } else {
        setError(data.message || "Thêm thú cưng thất bại")
      }

    } catch (error) {
      console.error("Failed to add pet:", error)
      setError("Lỗi hệ thống khi thêm thú cưng")
    }
  }

  const columns = [
    { key: "TenThuCung", label: "Tên thú cưng" },
    { key: "Loai", label: "Loại" },
    { key: "Giong", label: "Giống" },
    { key: "NgaySinh", label: "Ngày sinh" },
    { key: "GioiTinh", label: "Giới tính" },
    { key: "TinhTrangSucKhoe", label: "Tình trạng sức khỏe" },
  ]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-foreground">Danh sách thú cưng</h2>
          {saved && <span className="text-success font-semibold animate-fade-in">✓ Thêm thành công</span>}
          {error && <span className="text-destructive font-semibold animate-fade-in">❌ {error}</span>}
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition"
        >
          {showForm ? "❌ Hủy" : "➕ Thêm thú cưng"}
        </button>
      </div>

      {/* Server-side Search Input */}
      {/* Server-side Search Input with Autocomplete */}
      <div className="relative" ref={searchWrapperRef}>
        <form onSubmit={handleSearchSubmit} className="relative z-10">
          <input
            type="text"
            placeholder="Tìm kiếm thú cưng (nhấn Enter)..."
            value={searchTerm}
            onChange={handleSearchChange}
            onFocus={() => {
              if (searchTerm.trim() && suggestions.length > 0) setShowSuggestions(true);
            }}
            className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 transform -translate-y-1/2 px-4 py-1 bg-secondary text-secondary-foreground rounded-md text-sm hover:bg-secondary/80"
          >
            Tìm
          </button>
        </form>

        {/* Suggestions Dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-full left-0 right-0 bg-white border border-border rounded-lg shadow-lg mt-1 z-50 max-h-60 overflow-auto">
            <ul className="py-1">
              {suggestions.map((pet) => (
                <li
                  key={pet.MaThuCung}
                  onClick={() => handleSuggestionClick(pet)}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex flex-col border-b last:border-b-0 border-gray-100"
                >
                  <span className="font-semibold text-foreground">{pet.TenThuCung}</span>
                  <span className="text-xs text-muted-foreground">
                    {pet.Loai} • {pet.Giong} • {pet.TinhTrangSucKhoe || "N/A"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {showForm && (
        <div className="bg-card rounded-lg shadow-md p-6 border border-border">
          <h3 className="text-xl font-semibold text-foreground mb-4">Thêm thú cưng mới</h3>
          <form onSubmit={handleAddPet} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Tên thú cưng"
              name="TenThuCung"
              value={formData.TenThuCung}
              onChange={(e) => setFormData({ ...formData, TenThuCung: e.target.value })}
              placeholder="Nhập tên thú cưng"
              required
            />
            <FormField
              label="Loại"
              name="Loai"
              type="select"
              value={formData.Loai}
              onChange={(e) => setFormData({ ...formData, Loai: e.target.value })}
              options={[
                { value: "Chó", label: "Chó" },
                { value: "Mèo", label: "Mèo" },
                { value: "Thỏ", label: "Thỏ" },
                { value: "Khác", label: "Khác" },
              ]}
              required
            />
            <FormField
              label="Giống"
              name="Giong"
              value={formData.Giong}
              onChange={(e) => setFormData({ ...formData, Giong: e.target.value })}
              placeholder="Nhập giống"
            />
            <FormField
              label="Ngày sinh"
              name="NgaySinh"
              type="date"
              value={formData.NgaySinh}
              onChange={(e) => setFormData({ ...formData, NgaySinh: e.target.value })}
              required
            />
            <FormField
              label="Giới tính"
              name="GioiTinh"
              type="select"
              value={formData.GioiTinh}
              onChange={(e) => setFormData({ ...formData, GioiTinh: e.target.value })}
              options={[
                { value: "Đực", label: "Đực" },
                { value: "Cái", label: "Cái" },
              ]}
              required
            />
            <FormField
              label="Tình trạng sức khỏe"
              name="TinhTrangSucKhoe"
              type="select"
              value={formData.TinhTrangSucKhoe}
              onChange={(e) => setFormData({ ...formData, TinhTrangSucKhoe: e.target.value })}
              options={[
                { value: "Khỏe mạnh", label: "Khỏe mạnh" },
                { value: "Cần theo dõi", label: "Cần theo dõi" },
                { value: "Bệnh", label: "Bệnh" },
              ]}
              required
            />
            <div className="col-span-full flex gap-2">
              <button
                type="submit"
                className="flex-1 py-2 bg-success text-white rounded-lg hover:bg-green-600 transition"
              >
                Lưu
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="flex-1 py-2 bg-muted text-foreground rounded-lg hover:opacity-80 transition"
              >
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      <DataTable
        columns={columns}
        data={pets}
        title="Thú cưng của bạn"
        searchable={false} // Disable client-side search
        paginated
        loading={loading}
      />
    </div>
  )
}
