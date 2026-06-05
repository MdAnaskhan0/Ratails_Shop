"use client";
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Star, Search } from "lucide-react";
import { toast } from "react-toastify";
import Modal from "@/components/Modal";
import { Brand } from "@/types";

const empty = { name: "", description: "" };

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(false);

  const fetchData = () => fetch("/api/brands").then(r => r.json()).then(setBrands);
  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setEditing(null); setForm(empty); setIsOpen(true); };
  const openEdit = (b: Brand) => { setEditing(b); setForm({ name: b.name, description: b.description }); setIsOpen(true); };

  const handleSubmit = async () => {
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    setLoading(true);
    try {
      if (editing) {
        await fetch(`/api/brands/${editing.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
        toast.success("Brand updated!");
      } else {
        await fetch("/api/brands", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
        toast.success("Brand added!");
      }
      fetchData(); setIsOpen(false);
    } finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this brand?")) return;
    await fetch(`/api/brands/${id}`, { method: "DELETE" });
    toast.success("Brand deleted!");
    fetchData();
  };

  const filtered = brands.filter(b => b.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Star size={22} className="text-orange-400" /> Brands</h1>
          <p className="text-slate-400 text-sm mt-1">{brands.length} brands total</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
          <Plus size={16} /> Add Brand
        </button>
      </div>

      <div className="mb-5 relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search brands..." className="w-full pl-9 pr-4 py-2.5 bg-[#13151f] border border-[#1e2130] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/50" />
      </div>

      <div className="bg-[#13151f] border border-[#1e2130] rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#1e2130]">
              <th className="text-left text-xs text-slate-500 font-medium px-6 py-3">#</th>
              <th className="text-left text-xs text-slate-500 font-medium px-4 py-3">Brand Name</th>
              <th className="text-left text-xs text-slate-500 font-medium px-4 py-3">Description</th>
              <th className="text-left text-xs text-slate-500 font-medium px-4 py-3">Created</th>
              <th className="text-right text-xs text-slate-500 font-medium px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={5} className="text-center text-slate-500 py-12 text-sm">No brands found</td></tr>
            ) : filtered.map((brand, i) => (
              <tr key={brand.id} className="border-b border-[#1a1d2a] hover:bg-white/[0.02] transition-colors">
                <td className="px-6 py-4 text-sm text-slate-500">{i + 1}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center font-bold text-amber-400 text-xs">
                      {brand.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-white">{brand.name}</span>
                  </div>
                </td>
                <td className="px-4 py-4 text-sm text-slate-400">{brand.description || "—"}</td>
                <td className="px-4 py-4 text-sm text-slate-500">{new Date(brand.createdAt).toLocaleDateString()}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => openEdit(brand)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all"><Pencil size={14} /></button>
                    <button onClick={() => handleDelete(brand.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={editing ? "Edit Brand" : "Add Brand"}>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Brand Name *</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Coca-Cola" className="w-full px-3 py-2.5 bg-[#0f1117] border border-[#2a2d3e] rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500/50" />
          </div>
          <div>
            <label className="text-xs text-slate-400 font-medium mb-1.5 block">Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2.5 bg-[#0f1117] border border-[#2a2d3e] rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500/50 resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setIsOpen(false)} className="flex-1 px-4 py-2.5 border border-[#2a2d3e] text-slate-400 rounded-xl text-sm hover:border-slate-500 transition-colors">Cancel</button>
            <button onClick={handleSubmit} disabled={loading} className="flex-1 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50">
              {loading ? "Saving..." : editing ? "Update" : "Add Brand"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
