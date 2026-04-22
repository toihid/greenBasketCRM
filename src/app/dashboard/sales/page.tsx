"use client";
import { useEffect, useState, useCallback } from "react";
import { Plus, Search } from "lucide-react";
import Link from "next/link";

export default function SalesPage() {
  const [sales, setSales] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [customerSearch, setCustomerSearch] = useState("");
  const [filteredCustomers, setFilteredCustomers] = useState<any[]>([]);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    customer: "", customerName: "",
    items: [{ product: "", quantity: 1, price: 0, total: 0 }],
    discount: 0, comment: "", needsFollowUp: false,
    date: new Date().toISOString().split("T")[0],
  });

  const loadSales = useCallback(() => {
    const params = new URLSearchParams({ page: String(page) });
    if (dateFrom) params.set("from", dateFrom);
    if (dateTo) params.set("to", dateTo);
    fetch(`/api/sales?${params}`).then((r) => r.json()).then((d) => { setSales(d.sales); setTotalPages(d.pages); });
  }, [page, dateFrom, dateTo]);

  useEffect(() => { loadSales(); }, [loadSales]);
  useEffect(() => { fetch("/api/products").then((r) => r.json()).then(setProducts); }, []);

  const searchCustomers = async (q: string) => {
    setCustomerSearch(q);
    if (q.length < 2) { setFilteredCustomers([]); return; }
    const res = await fetch(`/api/customers?search=${q}&limit=10`);
    const data = await res.json();
    setFilteredCustomers(data.customers);
  };

  const selectCustomer = (c: any) => {
    setForm({ ...form, customer: c._id, customerName: `${c.name} (${c.mobile})` });
    setCustomerSearch(`${c.name} (${c.mobile})`);
    setFilteredCustomers([]);
  };

  const updateItem = (idx: number, field: string, value: any) => {
    const items = [...form.items];
    (items[idx] as any)[field] = value;
    if (field === "product") {
      const prod = products.find((p) => p._id === value);
      if (prod) { items[idx].price = prod.sellingPrice; }
    }
    items[idx].total = items[idx].quantity * items[idx].price;
    setForm({ ...form, items });
  };

  const addItem = () => setForm({ ...form, items: [...form.items, { product: "", quantity: 1, price: 0, total: 0 }] });
  const removeItem = (idx: number) => { if (form.items.length > 1) setForm({ ...form, items: form.items.filter((_, i) => i !== idx) }); };

  const subtotal = form.items.reduce((s, i) => s + i.total, 0);
  const total = subtotal - form.discount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.customer) { setError("Please select a customer"); return; }
    if (form.items.some((i) => !i.product)) { setError("Please select products for all items"); return; }

    const res = await fetch("/api/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, subtotal, total, date: new Date(form.date) }),
    });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    setShowForm(false);
    setForm({ customer: "", customerName: "", items: [{ product: "", quantity: 1, price: 0, total: 0 }], discount: 0, comment: "", needsFollowUp: false, date: new Date().toISOString().split("T")[0] });
    setCustomerSearch("");
    loadSales();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Sales</h1>
        <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-1 px-3 py-2 bg-honey-600 text-white rounded-lg text-sm hover:bg-honey-700"><Plus size={16} /> New Sale</button>
      </div>

      {showForm && (
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
          <h3 className="font-semibold mb-3">New Sale Entry</h3>
          {error && <div className="bg-red-50 text-red-600 p-2 rounded-lg text-sm mb-3">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="relative">
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Customer</label>
                <input placeholder="Search customer..." value={customerSearch} onChange={(e) => searchCustomers(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
                {filteredCustomers.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                    {filteredCustomers.map((c) => (
                      <button key={c._id} type="button" onClick={() => selectCustomer(c)} className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm">
                        {c.name} <span className="text-gray-400">({c.mobile})</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Items</label>
              {form.items.map((item, idx) => (
                <div key={idx} className="flex flex-wrap gap-2 mb-2 items-end">
                  <div className="flex-1 min-w-[150px]">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Product</label>
                    <select value={item.product} onChange={(e) => updateItem(idx, "product", e.target.value)} required
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm">
                      <option value="">Select Product</option>
                      {products.map((p) => <option key={p._id} value={p._id}>{p.name} ({p.currentQuantity} {p.unit})</option>)}
                    </select>
                  </div>
                  <div className="w-24">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Qty</label>
                    <select value={item.quantity} onChange={(e) => updateItem(idx, "quantity", +e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm">
                      <option value={0.25}>0.25</option>
                      <option value={0.5}>0.5</option>
                      <option value={1}>1</option>
                      <option value={2}>2</option>
                      <option value={3}>3</option>
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                    </select>
                  </div>
                  <div className="w-24">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Price (৳)</label>
                    <input type="number" placeholder="0" value={item.price || ""} onChange={(e) => updateItem(idx, "price", e.target.value === "" ? 0 : +e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
                  </div>
                  <div className="text-center">
                    <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Total</label>
                    <span className="px-3 py-2 text-sm font-medium inline-block">৳{item.total}</span>
                  </div>
                  {form.items.length > 1 && <button type="button" onClick={() => removeItem(idx)} className="px-2 py-2 text-red-500 text-sm mt-4">✕</button>}
                </div>
              ))}
              <button type="button" onClick={addItem} className="text-sm text-honey-600 hover:underline">+ Add Item</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Discount (৳)</label>
                <input type="number" placeholder="0" value={form.discount || ""} onChange={(e) => setForm({ ...form, discount: e.target.value === "" ? 0 : +e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Comment</label>
                <input placeholder="Optional note..." value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.needsFollowUp} onChange={(e) => setForm({ ...form, needsFollowUp: e.target.checked })} className="rounded" />
                  Needs Follow-up
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-800">
              <div className="text-lg font-bold">Total: ৳{total.toLocaleString()}</div>
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 bg-honey-600 text-white rounded-lg text-sm">Save Sale</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg text-sm">Cancel</button>
              </div>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
        <input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="text-left p-3 font-medium">Date</th>
              <th className="text-left p-3 font-medium">Customer</th>
              <th className="text-left p-3 font-medium hidden sm:table-cell">Items</th>
              <th className="text-left p-3 font-medium hidden md:table-cell">Discount</th>
              <th className="text-right p-3 font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((s) => (
              <tr key={s._id} className="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td className="p-3">{new Date(s.date).toLocaleDateString()}</td>
                <td className="p-3">
                  <Link href={`/dashboard/customers/${s.customer?._id}`} className="text-honey-600 hover:underline">{s.customer?.name}</Link>
                  <span className="text-gray-400 text-xs ml-1">{s.customer?.district}</span>
                </td>
                <td className="p-3 hidden sm:table-cell text-gray-500">{s.items.map((i: any) => `${i.productName} x${i.quantity}`).join(", ")}</td>
                <td className="p-3 hidden md:table-cell">{s.discount > 0 ? `৳${s.discount}` : "-"}</td>
                <td className="p-3 text-right font-medium text-green-600">৳{s.total.toLocaleString()}</td>
              </tr>
            ))}
            {sales.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-gray-400">No sales yet</td></tr>}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => (
            <button key={i} onClick={() => setPage(i + 1)}
              className={`px-3 py-1 rounded text-sm ${page === i + 1 ? "bg-honey-600 text-white" : "bg-gray-200 dark:bg-gray-700"}`}>{i + 1}</button>
          ))}
        </div>
      )}
    </div>
  );
}
