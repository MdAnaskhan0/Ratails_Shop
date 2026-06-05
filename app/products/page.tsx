"use client";
import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Package, Search, AlertTriangle } from "lucide-react";
import { toast } from "react-toastify";
import Modal from "@/components/Modal";
import { Product, Category, SubCategory, Brand } from "@/types";

const UNITS = ["pcs", "kg", "gram", "litre", "ml", "box", "dozen", "pack", "bag", "bottle", "can", "roll", "metre", "feet"];

const emptyForm = {
  name: "", categoryId: "", subcategoryId: "", brandId: "", sku: "",
  description: "", price: "", costPrice: "", unit: "pcs", weight: "",
  dimensions: "", stock: "", minStock: "", barcode: ""
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<SubCategory[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [search, setSearch] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Record<string, string>>(emptyForm);
  const [loading, setLoading] = useState(false);

  const fetchData = () => Promise.all([
    fetch("/api/products").then(r => r.json()).then(setProducts),
    fetch("/api/categories").then(r => r.json()).then(setCategories),
    fetch("/api/subcategories").then(r => r.json()).then(setSubcategories),
    fetch("/api/brands").then(r => r.json()).then(setBrands),
  ]);
  useEffect(() => { fetchData(); }, []);

  const filteredSubs = subcategories.filter(s => !form.categoryId || s.categoryId === form.categoryId);
  const getName = (arr: any[], id: string) => arr.find(a => a.id === id)?.name || "—";

  const openAdd = () => { setEditing(null); setForm(emptyForm); setIsOpen(true); };
  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name, categoryId: p.categoryId, subcategoryId: p.subcategoryId,
      brandId: p.brandId, sku: p.sku, description: p.description,
      price: String(p.price), costPrice: String(p.costPrice), unit: p.unit,
      weight: p.weight || "", dimensions: p.dimensions || "",
      stock: String(p.stock), minStock: String(p.minStock), barcode: p.barcode
    });
    setIsOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.price || !form.stock) { toast.error("Name, price and stock are required"); return; }
    setLoading(true);
    const payload = {
      ...form, price: Number(form.price), costPrice: Number(form.costPrice),
      stock: Number(form.stock), minStock: Number(form.minStock),
      weight: form.weight || null, dimensions: form.dimensions || null
    };
    try {
      if (editing) {
        await fetch(`/api/products/${editing.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        toast.success("Product updated!");
      } else {
        await fetch("/api/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        toast.success("Product added!");
      }
      fetchData(); setIsOpen(false);
    } finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    await fetch(`/api/products/${id}`, { method: "DELETE" });
    toast.success("Product deleted!");
    fetchData();
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase()) ||
    p.barcode?.includes(search)
  );

  const inp = "w-full px-3 py-2.5 bg-[#0f1117] border border-[#2a2d3e] rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500/50";
  const lbl = "text-xs text-slate-400 font-medium mb-1.5 block";
  const sel = inp + " cursor-pointer";

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Package size={22} className="text-orange-400" /> Products</h1>
          <p className="text-slate-400 text-sm mt-1">{products.length} products total</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
          <Plus size={16} /> Add Product
        </button>
      </div>

      <div className="mb-5 relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, SKU or barcode..." className="w-full pl-9 pr-4 py-2.5 bg-[#13151f] border border-[#1e2130] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/50" />
      </div>

      <div className="bg-[#13151f] border border-[#1e2130] rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#1e2130]">
              {["#", "Product", "Category", "Brand", "Price", "Unit", "Stock", "SKU", "Actions"].map(h => (
                <th key={h} className={"text-xs text-slate-500 font-medium py-3 " + (h === "Actions" ? "text-right px-6" : "text-left px-4")}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9} className="text-center text-slate-500 py-12 text-sm">No products found</td></tr>
            ) : filtered.map((p, i) => {
              const lowStock = p.stock <= p.minStock;
              return (
                <tr key={p.id} className="border-b border-[#1a1d2a] hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3 text-sm text-slate-500">{i + 1}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 text-xs font-bold">
                        {p.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-white">{p.name}</div>
                        <div className="text-xs text-slate-500">{p.barcode}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">{getName(categories, p.categoryId)}</td>
                  <td className="px-4 py-3 text-xs text-slate-400">{getName(brands, p.brandId)}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-green-400">৳{p.price}</td>
                  <td className="px-4 py-3">
                    <span className="text-xs px-2 py-0.5 bg-slate-700 text-slate-300 rounded-md">{p.unit}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {lowStock && <AlertTriangle size={12} className="text-red-400" />}
                      <span className={"text-sm font-medium " + (lowStock ? "text-red-400" : "text-white")}>{p.stock}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 font-mono">{p.sku}</td>
                  <td className="px-6 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openEdit(p)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all"><Pencil size={14} /></button>
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={editing ? "Edit Product" : "Add Product"} size="xl">
        <div className="grid grid-cols-2 gap-4">
          {/* Name */}
          <div className="col-span-2">
            <label className={lbl}>Product Name *</label>
            <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Coca-Cola 500ml" className={inp} />
          </div>
          {/* Category */}
          <div>
            <label className={lbl}>Category</label>
            <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value, subcategoryId: "" })} className={sel}>
              <option value="">Select category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          {/* Subcategory */}
          <div>
            <label className={lbl}>Sub-Category</label>
            <select value={form.subcategoryId} onChange={e => setForm({ ...form, subcategoryId: e.target.value })} className={sel}>
              <option value="">Select sub-category</option>
              {filteredSubs.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          {/* Brand */}
          <div>
            <label className={lbl}>Brand</label>
            <select value={form.brandId} onChange={e => setForm({ ...form, brandId: e.target.value })} className={sel}>
              <option value="">Select brand</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          {/* SKU */}
          <div>
            <label className={lbl}>SKU</label>
            <input value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} placeholder="e.g. CC-500" className={inp} />
          </div>
          {/* Price */}
          <div>
            <label className={lbl}>Selling Price (৳) *</label>
            <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="0.00" className={inp} />
          </div>
          {/* Cost Price */}
          <div>
            <label className={lbl}>Cost Price (৳)</label>
            <input type="number" value={form.costPrice} onChange={e => setForm({ ...form, costPrice: e.target.value })} placeholder="0.00" className={inp} />
          </div>
          {/* Unit */}
          <div>
            <label className={lbl}>Unit</label>
            <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} className={sel}>
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          {/* Stock */}
          <div>
            <label className={lbl}>Stock Quantity *</label>
            <input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="0" className={inp} />
          </div>
          {/* Min Stock */}
          <div>
            <label className={lbl}>Min Stock Alert</label>
            <input type="number" value={form.minStock} onChange={e => setForm({ ...form, minStock: e.target.value })} placeholder="5" className={inp} />
          </div>
          {/* Weight */}
          <div>
            <label className={lbl}>Weight</label>
            <input value={form.weight} onChange={e => setForm({ ...form, weight: e.target.value })} placeholder="e.g. 500g" className={inp} />
          </div>
          {/* Dimensions */}
          <div>
            <label className={lbl}>Dimensions</label>
            <input value={form.dimensions} onChange={e => setForm({ ...form, dimensions: e.target.value })} placeholder="e.g. 20x10x5 cm" className={inp} />
          </div>
          {/* Barcode */}
          <div>
            <label className={lbl}>Barcode</label>
            <input value={form.barcode} onChange={e => setForm({ ...form, barcode: e.target.value })} placeholder="Barcode number" className={inp} />
          </div>
          {/* Description */}
          <div className="col-span-2">
            <label className={lbl}>Description</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} className={inp + " resize-none"} placeholder="Product description..." />
          </div>
          <div className="col-span-2 flex gap-3 pt-2">
            <button onClick={() => setIsOpen(false)} className="flex-1 px-4 py-2.5 border border-[#2a2d3e] text-slate-400 rounded-xl text-sm hover:border-slate-500 transition-colors">Cancel</button>
            <button onClick={handleSubmit} disabled={loading} className="flex-1 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50">
              {loading ? "Saving..." : editing ? "Update Product" : "Add Product"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
