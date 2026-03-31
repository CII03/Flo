import { useState, useMemo } from "react";

const CATEGORIES = {
  income: [
    { id: "salary", label: "Salary", icon: "💼" },
    { id: "freelance", label: "Freelance", icon: "💻" },
    { id: "investment", label: "Investment", icon: "📈" },
    { id: "gift", label: "Gift", icon: "🎁" },
    { id: "other_in", label: "Other", icon: "✦" },
  ],
  expense: [
    { id: "food", label: "Food & Drink", icon: "🍔" },
    { id: "transport", label: "Transport", icon: "🚗" },
    { id: "housing", label: "Housing", icon: "🏠" },
    { id: "health", label: "Health", icon: "❤️" },
    { id: "entertainment", label: "Entertainment", icon: "🎬" },
    { id: "shopping", label: "Shopping", icon: "🛍️" },
    { id: "utilities", label: "Utilities", icon: "💡" },
    { id: "other_ex", label: "Other", icon: "✦" },
  ],
};

const CAT_COLORS = {
  salary: "#6366f1", freelance: "#06b6d4", investment: "#10b981",
  gift: "#f59e0b", other_in: "#8b5cf6",
  food: "#ef4444", transport: "#f97316", housing: "#6366f1",
  health: "#ec4899", entertainment: "#8b5cf6", shopping: "#f43f5e",
  utilities: "#14b8a6", other_ex: "#64748b",
};

const SEED = [
  { id: 1, type: "income", category: "salary", label: "Monthly Salary", amount: 350000, date: "2025-06-01" },
  { id: 2, type: "expense", category: "housing", label: "June Rent", amount: 80000, date: "2025-06-02" },
  { id: 3, type: "expense", category: "food", label: "Groceries — Shoprite", amount: 12500, date: "2025-06-04" },
  { id: 4, type: "income", category: "freelance", label: "Client Website Project", amount: 95000, date: "2025-06-05" },
  { id: 5, type: "expense", category: "transport", label: "Uber rides", amount: 8400, date: "2025-06-07" },
  { id: 6, type: "expense", category: "entertainment", label: "Netflix + Spotify", amount: 5200, date: "2025-06-08" },
  { id: 7, type: "expense", category: "shopping", label: "New headphones", amount: 32000, date: "2025-06-10" },
  { id: 8, type: "income", category: "investment", label: "Stock dividends", amount: 14000, date: "2025-06-12" },
];

const fmt = (n) => "₦" + Math.abs(n).toLocaleString("en-NG", { minimumFractionDigits: 0 });
const getCat = (type, id) => CATEGORIES[type]?.find(c => c.id === id) || { label: id, icon: "•" };
const fmtDate = (d) => new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });

function DonutChart({ transactions }) {
  const expenses = transactions.filter(t => t.type === "expense");
  const total = expenses.reduce((s, t) => s + t.amount, 0);

  const segments = useMemo(() => {
    const map = {};
    expenses.forEach(t => { map[t.category] = (map[t.category] || 0) + t.amount; });
    return Object.entries(map)
      .map(([cat, amt]) => ({ cat, amt, pct: total ? amt / total : 0 }))
      .sort((a, b) => b.amt - a.amt);
  }, [expenses, total]);

  const R = 80, cx = 100, cy = 100, sw = 18;
  const C = 2 * Math.PI * R;
  let offset = 0;

  const slices = segments.map(({ cat, pct }) => {
    const dash = pct * C;
    const s = { cat, dash, gap: C - dash, offset, color: CAT_COLORS[cat] || "#64748b" };
    offset += dash;
    return s;
  });

  if (!total) return (
    <div style={{ textAlign: "center", padding: "40px 0", color: "#94a3b8", fontSize: 13 }}>
      No expenses recorded yet
    </div>
  );

  return (
    <div className="donut-wrap">
      <div style={{ flexShrink: 0, display: "flex", justifyContent: "center" }}>
        <svg width={200} height={200}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="#f1f5f9" strokeWidth={sw} />
          {slices.map(s => (
            <circle key={s.cat} cx={cx} cy={cy} r={R} fill="none"
              stroke={s.color} strokeWidth={sw}
              strokeDasharray={`${s.dash} ${s.gap}`}
              strokeDashoffset={-s.offset + C * 0.25}
              strokeLinecap="round"
              style={{ transition: "all 0.8s cubic-bezier(.4,0,.2,1)" }}
            />
          ))}
          <text x={cx} y={cy - 10} textAnchor="middle" fill="#94a3b8"
            fontSize="11" fontFamily="Figtree,sans-serif" fontWeight="600" letterSpacing="0.08em">
            TOTAL SPENT
          </text>
          <text x={cx} y={cy + 16} textAnchor="middle" fill="#0f1623"
            fontSize="18" fontFamily="Fraunces,serif" fontWeight="700">
            {fmt(total)}
          </text>
        </svg>
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
        {segments.slice(0, 5).map(({ cat, amt, pct }) => {
          const meta = getCat("expense", cat);
          return (
            <div key={cat}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: CAT_COLORS[cat] || "#64748b", flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: "#475569", fontWeight: 500 }}>{meta.label}</span>
                </div>
                <span style={{ fontSize: 12, color: "#0f1623", fontWeight: 700 }}>{Math.round(pct * 100)}%</span>
              </div>
              <div style={{ height: 4, background: "#f1f5f9", borderRadius: 99 }}>
                <div style={{ height: "100%", width: `${pct * 100}%`, background: CAT_COLORS[cat], borderRadius: 99, transition: "width 0.8s ease" }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, positive, icon, accent }) {
  return (
    <div style={{
      background: "#fff", borderRadius: 20, padding: "28px",
      border: "1px solid #f1f5f9",
      boxShadow: "0 1px 3px #0000000a, 0 4px 16px #0000000a",
      display: "flex", flexDirection: "column", gap: 4,
      position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", top: -24, right: -24, width: 110, height: 110, background: accent + "0e", borderRadius: "50%", pointerEvents: "none" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <span style={{ fontSize: 11, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600 }}>{label}</span>
        <div style={{ width: 38, height: 38, borderRadius: 11, background: accent + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>{icon}</div>
      </div>
      <p style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(24px, 4vw, 34px)", fontWeight: 700, color: "#0f1623", lineHeight: 1, letterSpacing: "-0.02em" }}>{value}</p>
      <p style={{ fontSize: 12, marginTop: 8, color: positive === true ? "#10b981" : positive === false ? "#ef4444" : "#94a3b8", fontWeight: 500 }}>{sub}</p>
    </div>
  );
}

function TxRow({ t, onDelete }) {
  const meta = getCat(t.type, t.category);
  const color = CAT_COLORS[t.category] || "#64748b";
  const isIncome = t.type === "income";

  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12, padding: "14px 16px",
      borderRadius: 16, background: "#fff", border: "1px solid #f1f5f9",
      transition: "box-shadow 0.2s ease, border-color 0.2s ease",
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 4px 24px #00000010"; e.currentTarget.style.borderColor = "#e2e8f0"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.borderColor = "#f1f5f9"; }}
    >
      <div style={{
        width: 42, height: 42, borderRadius: 12, flexShrink: 0,
        background: color + "15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19,
      }}>{meta.icon}</div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 600, color: "#0f1623", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.label}</p>
        <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{meta.label} · {fmtDate(t.date)}</p>
      </div>

      <div style={{ textAlign: "right", flexShrink: 0 }}>
        <p style={{ fontFamily: "'Fraunces', serif", fontSize: 16, fontWeight: 700, color: isIncome ? "#10b981" : "#ef4444", letterSpacing: "-0.01em" }}>
          {isIncome ? "+" : "−"}{fmt(t.amount)}
        </p>
        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: isIncome ? "#10b981" : "#ef4444", opacity: 0.6 }}>{t.type}</span>
      </div>

      {onDelete && (
        <button onClick={() => onDelete(t.id)} style={{
          width: 32, height: 32, borderRadius: 9, border: "1px solid #f1f5f9",
          background: "none", cursor: "pointer", color: "#cbd5e1",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, transition: "all 0.2s", flexShrink: 0, fontFamily: "inherit",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = "#fef2f2"; e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.borderColor = "#fecaca"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "#cbd5e1"; e.currentTarget.style.borderColor = "#f1f5f9"; }}
        >×</button>
      )}
    </div>
  );
}

function AddForm({ onAdd }) {
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("food");
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [done, setDone] = useState(false);

  const cats = CATEGORIES[type];

  const submit = (e) => {
    e.preventDefault();
    if (!label || !amount || Number(amount) <= 0) return;
    onAdd({ type, category, label, amount: Number(amount), date });
    setLabel(""); setAmount(""); setDone(true);
    setTimeout(() => setDone(false), 2200);
  };

  const field = {
    width: "100%", padding: "14px 16px",
    border: "1.5px solid #e2e8f0", borderRadius: 13,
    fontSize: 15, fontFamily: "'Figtree', sans-serif",
    background: "#fff", color: "#0f1623", outline: "none",
    transition: "border-color 0.2s ease, box-shadow 0.2s ease",
  };

  const focus = e => { e.target.style.borderColor = "#6366f1"; e.target.style.boxShadow = "0 0 0 4px #6366f112"; };
  const blur = e => { e.target.style.borderColor = "#e2e8f0"; e.target.style.boxShadow = "none"; };

  return (
    <div style={{ maxWidth: 580 }}>
      <div style={{ marginBottom: 36 }}>
        <p style={{ fontSize: 12, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600, marginBottom: 6 }}>Record</p>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(26px, 5vw, 34px)", fontWeight: 700, color: "#0f1623", letterSpacing: "-0.02em" }}>Add Entry</h1>
      </div>

      <div style={{ background: "#fff", borderRadius: 24, padding: "32px 24px", border: "1px solid #f1f5f9", boxShadow: "0 4px 32px #0000000c" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, background: "#f8fafc", borderRadius: 14, padding: 6, marginBottom: 36 }}>
          {["expense", "income"].map(t => (
            <button key={t} onClick={() => { setType(t); setCategory(CATEGORIES[t][0].id); }}
              style={{
                padding: "12px", border: "none", borderRadius: 10, cursor: "pointer",
                fontFamily: "'Figtree', sans-serif", fontSize: 14, fontWeight: 700, letterSpacing: "0.02em",
                transition: "all 0.25s ease",
                background: type === t ? (t === "income" ? "#10b981" : "#ef4444") : "transparent",
                color: type === t ? "#fff" : "#94a3b8",
                boxShadow: type === t ? "0 4px 14px " + (t === "income" ? "#10b98135" : "#ef444435") : "none",
              }}>
              {t === "income" ? "↑ Income" : "↓ Expense"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div>
            <label style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 12 }}>Category</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {cats.map(c => {
                const active = category === c.id;
                const col = CAT_COLORS[c.id] || "#64748b";
                return (
                  <button key={c.id} type="button" onClick={() => setCategory(c.id)}
                    style={{
                      padding: "8px 14px", borderRadius: 11,
                      border: `1.5px solid ${active ? col : "#e2e8f0"}`,
                      background: active ? col + "12" : "#fff",
                      color: active ? col : "#64748b",
                      fontSize: 13, fontWeight: 600, cursor: "pointer",
                      fontFamily: "'Figtree', sans-serif", transition: "all 0.2s ease",
                      boxShadow: active ? `0 0 0 3px ${col}18` : "none",
                    }}>
                    {c.icon} {c.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 10 }}>Description</label>
            <input style={field} placeholder="e.g. Monthly salary, Shoprite groceries..." value={label} onChange={e => setLabel(e.target.value)} onFocus={focus} onBlur={blur} required />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 10 }}>Amount (₦)</label>
              <input style={field} type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} onFocus={focus} onBlur={blur} required min="1" />
            </div>
            <div>
              <label style={{ fontSize: 11, color: "#64748b", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 700, display: "block", marginBottom: 10 }}>Date</label>
              <input style={field} type="date" value={date} onChange={e => setDate(e.target.value)} onFocus={focus} onBlur={blur} />
            </div>
          </div>

          <button type="submit" style={{
            padding: "16px", background: done ? "#10b981" : "#6366f1", color: "#fff",
            border: "none", borderRadius: 13, fontSize: 15, fontWeight: 700,
            cursor: "pointer", fontFamily: "'Figtree', sans-serif", letterSpacing: "0.02em",
            transition: "all 0.25s ease",
            boxShadow: done ? "0 6px 24px #10b98135" : "0 6px 24px #6366f135",
          }}>
            {done ? "✓ Entry saved!" : `Save ${type.charAt(0).toUpperCase() + type.slice(1)}`}
          </button>
        </form>
      </div>
    </div>
  );
}

function Dashboard({ transactions, onNavigate }) {
  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expenses;
  const rate = income > 0 ? Math.round((balance / income) * 100) : 0;
  const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 16 }}>
        <div>
          <p style={{ fontSize: 12, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600, marginBottom: 6 }}>June 2025 · Overview</p>
          <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(24px, 5vw, 36px)", fontWeight: 700, color: "#0f1623", letterSpacing: "-0.02em" }}>
            Good morning, Nancy ✦
          </h1>
        </div>
        <button onClick={() => onNavigate("add")} style={{
          padding: "12px 22px", background: "#6366f1", color: "#fff", border: "none",
          borderRadius: 13, fontSize: 14, fontWeight: 700, cursor: "pointer",
          fontFamily: "'Figtree', sans-serif", boxShadow: "0 4px 20px #6366f135",
          letterSpacing: "0.02em", transition: "all 0.2s ease",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = "#4f46e5"; e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "#6366f1"; e.currentTarget.style.transform = "none"; }}
        >+ Add Entry</button>
      </div>

      <div className="flo-stats-grid">
        <StatCard label="Net Balance" value={fmt(balance)} sub={`${rate}% savings rate`} positive={balance >= 0} icon="◈" accent="#6366f1" />
        <StatCard label="Total Income" value={fmt(income)} sub={`${transactions.filter(t => t.type === "income").length} entries`} positive={true} icon="↑" accent="#10b981" />
        <StatCard label="Total Expenses" value={fmt(expenses)} sub={`${transactions.filter(t => t.type === "expense").length} entries`} positive={false} icon="↓" accent="#ef4444" />
      </div>

      <div className="flo-dash-grid">
        <div style={{ background: "#fff", borderRadius: 24, padding: "28px 24px", border: "1px solid #f1f5f9", boxShadow: "0 2px 16px #0000000a" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: "#0f1623", letterSpacing: "-0.01em" }}>Spending Breakdown</h2>
            <span style={{ fontSize: 11, color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600 }}>This month</span>
          </div>
          <DonutChart transactions={transactions} />
        </div>

        <div style={{ background: "#fff", borderRadius: 24, padding: "28px 24px", border: "1px solid #f1f5f9", boxShadow: "0 2px 16px #0000000a" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: "#0f1623", letterSpacing: "-0.01em" }}>Recent</h2>
            <button onClick={() => onNavigate("transactions")} style={{
              background: "#f8fafc", border: "none", cursor: "pointer", padding: "7px 14px",
              borderRadius: 9, fontSize: 12, color: "#6366f1", fontWeight: 700, fontFamily: "'Figtree', sans-serif",
            }}>View all →</button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {sorted.slice(0, 4).map(t => <TxRow key={t.id} t={t} />)}
          </div>
        </div>
      </div>

      <div style={{
        background: "linear-gradient(135deg, #6366f1 0%, #4338ca 100%)",
        borderRadius: 24, padding: "28px 28px",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        flexWrap: "wrap", gap: 16, boxShadow: "0 8px 40px #6366f120",
        position: "relative", overflow: "hidden",
      }}>
        <div style={{ position: "absolute", right: -40, top: -40, width: 200, height: 200, background: "#ffffff07", borderRadius: "50%", pointerEvents: "none" }} />
        <div style={{ position: "relative" }}>
          <p style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(17px, 3vw, 22px)", fontWeight: 700, color: "#fff", marginBottom: 6, letterSpacing: "-0.01em" }}>Every naira tells a story.</p>
          <p style={{ fontSize: 14, color: "#a5b4fc", fontWeight: 400 }}>Keep your entries current for accurate insights.</p>
        </div>
        <button onClick={() => onNavigate("add")} style={{
          padding: "13px 24px", background: "#fff", color: "#6366f1", border: "none",
          borderRadius: 13, fontSize: 14, fontWeight: 800, cursor: "pointer",
          fontFamily: "'Figtree', sans-serif", letterSpacing: "0.02em",
          transition: "transform 0.2s ease", position: "relative",
        }}
          onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
          onMouseLeave={e => e.currentTarget.style.transform = "none"}
        >+ Add Entry</button>
      </div>
    </div>
  );
}

function TransactionsPage({ transactions, onDelete }) {
  const sorted = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <p style={{ fontSize: 12, color: "#94a3b8", letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600, marginBottom: 6 }}>All Entries</p>
        <h1 style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(26px, 5vw, 34px)", fontWeight: 700, color: "#0f1623", letterSpacing: "-0.02em" }}>Transactions</h1>
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {[
          { label: "All entries", count: transactions.length, val: null, color: "#6366f1", bg: "#6366f10e" },
          { label: "Income", count: transactions.filter(t => t.type === "income").length, val: fmt(income), color: "#10b981", bg: "#10b9810e" },
          { label: "Expenses", count: transactions.filter(t => t.type === "expense").length, val: fmt(expenses), color: "#ef4444", bg: "#ef44440e" },
        ].map(f => (
          <div key={f.label} style={{ padding: "10px 16px", background: f.bg, borderRadius: 13, display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#0f1623" }}>{f.label}</span>
            <span style={{ fontSize: 12, background: f.color + "25", color: f.color, borderRadius: 999, padding: "2px 8px", fontWeight: 800 }}>{f.count}</span>
            {f.val && <span style={{ fontFamily: "'Fraunces', serif", fontSize: 14, fontWeight: 700, color: f.color }}>{f.val}</span>}
          </div>
        ))}
      </div>

      {sorted.length === 0
        ? <p style={{ color: "#94a3b8", fontSize: 15, padding: "48px 0" }}>No transactions yet. Go add your first entry!</p>
        : <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {sorted.map(t => <TxRow key={t.id} t={t} onDelete={onDelete} />)}
        </div>
      }
    </div>
  );
}

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: "◈" },
  { id: "transactions", label: "Transactions", icon: "⇄" },
  { id: "add", label: "Add Entry", icon: "＋" },
];

export default function FloFinance() {
  const [txs, setTxs] = useState(SEED);
  const [active, setActive] = useState("dashboard");
  const [nid, setNid] = useState(200);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const add = entry => { setTxs(p => [...p, { ...entry, id: nid }]); setNid(n => n + 1); setActive("transactions"); };
  const del = id => setTxs(p => p.filter(t => t.id !== id));

  const income = txs.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = txs.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  const balance = income - expenses;

  const handleNav = (id) => {
    setActive(id);
    setMobileNavOpen(false);
  };

  return (
    <div style={{ minHeight: "100vh", fontFamily: "'Figtree', sans-serif", background: "#f8fafc" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Figtree:wght@400;500;600;700;800&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        ::selection { background: #6366f1; color: #fff; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }

        .donut-wrap { display: flex; gap: 28px; align-items: center; }

        .flo-stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }

        .flo-dash-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 20px; }

        .flo-sidebar {
          width: 264px; background: #0f1623;
          display: flex; flex-direction: column;
          padding: 40px 22px; flex-shrink: 0;
          position: sticky; top: 0; height: 100vh; overflow: hidden;
        }

        .flo-main { flex: 1; padding: 40px 36px; overflow-y: auto; max-height: 100vh; }

        .flo-root { display: flex; }

        .flo-bottom-nav { display: none; }
        .flo-mobile-header { display: none; }

        @media (max-width: 768px) {
          .flo-sidebar { display: none; }

          .flo-root { display: block; }

          .flo-mobile-header {
            display: flex; align-items: center; justify-content: space-between;
            padding: 16px 20px; background: #0f1623;
            position: sticky; top: 0; z-index: 50;
          }
          .flo-bottom-nav {
            display: flex; position: fixed; bottom: 0; left: 0; right: 0;
            background: #0f1623; border-top: 1px solid #1a2540;
            z-index: 50; padding-bottom: env(safe-area-inset-bottom);
          }

          .flo-main {
            padding: 24px 16px 100px;
            max-height: none; overflow-y: visible;
          }

          .flo-stats-grid { grid-template-columns: 1fr; }
          .flo-dash-grid { grid-template-columns: 1fr; }
          .donut-wrap { flex-direction: column; align-items: center; }
        }

        @media (min-width: 480px) and (max-width: 768px) {
          .flo-stats-grid { grid-template-columns: 1fr 1fr; }
        }
      `}</style>

      <div className="flo-mobile-header">
        <p style={{ fontFamily: "'Fraunces', serif", fontSize: 24, fontWeight: 700, color: "#f8fafc", letterSpacing: "-0.02em" }}>
          flo<span style={{ color: "#6366f1" }}>.</span>
        </p>
        <div style={{ textAlign: "right" }}>
          <p style={{ fontSize: 11, color: "#94a3b8", letterSpacing: "0.08em", textTransform: "uppercase" }}>Balance</p>
          <p style={{ fontFamily: "'Fraunces', serif", fontSize: 18, fontWeight: 700, color: balance >= 0 ? "#818cf8" : "#f87171", letterSpacing: "-0.01em" }}>
            {balance >= 0 ? "" : "−"}{fmt(balance)}
          </p>
        </div>
      </div>

      <div className="flo-root">
        <aside className="flo-sidebar">
          <div style={{ marginBottom: 48 }}>
            <p style={{ fontFamily: "'Fraunces', serif", fontSize: 30, fontWeight: 700, color: "#f8fafc", letterSpacing: "-0.02em" }}>
              flo<span style={{ color: "#6366f1" }}>.</span>
            </p>
            <p style={{ fontSize: 10, color: "#1e3a5f", letterSpacing: "0.14em", textTransform: "uppercase", marginTop: 4, fontWeight: 700 }}>Finance Tracker</p>
          </div>

          <div style={{
            background: "linear-gradient(145deg, #1a2540 0%, #111d30 100%)",
            borderRadius: 20, padding: "24px 20px", marginBottom: 36,
            border: "1px solid #1e3050", position: "relative", overflow: "hidden",
          }}>
            <div style={{ position: "absolute", top: -20, right: -20, width: 90, height: 90, background: "#6366f118", borderRadius: "50%", pointerEvents: "none" }} />
            <p style={{ fontSize: 10, color: "#2d4a6a", letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700, marginBottom: 10 }}>Net Balance</p>
            <p style={{ fontFamily: "'Fraunces', serif", fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em", color: balance >= 0 ? "#818cf8" : "#f87171", marginBottom: 20 }}>
              {balance >= 0 ? "" : "−"}{fmt(balance)}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {[{ label: "In", val: fmt(income), color: "#34d399" }, { label: "Out", val: fmt(expenses), color: "#f87171" }].map(r => (
                <div key={r.label} style={{ background: "#0f1623", borderRadius: 11, padding: "11px 13px" }}>
                  <p style={{ fontSize: 10, color: "#2d4a6a", letterSpacing: "0.1em", fontWeight: 700 }}>{r.label}</p>
                  <p style={{ fontFamily: "'Fraunces', serif", fontSize: 14, fontWeight: 700, color: r.color, marginTop: 4 }}>{r.val}</p>
                </div>
              ))}
            </div>
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
            <p style={{ fontSize: 10, color: "#1e3050", letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 700, marginBottom: 12, paddingLeft: 14 }}>Navigation</p>
            {NAV.map(item => {
              const on = active === item.id;
              return (
                <button key={item.id} onClick={() => setActive(item.id)} style={{
                  display: "flex", alignItems: "center", gap: 12,
                  padding: "14px 14px", borderRadius: 13, border: "none", cursor: "pointer",
                  fontFamily: "'Figtree', sans-serif", fontSize: 14, fontWeight: 600,
                  background: on ? "#6366f1" : "transparent",
                  color: on ? "#fff" : "#2d4a6a",
                  transition: "all 0.2s ease", textAlign: "left",
                  boxShadow: on ? "0 4px 20px #6366f135" : "none",
                }}
                  onMouseEnter={e => { if (!on) { e.currentTarget.style.background = "#1a2540"; e.currentTarget.style.color = "#94a3b8"; } }}
                  onMouseLeave={e => { if (!on) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#2d4a6a"; } }}
                >
                  <span style={{ fontSize: 19, width: 24, textAlign: "center", flexShrink: 0 }}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div style={{ borderTop: "1px solid #1a2540", paddingTop: 22, marginTop: 22 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0, background: "linear-gradient(135deg, #6366f1, #818cf8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, color: "#fff", fontWeight: 800 }}>N</div>
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: "#e2e8f0" }}>Nancy Ayoola</p>
                <p style={{ fontSize: 11, color: "#2d4a6a", marginTop: 2 }}>Personal account</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="flo-main">
          {active === "dashboard" && <Dashboard transactions={txs} onNavigate={setActive} />}
          {active === "transactions" && <TransactionsPage transactions={txs} onDelete={del} />}
          {active === "add" && <AddForm onAdd={add} />}
        </main>
      </div>

      <nav className="flo-bottom-nav">
        {NAV.map(item => {
          const on = active === item.id;
          return (
            <button key={item.id} onClick={() => handleNav(item.id)} style={{
              flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              padding: "12px 8px 10px", gap: 4, border: "none", cursor: "pointer",
              background: "transparent", fontFamily: "'Figtree', sans-serif", transition: "all 0.2s",
            }}>
              <span style={{ fontSize: 22, color: on ? "#6366f1" : "#2d4a6a" }}>{item.icon}</span>
              <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: on ? "#6366f1" : "#2d4a6a" }}>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
