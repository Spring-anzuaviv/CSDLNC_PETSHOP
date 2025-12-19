"use client";
import { useState, useEffect } from "react";
import { mockMembershipStats } from "@/lib/mockData";

export default function MembershipTierUpdate({ branchId }) {
  const [loading, setLoading] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [memberStats, setMemberStats] = useState({});

  const fetchMembership = async () => {
    // if (!brandId) {
    //   console.warn("brandId chưa có giá trị")
    //   return
    // }

    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:5000/api/branches/company/membership-stats`
      );

      if (!res.ok) {
        console.error("HTTP lỗi:", res.status);
        return;
      }

      const text = await res.text();
      console.log("Raw response:", text);

      const data = JSON.parse(text);
      console.log("Parsed data:", data);

      setMemberStats(data);
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembership();
  }, [branchId]);

  const handleAutoUpdate = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:5000/api/branches/update-tiers`,
        {
          method: "POST",
        }
      );
      const data = await res.json();
      console.log(data);
      fetchMembership();
    } catch (error) {
      console.error("Lỗi khi lấy dữ liệu:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card rounded-lg p-6 border border-border space-y-4 shadow-md">
      <h3 className="text-lg font-semibold text-foreground">
        Cập nhật hạng hội viên
      </h3>

      <p className="text-sm text-muted-foreground">
        Hệ thống sẽ tự động xét duyệt database và cập nhật hạng cho tất cả khách
        hàng dựa trên chi tiêu năm nay.
      </p>

      <button
        onClick={handleAutoUpdate}
        disabled={loading}
        className="w-full py-2 rounded-lg text-white font-medium transition bg-primary hover:bg-primary-dark disabled:opacity-50"
      >
        {loading ? "Đang cập nhật..." : "Cập nhật hạng hội viên"}
      </button>

      {lastUpdate && (
        <div className="bg-success/10 p-3 rounded-lg border border-success">
          <p className="text-sm text-success font-medium">
            Lần cập nhật cuối: {lastUpdate}
          </p>
        </div>
      )}

      <div className="border-t border-border pt-4">
        <h4 className="font-semibold text-foreground mb-3">
          Thống kê hội viên
        </h4>
        <div className="space-y-2">
          {Object.entries(memberStats).map(([key, value]) => (
            <div
              key={key}
              className="flex items-center justify-between p-3 bg-muted rounded-lg"
            >
              <span className="font-medium text-foreground">{value.Cap}</span>
              <div className="text-right">
                <p className="text-sm text-foreground font-semibold">
                  {value.SoLuong} thành viên
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
