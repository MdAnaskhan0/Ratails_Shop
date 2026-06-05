"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard, ShoppingCart, Package, Tag, Layers,
  Star, Receipt, Store, LogOut, KeyRound, X, Eye, EyeOff
} from "lucide-react";
import { toast } from "react-toastify";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Billing", href: "/billing", icon: ShoppingCart },
  { label: "Products", href: "/products", icon: Package },
  { label: "Categories", href: "/categories", icon: Tag },
  { label: "Sub Categories", href: "/subcategories", icon: Layers },
  { label: "Brands", href: "/brands", icon: Star },
  { label: "Bills History", href: "/bills", icon: Receipt },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [showChangePw, setShowChangePw] = useState(false);
  const [pwForm, setPwForm] = useState({ current: "", newPw: "", confirm: "" });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [pwLoading, setPwLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me").then(r => r.json()).then(d => {
      if (d.username) setUsername(d.username);
    }).catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const handleChangePw = async () => {
    if (!pwForm.current || !pwForm.newPw) { toast.error("Fill in all fields"); return; }
    if (pwForm.newPw !== pwForm.confirm) { toast.error("New passwords do not match"); return; }
    if (pwForm.newPw.length < 4) { toast.error("Password must be at least 4 characters"); return; }
    setPwLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: pwForm.current, newPassword: pwForm.newPw }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Password changed successfully!");
        setShowChangePw(false);
        setPwForm({ current: "", newPw: "", confirm: "" });
      } else {
        toast.error(data.error || "Failed to change password");
      }
    } finally {
      setPwLoading(false);
    }
  };

  const inp = "w-full px-3 py-2.5 bg-[#0f1117] border border-[#2a2d3e] rounded-xl text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500/50 transition-colors";

  return (
    <>
      <aside className="fixed left-0 top-0 h-full w-64 bg-[#13151f] border-r border-[#1e2130] flex flex-col z-50">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-[#1e2130]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Store size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base leading-tight">RetailPro</h1>
              <p className="text-[10px] text-slate-500 leading-tight">Shop Management</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ label, href, icon: Icon }) => {
            const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group ${
                  isActive
                    ? "bg-orange-500/15 text-orange-400 border border-orange-500/20"
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon size={16} className={isActive ? "text-orange-400" : "text-slate-500 group-hover:text-slate-300"} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* User section */}
        <div className="px-3 py-4 border-t border-[#1e2130] space-y-1">
          {/* User info */}
          <div className="flex items-center gap-3 px-3 py-2.5 mb-1">
            <div className="w-7 h-7 rounded-lg bg-orange-500/20 flex items-center justify-center text-orange-400 text-xs font-bold uppercase flex-shrink-0">
              {username.charAt(0)}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{username}</p>
              <p className="text-[10px] text-slate-500">Administrator</p>
            </div>
          </div>

          {/* Change Password */}
          <button
            onClick={() => setShowChangePw(true)}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-white hover:bg-white/5 transition-all"
          >
            <KeyRound size={15} className="text-slate-500" />
            Change Password
          </button>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut size={15} className="text-slate-500" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Change Password Modal */}
      {showChangePw && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowChangePw(false)} />
          <div className="relative w-full max-w-sm bg-[#13151f] border border-[#2a2d3e] rounded-2xl shadow-2xl mx-4">
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e2130]">
              <div className="flex items-center gap-2">
                <KeyRound size={16} className="text-orange-400" />
                <h2 className="text-white font-semibold text-base">Change Password</h2>
              </div>
              <button onClick={() => setShowChangePw(false)} className="text-slate-500 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              {/* Current password */}
              <div>
                <label className="text-xs text-slate-400 font-medium mb-1.5 block">Current Password</label>
                <div className="relative">
                  <input
                    type={showCurrent ? "text" : "password"}
                    value={pwForm.current}
                    onChange={e => setPwForm({ ...pwForm, current: e.target.value })}
                    placeholder="Enter current password"
                    className={inp + " pr-10"}
                  />
                  <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {showCurrent ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* New password */}
              <div>
                <label className="text-xs text-slate-400 font-medium mb-1.5 block">New Password</label>
                <div className="relative">
                  <input
                    type={showNew ? "text" : "password"}
                    value={pwForm.newPw}
                    onChange={e => setPwForm({ ...pwForm, newPw: e.target.value })}
                    placeholder="Enter new password"
                    className={inp + " pr-10"}
                  />
                  <button type="button" onClick={() => setShowNew(!showNew)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {showNew ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label className="text-xs text-slate-400 font-medium mb-1.5 block">Confirm New Password</label>
                <input
                  type="password"
                  value={pwForm.confirm}
                  onChange={e => setPwForm({ ...pwForm, confirm: e.target.value })}
                  placeholder="Repeat new password"
                  className={inp}
                  onKeyDown={e => e.key === "Enter" && handleChangePw()}
                />
                {pwForm.confirm && pwForm.newPw !== pwForm.confirm && (
                  <p className="text-xs text-red-400 mt-1.5">Passwords do not match</p>
                )}
              </div>

              <div className="flex gap-3 pt-1">
                <button onClick={() => setShowChangePw(false)} className="flex-1 px-4 py-2.5 border border-[#2a2d3e] text-slate-400 rounded-xl text-sm hover:border-slate-500 transition-colors">
                  Cancel
                </button>
                <button onClick={handleChangePw} disabled={pwLoading} className="flex-1 px-4 py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors">
                  {pwLoading ? "Saving..." : "Update Password"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
