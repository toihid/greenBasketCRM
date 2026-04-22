"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Edit } from "lucide-react";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState<string | null>(null);

  const load = () => fetch("/api/categories").then((r) => r.json()).then(setCategories);
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      await fetch(`/api/categories/${editId}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
    } else {
      await fetch("/api/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
    }
    setName(""); setEditId(null); load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
    load();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Product Categories</h1>
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input placeholder="Category name" value={name} onChange={(e) => setName(e.target.value)} required
          className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-sm" />
        <button type="submit" className="flex items-center gap-1 px-4 py-2 bg-honey-600 text-white rounded-lg text-sm hover:bg-honey-700">
          <Plus size={16} /> {editId ? "Update" : "Add"}
        </button>
        {editId && <button type="button" onClick={() => { setEditId(null); setName(""); }} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg text-sm">Cancel</button>}
      </form>
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800">
        {categories.map((c) => (
          <div key={c._id} className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800 last:border-0">
            <span className="font-medium">{c.name}</span>
            <div className="flex gap-1">
              <button onClick={() => { setEditId(c._id); setName(c.name); }} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"><Edit size={15} /></button>
              <button onClick={() => handleDelete(c._id)} className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/30 rounded text-red-600"><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
        {categories.length === 0 && <p className="p-8 text-center text-gray-400">No categories yet. Seed the database first.</p>}
      </div>
    </div>
  );
}
