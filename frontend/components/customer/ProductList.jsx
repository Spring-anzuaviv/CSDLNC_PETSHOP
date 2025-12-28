"use client"
import { useState, useEffect, useRef } from "react"
import ProductDetailModal from "./ProductDetailModal"

export default function ProductList({ customerId }) {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(false)
    const [search, setSearch] = useState("")
    const [page, setPage] = useState(1)
    const [hasMore, setHasMore] = useState(true)
    const [selectedProduct, setSelectedProduct] = useState(null)
    const searchTimeout = useRef(null)

    const fetchProducts = async (reset = false) => {
        if (loading) return
        setLoading(true)
        try {
            const currentPage = reset ? 1 : page
            const res = await fetch(`http://localhost:5000/api/products?search=${search}&page=${currentPage}&limit=12`, {
                headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
            })
            const json = await res.json()
            if (json.success) {
                if (reset) {
                    setProducts(json.data)
                } else {
                    setProducts(prev => [...prev, ...json.data])
                }
                setHasMore(json.data.length === 12)
                setPage(currentPage + 1)
            }
        } catch (err) {
            console.error("Failed to fetch products", err)
        } finally {
            setLoading(false)
        }
    }

    // Debounced Search
    useEffect(() => {
        if (searchTimeout.current) clearTimeout(searchTimeout.current)
        searchTimeout.current = setTimeout(() => {
            setPage(1)
            fetchProducts(true)
        }, 500)
        return () => clearTimeout(searchTimeout.current)
    }, [search])

    // Infinite Scroll (Simple "Load More" for now or IntersectionObserver)
    const handleLoadMore = () => {
        fetchProducts(false)
    }

    // Icons mapping based on category
    const getIcon = (category) => {
        const c = category?.toLowerCase() || ''
        if (c.includes('thức ăn')) return '🍖'
        if (c.includes('thuốc') || c.includes('y tế')) return '💊'
        if (c.includes('vệ sinh') || c.includes('cát')) return '🚿'
        if (c.includes('phụ kiện')) return '🎀'
        if (c.includes('đồ chơi')) return '🎾'
        return '📦'
    }

    return (
        <div className="space-y-6">
            {/* Search Header */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <h2 className="text-xl font-bold text-[#4c3b8d]">Sản Phẩm</h2>
                <div className="relative w-full md:w-96">
                    <input
                        type="text"
                        placeholder="Tìm kiếm sản phẩm..."
                        className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#4c3b8d]"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                </div>
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map(product => (
                    <div
                        key={product.MaSanPham}
                        className="bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-100 p-5 cursor-pointer group flex flex-col justify-between h-full"
                        onClick={() => setSelectedProduct(product)}
                    >
                        <div>
                            <div className="text-xs font-bold text-[#f4a460] uppercase tracking-wide mb-2">
                                {product.PhanLoaiHang}
                            </div>
                            <h3 className="font-bold text-gray-800 text-lg mb-2 group-hover:text-[#4c3b8d] transition-colors line-clamp-2">
                                {product.TenHang}
                            </h3>
                        </div>

                        <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-50">
                            <span className="font-bold text-lg text-[#4c3b8d]">
                                {product.GiaBan?.toLocaleString('vi-VN')} đ
                            </span>
                            <button className="w-8 h-8 rounded-full bg-gray-50 text-[#4c3b8d] flex items-center justify-center group-hover:bg-[#4c3b8d] group-hover:text-white transition-colors">
                                ➜
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {!loading && products.length === 0 && (
                <div className="text-center py-20 text-gray-500">
                    <div className="text-4xl mb-4">📦</div>
                    <p>Không tìm thấy sản phẩm nào.</p>
                </div>
            )}

            {/* Load More */}
            {hasMore && products.length > 0 && (
                <div className="text-center pt-8">
                    <button
                        onClick={handleLoadMore}
                        disabled={loading}
                        className="px-6 py-2 rounded-full border border-gray-300 hover:bg-gray-50 text-sm font-medium transition-colors"
                    >
                        {loading ? 'Đang tải...' : 'Xem thêm'}
                    </button>
                </div>
            )}

            {/* Detail Modal */}
            {selectedProduct && (
                <ProductDetailModal
                    product={selectedProduct}
                    customerId={customerId}
                    onClose={() => setSelectedProduct(null)}
                />
            )}
        </div>
    )
}
