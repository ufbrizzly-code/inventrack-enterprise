"use client";
import { useState, useEffect, useCallback, useMemo } from "react";

/* ═══ Types ═══ */
type Product = { id: string; name: string; category: string; stock: number; minStock: number; buyPrice: number; sellPrice: number; supplierId?: string; location?: string; barcode?: string; createdAt: string };
type Order = { id: string; productId: string; productName: string; quantity: number; unitPrice: number; date: string; status: string; tracking?: string; customerEmail?: string; carrier?: string; warehouse?: string };
type Activity = { id: string; type: string; message: string; time: string; user?: string };
type Customer = { id: string; name: string; email: string; createdAt: string; tier?: string };
type Supplier = { id: string; name: string; contact: string; category: string; rating: number; leadTime?: number };
type Employee = { id: string; name: string; role: "Admin" | "Editor" | "Viewer"; email: string; status: "active" | "offline" };
type Tenant = { id: string; name: string; status: "active" | "paused" | "terminated"; plan: "Standard" | "Enterprise"; skuLimit: number; userSeats: number; createdAt: string };
type AuditLog = { id: string; action: string; resource: string; user: string; timestamp: string; details: string };
type Tab = "dashboard" | "orders" | "inventory" | "supply" | "suppliers" | "shipping" | "reports" | "admin" | "customers" | "settings" | "superadmin" | "procurement" | "audit";
type SortConfig = { key: string; dir: "asc" | "desc" };

/* ═══ Icons ═══ */
const I = {
  dash: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>,
  box: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>,
  cart: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>,
  dollar: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  alert: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>,
  check: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  plus: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  menu: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" width="24" height="24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  bell: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  empty: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>,
  truck: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
  report: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  users: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  settings: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.32 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  logout: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  sun: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
  moon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
  zap: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  briefcase: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>,
  up: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="12" height="12" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15"/></svg>,
  down: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="12" height="12" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>,
  dl: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  mail: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>,
  trash: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>,
  edit: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
};

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
const timeAgo = (d: string) => { const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000); if (s < 60) return "just now"; const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`; const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`; return `${Math.floor(h / 24)}d ago`; };
const SL: Record<string,string> = { pending: "Pending", processing: "Processing", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };
const SC: Record<string,string> = { pending: "orange", processing: "blue", shipped: "primary", delivered: "green", cancelled: "red" };

/* ═══ SORT HELPER ═══ */
function useSorter<T>(data: T[], defaultKey: string) {
  const [sort, setSort] = useState<SortConfig>({ key: defaultKey, dir: "desc" });
  const sorted = useMemo(() => {
    const arr = [...data];
    arr.sort((a, b) => {
      const av = (a as Record<string,unknown>)[sort.key]; const bv = (b as Record<string,unknown>)[sort.key];
      let cmp = 0;
      if (typeof av === "number" && typeof bv === "number") cmp = av - bv;
      else if (typeof av === "string" && typeof bv === "string") cmp = av.localeCompare(bv);
      return sort.dir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [data, sort]);
  const toggle = (key: string) => setSort((s) => ({ key, dir: s.key === key && s.dir === "desc" ? "asc" : "desc" }));
  const Th = ({ k, children }: { k: string; children: React.ReactNode }) => (
    <th className={sort.key === k ? "sorted" : ""} onClick={() => toggle(k)}>
      {children}<span className="sort-arrow">{sort.key === k ? (sort.dir === "asc" ? "↑" : "↓") : "↕"}</span>
    </th>
  );
  return { sorted, Th, sort };
}

/* ═══ MAIN APP ═══ */
export default function App() {
  const [tab, setTab] = useState<Tab>("dashboard");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [companyName, setCompanyName] = useState("Nordic Logic AB");
  const [currentUser] = useState({ name: "Admin User", role: "Admin", email: "admin@nordiclogic.se" });
  const [theme, setTheme] = useState("dark");
  const [ready, setReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [orderFilter, setOrderFilter] = useState("all");
  const [maintenance, setMaintenance] = useState<string | null>(null);
  const [viewAsTenant, setViewAsTenant] = useState<string | null>(null);

  /* ═══ Load/Save ═══ */
  useEffect(() => {
    try {
      const sp = localStorage.getItem("iv-p"); const so = localStorage.getItem("iv-o"); const sa = localStorage.getItem("iv-a"); const sc = localStorage.getItem("iv-c"); const ss = localStorage.getItem("iv-s"); const st = localStorage.getItem("iv-t"); const se = localStorage.getItem("iv-e"); const sn = localStorage.getItem("iv-n");
      const sten = localStorage.getItem("iv-ten"); const saud = localStorage.getItem("iv-aud");
      const lp: Product[] = sp ? JSON.parse(sp) : [];
      if (sp) setProducts(lp);
      if (so) { const raw: Order[] = JSON.parse(so); setOrders(raw.map((o) => ({ ...o, productName: o.productName || lp.find((p) => p.id === o.productId)?.name || "?", unitPrice: o.unitPrice && !isNaN(o.unitPrice) ? o.unitPrice : (lp.find((p) => p.id === o.productId)?.sellPrice || 0), status: o.status || "delivered" }))); }
      else if (!sp) { setProducts([{id:"1",name:"Classic Wooden Desk",category:"Furniture",stock:42,minStock:10,buyPrice:1200,sellPrice:1800,location:"Warehouse-A",barcode:"731002341",createdAt:new Date().toISOString()}]); setOrders([{id:"101",productId:"1",productName:"Classic Wooden Desk",quantity:2,unitPrice:1800,date:new Date().toISOString(),status:"pending",warehouse:"Stockholm Hub"}]); }
      if (sa) setActivity(JSON.parse(sa));
      if (sc) setCustomers(JSON.parse(sc));
      if (ss) setSuppliers(JSON.parse(ss));
      if (se) setEmployees(JSON.parse(se)); else setEmployees([{id:"1",name:"Anders Jensen",role:"Admin",email:"anders@company.se",status:"active"},{id:"2",name:"Ingrid Storm",role:"Editor",email:"ingrid@company.se",status:"offline"}]);
      if (sten) setTenants(JSON.parse(sten)); else setTenants([{id:"t1",name:"Oslo Logistics",status:"active",plan:"Enterprise",skuLimit:5000,userSeats:20,createdAt:new Date().toISOString()}]);
      if (saud) setAuditLogs(JSON.parse(saud));
      if (sn) setCompanyName(sn);
      if (st) setTheme(st);
    } catch { /* */ }
    setReady(true);
  }, []);

  useEffect(() => { if (!ready) return; localStorage.setItem("iv-p", JSON.stringify(products)); localStorage.setItem("iv-o", JSON.stringify(orders)); localStorage.setItem("iv-a", JSON.stringify(activity)); localStorage.setItem("iv-c", JSON.stringify(customers)); localStorage.setItem("iv-s", JSON.stringify(suppliers)); localStorage.setItem("iv-e", JSON.stringify(employees)); localStorage.setItem("iv-ten", JSON.stringify(tenants)); localStorage.setItem("iv-aud", JSON.stringify(auditLogs)); localStorage.setItem("iv-n", companyName); localStorage.setItem("iv-t", theme); document.documentElement.setAttribute("data-theme", theme); }, [products, orders, activity, customers, suppliers, employees, tenants, auditLogs, companyName, theme, ready]);

  const showToast = useCallback((m: string) => { setToast(m); setTimeout(() => setToast(null), 3000); }, []);
  let _c = 0;
  const logAudit = useCallback((action: string, resource: string, details: string) => {
    setAuditLogs((prev) => [{ id: Date.now().toString(), action, resource, user: currentUser.name, timestamp: new Date().toISOString(), details }, ...prev].slice(0, 100));
  }, [currentUser]);
  const addAct = useCallback((type: string, message: string) => {
    _c++;
    setActivity((p) => [{ id: `${Date.now()}-${_c}`, type, message, time: new Date().toISOString(), user: currentUser.name }, ...p.slice(0, 29)]);
  }, [currentUser]);

  /* ═══ Product CRUD ═══ */
  const [pN, setPn] = useState(""); const [pS, setPs] = useState(""); const [pB, setPb] = useState(""); const [pSe, setPse] = useState("");
  const addProduct = (e: React.FormEvent) => { e.preventDefault(); if (!pN.trim()) return; const s = Math.max(0, Number(pS) || 0); const n = pN.trim(); setProducts((p) => [...p, { id: Date.now().toString(), name: n, stock: s, buyPrice: Math.max(0, Number(pB) || 0), sellPrice: Math.max(0, Number(pSe) || 0), createdAt: new Date().toISOString() }]); addAct("product", `"${n}" tillagd (${s} st)`); if (s < 5) addAct("low", `⚠️ "${n}" lågt lager`); showToast(`✓ ${n} tillagd`); setPn(""); setPs(""); setPb(""); setPse(""); };
  const deleteProduct = (id: string) => { const p = products.find((x) => x.id === id); setProducts((prev) => prev.filter((x) => x.id !== id)); if (p) { addAct("product", `"${p.name}" borttagen`); showToast(`✓ ${p.name} borttagen`); } };
  const saveEditProduct = () => { if (!editProduct) return; setProducts((p) => p.map((x) => x.id === editProduct.id ? editProduct : x)); showToast("✓ Produkt uppdaterad"); setEditProduct(null); };

  /* ═══ Order ═══ */
  const [oP, setOp] = useState(""); const [oQ, setOq] = useState("1"); const [oE, setOe] = useState("");
  const createOrder = (e: React.FormEvent) => { e.preventDefault(); if (!oP) return; const q = Math.max(1, Number(oQ) || 1); const pr = products.find((p) => p.id === oP); if (!pr) return; if (pr.stock < q) { alert(`⚠️ Bara ${pr.stock} st kvar!`); return; }
    setOrders((prev) => [{ id: Date.now().toString(), productId: oP, productName: pr.name, quantity: q, unitPrice: pr.sellPrice, date: new Date().toISOString(), status: "pending", customerEmail: oE || undefined }, ...prev]);
    setProducts((prev) => prev.map((p) => p.id === oP ? { ...p, stock: p.stock - q } : p));
    addAct("order", `${q}× "${pr.name}" (${q * pr.sellPrice} kr)`);
    if (pr.stock - q < 5) addAct("low", `🔴 "${pr.name}" — ${pr.stock - q} st kvar`);
    showToast(`✓ Order skapad`); setOp(""); setOq("1"); setOe("");
  };
  const updateStatus = (id: string, s: string) => { setOrders((p) => p.map((o) => o.id === id ? { ...o, status: s, tracking: s === "shipped" && !o.tracking ? `INV-${id.slice(-6)}` : o.tracking } : o)); if (s === "shipped") addAct("ship", `Order #${id.slice(-5)} skickad`); showToast(`✓ Status → ${SL[s]}`); };

  /* ═══ Customer ═══ */
  const [cN, setCn] = useState(""); const [cE, setCe] = useState("");
  const addCustomer = (e: React.FormEvent) => { e.preventDefault(); if (!cN.trim()) return; setCustomers((p) => [...p, { id: Date.now().toString(), name: cN.trim(), email: cE.trim(), createdAt: new Date().toISOString() }]); showToast(`✓ ${cN.trim()} tillagd`); setCn(""); setCe(""); };

  const [sN, setSn] = useState(""); const [sC, setSc] = useState(""); const [sCat, setScat] = useState("");
  const addSupplier = (e: React.FormEvent) => { e.preventDefault(); if (!sN.trim()) return; setSuppliers((p) => [...p, { id: Date.now().toString(), name: sN.trim(), contact: sC.trim(), category: sCat.trim(), rating: 5 }]); showToast(`✓ ${sN.trim()} tillagd`); setSn(""); setSc(""); setScat(""); };

  /* ═══ Derived ═══ */
  const lowStock = products.filter((p) => p.stock < 5);
  const totalStock = products.reduce((s, p) => s + p.stock, 0);
  const totalRev = orders.reduce((s, o) => s + ((o.unitPrice || 0) * (o.quantity || 0)), 0);
  const totalCost = orders.reduce((s, o) => { const p = products.find((pr) => pr.id === o.productId); return s + ((p?.buyPrice || 0) * (o.quantity || 0)); }, 0);
  const profit = totalRev - totalCost;
  const profitPct = totalRev > 0 ? Math.round((profit / totalRev) * 100) : 0;
  const todayOrders = orders.filter((o) => new Date(o.date).toDateString() === new Date().toDateString());
  const salesMap: Record<string, number> = {}; orders.forEach((o) => { salesMap[o.productId] = (salesMap[o.productId] || 0) + o.quantity; });
  const topSelling = Object.entries(salesMap).map(([id, q]) => ({ name: products.find((p) => p.id === id)?.name || "?", qty: q })).sort((a, b) => b.qty - a.qty).slice(0, 5);
  const topMax = topSelling[0]?.qty || 1;
  const monthlySales = useMemo(() => { const d = new Array(12).fill(0); orders.forEach((o) => { d[new Date(o.date).getMonth()] += (o.unitPrice || 0) * (o.quantity || 0); }); return d; }, [orders]);
  const maxM = Math.max(...monthlySales, 1);
  const curMonth = new Date().getMonth();
  const stockDist = useMemo(() => [{ l: "I lager", v: products.filter((p) => p.stock >= 10).length, c: "#01B574" }, { l: "Lågt", v: products.filter((p) => p.stock > 0 && p.stock < 10).length, c: "#FFB547" }, { l: "Slut", v: products.filter((p) => p.stock === 0).length, c: "#EE5D50" }].filter((d) => d.v > 0), [products]);
  const donutT = stockDist.reduce((s, d) => s + d.v, 0);
  const donutG = useMemo(() => { let a = 0; return stockDist.map((d) => { const st = a; a += (d.v / (donutT || 1)) * 100; return `${d.c} ${st}% ${a}%`; }).join(", "); }, [stockDist, donutT]);
  const filteredProducts = useMemo(() => { if (!search.trim()) return products; const q = search.toLowerCase(); return products.filter((p) => p.name.toLowerCase().includes(q)); }, [products, search]);
  const filteredOrders = useMemo(() => orderFilter === "all" ? orders : orders.filter((o) => o.status === orderFilter), [orders, orderFilter]);
  const pending = orders.filter((o) => o.status === "pending").length;
  const shipped = orders.filter((o) => o.status === "shipped").length;
  const delivered = orders.filter((o) => o.status === "delivered").length;

  /* ═══ Insights (AI) ═══ */
  const insights = useMemo(() => {
    const res: Insight[] = [];
    if (lowStock.length > 3) res.push({ id: "1", title: "Lagerkris", desc: `${lowStock.length} produkter kritiskt låga. Beställ omgående!`, type: "alert" });
    const highMargin = products.filter(p => p.sellPrice > p.buyPrice * 2).sort((a,b) => (b.sellPrice - b.buyPrice) - (a.sellPrice - a.buyPrice));
    if (highMargin.length > 0) res.push({ id: "2", title: "Vinstmöjlighet", desc: `"${highMargin[0].name}" har hög marginal. Överväg kampanj!`, type: "success" });
    const noSales = products.filter(p => !salesMap[p.id] && p.stock > 10);
    if (noSales.length > 0) res.push({ id: "3", title: "Dött Lager", desc: `"${noSales[0].name}" säljer inte. Sänk priset eller flytta lagret.`, type: "info" });
    return res;
  }, [lowStock, products, salesMap]);

  /* Sorters */
  const invSort = useSorter(filteredProducts, "name");
  const ordSort = useSorter(filteredOrders, "date");

  /* CSV Export */
  const exportCSV = (type: string) => {
    let csv = ""; let fn = "";
    if (type === "products") { csv = "Namn,Lager,Inköpspris,Säljpris,Sålt\n" + products.map((p) => `${p.name},${p.stock},${p.buyPrice},${p.sellPrice},${salesMap[p.id] || 0}`).join("\n"); fn = "produkter.csv"; }
    else if (type === "orders") { csv = "Order,Produkt,Antal,Pris,Summa,Status,Datum,Email\n" + orders.map((o) => `#${o.id.slice(-5)},${o.productName},${o.quantity},${o.unitPrice},${o.quantity * o.unitPrice},${SL[o.status] || o.status},${new Date(o.date).toLocaleDateString("sv-SE")},${o.customerEmail || ""}`).join("\n"); fn = "ordrar.csv"; }
    else { csv = "Typ,Data\nOmsättning," + totalRev + "\nKostnad," + totalCost + "\nVinst," + profit + "\nMarginal," + profitPct + "%\nOrdrar," + orders.length + "\nProdukter," + products.length; fn = "rapport.csv"; }
    const blob = new Blob([csv], { type: "text/csv" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = fn; a.click(); showToast(`✓ ${fn} nedladdad`);
  };

  const tabMeta: Record<Tab, { title: string; sub: string }> = {
    dashboard: { title: "Overview Dashboard", sub: `Welcome back! Here's what's happening today at ${companyName}.` },
    orders: { title: "Order Management", sub: "Control sales and processing workflows" },
    inventory: { title: "Asset Inventory", sub: "Live stock monitoring and catalog control" },
    supply: { title: "Supply Chain", sub: "Analyze vendor performance and logistics" },
    suppliers: { title: "Vendor Directory", sub: "Manage external partnerships" },
    shipping: { title: "Fulfillment Center", sub: "Real-time dispatch and tracking" },
    reports: { title: "Intelligence Reports", sub: "Data-driven growth analysis" },
    admin: { title: "Nordic Staff Hub", sub: "Personnel and RBAC governance" },
    customers: { title: "CRM Matrix", sub: "Strategic client management" },
    procurement: { title: "Procurement Center", sub: "Automated restocking and supplier workflows" },
    superadmin: { title: "SaaS Super Dashboard", sub: "Tenant lifecycle and platform governance" },
    audit: { title: "System Audit Logs", sub: "Complete history of organizational mutations" },
    settings: { title: "Organization Settings", sub: "Global identity and data policies" },
  };

  if (!ready) return null;

  return (
    <div className="layout">
      <div className={`overlay ${sidebarOpen ? "visible" : ""}`} onClick={() => setSidebarOpen(false)} />

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon grad-primary">{I.zap}</div>
          <div className="sidebar-logo-text-stack">
            <span className="sidebar-logo-text" style={{ fontSize: 18 }}>{companyName}</span>
          </div>
        </div>
        <nav className="sidebar-nav">
          <div className="sidebar-label">Intelligence</div>
          {([{ id: "dashboard", l: "Overview", i: I.dash }, { id: "orders", l: "Orders", i: I.cart }, { id: "inventory", l: "Inventory", i: I.box }]).map((x) => (
            <button key={x.id} className={`nav-btn ${tab === x.id ? "active" : ""}`} onClick={() => { setTab(x.id as Tab); setSidebarOpen(false); }}>{x.i} {x.l}</button>
          ))}
          <div className="sidebar-label">Operations</div>
          {([{ id: "procurement", l: "Procurement", i: I.briefcase }, { id: "supply", l: "Supply Chain", i: I.truck }, { id: "suppliers", l: "Suppliers", i: I.users }, { id: "reports", l: "Reports", i: I.report }]).map((x) => (
            <button key={x.id} className={`nav-btn ${tab === x.id ? "active" : ""}`} onClick={() => { setTab(x.id as Tab); setSidebarOpen(false); }}>{x.i} {x.l}</button>
          ))}
          <div className="sidebar-label">Enterprise</div>
          {([{ id: "admin", l: "Staff", i: I.users }, { id: "customers", l: "CRM", i: I.users }, { id: "audit", l: "Audit Logs", i: I.report }, { id: "settings", l: "Settings", i: I.settings }]).map((x) => (
            <button key={x.id} className={`nav-btn ${tab === x.id ? "active" : ""}`} onClick={() => { setTab(x.id as Tab); setSidebarOpen(false); }}>{x.i} {x.l}</button>
          ))}
          <div className="sidebar-label" style={{ color: "var(--pink)" }}>Platform Control</div>
          <button className={`nav-btn ${tab === "superadmin" ? "active" : ""}`} onClick={() => setTab("superadmin")}>{I.zap} SaaS Admin</button>
        </nav>
        
        <div className="sidebar-user">
          <div className="avatar" style={{ width: 32, height: 32, fontSize: 12 }}>JD</div>
          <div className="user-info">
            <div className="user-name">{currentUser.name}</div>
            <div className="user-role">{currentUser.role}</div>
          </div>
          <button onClick={() => setTheme(t => t === "light" ? "dark" : "light")} style={{ background: "none", border: "none", color: "var(--text-light)", cursor: "pointer" }}>{theme === "light" ? I.moon : I.sun}</button>
        </div>
      </aside>

      {/* ═══ MAIN ═══ */}
      <main className="main">
        <div className="mobile-header"><div className="sidebar-logo-icon" style={{ width: 34, height: 34, fontSize: 14 }}>I</div><button className="burger-btn" onClick={() => setSidebarOpen(true)}>{I.menu}</button></div>
        <header className="topbar">
          <div className="topbar-left">
            {maintenance && <div className="maintenance-strip">{I.alert} {maintenance}</div>}
            <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
              <h1>{tabMeta[tab].title}</h1>
              {viewAsTenant && <span className="viewing-as">Viewing as <b>{viewAsTenant}</b></span>}
            </div>
            <p>{tabMeta[tab].sub}</p>
          </div>
          <div className="topbar-right">
            <input className="search-box" placeholder="Global search..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <button className="notif-btn">{I.bell}{lowStock.length > 0 && <span className="notif-dot" />}</button>
          </div>
        </header>

        {/* ═══ DASHBOARD ═══ */}
        {tab === "dashboard" && (<>
          {lowStock.length > 0 && (
            <div className="low-stock-banner">
              <div className="low-stock-icon">{I.alert}</div>
              <div className="low-stock-text"><h3>⚡ Critical Stock Alerts</h3><p>{lowStock.length} items require immediate replenishment to avoid stockout.</p></div>
              <div className="low-stock-tags">{lowStock.slice(0, 3).map((p) => (<div key={p.id} className="low-stock-tag"><span className="dot" />{p.name}: {p.stock}</div>))}</div>
            </div>
          )}
          <div className="dash-row-1">
            <div className="kpi-grid">
              <div className="kpi-card glass"><div className="kpi-label">Total Revenue</div><div className="kpi-row"><div className="kpi-number">${totalRev.toLocaleString()}</div><span className="kpi-change up">{I.up}12.3%</span></div></div>
              <div className="kpi-card glass"><div className="kpi-label">Active Orders</div><div className="kpi-row"><div className="kpi-number">{orders.length}</div><span className="kpi-change up">{I.up}8.7%</span></div></div>
              <div className="kpi-card glass"><div className="kpi-label">Inventory Items</div><div className="kpi-row"><div className="kpi-number">{totalStock}</div><span className="kpi-change down">{I.down}2.1%</span></div></div>
              <div className="kpi-card glass"><div className="kpi-label">Low Stock Alerts</div><div className="kpi-row"><div className="kpi-number">{lowStock.length}</div><span className="kpi-change up">{I.up}15.2%</span></div></div>
            </div>
            
            <div className="card glass" style={{ gridColumn: "span 2" }}>
              <div className="card-header"><div className="card-title">Revenue Overview</div><span className="card-badge">Monthly Trend</span></div>
              <div className="bar-chart" style={{ height: 200, alignItems: "flex-end", paddingBottom: 20 }}>
                {monthlySales.map((v, i) => (
                  <div className="bar-col" key={i}>
                    <div className={`bar ${i === curMonth ? "highlighted grad-primary" : ""}`} style={{ height: `${Math.max((v / maxM) * 180, 2)}px`, width: "100%", borderRadius: "4px" }} />
                    <div className="bar-label">{MONTHS[i]}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="dash-row-2">
            <div className="card" style={{ animationDelay: "0.15s" }}><div className="card-header"><div><div className="card-title">Fiscal Growth</div><div className="chart-total">{totalRev.toLocaleString("sv-SE")} kr</div></div><span className="card-badge">Fiscal 2026</span></div><div className="bar-chart">{monthlySales.map((v, i) => (<div className="bar-col" key={i}><div className={`bar ${i === curMonth ? "highlighted grad-primary" : ""}`} style={{ height: `${Math.max((v / maxM) * 140, 4)}px` }}>{v > 0 && <div className="bar-tooltip">{v.toLocaleString("sv-SE")} kr</div>}</div><div className="bar-label">{MONTHS[i]}</div></div>))}</div></div>
            <div className="card" style={{ animationDelay: "0.2s" }}><div className="card-header"><div className="card-title">Supply Overview</div></div>{products.length === 0 ? <div className="empty-state">{I.empty}<p>Warehouse empty</p></div> : <div className="table-wrap"><table><thead><tr><th>Asset</th><th>Qty</th><th>Status</th></tr></thead><tbody>{products.slice(0, 6).map((p) => (<tr key={p.id}><td style={{ fontWeight: 700 }}>{p.name}</td><td style={{ fontWeight: 700 }}>{p.stock}</td><td>{p.stock === 0 ? <span className="status-dot red" /> : p.stock < 5 ? <span className="status-dot red" /> : p.stock < 10 ? <span className="status-dot orange" /> : <span className="status-dot green" />}</td></tr>))}</tbody></table></div>}</div>
          </div>
          <div className="dash-row-3">
            <div className="card" style={{ animationDelay: "0.25s" }}><div className="card-header"><div className="card-title">Net Profit Margin</div></div>{totalRev === 0 ? <div className="empty-state">{I.empty}<p>Insufficient data</p></div> : <div className="donut-wrap"><div className="donut" style={{ background: `conic-gradient(var(--green) 0% ${profitPct}%, var(--red) ${profitPct}% 100%)` }}><div className="donut-hole">{profitPct}%</div></div><div className="donut-legend"><div className="legend-item"><div className="legend-dot" style={{ background: "var(--green)" }} />Net: {profit.toLocaleString("sv-SE")} kr</div><div className="legend-item"><div className="legend-dot" style={{ background: "var(--red)" }} />Cost: {totalCost.toLocaleString("sv-SE")} kr</div></div></div>}</div>
            <div className="card" style={{ animationDelay: "0.3s" }}><div className="card-header"><div className="card-title">Inventory Allocation</div></div>{products.length === 0 ? <div className="empty-state">{I.empty}<p>No assets tracked</p></div> : <div className="donut-wrap"><div className="donut" style={{ background: donutG ? `conic-gradient(${donutG})` : "var(--bg)" }}><div className="donut-hole">{products.length}</div></div><div className="donut-legend">{stockDist.map((d, i) => (<div key={i} className="legend-item"><div className="legend-dot" style={{ background: d.c }} />{d.l}: {d.v}</div>))}</div></div>}</div>
            <div className="card" style={{ animationDelay: "0.35s" }}><div className="card-header"><div className="card-title">Governance Log</div></div>{activity.length === 0 ? <div className="empty-state">{I.empty}<p>Log clear</p></div> : <div className="activity-feed">{activity.slice(0, 5).map((a, i) => (<div key={`${a.id}-${i}`} className="activity-item"><div className={`activity-dot ${a.type === "order" ? "green" : a.type === "product" ? "blue" : "red"}`} /><div className="activity-content"><p>{a.message}</p><span>{timeAgo(a.time)}</span></div></div>))}</div>}</div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}><button className="btn-primary" style={{ width: "auto" }} onClick={() => setTab("inventory")}>{I.plus} Register Asset</button><button className="btn-primary ghost" style={{ width: "auto" }} onClick={() => setTab("orders")}>{I.cart} Execute Order</button></div>
        </>)}

        {/* ═══ ORDERS ═══ */}
        {tab === "orders" && (<>
          <div className="grid-stats" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
            <div className="kpi-card"><div className="kpi-label">Alla</div><div className="kpi-number">{orders.length}</div></div>
            <div className="kpi-card"><div className="kpi-label">Väntande</div><div className="kpi-row"><div className="kpi-number">{pending}</div>{pending > 0 && <span className="kpi-change down" style={{ background: "var(--orange-bg)", color: "var(--orange)" }}>{I.up}{pending}</span>}</div></div>
            <div className="kpi-card"><div className="kpi-label">Skickade</div><div className="kpi-number">{shipped}</div></div>
            <div className="kpi-card"><div className="kpi-label">Levererade</div><div className="kpi-number">{delivered}</div></div>
          </div>
          <div className="tab-bar" style={{ marginBottom: 16 }}>
            {["all","pending","processing","shipped","delivered"].map((f) => (<button key={f} className={`tab-btn ${orderFilter === f ? "active" : ""}`} onClick={() => setOrderFilter(f)}>{f === "all" ? "Alla" : SL[f]}</button>))}
          </div>
          <div className="grid-form">
            <div className="card">
              <div className="card-header"><div className="card-title">Ordrar ({filteredOrders.length})</div><div style={{ display: "flex", gap: 8 }}><button className="btn-sm ghost" onClick={() => exportCSV("orders")}>{I.dl} CSV</button></div></div>
              {filteredOrders.length === 0 ? <div className="empty-state">{I.empty}<p>Inga ordrar</p></div> : (
                <div className="table-wrap"><table><thead><tr><ordSort.Th k="id">Order</ordSort.Th><ordSort.Th k="productName">Produkt</ordSort.Th><ordSort.Th k="quantity">Antal</ordSort.Th><th>Summa</th><ordSort.Th k="status">Status</ordSort.Th><ordSort.Th k="date">Datum</ordSort.Th><th>Åtgärd</th></tr></thead><tbody>
                  {ordSort.sorted.slice(0, 25).map((o) => (
                    <tr key={o.id}>
                      <td style={{ fontWeight: 700, color: "var(--primary)" }}>#{o.id.slice(-5)}</td>
                      <td style={{ fontWeight: 700 }}>{o.productName}{o.customerEmail && <div className="td-sub">📧 {o.customerEmail}</div>}</td>
                      <td>{o.quantity} st</td>
                      <td style={{ fontWeight: 700 }}>{((o.quantity || 0) * (o.unitPrice || 0)).toLocaleString("sv-SE")} kr</td>
                      <td><span className={`badge ${SC[o.status] || "orange"}`}>{SL[o.status] || o.status}</span></td>
                      <td style={{ color: "var(--text-light)" }}>{fmtDate(o.date)}</td>
                      <td><select className="form-input" style={{ padding: "5px 8px", fontSize: 11, width: "auto", minWidth: 90 }} value={o.status} onChange={(e) => updateStatus(o.id, e.target.value)}><option value="pending">Väntande</option><option value="processing">Behandlas</option><option value="shipped">Skickad</option><option value="delivered">Levererad</option><option value="cancelled">Avbruten</option></select></td>
                    </tr>
                  ))}
                </tbody></table></div>
              )}
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">Ny Order</div></div>
              {products.length === 0 ? <div className="empty-state">{I.empty}<p>Lägg till produkter först</p></div> : (
                <form onSubmit={createOrder}>
                  <div className="form-group"><label>Produkt</label><select className="form-input" required value={oP} onChange={(e) => setOp(e.target.value)}><option value="" disabled>— Välj —</option>{products.map((p) => (<option key={p.id} value={p.id} disabled={p.stock === 0}>{p.name} — {p.stock} st — {p.sellPrice} kr</option>))}</select></div>
                  <div className="form-group"><label>Antal</label><input className="form-input" type="number" required min="1" value={oQ} onChange={(e) => setOq(e.target.value)} /></div>
                  <div className="form-group"><label>Kund-email (valfritt)</label><input className="form-input" type="email" value={oE} onChange={(e) => setOe(e.target.value)} placeholder="kund@email.com" /></div>
                  {oP && (() => { const s = products.find((p) => p.id === oP); const q = Number(oQ) || 1; if (!s) return null; return (<div style={{ background: "var(--primary-light)", borderRadius: 12, padding: 14, marginBottom: 16 }}><div style={{ fontSize: 12, color: "var(--primary)", fontWeight: 600, marginBottom: 4 }}>Ordersammanfattning</div><div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 14 }}><span>{q}× {s.name}</span><span>{(q * s.sellPrice).toLocaleString("sv-SE")} kr</span></div><div style={{ fontSize: 11, color: "var(--text-mid)", marginTop: 3 }}>Kvar: {s.stock - q >= 0 ? `${s.stock - q} st` : "⚠️ EJ TILLRÄCKLIGT"}</div></div>); })()}
                  <button type="submit" className="btn-primary">{I.check} Bekräfta</button>
                </form>
              )}
            </div>
          </div>
        </>)}

        {/* ═══ INVENTORY ═══ */}
        {tab === "inventory" && (
          <div className="grid-form">
            <div className="card">
              <div className="card-header"><div className="card-title">Asset Catalog ({filteredProducts.length})</div><div style={{ display: "flex", gap: 8 }}>{lowStock.length > 0 && <span className="badge red">🔴 {lowStock.length} Low</span>}<button className="btn-sm ghost" onClick={() => exportCSV("products")}>{I.dl} CSV</button></div></div>
              {filteredProducts.length === 0 ? <div className="empty-state">{I.empty}<p>{search ? "No assets matching search" : "Register new assets to start tracking →"}</p></div> : (
                <div className="table-wrap"><table><thead><tr><invSort.Th k="name">Asset</invSort.Th><invSort.Th k="stock">Units</invSort.Th><th>Reorder At</th><th>Digital Label</th><th>Health</th><th>Actions</th></tr></thead><tbody>
                  {invSort.sorted.map((p) => (
                    <tr key={p.id}>
                      <td><div style={{ fontWeight: 700 }}>{p.name}</div><div className="td-sub">{p.category || "General"} — Loc: {p.location || "Central"}</div></td>
                      <td style={{ fontWeight: 700 }}>{p.stock}</td>
                      <td><span className={p.stock < (p.minStock || 10) ? "color-red" : ""}>{p.minStock || 10}</span></td>
                      <td><div className="barcode-tag">{p.barcode || "NO_TAG"}</div></td>
                      <td>{p.stock === 0 ? <span className="status-dot red" /> : p.stock < (p.minStock || 10) ? <span className="status-dot orange" /> : <span className="status-dot green" />} {p.stock < (p.minStock || 10) ? "Replenish" : "Stable"}</td>
                      <td><div style={{ display: "flex", gap: 8 }}><button onClick={() => setEditProduct({ ...p })} className="btn-sm ghost" style={{ padding: 4 }}>{I.edit}</button><button onClick={() => { if(confirm("Remove?")) setProducts(ps => ps.filter(px => px.id !== p.id)); }} className="btn-sm ghost red" style={{ padding: 4 }}>{I.trash}</button></div></td>
                    </tr>
                  ))}
                </tbody></table></div>
              )}
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">Register Asset Unit</div></div>
              <form onSubmit={addProduct}>
                <div className="form-group"><label>Asset System Name</label><input className="form-input" required value={pN} onChange={(e) => setPn(e.target.value)} placeholder="e.g. Enterprise Workstation" /></div>
                <div className="grid-2">
                  <div className="form-group"><label>Asset Type</label><input className="form-input" placeholder="e.g. Hardware" /></div>
                  <div className="form-group"><label>Current Units</label><input className="form-input" type="number" required min="0" value={pS} onChange={(e) => setPs(e.target.value)} placeholder="0" /></div>
                </div>
                <div className="grid-2">
                  <div className="form-group"><label>Reorder Threshold</label><input className="form-input" type="number" placeholder="10" /></div>
                  <div className="form-group"><label>Scan ID / Barcode</label><input className="form-input" placeholder="Auto-generate" /></div>
                </div>
                <div className="grid-2"><div className="form-group"><label>Procurement Cost</label><input className="form-input" type="number" min="0" value={pB} onChange={(e) => setPb(e.target.value)} placeholder="$0" /></div><div className="form-group"><label>Asset Value</label><input className="form-input" type="number" min="0" value={pSe} onChange={(e) => setPse(e.target.value)} placeholder="$0" /></div></div>
                <button type="submit" className="btn-primary">{I.plus} Onboard Asset</button>
              </form>
            </div>
          </div>
        )}

        {/* ═══ PROCUREMENT ═══ */}
        {tab === "procurement" && (<>
          <div className="grid-stats" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
            <div className="kpi-card"><div className="kpi-label">Auto-Restock Items</div><div className="kpi-number">{lowStock.length}</div></div>
            <div className="kpi-card"><div className="kpi-label">Pending POs</div><div className="kpi-number">3</div></div>
            <div className="kpi-card"><div className="kpi-label">Avg Lead Time</div><div className="kpi-number">4.2 Days</div></div>
          </div>
          <div className="grid-form">
            <div className="card">
              <div className="card-header"><div className="card-title">Automated Restock Queue</div></div>
              {lowStock.length === 0 ? <div className="empty-state">{I.check}<p>Stock levels optimal at all nodes</p></div> : (
                <div className="table-wrap"><table><thead><tr><th>Asset</th><th>Current</th><th>Reorder Point</th><th>Supplier</th><th>Action</th></tr></thead><tbody>
                  {lowStock.map(p => (
                    <tr key={p.id}>
                      <td style={{fontWeight:700}}>{p.name}</td>
                      <td style={{color:"var(--red)", fontWeight:700}}>{p.stock}</td>
                      <td>{p.minStock || 10}</td>
                      <td>{suppliers.find(s => s.id === p.supplierId)?.name || "Not Set"}</td>
                      <td><button className="btn-sm" onClick={() => { showToast(`PO generated for ${p.name}`); logAudit("Create PO", "Procurement", `Automated PO for ${p.name}`); }}>Generate PO</button></td>
                    </tr>
                  ))}
                </tbody></table></div>
              )}
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">Supplier Performance</div></div>
              <p className="td-sub">Based on Nordic SME benchmarks for Q2.</p>
              <div className="activity-feed">
                {suppliers.slice(0,3).map(s => (
                  <div className="activity-item" key={s.id}>
                    <div className="activity-dot green" />
                    <div className="activity-content"><p>{s.name}</p><span>Reliability Score: {s.rating * 20}%</span></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>)}

        {/* ═══ SUPPLY CHAIN ═══ */}
        {tab === "supply" && (<>
          <div className="grid-stats" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
            <div className="kpi-card"><div className="kpi-label">Vendor Resilience</div><div className="kpi-number">High</div></div>
            <div className="kpi-card"><div className="kpi-label">Average Fulfillment</div><div className="kpi-number">94%</div></div>
            <div className="kpi-card"><div className="kpi-label">Node Efficiency</div><div className="kpi-number">Optimal</div></div>
          </div>
          <div className="grid-form">
            <div className="card">
              <div className="card-header"><div className="card-title">Network Optimization</div></div>
              <div className="activity-feed">
                <div className="activity-item"><div className="activity-dot blue" /><div className="activity-content"><p>Route optimized for Berlin - Singapore</p><span>Active Now</span></div></div>
                <div className="activity-item"><div className="activity-dot green" /><div className="activity-content"><p>Automated replenishment triggered for {products[0]?.name || "inventory"}</p><span>2h ago</span></div></div>
              </div>
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">Forecasted Logistics</div></div>
              <p style={{ fontSize: 13, color: "var(--text-mid)", lineHeight: 1.6 }}>Our neural model predicts a 15% increase in shipping demand over the next 7 days. Ensure carrier capacity is locked.</p>
              <button className="btn-primary" style={{ marginTop: 15 }}>Run Capacity Audit</button>
            </div>
          </div>
        </>)}

        {/* ═══ REPORTS ═══ */}
        {tab === "reports" && (<>
          <div className="grid-stats" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
            <div className="kpi-card"><div className="kpi-label">Revenue Overview</div><div className="kpi-number">${totalRev.toLocaleString()}</div></div>
            <div className="kpi-card"><div className="kpi-label">Total Cost</div><div className="kpi-number">${totalCost.toLocaleString()}</div></div>
            <div className="kpi-card"><div className="kpi-label">Net Profit</div><div className="kpi-row"><div className="kpi-number">${profit.toLocaleString()}</div><span className={`kpi-change ${profit >= 0 ? "up" : "down"}`}>{profit >= 0 ? I.up : I.down}{profitPct}%</span></div></div>
            <div className="kpi-card"><div className="kpi-label">Average Order Value</div><div className="kpi-number">${orders.length > 0 ? Math.round(totalRev / orders.length).toLocaleString() : 0}</div></div>
          </div>
          <div style={{ marginBottom: 16, display: "flex", gap: 8 }}>
            <button className="btn-sm ghost" onClick={() => exportCSV("report")}>{I.dl} Export Report</button>
            <button className="btn-sm ghost" onClick={() => exportCSV("products")}>{I.dl} Assets CSV</button>
            <button className="btn-sm ghost" onClick={() => exportCSV("orders")}>{I.dl} Trans. CSV</button>
          </div>
          <div className="dash-row-2">
            <div className="card"><div className="card-header"><div><div className="card-title">Revenue Trajectory</div><div className="chart-total">${totalRev.toLocaleString()}</div></div></div><div className="bar-chart">{monthlySales.map((v, i) => (<div className="bar-col" key={i}><div className={`bar ${i === curMonth ? "highlighted grad-primary" : ""}`} style={{ height: `${Math.max((v / maxM) * 140, 4)}px` }}>{v > 0 && <div className="bar-tooltip">${v.toLocaleString()}</div>}</div><div className="bar-label">{MONTHS[i]}</div></div>))}</div></div>
            <div className="card"><div className="card-header"><div className="card-title">Profit Allocation</div></div>{totalRev === 0 ? <div className="empty-state">{I.empty}<p>No financial data</p></div> : <div className="donut-wrap"><div className="donut" style={{ background: `conic-gradient(var(--green) 0% ${profitPct}%, var(--red) ${profitPct}% 100%)` }}><div className="donut-hole">{profitPct}%</div></div><div className="donut-legend"><div className="legend-item"><div className="legend-dot" style={{ background: "var(--green)" }} />Profit: ${profit.toLocaleString()}</div><div className="legend-item"><div className="legend-dot" style={{ background: "var(--red)" }} />Cost: ${totalCost.toLocaleString()}</div></div></div>}</div>
          </div>
          <div className="card"><div className="card-header"><div className="card-title">Asset Financial Statement</div></div>{products.length === 0 ? <div className="empty-state">{I.empty}<p>No inventory assets</p></div> : <div className="table-wrap"><table><thead><tr><th>Asset</th><th>Catalog</th><th>Out</th><th>Gross</th><th>Cost</th><th>Margin</th><th>Status</th></tr></thead><tbody>{products.map((p) => { const sold = salesMap[p.id] || 0; const rev = sold * p.sellPrice; const cost = sold * p.buyPrice; const mrg = rev > 0 ? Math.round(((rev - cost) / rev) * 100) : 0; return (<tr key={p.id}><td style={{ fontWeight: 700 }}>{p.name}</td><td>{p.stock}</td><td style={{ fontWeight: 700 }}>{sold}</td><td style={{ fontWeight: 700 }}>${rev.toLocaleString()}</td><td>${cost.toLocaleString()}</td><td style={{ fontWeight: 700, color: rev - cost > 0 ? "var(--green)" : "var(--red)" }}>${(rev - cost).toLocaleString()}</td><td><span className={`badge ${mrg >= 50 ? "green" : mrg >= 20 ? "orange" : "red"}`}>{mrg}%</span></td></tr>); })}</tbody></table></div>}</div>
        </>)}

        {/* ═══ SHIPPING ═══ */}
        {tab === "shipping" && (<>
          <div className="grid-stats" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
            <div className="kpi-card glass"><div className="kpi-label">Active Shipments</div><div className="kpi-number">{shipped}</div></div>
            <div className="kpi-card glass"><div className="kpi-label">Pending Dispatch</div><div className="kpi-number">{pending}</div></div>
            <div className="kpi-card glass"><div className="kpi-label">Avg Lead Time</div><div className="kpi-number">1.2 Days</div></div>
          </div>
          <div className="card glass">
            <div className="card-header"><div className="card-title">Logistics Control</div></div>
            {orders.length === 0 ? <div className="empty-state">{I.empty}<p>Terminal clear - no shipments pending</p></div> : (
              <div className="table-wrap"><table><thead><tr><th>Reference</th><th>Asset</th><th>Carrier</th><th>Tracking</th><th>Status</th><th>Action</th></tr></thead><tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><div style={{fontWeight:700}}>#{o.id.slice(-5)}</div><div className="td-sub">{fmtDate(o.date)}</div></td>
                    <td><div style={{fontWeight:700}}>{o.productName}</div><div className="td-sub">Qty: {o.quantity}</div></td>
                    <td><span className="badge blue">{o.carrier || "DHL Express"}</span></td>
                    <td style={{ fontFamily: "monospace", fontSize: 12 }}>{o.tracking || "UNASSIGNED"}</td>
                    <td><span className={`status-dot ${SC[o.status]}`} /> {SL[o.status]}</td>
                    <td>
                      {o.status === "pending" ? (
                        <button className="btn-sm" onClick={() => updateStatus(o.id, "shipped")}>Dispatch Asset</button>
                      ) : (
                        <button className="btn-sm ghost" onClick={() => showToast(`Syncing ${o.tracking}...`)}>Refetch Detail</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody></table></div>
            )}
          </div>
        </>)}

        {/* ═══ SUPPLIERS ═══ */}
        {tab === "suppliers" && (<>
          <div className="grid-stats" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
            <div className="kpi-card"><div className="kpi-label">Active Vendors</div><div className="kpi-number">{suppliers.length}</div></div>
            <div className="kpi-card"><div className="kpi-label">Categories</div><div className="kpi-number">{Array.from(new Set(suppliers.map(s => s.category))).filter(Boolean).length}</div></div>
            <div className="kpi-card"><div className="kpi-label">Reliability</div><div className="kpi-number">98%</div></div>
          </div>
          <div className="grid-form">
            <div className="card">
              <div className="card-header"><div className="card-title">Vendor Directory ({suppliers.length})</div></div>
              {suppliers.length === 0 ? <div className="empty-state">{I.empty}<p>No vendors registered. Add procurement data →</p></div> : (
                <div className="table-wrap"><table><thead><tr><th>Vendor Name</th><th>Resource Category</th><th>Lead Time</th><th>Reliability Matrix</th></tr></thead><tbody>
                  {suppliers.map((s) => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 700 }}>{s.name}</td>
                      <td><span className="badge blue">{s.category || "General"}</span></td>
                      <td>{s.leadTime || 3} Business Days</td>
                      <td style={{ color: "var(--orange)", fontWeight: 800 }}>{"★".repeat(s.rating)}</td>
                    </tr>
                  ))}
                </tbody></table></div>
              )}
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">Register Vendor</div></div>
              <form onSubmit={addSupplier}>
                <div className="form-group"><label>Vendor Name</label><input className="form-input" required value={sN} onChange={(e) => setSn(e.target.value)} placeholder="e.g. Alpine Logistics" /></div>
                <div className="form-group"><label>Category</label><input className="form-input" value={sCat} onChange={(e) => setScat(e.target.value)} placeholder="e.g. Electronics" /></div>
                <div className="form-group"><label>Contact / Email</label><input className="form-input" value={sC} onChange={(e) => setSc(e.target.value)} placeholder="contact@vendor.com" /></div>
                <button type="submit" className="btn-primary">{I.plus} Add Vendor</button>
              </form>
            </div>
          </div>
        </>)}

        {/* ═══ ADMIN ═══ */}
        {tab === "admin" && (<>
          <div className="grid-stats" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
            <div className="kpi-card"><div className="kpi-label">Total Staff</div><div className="kpi-number">{employees.length}</div></div>
            <div className="kpi-card"><div className="kpi-label">Active Now</div><div className="kpi-number">{employees.filter(e => e.status === "active").length}</div></div>
            <div className="kpi-card"><div className="kpi-label">System Health</div><div className="kpi-number">99.9%</div></div>
            <div className="kpi-card"><div className="kpi-label">Database</div><div className="kpi-number">Optimal</div></div>
          </div>
          <div className="grid-form">
            <div className="card">
              <div className="card-header"><div className="card-title">Employee Management</div><button className="btn-sm pink" onClick={() => showToast("Add Staff")}>+ Hire</button></div>
              <div className="table-wrap"><table><thead><tr><th>Staff Member</th><th>Role / RBAC</th><th>Network Status</th><th>Actions</th></tr></thead><tbody>
                {employees.map(e => (
                  <tr key={e.id}>
                    <td><div style={{fontWeight:700}}>{e.name}</div><div className="td-sub">{e.email} — Access: {e.role === "Admin" ? "Full Hub" : e.role === "Editor" ? "Operational" : "Read-Only"}</div></td>
                    <td><span className={`badge ${e.role === "Admin" ? "pink" : "blue"}`}>{e.role}</span></td>
                    <td><span className={`status-dot ${e.status === "active" ? "green" : "orange"}`} /> {e.status}</td>
                    <td><button className="btn-sm ghost">Edit</button></td>
                  </tr>
                ))}
              </tbody></table></div>
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">System Governance</div></div>
              <div className="activity-feed">
                <div className="activity-item"><div className="activity-dot green" /><div className="activity-content"><p>Automatic backups completed</p><span>2m ago</span></div></div>
                <div className="activity-item"><div className="activity-dot blue" /><div className="activity-content"><p>v2.4.1 Security patch applied</p><span>1h ago</span></div></div>
                <div className="activity-item"><div className="activity-dot orange" /><div className="activity-content"><p>Unusual traffic from Berlin cluster</p><span>3h ago</span></div></div>
              </div>
              <button className="btn-primary" style={{marginTop:20}}>View Audit Logs</button>
            </div>
          </div>
        </>)}

        {/* ═══ CUSTOMERS  HUB ═══ */}
        {tab === "customers" && (<>
          <div className="grid-stats" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
            <div className="kpi-card"><div className="kpi-label">Total Clients</div><div className="kpi-number">{customers.length}</div></div>
            <div className="kpi-card"><div className="kpi-label">Node Reach</div><div className="kpi-number">{orders.filter((o) => o.customerEmail).length} Units</div></div>
            <div className="kpi-card"><div className="kpi-label">Average Life-Value</div><div className="kpi-number">${customers.length > 0 ? Math.round(totalRev / customers.length).toLocaleString() : 0}</div></div>
          </div>
          <div className="grid-form">
            <div className="card"><div className="card-header"><div className="card-title">CRM Directory ({customers.length})</div></div>{customers.length === 0 ? <div className="empty-state">{I.empty}<p>No client data detected. Integrate CRM nodes →</p></div> : <div className="table-wrap"><table><thead><tr><th>Identity</th><th>Interface</th><th>Onboarded</th><th>Actions</th></tr></thead><tbody>{customers.map((c) => (<tr key={c.id}><td style={{ fontWeight: 700 }}>{c.name}</td><td style={{ color: "var(--text-mid)" }}>{c.email || "—"}</td><td style={{ color: "var(--text-light)" }}>{fmtDate(c.createdAt)}</td><td>{c.email && <button className="btn-sm ghost" style={{ padding: "4px 10px", fontSize: 11 }} onClick={() => showToast(`📧 Uplink established with ${c.email}`)}>{I.mail}</button>}</td></tr>))}</tbody></table></div>}</div>
            <div className="card"><div className="card-header"><div className="card-title">Onboard Client</div></div><form onSubmit={addCustomer}><div className="form-group"><label>Client Name</label><input className="form-input" required value={cN} onChange={(e) => setCn(e.target.value)} placeholder="Full Name" /></div><div className="form-group"><label>Communication Interface</label><input className="form-input" type="email" value={cE} onChange={(e) => setCe(e.target.value)} placeholder="email@enterprise.com" /></div><button type="submit" className="btn-primary">{I.plus} Add Client Node</button></form></div>
          </div>
        </>)}

        {/* ═══ SUPER ADMIN ═══ */}
        {tab === "superadmin" && (<>
          <div className="grid-stats" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
            <div className="kpi-card pink"><div className="kpi-label">Active Tenants</div><div className="kpi-number">{tenants.length}</div></div>
            <div className="kpi-card pink"><div className="kpi-label">MRR Forecast</div><div className="kpi-number">${tenants.reduce((sum, t) => sum + (t.plan === "Enterprise" ? 499 : 99), 0).toLocaleString()}</div></div>
            <div className="kpi-card pink"><div className="kpi-label">Platform Nodes</div><div className="kpi-number">{tenants.reduce((sum, t) => sum + t.userSeats, 0)}</div></div>
            <div className="kpi-card pink"><div className="kpi-label">Global Health</div><div className="kpi-number">99.98%</div></div>
          </div>
          <div className="grid-form">
            <div className="card">
              <div className="card-header"><div className="card-title">Tenant Management</div><button className="btn-sm" onClick={() => { const nt: Tenant = { id: `t${Date.now()}`, name: "New Client AB", status:"active", plan:"Standard", skuLimit:1000, userSeats:5, createdAt: new Date().toISOString() }; setTenants([...tenants, nt]); showToast("New tenant onboarded"); }}>New Tenant</button></div>
              <div className="table-wrap"><table><thead><tr><th>Partner Name</th><th>Global Status</th><th>Service Plan</th><th>Allocated Resource</th><th>Platform Command</th></tr></thead><tbody>
                {tenants.map(t => (
                  <tr key={t.id}>
                    <td style={{fontWeight:700}}>{t.name}</td>
                    <td><span className={`badge ${t.status === "active" ? "green" : t.status === "paused" ? "orange" : "red"}`}>{t.status}</span></td>
                    <td><span className="badge blue">{t.plan}</span></td>
                    <td>{t.skuLimit} SKUs / {t.userSeats} Seats</td>
                    <td>
                      <div style={{display:"flex", gap:6}}>
                        <button className="btn-sm ghost" onClick={() => { setViewAsTenant(t.name); showToast(`Logged in as ${t.name}`); }}>Impersonate</button>
                        <button className="btn-sm ghost" onClick={() => { setTenants(prev => prev.map(pt => pt.id === t.id ? {...pt, status: pt.status === "paused" ? "active" : "paused"} : pt)); }}>{t.status === "active" ? "Pause" : "Resume"}</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody></table></div>
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">Feature Flags & Ops</div></div>
              <div className="form-group"><label>Subscription Relay</label><span className="badge green">V3.5 STABLE</span></div>
              <div className="form-group"><label>Global Maintenance Notify</label>
                <button className={`btn-sm ${maintenance ? "red" : "ghost"}`} onClick={() => setMaintenance(maintenance ? null : "Scheduled Maintenance: Sunday 04:00 CET")}>
                  {maintenance ? "Disable Alerts" : "Enable Maintenance Alert"}
                </button>
              </div>
              <hr style={{border:"none", height:1, background:"var(--border)", margin:"20px 0"}} />
              <button className="btn-primary pink" style={{width:"100%"}} onClick={() => showToast("Refund issued to selected tenant")}>Issue Platform Refund</button>
            </div>
          </div>
        </>)}

        {/* ═══ AUDIT LOGS ═══ */}
        {tab === "audit" && (
          <div className="card">
            <div className="card-header"><div className="card-title">Security & Action Audit Log</div><button className="btn-sm ghost" onClick={() => setAuditLogs([])}>Flush View</button></div>
            <div className="table-wrap"><table><thead><tr><th>Action</th><th>Resource</th><th>Operator</th><th>Payload</th><th>UTC Timestamp</th></tr></thead><tbody>
              {auditLogs.length === 0 ? <tr><td colSpan={5} className="empty-state">No audit records found</td></tr> : auditLogs.map(l => (
                <tr key={l.id}>
                  <td style={{fontWeight:800, color:"var(--primary)"}}>{l.action}</td>
                  <td><span className="badge primary">{l.resource}</span></td>
                  <td>{l.user}</td>
                  <td className="td-sub">{l.details}</td>
                  <td style={{fontSize:11, color:"var(--text-light)"}}>{fmtDate(l.timestamp)}</td>
                </tr>
              ))}
            </tbody></table></div>
          </div>
        )}

        {/* ═══ SETTINGS ═══ */}
        {tab === "settings" && (
          <div style={{ maxWidth: 720 }}>
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-header"><div className="card-title">Company Profile</div></div>
              <div className="form-group"><label>Organizational Identity</label><input className="form-input" value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Enter business name" /></div>
              <p className="td-sub">This name will be used across all reports and internal branding.</p>
            </div>
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-header"><div className="card-title">Data & Integration</div></div>
              <p style={{ fontSize: 13, color: "var(--text-mid)", marginBottom: 16 }}>Sync your organizational data with external ERPs or export as backup.</p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <button className="btn-sm" onClick={() => exportCSV("products")}>{I.dl} Assets CSV</button>
                <button className="btn-sm" onClick={() => exportCSV("orders")}>{I.dl} Trans. CSV</button>
                <button className="btn-sm" onClick={() => { const d = JSON.stringify({ products, orders, customers, suppliers, employees, companyName }, null, 2); const b = new Blob([d], { type: "application/json" }); const u = URL.createObjectURL(b); const a = document.createElement("a"); a.href = u; a.download = `${companyName.toLowerCase().replace(/ /g,"-")}-backup.json`; a.click(); showToast("✓ Neural backup downloaded"); }}>{I.dl} JSON Neural Backup</button>
                <button className="btn-sm red" onClick={() => { if (confirm("⚠️ Wipe ALL organizational data?")) { setProducts([]); setOrders([]); setCustomers([]); setSuppliers([]); setEmployees([]); showToast("✓ Environment reset"); } }}>{I.trash} Factory Reset Content</button>
              </div>
            </div>
            <div className="card">
              <div className="card-header"><div className="card-title">About InvenTrack System</div></div>
              <p style={{ fontSize: 13, color: "var(--text-mid)", lineHeight: 1.6 }}>InvenTrack Enterprise is a decentralized inventory matrix. Your data remains strictly local to this terminal. All neural insights are calculated on-device for maximum security.</p>
            </div>
          </div>
        )}

        {/* ═══ EDIT MODAL ═══ */}
        {editProduct && (
          <div className="modal-bg" onClick={() => setEditProduct(null)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>Edit Asset: {editProduct.name}</h2>
              <div className="form-group"><label>Asset Name</label><input className="form-input" value={editProduct.name} onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })} /></div>
              <div className="form-group"><label>Units in stock</label><input className="form-input" type="number" min="0" value={editProduct.stock} onChange={(e) => setEditProduct({ ...editProduct, stock: Math.max(0, Number(e.target.value) || 0) })} /></div>
              <div className="grid-2"><div className="form-group"><label>Procurement Price</label><input className="form-input" type="number" min="0" value={editProduct.buyPrice} onChange={(e) => setEditProduct({ ...editProduct, buyPrice: Math.max(0, Number(e.target.value) || 0) })} /></div><div className="form-group"><label>Current Value</label><input className="form-input" type="number" min="0" value={editProduct.sellPrice} onChange={(e) => setEditProduct({ ...editProduct, sellPrice: Math.max(0, Number(e.target.value) || 0) })} /></div></div>
              <div style={{ display: "flex", gap: 10 }}><button className="btn-primary" style={{ flex: 1 }} onClick={saveEditProduct}>{I.check} Save Changes</button><button className="btn-primary" style={{ flex: 1, background: "var(--text-light)" }} onClick={() => setEditProduct(null)}>Cancel</button></div>
            </div>
          </div>
        )}

        {toast && <div className="toast">{I.check}{toast}</div>}
      </main>
    </div>
  );
}
