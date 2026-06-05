"use client";
import { useEffect, useState, useRef } from "react";
import { ShoppingCart, Plus, Minus, Trash2, Search, Printer, Save, X, Percent, BadgeDollarSign } from "lucide-react";
import { toast } from "react-toastify";
import { Product, BillItem } from "@/types";

type DiscountType = "percent" | "flat";

export default function BillingPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<BillItem[]>([]);
  const [search, setSearch] = useState("");
  const [customer, setCustomer] = useState({ name: "", phone: "" });
  const [discountValue, setDiscountValue] = useState(0);
  const [discountType, setDiscountType] = useState<DiscountType>("percent");
  const [tax, setTax] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedBill, setSavedBill] = useState<any>(null);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetch("/api/products").then(r => r.json()).then(setProducts); }, []);

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase()) ||
    p.barcode?.includes(search)
  );

  const addToCart = (product: Product) => {
    const existing = cart.find(c => c.productId === product.id);
    if (existing) {
      setCart(cart.map(c => c.productId === product.id
        ? { ...c, quantity: c.quantity + 1, total: (c.quantity + 1) * c.price }
        : c
      ));
    } else {
      setCart([...cart, { productId: product.id, productName: product.name, quantity: 1, unit: product.unit, price: product.price, total: product.price }]);
    }
    toast.success(`${product.name} added`, { autoClose: 800 });
  };

  const updateQty = (productId: string, qty: number) => {
    if (qty <= 0) { removeItem(productId); return; }
    setCart(cart.map(c => c.productId === productId ? { ...c, quantity: qty, total: qty * c.price } : c));
  };

  const updatePrice = (productId: string, price: number) => {
    setCart(cart.map(c => c.productId === productId ? { ...c, price, total: c.quantity * price } : c));
  };

  const removeItem = (productId: string) => setCart(cart.filter(c => c.productId !== productId));

  const subtotal = cart.reduce((s, c) => s + c.total, 0);

  // Compute discount amount based on type
  const discountAmt = discountType === "percent"
    ? (subtotal * Math.min(discountValue, 100)) / 100
    : Math.min(discountValue, subtotal);

  const taxAmt = ((subtotal - discountAmt) * tax) / 100;
  const total = subtotal - discountAmt + taxAmt;

  // Label for display
  const discountLabel = discountType === "percent"
    ? `Discount (${discountValue}%)`
    : `Discount (Flat)`;

  const handleSave = async () => {
    if (cart.length === 0) { toast.error("Add products to bill"); return; }
    setSaving(true);
    try {
      const res = await fetch("/api/bills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customer.name,
          customerPhone: customer.phone,
          items: cart,
          subtotal,
          discountValue,
          discountType,
          discountAmt,
          tax,
          taxAmt,
          total,
          paymentMethod,
          note,
          // Keep legacy discount field as percent-equiv for bills history display
          discount: discountType === "percent" ? discountValue : 0,
        })
      });
      const bill = await res.json();
      setSavedBill(bill);
      toast.success("Bill saved successfully!");
      setProducts(prev => prev.map(p => {
        const item = cart.find(c => c.productId === p.id);
        return item ? { ...p, stock: Math.max(0, p.stock - item.quantity) } : p;
      }));
    } finally { setSaving(false); }
  };

  const handlePrint = () => {
    const content = printRef.current?.innerHTML;
    if (!content) return;
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><title>Bill</title><style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: 'Courier New', monospace; font-size: 11px; color: #000; background: #fff; padding: 20mm; }
      .bill-header { text-align: center; margin-bottom: 16px; border-bottom: 2px solid #000; padding-bottom: 12px; }
      .bill-header h1 { font-size: 22px; font-weight: 900; letter-spacing: 2px; }
      .bill-header p { font-size: 10px; margin-top: 2px; }
      .bill-meta { display: flex; justify-content: space-between; margin: 12px 0; font-size: 10px; line-height: 1.8; }
      table { width: 100%; border-collapse: collapse; margin: 12px 0; }
      thead tr { border-top: 1px solid #000; border-bottom: 1px solid #000; }
      th { text-align: left; padding: 4px 6px; font-size: 10px; font-weight: 700; text-transform: uppercase; }
      td { padding: 5px 6px; font-size: 10px; border-bottom: 1px dashed #ccc; }
      th:last-child, td:last-child { text-align: right; }
      th:nth-child(3), td:nth-child(3), th:nth-child(4), td:nth-child(4) { text-align: center; }
      .totals { margin-top: 8px; border-top: 1px solid #000; padding-top: 8px; }
      .totals-row { display: flex; justify-content: space-between; padding: 2px 6px; font-size: 10px; }
      .totals-row.grand { border-top: 2px solid #000; margin-top: 6px; padding-top: 6px; font-size: 14px; font-weight: 900; }
      .footer { text-align: center; margin-top: 20px; font-size: 9px; border-top: 1px dashed #000; padding-top: 10px; }
      @media print { body { padding: 10mm; } }
    </style></head><body>${content}</body></html>`);
    w.document.close();
    w.print();
  };

  const handleNewBill = () => {
    setCart([]); setSavedBill(null); setCustomer({ name: "", phone: "" });
    setDiscountValue(0); setDiscountType("percent"); setTax(0);
    setNote(""); setPaymentMethod("cash");
    fetch("/api/products").then(r => r.json()).then(setProducts);
  };

  const inpCls = "w-full px-3 py-2 bg-[#0f1117] border border-[#2a2d3e] rounded-lg text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500/50";

  return (
    <div className="flex h-screen overflow-hidden">
      {/* ── Left: Product list ── */}
      <div className="flex-1 flex flex-col overflow-hidden border-r border-[#1e2130]">
        <div className="px-6 py-4 border-b border-[#1e2130] bg-[#0f1117]">
          <h2 className="text-white font-semibold flex items-center gap-2 mb-3">
            <ShoppingCart size={18} className="text-orange-400" /> Select Products
          </h2>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search product, SKU, barcode..."
              className="w-full pl-8 pr-3 py-2 bg-[#13151f] border border-[#1e2130] rounded-lg text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500/50"
            />
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <table className="w-full">
            <thead className="sticky top-0 bg-[#13151f] border-b border-[#1e2130] z-10">
              <tr>
                {["Product", "Unit", "Stock", "Price", "Add"].map(h => (
                  <th key={h} className={"text-xs text-slate-500 font-medium py-2.5 " + (h === "Add" ? "text-center px-3" : "text-left px-4")}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} className="border-b border-[#1a1d2a] hover:bg-white/[0.02] transition-colors">
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-white">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.sku}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">{p.unit}</td>
                  <td className="px-4 py-3">
                    <span className={"text-sm font-medium " + (p.stock <= p.minStock ? "text-red-400" : "text-slate-300")}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-green-400">৳{p.price}</td>
                  <td className="px-3 py-3 text-center">
                    <button onClick={() => addToCart(p)} className="w-8 h-8 bg-orange-500/20 hover:bg-orange-500 text-orange-400 hover:text-white rounded-lg transition-all flex items-center justify-center mx-auto">
                      <Plus size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="text-center text-slate-500 py-12 text-sm">No products</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Right: Cart / Bill ── */}
      <div className="w-[430px] flex flex-col bg-[#0c0e16] overflow-hidden">
        {/* Customer */}
        <div className="px-5 py-4 border-b border-[#1e2130]">
          <h2 className="text-white font-semibold mb-3">Bill Details</h2>
          <div className="grid grid-cols-2 gap-2">
            <input value={customer.name} onChange={e => setCustomer({ ...customer, name: e.target.value })} placeholder="Customer name" className={inpCls} />
            <input value={customer.phone} onChange={e => setCustomer({ ...customer, phone: e.target.value })} placeholder="Phone number" className={inpCls} />
          </div>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-auto px-5 py-3">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-slate-600">
              <ShoppingCart size={28} className="mb-2" />
              <p className="text-sm">Add products from the list</p>
            </div>
          ) : (
            <div className="space-y-2">
              {cart.map(item => (
                <div key={item.productId} className="bg-[#13151f] border border-[#1e2130] rounded-xl p-3">
                  <div className="flex items-start justify-between mb-2">
                    <span className="text-sm font-medium text-white leading-tight flex-1 pr-2">{item.productName}</span>
                    <button onClick={() => removeItem(item.productId)} className="text-slate-600 hover:text-red-400 transition-colors flex-shrink-0">
                      <X size={14} />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-[#0f1117] border border-[#2a2d3e] rounded-lg">
                      <button onClick={() => updateQty(item.productId, item.quantity - 1)} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-white">
                        <Minus size={12} />
                      </button>
                      <input
                        type="number" value={item.quantity}
                        onChange={e => updateQty(item.productId, Number(e.target.value))}
                        className="w-10 text-center bg-transparent text-sm text-white focus:outline-none"
                        min={1}
                      />
                      <button onClick={() => updateQty(item.productId, item.quantity + 1)} className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-white">
                        <Plus size={12} />
                      </button>
                    </div>
                    <span className="text-xs text-slate-500">{item.unit}</span>
                    <span className="text-xs text-slate-500">×</span>
                    <div className="flex items-center gap-1 flex-1">
                      <span className="text-xs text-slate-500">৳</span>
                      <input
                        type="number" value={item.price}
                        onChange={e => updatePrice(item.productId, Number(e.target.value))}
                        className="w-16 bg-[#0f1117] border border-[#2a2d3e] rounded-md px-1.5 py-1 text-xs text-white focus:outline-none focus:border-orange-500/50"
                      />
                    </div>
                    <span className="text-sm font-bold text-green-400 ml-auto">৳{item.total.toFixed(0)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Totals & actions */}
        <div className="px-5 py-4 border-t border-[#1e2130] space-y-3">

          {/* Discount row — type toggle + value */}
          <div>
            <label className="text-xs text-slate-500 mb-1.5 block">Discount</label>
            <div className="flex gap-2">
              {/* Toggle buttons */}
              <div className="flex bg-[#0f1117] border border-[#2a2d3e] rounded-lg p-0.5 flex-shrink-0">
                <button
                  onClick={() => { setDiscountType("percent"); setDiscountValue(0); }}
                  className={"flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all " +
                    (discountType === "percent" ? "bg-orange-500 text-white" : "text-slate-400 hover:text-white")}
                >
                  <Percent size={11} /> 
                </button>
                <button
                  onClick={() => { setDiscountType("flat"); setDiscountValue(0); }}
                  className={"flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-all " +
                    (discountType === "flat" ? "bg-orange-500 text-white" : "text-slate-400 hover:text-white")}
                >
                  <BadgeDollarSign size={11} /> 
                </button>
              </div>
              {/* Value input */}
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-500 pointer-events-none">
                  {discountType === "percent" ? "%" : "৳"}
                </span>
                <input
                  type="number"
                  value={discountValue || ""}
                  onChange={e => {
                    let v = Number(e.target.value);
                    if (discountType === "percent") v = Math.min(v, 100);
                    setDiscountValue(v < 0 ? 0 : v);
                  }}
                  placeholder={discountType === "percent" ? "0 – 100" : "Amount"}
                  min={0}
                  max={discountType === "percent" ? 100 : undefined}
                  className={inpCls + " pl-7"}
                />
              </div>
              {/* Live computed amount badge */}
              {discountAmt > 0 && (
                <div className="flex items-center px-2.5 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 font-medium flex-shrink-0 whitespace-nowrap">
                  -৳{discountAmt.toFixed(0)}
                </div>
              )}
            </div>
          </div>

          {/* Tax */}
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Tax %</label>
            <input type="number" value={tax || ""} onChange={e => setTax(Number(e.target.value))} min={0} placeholder="0" className={inpCls} />
          </div>

          {/* Payment method */}
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Payment Method</label>
            <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className={inpCls}>
              {["cash", "card", "mobile banking", "credit"].map(m => (
                <option key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</option>
              ))}
            </select>
          </div>

          {/* Summary */}
          <div className="bg-[#13151f] border border-[#1e2130] rounded-xl p-3 space-y-1.5">
            <div className="flex justify-between text-sm text-slate-400">
              <span>Subtotal</span><span>৳{subtotal.toFixed(2)}</span>
            </div>
            {discountAmt > 0 && (
              <div className="flex justify-between text-sm text-red-400">
                <span>{discountLabel}</span>
                <span>-৳{discountAmt.toFixed(2)}</span>
              </div>
            )}
            {taxAmt > 0 && (
              <div className="flex justify-between text-sm text-slate-400">
                <span>Tax ({tax}%)</span>
                <span>+৳{taxAmt.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-white border-t border-[#2a2d3e] pt-1.5">
              <span>Total</span>
              <span className="text-green-400">৳{total.toFixed(2)}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2">
            <button
              onClick={handleSave} disabled={saving || cart.length === 0}
              className="flex-1 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-white py-2.5 rounded-xl text-sm font-medium transition-colors"
            >
              <Save size={15} />{saving ? "Saving..." : "Save Bill"}
            </button>
            {savedBill && (
              <button onClick={handlePrint} className="flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition-colors">
                <Printer size={15} />
              </button>
            )}
          </div>
          {savedBill && (
            <button onClick={handleNewBill} className="w-full text-slate-400 hover:text-white text-xs py-1.5 border border-[#2a2d3e] rounded-xl hover:border-slate-500 transition-colors">
              + New Bill
            </button>
          )}
        </div>
      </div>

      {/* Hidden printable bill */}
      <div className="hidden">
        <div ref={printRef}>
          <div className="bill-header">
            <h1>RETAIL PRO</h1>
            <p>Your Trusted Retail Shop</p>
            <p>Phone: 01700-000000</p>
          </div>
          {savedBill && (
            <div className="bill-meta">
              <div>
                <div><strong>Bill #:</strong> {savedBill.billNumber}</div>
                <div><strong>Date:</strong> {new Date(savedBill.createdAt).toLocaleString()}</div>
                <div><strong>Payment:</strong> {savedBill.paymentMethod?.toUpperCase()}</div>
              </div>
              <div>
                <div><strong>Customer:</strong> {savedBill.customerName || "Walk-in"}</div>
                <div><strong>Phone:</strong> {savedBill.customerPhone || "—"}</div>
              </div>
            </div>
          )}
          <table>
            <thead>
              <tr>
                <th>#</th><th>Product</th><th>Qty</th><th>Unit</th><th>Price</th><th>Total</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item, i) => (
                <tr key={item.productId}>
                  <td>{i + 1}</td>
                  <td>{item.productName}</td>
                  <td style={{textAlign:"center"}}>{item.quantity}</td>
                  <td style={{textAlign:"center"}}>{item.unit}</td>
                  <td style={{textAlign:"right"}}>৳{item.price.toFixed(2)}</td>
                  <td style={{textAlign:"right"}}>৳{item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="totals">
            <div className="totals-row"><span>Subtotal</span><span>৳{subtotal.toFixed(2)}</span></div>
            {discountAmt > 0 && (
              <div className="totals-row"><span>{discountLabel}</span><span>-৳{discountAmt.toFixed(2)}</span></div>
            )}
            {taxAmt > 0 && (
              <div className="totals-row"><span>Tax ({tax}%)</span><span>+৳{taxAmt.toFixed(2)}</span></div>
            )}
            <div className="totals-row grand"><span>TOTAL</span><span>৳{total.toFixed(2)}</span></div>
          </div>
          <div className="footer">
            <p>Thank you for shopping with us!</p>
            <p>Printed by RetailPro System</p>
          </div>
        </div>
      </div>
    </div>
  );
}
