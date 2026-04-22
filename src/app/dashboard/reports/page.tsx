"use client";
import { useEffect, useState } from "react";
import { Download, TrendingUp, Users, Package, MapPin, BarChart3 } from "lucide-react";

const tabs = [
  { id: "sales", label: "Sales", icon: TrendingUp },
  { id: "products", label: "Products", icon: Package },
  { id: "customers", label: "Customers", icon: Users },
  { id: "location", label: "Location", icon: MapPin },
  { id: "insights", label: "Insights", icon: BarChart3 },
];

export default function ReportsPage() {
  const [tab, setTab] = useState("sales");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [district, setDistrict] = useState("");

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams({ type: tab });
    if (dateFrom) params.set("from", dateFrom);
    if (dateTo) params.set("to", dateTo);
    if (district) params.set("district", district);
    fetch(`/api/reports?${params}`).then((r) => r.json()).then(setData).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [tab, dateFrom, dateTo, district]);

  const exportReport = (format: string) => {
    const params = new URLSearchParams({ type: tab === "sales" ? "sales" : "customers", format });
    if (dateFrom) params.set("from", dateFrom);
    if (dateTo) params.set("to", dateTo);
    window.open(`/api/export?${params}`, "_blank");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Reports</h1>
        <div className="flex gap-2">
          <button onClick={() => exportReport("xlsx")} className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"><Download size={16} /> Excel</button>
          <button onClick={() => exportReport("csv")} className="flex items-center gap-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"><Download size={16} /> CSV</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm ${tab === t.id ? "bg-honey-600 text-white" : "bg-gray-200 dark:bg-gray-700"}`}>
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
        {tab === "location" && (
          <input placeholder="District filter" value={district} onChange={(e) => setDistrict(e.target.value)} className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-honey-600" /></div>
      ) : data ? (
        <div className="space-y-4">
          {tab === "sales" && <SalesReport data={data} />}
          {tab === "products" && <ProductsReport data={data} />}
          {tab === "customers" && <CustomersReport data={data} />}
          {tab === "location" && <LocationReport data={data} />}
          {tab === "insights" && <InsightsReport data={data} />}
        </div>
      ) : null}
    </div>
  );
}

function SalesReport({ data }: { data: any }) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Sales" value={data.summary?.totalSales || 0} />
        <StatCard label="Total Revenue" value={`৳${(data.summary?.totalRevenue || 0).toLocaleString()}`} />
        <StatCard label="Total Quantity" value={data.summary?.totalQuantity || 0} />
      </div>
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr><th className="text-left p-3">Date</th><th className="text-right p-3">Sales</th><th className="text-right p-3">Quantity</th><th className="text-right p-3">Revenue</th></tr>
          </thead>
          <tbody>
            {data.daily?.map((d: any) => (
              <tr key={d._id} className="border-t border-gray-100 dark:border-gray-800">
                <td className="p-3">{d._id}</td>
                <td className="p-3 text-right">{d.totalSales}</td>
                <td className="p-3 text-right">{d.totalQuantity}</td>
                <td className="p-3 text-right font-medium text-green-600">৳{d.totalRevenue.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function ProductsReport({ data }: { data: any }) {
  return (
    <>
      <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
        <h3 className="font-semibold mb-3">Best Selling Products</h3>
        <div className="space-y-2">
          {data.bestSelling?.map((p: any, i: number) => (
            <div key={p._id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-gray-400 w-6">#{i + 1}</span>
                <span className="font-medium">{p._id}</span>
              </div>
              <div className="text-right text-sm">
                <span className="font-medium">{p.totalQty} units</span>
                <span className="text-gray-400 ml-3">৳{p.totalRevenue.toLocaleString()}</span>
              </div>
            </div>
          ))}
          {(!data.bestSelling || data.bestSelling.length === 0) && <p className="text-gray-400 text-center py-4">No data</p>}
        </div>
      </div>
      {data.lowStock?.length > 0 && (
        <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-5 border border-red-200 dark:border-red-800">
          <h3 className="font-semibold text-red-700 dark:text-red-400 mb-3">Low Stock Products</h3>
          {data.lowStock.map((p: any) => (
            <div key={p._id} className="flex justify-between py-1 text-sm">
              <span>{p.name}</span>
              <span className="text-red-600">{p.currentQuantity} {p.unit}</span>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function CustomersReport({ data }: { data: any }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <ReportTable title="Top Customers by Value" items={data.topByValue} renderRow={(c: any) => (
        <div className="flex justify-between"><span>{c.name} <span className="text-gray-400 text-xs">{c.district}</span></span><span className="font-medium text-green-600">৳{c.totalSpent.toLocaleString()}</span></div>
      )} />
      <ReportTable title="Most Frequent Buyers" items={data.topByFrequency} renderRow={(c: any) => (
        <div className="flex justify-between"><span>{c.name}</span><span className="font-medium">{c.totalPurchases} orders</span></div>
      )} />
      <ReportTable title="Inactive Customers" items={data.inactive} renderRow={(c: any) => (
        <div className="flex justify-between"><span>{c.name} <span className="text-gray-400 text-xs">{c.mobile}</span></span><span className="text-red-500 text-xs">{c.lastPurchaseDate ? new Date(c.lastPurchaseDate).toLocaleDateString() : "Never"}</span></div>
      )} />
      <ReportTable title="New Customers This Month" items={data.newCustomers} renderRow={(c: any) => (
        <div className="flex justify-between"><span>{c.name}</span><span className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</span></div>
      )} />
    </div>
  );
}

function LocationReport({ data }: { data: any }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-800">
          <tr><th className="text-left p-3">District</th><th className="text-right p-3">Sales</th><th className="text-right p-3">Quantity</th><th className="text-right p-3">Revenue</th></tr>
        </thead>
        <tbody>
          {data.locationSales?.map((d: any) => (
            <tr key={d._id || "unknown"} className="border-t border-gray-100 dark:border-gray-800">
              <td className="p-3 font-medium">{d._id || "Unknown"}</td>
              <td className="p-3 text-right">{d.totalSales}</td>
              <td className="p-3 text-right">{d.totalQty}</td>
              <td className="p-3 text-right font-medium text-green-600">৳{d.totalRevenue.toLocaleString()}</td>
            </tr>
          ))}
          {(!data.locationSales || data.locationSales.length === 0) && <tr><td colSpan={4} className="p-8 text-center text-gray-400">No data</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function InsightsReport({ data }: { data: any }) {
  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Repeat Customer Rate" value={`${data.repeatRate}%`} />
        <StatCard label="Repeat Customers" value={`${data.repeatCustomers}/${data.totalCustomers}`} />
        <StatCard label="Avg Order Value" value={`৳${data.avgOrderValue}`} />
        <StatCard label="Avg Order Qty" value={`${data.avgOrderQty} units`} />
      </div>
      <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
        <h3 className="font-semibold mb-3">Monthly Revenue Trend</h3>
        <div className="space-y-2">
          {data.monthlyTrend?.map((m: any) => (
            <div key={m._id} className="flex items-center gap-3">
              <span className="text-sm w-20">{m._id}</span>
              <div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-full h-6 overflow-hidden">
                <div className="bg-honey-500 h-full rounded-full flex items-center px-2 text-xs text-white font-medium"
                  style={{ width: `${Math.min(100, (m.revenue / Math.max(...data.monthlyTrend.map((t: any) => t.revenue), 1)) * 100)}%` }}>
                  ৳{m.revenue.toLocaleString()}
                </div>
              </div>
              <span className="text-xs text-gray-400">{m.sales} sales</span>
            </div>
          ))}
          {(!data.monthlyTrend || data.monthlyTrend.length === 0) && <p className="text-gray-400 text-center py-4">No data yet</p>}
        </div>
      </div>
    </>
  );
}

function StatCard({ label, value }: { label: string; value: any }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  );
}

function ReportTable({ title, items, renderRow }: { title: string; items: any[]; renderRow: (item: any) => React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
      <h3 className="font-semibold mb-3">{title}</h3>
      <div className="space-y-2 max-h-64 overflow-y-auto">
        {items?.map((item: any) => (
          <div key={item._id} className="py-1.5 border-b border-gray-100 dark:border-gray-800 last:border-0 text-sm">{renderRow(item)}</div>
        ))}
        {(!items || items.length === 0) && <p className="text-gray-400 text-center py-4">No data</p>}
      </div>
    </div>
  );
}
