"use client";
import { useEffect, useState } from "react";
import { Users, ShoppingCart, TrendingUp, AlertTriangle, PhoneCall, DollarSign } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard").then((r) => r.json()).then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-honey-600" /></div>;
  if (!data) return <div className="text-center py-10 text-gray-500">Failed to load dashboard</div>;

  const stats = [
    { label: "Total Customers", value: data.totalCustomers, icon: Users, color: "bg-blue-500" },
    { label: "Sales Today", value: data.todaySalesCount, sub: `৳${data.todaySalesTotal.toLocaleString()}`, icon: ShoppingCart, color: "bg-green-500" },
    { label: "Sales This Month", value: data.monthSalesCount, sub: `৳${data.monthSalesTotal.toLocaleString()}`, icon: TrendingUp, color: "bg-purple-500" },
    { label: "Total Revenue", value: `৳${data.totalRevenue.toLocaleString()}`, icon: DollarSign, color: "bg-honey-500" },
    { label: "Low Stock Items", value: data.lowStockProducts.length, icon: AlertTriangle, color: "bg-red-500", link: "/dashboard/products" },
    { label: "Need Follow-up", value: data.followUpCustomers, icon: PhoneCall, color: "bg-orange-500", link: "/dashboard/followups" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <span className="text-sm text-gray-500">Growth: <span className={`font-bold ${Number(data.growth) >= 0 ? "text-green-600" : "text-red-600"}`}>{data.growth}%</span> vs last month</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.link || "#"} className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-800 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className={`${s.color} p-3 rounded-lg text-white`}><s.icon size={22} /></div>
              <div>
                <p className="text-sm text-gray-500">{s.label}</p>
                <p className="text-xl font-bold">{s.value}</p>
                {s.sub && <p className="text-xs text-gray-400">{s.sub}</p>}
              </div>
            </div>
          </Link>
        ))}
      </div>

      {data.lowStockProducts.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-5 border border-red-200 dark:border-red-800">
          <h3 className="font-semibold text-red-700 dark:text-red-400 mb-3 flex items-center gap-2"><AlertTriangle size={18} /> Low Stock Alerts</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {data.lowStockProducts.map((p: any) => (
              <div key={p._id} className="flex justify-between bg-white dark:bg-gray-900 p-3 rounded-lg text-sm">
                <span>{p.name}</span>
                <span className="text-red-600 font-medium">{p.currentQuantity} {p.unit} left</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-800">
        <h3 className="font-semibold mb-4">Recent Sales</h3>
        <div className="space-y-2">
          {data.recentSales.map((s: any) => (
            <div key={s._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0 text-sm">
              <div>
                <span className="font-medium">{s.customer?.name || "Unknown"}</span>
                <span className="text-gray-400 ml-2">{s.customer?.mobile}</span>
              </div>
              <div className="text-right">
                <span className="font-medium text-green-600">৳{s.total.toLocaleString()}</span>
                <span className="text-gray-400 ml-2 text-xs">{new Date(s.date).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
          {data.recentSales.length === 0 && <p className="text-gray-400 text-center py-4">No sales yet</p>}
        </div>
      </div>
    </div>
  );
}
