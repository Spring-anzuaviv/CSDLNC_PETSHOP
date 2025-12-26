"use client"
import { useState, useEffect } from "react"

export default function MembershipInfo({ customerId }) {
    const [membership, setMembership] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchMembership = async () => {
            try {
                const res = await fetch(`http://localhost:5000/api/membership/customer/${customerId}`, {
                    headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
                })
                const json = await res.json()
                if (json.success && json.data) {
                    setMembership(json.data)
                }
            } catch (err) {
                console.error("Failed to fetch membership", err)
            } finally {
                setLoading(false)
            }
        }
        if (customerId) fetchMembership()
    }, [customerId])

    if (loading) return (
        <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#4c3b8d]"></div>
        </div>
    )

    if (!membership) {
        return (
            <div className="bg-white rounded-xl p-8 shadow-sm text-center border-2 border-dashed border-gray-200">
                <div className="text-4xl mb-3 grayscale opacity-50">🐾</div>
                <h3 className="text-xl font-bold mb-2 text-[#4c3b8d]">Chưa là hội viên</h3>
                <p className="text-gray-500">Hãy đăng ký tại quầy để tích điểm và nhận ưu đãi!</p>
            </div>
        )
    }

    // Logic for Thresholds (From Step 772)
    const calculateProgress = (rank, totalSpent) => {
        let currentLevel = 'Cơ bản';
        let nextLevel = 'Thân thiết';
        let targetAmount = 5000000;

        const r = rank?.toLowerCase() || ''
        if (r.includes('thân thiết') || r.includes('gold')) {
            currentLevel = 'Thân thiết';
            nextLevel = 'VIP';
            targetAmount = 12000000; // Corrected threshold
        } else if (r.includes('vip')) {
            currentLevel = 'VIP';
            nextLevel = 'Max Level';
            targetAmount = 12000000;
        }

        let percent = 0;
        if (currentLevel === 'VIP') {
            percent = 100;
        } else {
            if (totalSpent >= targetAmount) {
                percent = 100;
            } else {
                percent = (totalSpent / targetAmount) * 100
            }
        }

        return { percent: Math.min(100, Math.max(0, percent)), nextLevel, targetAmount, currentLevel };
    }

    const { percent, nextLevel, targetAmount, currentLevel } = calculateProgress(membership.Cap, membership.ChiTieuTrenNam)


    // Visuals (From Step 762 - Pet Shop Style)
    const getRankBadge = (rank) => {
        const r = rank?.toLowerCase() || ''
        if (r.includes('vip')) return 'bg-[#f4a460] text-white border-white'
        if (r.includes('thân thiết')) return 'bg-[#4c3b8d] text-white border-white'
        return 'bg-gray-200 text-gray-700 border-white'
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-[#4c3b8d]">Thẻ Hội Viên</h2>
                <p className="text-gray-500 text-sm">Tích điểm đổi quà cho thú cưng của bạn</p>
            </div>

            {/* Pet Shop Brand Card Design (Restored) */}
            <div className="relative w-full max-w-md mx-auto aspect-[1.586/1] rounded-2xl overflow-hidden shadow-xl transition-transform hover:scale-[1.01] bg-[#4c3b8d] text-white">

                {/* Background Pattern (Paw Prints) */}
                <div className="absolute inset-0 opacity-10 pointer-events-none">
                    <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                        <pattern id="paws" x="0" y="0" width="60" height="60" patternUnits="userSpaceOnUse">
                            <text x="10" y="30" fontSize="20" fill="white">🐾</text>
                            <text x="40" y="50" fontSize="15" fill="white" transform="rotate(30 40,50)">🐾</text>
                        </pattern>
                        <rect x="0" y="0" width="100%" height="100%" fill="url(#paws)" />
                    </svg>
                </div>

                {/* Decorative Curves */}
                <div className="absolute top-0 right-0 w-48 h-48 bg-[#6b5ba8] rounded-full blur-3xl -mr-10 -mt-10 opacity-50"></div>
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#f4a460] rounded-full blur-3xl -ml-10 -mb-10 opacity-40"></div>

                <div className="relative z-10 h-full flex flex-col justify-between p-6">
                    {/* Header */}
                    <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-xl shadow-md text-[#4c3b8d]">
                                🐶
                            </div>
                            <div>
                                <h3 className="font-bold text-lg leading-tight">PetCareX</h3>
                                <p className="text-[10px] uppercase tracking-wider opacity-80">Member Card</p>
                            </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase shadow-sm border-2 ${getRankBadge(membership.Cap)}`}>
                            {membership.Cap}
                        </span>
                    </div>

                    {/* Middle: Card Number */}
                    <div className="mt-2">
                        <p className="text-xs opacity-70 mb-1 uppercase">Mã số thẻ</p>
                        <p className="font-mono text-2xl tracking-widest font-bold text-[#f4a460] drop-shadow-sm">
                            {membership.MaThe}
                        </p>
                    </div>

                    {/* Footer: Stats */}
                    <div className="flex justify-between items-end border-t border-white/20 pt-4 mt-2">
                        <div>
                            <p className="text-[10px] uppercase opacity-70">Điểm tích lũy</p>
                            <p className="text-2xl font-bold">{membership.DiemLoyalty} <span className="text-sm font-normal opacity-80">điểm</span></p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] uppercase opacity-70">Tổng chi tiêu</p>
                            <p className="text-lg font-bold">{membership.ChiTieuTrenNam?.toLocaleString('vi-VN')} đ</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Friendly Progress Section with Correct Logic */}
            {currentLevel !== 'VIP' ? (
                <div className="max-w-md mx-auto bg-white rounded-xl p-5 border border-gray-100 shadow-sm">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="bg-orange-100 p-2 rounded-full text-[#e8894a]">🎯</div>
                        <div>
                            <h4 className="font-bold text-gray-800 text-sm">Mục tiêu tiếp theo: {nextLevel}</h4>
                            <p className="text-xs text-gray-500">
                                Chi tiêu thêm <span className="font-semibold text-[#4c3b8d]">{(targetAmount - membership.ChiTieuTrenNam)?.toLocaleString('vi-VN')}đ</span> để thăng hạng!
                            </p>
                        </div>
                    </div>

                    <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden mb-2">
                        <div
                            className="bg-[#f4a460] h-full rounded-full transition-all duration-1000 relative"
                            style={{ width: `${percent}%` }}
                        >
                            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-50"></div>
                        </div>
                    </div>

                    <div className="flex justify-between text-xs text-gray-500">
                        <span>Hiện tại: {currentLevel}</span>
                        <span>Mục tiêu: {targetAmount.toLocaleString('vi-VN')} đ</span>
                    </div>
                </div>
            ) : (
                <div className="max-w-md mx-auto bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-5 border border-orange-100 shadow-sm flex items-center gap-4">
                    <div className="text-4xl">👑</div>
                    <div>
                        <h4 className="font-bold text-gray-800">Đẳng cấp tối thượng!</h4>
                        <p className="text-sm text-gray-600">Bạn đã đạt hạng VIP. Tận hưởng các đặc quyền riêng biệt!</p>
                    </div>
                </div>
            )}
        </div>
    )
}
