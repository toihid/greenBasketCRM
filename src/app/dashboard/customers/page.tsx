"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Plus, Search, Upload, Trash2, Edit, Eye, Phone } from "lucide-react";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ name: "", mobile: "", address: "", district: "", notes: "" });
  const [error, setError] = useState("");
  const [importResult, setImportResult] = useState<any>(null);

  const load = useCallback(() => {
    const params = new URLSearchParams({ page: String(page), search, district });
    fetch(`/api/customers?${params}`).then((r) => r.json()).then((d) => { setCustomers(d.customers); setTotalPages(d.pages); });
  }, [page, search, district]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const url = editing ? `/api/customers/${editing._id}` : "/api/customers";
    const method = editing ? "PUT" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    if (!res.ok) { setError(data.error); return; }
    setShowForm(false); setEditing(null); setForm({ name: "", mobile: "", address: "", district: "", notes: "" }); load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this customer?")) return;
    await fetch(`/api/customers/${id}`, { method: "DELETE" });
    load();
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = document.getElementById("importFile") as HTMLInputElement;
    if (!input.files?.[0]) return;
    const fd = new FormData();
    fd.append("file", input.files[0]);
    const res = await fetch("/api/customers/import", { method: "POST", body: fd });
    const data = await res.json();
    setImportResult(data);
    load();
  };

  const openEdit = (c: any) => {
    setForm({ name: c.name, mobile: c.mobile, address: c.address, district: c.district, notes: c.notes });
    setEditing(c); setShowForm(true);
  };

  const whatsapp = (mobile: string) => {
    const num = mobile.replace(/\D/g, "");
    window.open(`https://wa.me/${num.startsWith("88") ? num : "88" + num}`, "_blank");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Customers</h1>
        <div className="flex gap-2">
          <button onClick={() => setShowImport(!showImport)} className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700"><Upload size={16} /> Import</button>
          <button onClick={() => { setShowForm(true); setEditing(null); setForm({ name: "", mobile: "", address: "", district: "", notes: "" }); }} className="flex items-center gap-1 px-3 py-2 bg-honey-600 text-white rounded-lg text-sm hover:bg-honey-700"><Plus size={16} /> Add</button>
        </div>
      </div>

      {showImport && (
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
          <h3 className="font-semibold mb-3">Import from Excel/CSV</h3>
          <form onSubmit={handleImport} className="flex flex-wrap gap-3 items-end">
            <input id="importFile" type="file" accept=".xlsx,.csv" className="text-sm" />
            <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm">Upload</button>
          </form>
          <p className="text-xs text-gray-500 mt-2">Columns: Name, Mobile, Address, District</p>
          {importResult && (
            <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg text-sm">
              Imported: {importResult.imported} | Skipped: {importResult.skipped} | Total: {importResult.total}
            </div>
          )}
        </div>
      )}

      {showForm && (
        <div className="bg-white dark:bg-gray-900 rounded-xl p-5 border border-gray-200 dark:border-gray-800">
          <h3 className="font-semibold mb-3">{editing ? "Edit" : "Add"} Customer</h3>
          {error && <div className="bg-red-50 text-red-600 p-2 rounded-lg text-sm mb-3">{error}</div>}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input placeholder="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
            <input placeholder="Mobile *" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} required className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
            <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
            <input placeholder="District" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
            <textarea placeholder="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm sm:col-span-2" rows={2} />
            <div className="sm:col-span-2 flex gap-2">
              <button type="submit" className="px-4 py-2 bg-honey-600 text-white rounded-lg text-sm">{editing ? "Update" : "Add"}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input placeholder="Search name or mobile..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full pl-9 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
        </div>
        <input placeholder="Filter by district" value={district} onChange={(e) => { setDistrict(e.target.value); setPage(1); }}
          className="px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm w-40" />
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="text-left p-3 font-medium">Name</th>
              <th className="text-left p-3 font-medium">Mobile</th>
              <th className="text-left p-3 font-medium hidden sm:table-cell">District</th>
              <th className="text-left p-3 font-medium hidden md:table-cell">Purchases</th>
              <th className="text-left p-3 font-medium hidden md:table-cell">Spent</th>
              <th className="text-right p-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id} className="border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td className="p-3 font-medium">{c.name}</td>
                <td className="p-3">{c.mobile}</td>
                <td className="p-3 hidden sm:table-cell">{c.district}</td>
                <td className="p-3 hidden md:table-cell">{c.totalPurchases}</td>
                <td className="p-3 hidden md:table-cell">৳{c.totalSpent.toLocaleString()}</td>
                <td className="p-3">
                  <div className="flex justify-end gap-1">
                    <Link href={`/dashboard/customers/${c._id}`} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="View"><Eye size={15} /></Link>
                    <button onClick={() => openEdit(c)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded" title="Edit"><Edit size={15} /></button>
                    <button onClick={() => whatsapp(c.mobile)} className="p-1.5 hover:bg-green-100 dark:hover:bg-green-900/30 rounded text-green-600" title="WhatsApp"><Phone size={15} /></button>
                    <button onClick={() => handleDelete(c._id)} className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded text-red-600" title="Delete"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {customers.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-gray-400">No customers found</td></tr>}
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
