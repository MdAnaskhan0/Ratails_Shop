"use client";
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Tag, Search } from "lucide-react";
import { toast } from "react-toastify";
import Modal from "@/components/Modal";
import { Category } from "@/types";

const empty = { name: "", description: "" };

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  const fetchData = () => fetch("/api/categories").then(r => r.json()).then(setCategories);
  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setEditing(null); setForm(empty); setIsOpen(true); };
  const openEdit = (cat: Category) => { setEditing(cat); setForm({ name: cat.name, description: cat.description }); setIsOpen(true); };

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    setLoading(true);
    try {
      if (editing) {
        await fetch(`/api/categories/${editing.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
        toast.success("Category updated!");
      } else {
        await fetch("/api/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
        toast.success("Category added!");
      }
      fetchData(); setIsOpen(false);
    } finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    await fetch(`/api/categories/${id}`, { method: "DELETE" });
    toast.success("Category deleted!");
    fetchData();
  };

  const filtered = categories.filter(c => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Tag size={22} className="text-orange-400" /> Categories</h1>
          <p className="text-slate-400 text-sm mt-1">{categories.length} categories total</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
          <Plus size={16} /> Add Category
        </button>
      </div>

      <div className="mb-5 relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search categories..."
          className="w-full pl-9 pr-4 py-2.5 bg-[#13151f] border border-[#1e2130] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/50"
        />
      </div>

      <div className="bg-[#13151f] border border-[#1e2130] rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#1e2130]">
              <th className="text-left text-xs text-slate-500 font-medium px-6 py-3">#</th>
              <th className="text-left text-xs text-slate-500 font-medium px-4 py-3">Name</th>
              <th className="text-left text-xs text-slate-500 font-medium px-4 py-3">Description</th>
              <th className="text-left text-xs text-slate-500 font-medium px-4 py-3">Created</th>
              <th className="text-right text-xs text-slate-500 font-medium px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={5} className="text-center text-slate-500 py-12 text-sm">No categories found</td></tr>
            ) : filtered.map((cat, i) => (
              <tr key={cat.id} className="border-b border-[#1a1d2a] hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4 text-sm text-slate-500">{i + 1}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <Tag size={13} className="text-purple-400" />
                    </div>
                    <span className="text-sm font-medium text-white">{cat.name}</span>
                  </div>
                </td>
                <td className="px-4 py-4 text-sm text-slate-400">{cat.description || "—"}</td>
                <td className="px-4 py-4 text-sm text-slate-500">{new Date(cat.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => openEdit(cat)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDelete(cat.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={editing ? "Edit Category" : "Add Category"}>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Category Name *</label>
            <input
              value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Beverages"
              className="w-full px-3 py-2.5 bg-[#0f1117] border border-[#2a2d3e] rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500/50"
            />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Description</label>
            <textarea
              value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
              placeholder="Brief description..."
              rows={3}
              className="w-full px-3 py-2.5 bg-[#0f1117] border border-[#2a2d3e] rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500/50 resize-none"
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setIsOpen(false)} className="flex-1 px-4 py-2.5 border border-[#2a2d3e] text-slate-400 rounded-xl text-sm hover:border-slate-500 transition-colors">Cancel</button>
            <button onClick={handleSubmit} disabled={loading} className="flex-1 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50">
              {loading ? "Saving..." : editing ? "Update" : "Add Category"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
