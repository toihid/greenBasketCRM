"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Edit, AlertTriangle } from "lucide-react";

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ category: "", name: "", unit: "kg", storedQuantity: "", buyingPrice: "", sellingPrice: "", lowStockThreshold: "5" });
  const [filterCat, setFilterCat] = useState("");

  const load = () => {
    const params = filterCat ? `?category=${filterCat}` : "";
    fetch(`/api/products${params}`).then((r) => r.json()).then(setProducts);
  };
  useEffect(() => { fetch("/api/categories").then((r) => r.json()).then(setCategories); }, []);
  useEffect(() => { load(); }, [filterCat]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editing ? `/api/products/${editing._id}` : "/api/products";
    const method = editing ? "PUT" : "POST";
    await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, storedQuantity: Number(form.storedQuantity) || 0, buyingPrice: Number(form.buyingPrice) || 0, sellingPrice: Number(form.sellingPrice) || 0, lowStockThreshold: Number(form.lowStockThreshold) || 5 }) });
    setShowForm(false); setEditing(null); load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    load();
  };

  const openEdit = (p: any) => {
    setForm({ category: p.category?._id || p.category, name: p.name, unit: p.unit, storedQuantity: String(p.storedQuantity), buyingPrice: String(p.buyingPrice), sellingPrice: String(p.sellingPrice), lowStockThreshold: String(p.lowStockThreshold) });
    setEditing(p); setShowForm(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Products & Stock</h1>
        <button onClick={() => { setShowForm(true); setEditing(null); setForm({ category: categories[0]?._id || "", name: "", unit: "kg", storedQuantity: "", buyingPrice: "", sellingPrice: "", lowStockThreshold: "5" }); }}
          className="flex items-center gap-1 px-3 py-2 bg-honey-600 text-white rounded-lg text-sm hover:bg-honey-700"><Plus size={16} /> Add Product</button>
      </div>

      <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm">
        <option value="">All Categories</option>
        {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
      </select>

      {showForm && (
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
          <h3 className="font-semibold mb-3">{editing ? "Edit" : "Add"} Product</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Category</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm">
                <option value="">Select Category</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Product Name</label>
              <input placeholder="e.g. Sundarbans Honey" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Unit</label>
              <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm">
                <option value="kg">kg</option><option value="liter">liter</option><option value="pcs">pcs</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Stored Quantity</label>
              <input type="number" placeholder="0" value={form.storedQuantity} onChange={(e) => setForm({ ...form, storedQuantity: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Buying Price (৳)</label>
              <input type="number" placeholder="0" value={form.buyingPrice} onChange={(e) => setForm({ ...form, buyingPrice: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Selling Price (৳)</label>
              <input type="number" placeholder="0" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Low Stock Threshold</label>
              <input type="number" placeholder="5" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
            </div>
            <div className="sm:col-span-2 lg:col-span-3 flex gap-2">
              <button type="submit" className="px-4 py-2 bg-honey-600 text-white rounded-lg text-sm">{editing ? "Update" : "Add"}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="text-left p-3 font-medium">Product</th>
              <th className="text-left p-3 font-medium hidden sm:table-cell">Category</th>
              <th className="text-left p-3 font-medium">Stock</th>
              <th className="text-left p-3 font-medium hidden md:table-cell">Buy Price</th>
              <th className="text-left p-3 font-medium">Sell Price</th>
              <th className="text-right p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const lowStock = p.currentQuantity <= p.lowStockThreshold;
              return (
                <tr key={p._id} className="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="p-3 font-medium">{p.name} <span className="text-gray-400 text-xs">({p.unit})</span></td>
                  <td className="p-3 hidden sm:table-cell">{p.category?.name}</td>
                  <td className="p-3">
                    <span className={`font-medium ${lowStock ? "text-red-600" : "text-green-600"}`}>{p.currentQuantity}</span>
                    <span className="text-gray-400">/{p.storedQuantity}</span>
                    {lowStock && <AlertTriangle size={14} className="inline ml-1 text-red-500" />}
                  </td>
                  <td className="p-3 hidden md:table-cell">৳{p.buyingPrice}</td>
                  <td className="p-3">৳{p.sellingPrice}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-1">
                      <button onClick={() => openEdit(p)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><Edit size={15} /></button>
                      <button onClick={() => handleDelete(p._id)} className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded text-red-600"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-gray-400">No products yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
