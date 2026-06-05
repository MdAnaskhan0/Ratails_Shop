"use client";
import { useEffect, useState } from "react";
import { Receipt, Search, Eye, Trash2, Printer, X } from "lucide-react";
import { toast } from "react-toastify";
import { Bill } from "@/types";
import Modal from "@/components/Modal";

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<Bill | null>(null);

  const fetchData = () => fetch("/api/bills").then(r => r.json()).then((data: Bill[]) =>
    setBills([...data].reverse())
  );
  useEffect(() => { fetchData(); }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this bill?")) return;
    await fetch(`/api/bills/${id}`, { method: "DELETE" });
    toast.success("Bill deleted");
    fetchData();
  };

  const handlePrint = (bill: Bill) => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><title>Bill ${bill.billNumber}</title><style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: 'Courier New', monospace; font-size: 11px; color: #000; padding: 20mm; }
      .bill-header { text-align: center; margin-bottom: 16px; border-bottom: 2px solid #000; padding-bottom: 12px; }
      .bill-header h1 { font-size: 22px; font-weight: 900; letter-spacing: 2px; }
      .bill-meta { display: flex; justify-content: space-between; margin: 12px 0; font-size: 10px; line-height: 1.8; }
      table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 10px; }
      thead tr { border-top: 1px solid #000; border-bottom: 1px solid #000; }
      th { text-align: left; padding: 4px 6px; font-weight: 700; text-transform: uppercase; }
      td { padding: 5px 6px; border-bottom: 1px dashed #ccc; }
      th:last-child, td:last-child { text-align: right; }
      .totals { margin-top: 8px; border-top: 1px solid #000; padding-top: 8px; font-size: 10px; }
      .totals-row { display: flex; justify-content: space-between; padding: 2px 0; }
      .grand { border-top: 2px solid #000; margin-top: 4px; padding-top: 4px; font-size: 14px; font-weight: 900; }
      .footer { text-align: center; margin-top: 20px; font-size: 9px; border-top: 1px dashed #000; padding-top: 10px; }
    </style></head><body>
      <div class="bill-header"><h1>RETAIL PRO</h1><p>Your Trusted Retail Shop</p></div>
      <div class="bill-meta">
        <div><div><b>Bill #:</b> ${bill.billNumber}</div><div><b>Date:</b> ${new Date(bill.createdAt).toLocaleString()}</div><div><b>Payment:</b> ${bill.paymentMethod?.toUpperCase()}</div></div>
        <div><div><b>Customer:</b> ${bill.customerName || "Walk-in"}</div><div><b>Phone:</b> ${bill.customerPhone || "—"}</div></div>
      </div>
      <table>
        <thead><tr><th>#</th><th>Product</th><th>Qty</th><th>Unit</th><th>Price</th><th>Total</th></tr></thead>
        <tbody>${bill.items.map((item, i) => `<tr><td>${i + 1}</td><td>${item.productName}</td><td style="text-align:center">${item.quantity}</td><td style="text-align:center">${item.unit}</td><td style="text-align:right">৳${item.price.toFixed(2)}</td><td style="text-align:right">৳${item.total.toFixed(2)}</td></tr>`).join("")}</tbody>
      </table>
      <div class="totals">
        <div class="totals-row"><span>Subtotal</span><span>৳${bill.subtotal.toFixed(2)}</span></div>
        ${bill.discount > 0 ? `<div class="totals-row"><span>Discount (${bill.discount}%)</span><span>-৳${(bill.subtotal * bill.discount / 100).toFixed(2)}</span></div>` : ""}
        ${bill.tax > 0 ? `<div class="totals-row"><span>Tax (${bill.tax}%)</span><span>+৳${((bill.subtotal - bill.subtotal * bill.discount / 100) * bill.tax / 100).toFixed(2)}</span></div>` : ""}
        <div class="totals-row grand"><span>TOTAL</span><span>৳${bill.total.toFixed(2)}</span></div>
      </div>
      <div class="footer"><p>Thank you for shopping!</p><p>Powered by RetailPro</p></div>
    </body></html>`);
    w.document.close();
    w.print();
  };

  const filtered = bills.filter(b =>
    b.billNumber?.toLowerCase().includes(search.toLowerCase()) ||
    b.customerName?.toLowerCase().includes(search.toLowerCase()) ||
    b.customerPhone?.includes(search)
  );

  const totalRevenue = bills.reduce((s, b) => s + b.total, 0);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><Receipt size={22} className="text-orange-400" /> Bills History</h1>
          <p className="text-slate-400 text-sm mt-1">{bills.length} bills · Total Revenue: <span className="text-green-400 font-medium">৳{totalRevenue.toLocaleString()}</span></p>
        </div>
      </div>

      <div className="mb-5 relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search bill number, customer..." className="w-full pl-9 pr-4 py-2.5 bg-[#13151f] border border-[#1e2130] rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/50" />
      </div>

      <div className="bg-[#13151f] border border-[#1e2130] rounded-2xl overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[#1e2130]">
              {["Bill #", "Customer", "Items", "Subtotal", "Discount", "Total", "Payment", "Date", "Actions"].map(h => (
                <th key={h} className={"text-xs text-slate-500 font-medium py-3 " + (h === "Actions" ? "text-right px-6" : "text-left px-4")}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={9} className="text-center text-slate-500 py-12 text-sm">No bills found</td></tr>
            ) : filtered.map(bill => (
              <tr key={bill.id} className="border-b border-[#1a1d2a] hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-orange-400 font-medium">{bill.billNumber}</td>
                <td className="px-4 py-3">
                  <div className="text-sm text-white">{bill.customerName || "Walk-in"}</div>
                  <div className="text-xs text-slate-500">{bill.customerPhone}</div>
                </td>
                <td className="px-4 py-3 text-sm text-slate-400">{bill.items?.length || 0} items</td>
                <td className="px-4 py-3 text-sm text-slate-300">৳{bill.subtotal?.toFixed(0)}</td>
                <td className="px-4 py-3 text-sm text-red-400">{bill.discount > 0 ? `${bill.discount}%` : "—"}</td>
                <td className="px-4 py-3 text-sm font-semibold text-green-400">৳{bill.total?.toFixed(0)}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-1 bg-slate-700 text-slate-300 rounded-lg capitalize">{bill.paymentMethod}</span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{new Date(bill.createdAt).toLocaleDateString()}<br />{new Date(bill.createdAt).toLocaleTimeString()}</td>
                <td className="px-6 py-3">
                  <div className="flex items-center justify-end gap-2">
                    <button onClick={() => setViewing(bill)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg transition-all"><Eye size={14} /></button>
                    <button onClick={() => handlePrint(bill)} className="p-1.5 text-slate-400 hover:text-green-400 hover:bg-green-500/10 rounded-lg transition-all"><Printer size={14} /></button>
                    <button onClick={() => handleDelete(bill.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* View Bill Modal */}
      {viewing && (
        <Modal isOpen={true} onClose={() => setViewing(null)} title={`Bill — ${viewing.billNumber}`} size="lg">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-[#0f1117] rounded-xl p-3 space-y-1">
                <div className="text-slate-500 text-xs">Customer</div>
                <div className="text-white font-medium">{viewing.customerName || "Walk-in"}</div>
                <div className="text-slate-400">{viewing.customerPhone || "—"}</div>
              </div>
              <div className="bg-[#0f1117] rounded-xl p-3 space-y-1">
                <div className="text-slate-500 text-xs">Bill Info</div>
                <div className="text-orange-400 font-mono font-medium">{viewing.billNumber}</div>
                <div className="text-slate-400 text-xs">{new Date(viewing.createdAt).toLocaleString()}</div>
                <span className="text-xs px-2 py-0.5 bg-slate-700 text-slate-300 rounded-md capitalize">{viewing.paymentMethod}</span>
              </div>
            </div>
            <div className="bg-[#0f1117] rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#1e2130]">
                    <th className="text-left px-3 py-2 text-xs text-slate-500">Product</th>
                    <th className="text-center px-3 py-2 text-xs text-slate-500">Qty</th>
                    <th className="text-center px-3 py-2 text-xs text-slate-500">Unit</th>
                    <th className="text-right px-3 py-2 text-xs text-slate-500">Price</th>
                    <th className="text-right px-3 py-2 text-xs text-slate-500">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {viewing.items.map(item => (
                    <tr key={item.productId} className="border-b border-[#1a1d2a]">
                      <td className="px-3 py-2 text-white">{item.productName}</td>
                      <td className="px-3 py-2 text-center text-slate-300">{item.quantity}</td>
                      <td className="px-3 py-2 text-center text-slate-400">{item.unit}</td>
                      <td className="px-3 py-2 text-right text-slate-300">৳{item.price}</td>
                      <td className="px-3 py-2 text-right text-green-400 font-medium">৳{item.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-[#0f1117] rounded-xl p-3 space-y-1.5">
              <div className="flex justify-between text-sm text-slate-400"><span>Subtotal</span><span>৳{viewing.subtotal?.toFixed(2)}</span></div>
              {viewing.discount > 0 && <div className="flex justify-between text-sm text-red-400"><span>Discount ({viewing.discount}%)</span><span>-৳{(viewing.subtotal * viewing.discount / 100).toFixed(2)}</span></div>}
              {viewing.tax > 0 && <div className="flex justify-between text-sm text-slate-400"><span>Tax ({viewing.tax}%)</span><span>+৳{((viewing.subtotal - viewing.subtotal * viewing.discount / 100) * viewing.tax / 100).toFixed(2)}</span></div>}
              <div className="flex justify-between text-base font-bold text-white border-t border-[#2a2d3e] pt-1.5"><span>Total</span><span className="text-green-400">৳{viewing.total?.toFixed(2)}</span></div>
            </div>
            <button onClick={() => handlePrint(viewing)} className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white py-2.5 rounded-xl text-sm font-medium transition-colors">
              <Printer size={15} /> Print Bill
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
