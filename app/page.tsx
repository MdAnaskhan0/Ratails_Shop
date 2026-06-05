"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Package, Tag, Layers, Star, Receipt, ShoppingCart, TrendingUp, AlertTriangle } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    products: 0, categories: 0, subcategories: 0,
    brands: 0, bills: 0, revenue: 0, lowStock: 0
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then(r => r.json()),
      fetch("/api/categories").then(r => r.json()),
      fetch("/api/subcategories").then(r => r.json()),
      fetch("/api/brands").then(r => r.json()),
      fetch("/api/bills").then(r => r.json()),
    ]).then(([products, categories, subcategories, brands, bills]) => {
      const revenue = bills.reduce((sum: number, b: any) => sum + (b.total || 0), 0);
      const lowStock = products.filter((p: any) => p.stock <= p.minStock).length;
      setStats({ products: products.length, categories: categories.length, subcategories: subcategories.length, brands: brands.length, bills: bills.length, revenue, lowStock });
    });
  }, []);

  const cards = [
    { label: "Total Products", value: stats.products, icon: Package, color: "from-blue-500 to-blue-600", href: "/products" },
    { label: "Categories", value: stats.categories, icon: Tag, color: "from-purple-500 to-purple-600", href: "/categories" },
    { label: "Brands", value: stats.brands, icon: Star, color: "from-amber-500 to-orange-500", href: "/brands" },
    { label: "Total Bills", value: stats.bills, icon: Receipt, color: "from-green-500 to-emerald-600", href: "/bills" },
    { label: "Revenue", value: "৳" + stats.revenue.toLocaleString(), icon: TrendingUp, color: "from-teal-500 to-cyan-600", href: "/bills" },
    { label: "Low Stock", value: stats.lowStock, icon: AlertTriangle, color: "from-red-500 to-rose-600", href: "/products" },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Overview of your retail shop</p>
      </div>

      <div className="grid grid-cols-3 gap-5 mb-8">
        {cards.map(({ label, value, icon: Icon, color, href }) => (
          <Link key={label} href={href} className="bg-[#13151f] border border-[#1e2130] rounded-2xl p-5 hover:border-orange-500/30 transition-all group">
            <div className="flex items-center justify-between mb-4">
              <div className={"w-10 h-10 rounded-xl bg-gradient-to-br " + color + " flex items-center justify-center shadow-lg"}>
                <Icon size={18} className="text-white" />
              </div>
              <span className="text-xs text-slate-500 group-hover:text-slate-400 transition-colors">View →</span>
            </div>
            <div className="text-2xl font-bold text-white mb-1">{value}</div>
            <div className="text-sm text-slate-400">{label}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-5">
        <div className="bg-[#13151f] border border-[#1e2130] rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/billing" className="flex items-center gap-3 p-3 bg-orange-500/10 border border-orange-500/20 rounded-xl text-orange-400 hover:bg-orange-500/20 transition-all">
              <ShoppingCart size={16} />
              <span className="text-sm font-medium">Create New Bill</span>
            </Link>
            <Link href="/products" className="flex items-center gap-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-400 hover:bg-blue-500/20 transition-all">
              <Package size={16} />
              <span className="text-sm font-medium">Add New Product</span>
            </Link>
            <Link href="/categories" className="flex items-center gap-3 p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400 hover:bg-purple-500/20 transition-all">
              <Tag size={16} />
              <span className="text-sm font-medium">Manage Categories</span>
            </Link>
          </div>
        </div>

        <div className="bg-[#13151f] border border-[#1e2130] rounded-2xl p-6">
          <h2 className="text-white font-semibold mb-4">Inventory Summary</h2>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Total Products</span>
              <span className="text-white font-medium">{stats.products}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Sub Categories</span>
              <span className="text-white font-medium">{stats.subcategories}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Total Brands</span>
              <span className="text-white font-medium">{stats.brands}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-400">Low Stock Alerts</span>
              <span className={"font-medium " + (stats.lowStock > 0 ? "text-red-400" : "text-green-400")}>{stats.lowStock}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
