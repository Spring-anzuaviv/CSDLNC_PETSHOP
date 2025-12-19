"use client";
import { useState, useEffect } from "react";

export default function DiscountVoucherGift({ branchId }) {
  const [formData, setFormData] = useState({
    Cap: "Cơ bản",
    MucGiam: "",
  });

  const [submitted, setSubmitted] = useState(false);
  const [giftedMembers, setGiftedMembers] = useState(null);
  const [loading, setLoading] = useState(false);
  const [memberStats, setMemberStats] = useState([]);
  const [selectedTierStats, setSelectedTierStats] = useState(null);

  const fetchMemberStats = async () => {
  setLoading(true);
  try {
    const res = await fetch(
      `http://localhost:5000/api/branches/company/membership-stats`
    );
    const data = await res.json();
    setMemberStats(data);

    const tier = data.find(item => item.Cap === formData.Cap) || null;
    setSelectedTierStats(tier);
  } catch (err) {
    console.error(err);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    if (branchId) fetchMemberStats();
  }, [branchId, formData.Cap]);

  const handleSubmit = async (e) => {
  e.preventDefault();

  await fetch(`http://localhost:5000/api/branches/gift-vouchers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      Cap: formData.Cap,
      MucGiam: Number(formData.MucGiam),
    }),
  });

  const tier = memberStats.find(item => item.Cap === formData.Cap);
  setGiftedMembers(tier?.SoLuong || 0);

  setSubmitted(true);

  setTimeout(() => {
    setFormData({ Cap: "Cơ bản", MucGiam: "" });
    setGiftedMembers(null);
    setSubmitted(false);
  }, 2000);
};

  return (
    <form onSubmit={handleSubmit} className="bg-card p-6 rounded-lg space-y-4">
      <h3 className="text-lg font-semibold">Tạo phiếu giảm giá</h3>

      <select
        value={formData.Cap}
        onChange={(e) => setFormData({ ...formData, Cap: e.target.value })}
        className="w-full p-2 border rounded"
      >
        <option value="Cơ bản">Cơ bản</option>
        <option value="Thân thiết">Thân thiết</option>
        <option value="VIP">VIP</option>
      </select>

      {selectedTierStats && (
        <p>
          Có <b>{selectedTierStats.SoLuong}</b> hội viên hạng {formData.Cap}
        </p>
      )}
      <div>
        <label className="block text-sm font-medium text-foreground mb-2">
          Mức giảm (%)
        </label>
        <input
          type="number"
          value={formData.MucGiam}
          onChange={(e) =>
            setFormData({ ...formData, MucGiam: e.target.value })
          }
          className="w-full px-4 py-2 border border-border rounded-lg bg-card text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Nhập mức giảm"
          required
        />
      </div>

      {giftedMembers !== null && (
        <p className="text-green-600">
          ✓ Đã tặng phiếu cho các hội viên cấp {formData.Cap}
        </p>
      )}

      <button
        type="submit"
        disabled={!formData.MucGiam}
        className="w-full py-2 rounded-lg text-white font-medium transition bg-success hover:bg-green-600 disabled:opacity-50"
      >
        {submitted ? "Đã tạo!" : "Tạo phiếu giảm giá"}
      </button>
    </form>
  );
}




      
   
