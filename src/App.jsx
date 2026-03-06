import { useState, useEffect, useCallback } from "react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const SB_URL = "https://vkpylzzhhdmtegkmeinq.supabase.co";
const SB_KEY = "sb_publishable_PP7BrR7e0OvtnWyqlCaTYQ_TnqKgB7q";
const sbFetch = async (table, params = "") => {
  try {
    const r = await fetch(`${SB_URL}/rest/v1/${table}?${params}`, {
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
    });
    if (r.ok) return await r.json();
  } catch {}
  return null;
};

// ── MOCK DATA (mirrors Supabase seed) ──
const MOCK = {
  kpi: [
    { date: "Feb 4", revenue: 8200, spend: 2100, emailRev: 850, roas: 3.1 },
    { date: "Feb 7", revenue: 8600, spend: 2050, emailRev: 980, roas: 3.3 },
    { date: "Feb 10", revenue: 9800, spend: 2350, emailRev: 1280, roas: 3.3 },
    { date: "Feb 13", revenue: 10800, spend: 2450, emailRev: 1500, roas: 3.5 },
    { date: "Feb 16", revenue: 11900, spend: 2580, emailRev: 1750, roas: 3.7 },
    { date: "Feb 19", revenue: 12600, spend: 2700, emailRev: 1950, roas: 3.7 },
    { date: "Feb 22", revenue: 13500, spend: 2800, emailRev: 2200, roas: 3.8 },
    { date: "Feb 25", revenue: 14200, spend: 2900, emailRev: 2500, roas: 3.9 },
    { date: "Feb 28", revenue: 13900, spend: 2850, emailRev: 2450, roas: 3.9 },
    { date: "Mar 1", revenue: 15100, spend: 3050, emailRev: 2800, roas: 4.0 },
    { date: "Mar 3", revenue: 14800, spend: 3000, emailRev: 2750, roas: 4.0 },
    { date: "Mar 5", revenue: 16200, spend: 3200, emailRev: 3150, roas: 4.1 },
  ],
  channels: [
    { name: "Meta Ads", spend: 17430, revenue: 75835, roas: 4.35, conversions: 583, trend: +0.12, color: "#3B82F6", data: [3.9, 4.0, 4.1, 4.3, 4.2, 4.5, 4.6, 4.3, 4.5, 4.4, 4.5, 4.6, 4.5, 4.5] },
    { name: "Google Ads", spend: 11890, revenue: 72285, roas: 6.08, conversions: 562, trend: +0.05, color: "#10B981", data: [5.8, 6.0, 6.1, 5.9, 6.2, 6.2, 6.3, 6.2, 6.1, 6.3, 6.2, 6.2, 6.2, 6.2] },
    { name: "TikTok Ads", spend: 5820, revenue: 16035, roas: 2.76, conversions: 183, trend: +0.22, color: "#EF4444", data: [2.5, 2.7, 2.5, 3.0, 2.9, 3.2, 2.7, 2.9, 2.5, 3.0, 3.1, 2.9, 2.9, 3.0] },
  ],
  emailFlows: [
    { name: "Welcome Series", emails: 5, status: "live", trigger: "New subscriber", openRate: 52.3, clickRate: 8.7, revenue: 4250, sends: 1840 },
    { name: "Abandoned Cart", emails: 3, status: "live", trigger: "Cart abandoned > 1hr", openRate: 48.1, clickRate: 12.4, revenue: 8920, sends: 960 },
    { name: "Post-Purchase", emails: 4, status: "live", trigger: "Order confirmed", openRate: 61.2, clickRate: 9.1, revenue: 3180, sends: 720 },
    { name: "Win-Back", emails: 3, status: "live", trigger: "No purchase 60 days", openRate: 28.4, clickRate: 4.2, revenue: 2140, sends: 540 },
    { name: "Browse Abandonment", emails: 2, status: "live", trigger: "Product view no cart", openRate: 35.7, clickRate: 6.8, revenue: 1890, sends: 1200 },
    { name: "Education Series", emails: 4, status: "planned", trigger: "Tag: education" },
    { name: "VIP Program", emails: 2, status: "planned", trigger: "LTV > $500" },
    { name: "Replenishment", emails: 2, status: "planned", trigger: "90 days post-purchase" },
    { name: "Review Request", emails: 1, status: "planned", trigger: "14 days post-delivery" },
    { name: "Cross-Sell Filters", emails: 2, status: "planned", trigger: "System purchase" },
    { name: "Cross-Sell System", emails: 2, status: "planned", trigger: "Filter purchase" },
    { name: "Seasonal Campaigns", emails: 6, status: "planned", trigger: "Calendar" },
    { name: "Referral", emails: 2, status: "planned", trigger: "2+ purchases" },
    { name: "Birthday", emails: 1, status: "planned", trigger: "Birthday -3 days" },
  ],
  agents: [
    { name: "Content Creator", status: "running", tasks: 847, mode: "autonomous", lastRun: "15 min ago", desc: "Generating ad copy and email sequences" },
    { name: "Creative Strategist", status: "idle", tasks: 156, mode: "scheduled", lastRun: "2 hrs ago", desc: "Analyzing performance data for briefs" },
    { name: "Ad Designer", status: "running", tasks: 423, mode: "autonomous", lastRun: "30 min ago", desc: "Managing visual asset pipeline" },
    { name: "Competitor Scraper", status: "idle", tasks: 52, mode: "scheduled", lastRun: "18 hrs ago", desc: "Weekly competitor landscape analysis" },
  ],
  integrations: [
    { name: "Shopify", status: "connected", points: "14,520", icon: "🛒" },
    { name: "Klaviyo", status: "connected", points: "8,340", icon: "📧" },
    { name: "Meta Ads", status: "connected", points: "42,100", icon: "📘" },
    { name: "Google Ads", status: "connected", points: "38,200", icon: "🔍" },
    { name: "TikTok Ads", status: "connected", points: "18,900", icon: "🎵" },
    { name: "Supabase", status: "connected", points: "125,000", icon: "⚡" },
    { name: "Content Factory", status: "connected", points: "2,847", icon: "🏭" },
  ],
  gaps: [
    { id: 1, title: "Content Publishing Pipeline", desc: "Content Factory generates assets but nothing pushes them to ad platforms", before: "Manual upload to each platform", after: "Auto-publish to Meta, Google, TikTok", status: "resolved", impact: "3-4 hours/week saved" },
    { id: 2, title: "Email Flow Deployment", desc: "26 flows documented, triggers and content mapped — zero deployed", before: "0 of 26 flows active", after: "Top 5 flows live, recovering $8-15K/mo", status: "in_progress", impact: "$8,000-15,000/mo recovered" },
    { id: 3, title: "Shopify Connection", desc: "No order data, cart triggers, or customer data flowing into system", before: "Zero e-commerce data", after: "Real-time orders, carts, customer profiles", status: "resolved", impact: "Unlocks all email triggers" },
    { id: 4, title: "Performance Feedback Loop", desc: "Content generated but no tracking of what performs — AI can't optimize", before: "Blind content generation", after: "AI learns and improves from every campaign", status: "planned", impact: "+0.3-0.5x ROAS improvement" },
    { id: 5, title: "Autonomous Agent Operation", desc: "Agents require manual human initiation for every task", before: "Human starts every session", after: "Scheduled + triggered automation", status: "planned", impact: "47+ hours/month saved" },
  ],
  deliverables: [
    { name: "Shopify Integration", status: "complete", progress: 100, week: 1, cat: "Infrastructure" },
    { name: "Klaviyo Setup & Sync", status: "complete", progress: 100, week: 1, cat: "Infrastructure" },
    { name: "Welcome Series Flow", status: "complete", progress: 100, week: 2, cat: "Email" },
    { name: "Abandoned Cart Flow", status: "complete", progress: 100, week: 2, cat: "Email" },
    { name: "Post-Purchase Flow", status: "complete", progress: 100, week: 2, cat: "Email" },
    { name: "Win-Back Flow", status: "in_progress", progress: 70, week: 3, cat: "Email" },
    { name: "Browse Abandonment", status: "in_progress", progress: 45, week: 3, cat: "Email" },
    { name: "Ad Publishing Pipeline", status: "in_progress", progress: 60, week: 3, cat: "Advertising" },
    { name: "Agent Scheduling", status: "planned", progress: 15, week: 3, cat: "Automation" },
    { name: "Competitor → Briefs Pipeline", status: "planned", progress: 0, week: 4, cat: "Automation" },
    { name: "Performance Feedback Loop", status: "planned", progress: 0, week: 4, cat: "Intelligence" },
    { name: "Dashboard Live", status: "in_progress", progress: 80, week: 4, cat: "Reporting" },
  ],
  activity: [
    { action: "Competitor scan completed", detail: "Analyzed 12 competitor websites. 3 new competitive threats identified in premium residential segment.", agent: "Competitor Scraper", time: "18h ago", status: "completed" },
    { action: "Weekly performance report generated", detail: "AQUALA 7-day summary: Blended ROAS 4.2x, Meta leading at 4.5x. Recommended shifting 15% of Google budget to TikTok.", agent: "Creative Strategist", time: "12h ago", status: "completed" },
    { action: "3 creative briefs generated", detail: "Based on top-performing competitor ads. Briefs focus on UGC testimonial, before/after transformation, and water quality education angles.", agent: "Creative Strategist", time: "8h ago", status: "completed" },
    { action: "6 ad creatives produced", detail: "2 Facebook/Instagram ads, 2 Google Search ads, 2 TikTok scripts. All validated against platform specs.", agent: "Content Creator", time: "4h ago", status: "completed" },
    { action: "Abandoned cart flow triggered", detail: "23 emails sent in last 6 hours. 4 conversions recovered ($340 revenue). Open rate 51.2%.", agent: "System", time: "1h ago", status: "completed" },
    { action: "ROAS anomaly detected", detail: "Meta CPC increased 18% in last 4 hours. Auto-drafted budget reallocation pending approval.", agent: "Creative Strategist", time: "30m ago", status: "pending" },
  ],
};

// ── STYLES ──
const theme = {
  bg: "#0B1121", card: "#111827", cardHover: "#1a2332", border: "#1E293B",
  text: "#E2E8F0", textSec: "#94A3B8", textMuted: "#64748B",
  green: "#10B981", blue: "#3B82F6", cyan: "#06B6D4", amber: "#F59E0B",
  red: "#EF4444", purple: "#8B5CF6", teal: "#14B8A6",
};

// ── COMPONENTS ──
const Pill = ({ color, children }) => (
  <span style={{ background: color + "18", color, border: `1px solid ${color}33`, padding: "2px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, letterSpacing: 0.3, textTransform: "uppercase", display: "inline-flex", alignItems: "center", gap: 4 }}>
    <span style={{ width: 6, height: 6, borderRadius: "50%", background: color }} />
    {children}
  </span>
);

const KPICard = ({ label, value, sub, accent, trend }) => (
  <div style={{ background: theme.card, borderRadius: 12, padding: "20px 24px", borderTop: `3px solid ${accent}`, flex: 1, minWidth: 180 }}>
    <div style={{ fontSize: 11, color: theme.textMuted, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>{label}</div>
    <div style={{ fontSize: 32, fontWeight: 700, color: theme.text, lineHeight: 1 }}>{value}</div>
    {(sub || trend) && (
      <div style={{ marginTop: 8, fontSize: 13, color: trend > 0 ? theme.green : trend < 0 ? theme.red : theme.textSec }}>
        {trend !== undefined && <span>{trend > 0 ? "↑" : "↓"} {Math.abs(trend)}% </span>}
        <span style={{ color: theme.textMuted }}>{sub}</span>
      </div>
    )}
  </div>
);

const MiniSparkline = ({ data, color, height = 40 }) => (
  <ResponsiveContainer width="100%" height={height}>
    <AreaChart data={data.map((v, i) => ({ v, i }))}>
      <defs><linearGradient id={`g-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={0.3} /><stop offset="100%" stopColor={color} stopOpacity={0} /></linearGradient></defs>
      <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={`url(#g-${color.replace("#","")})`} dot={false} />
    </AreaChart>
  </ResponsiveContainer>
);

const ProgressBar = ({ progress, color = theme.cyan }) => (
  <div style={{ height: 6, background: theme.bg, borderRadius: 3, overflow: "hidden", width: "100%" }}>
    <div style={{ height: "100%", width: `${progress}%`, background: color, borderRadius: 3, transition: "width 0.6s ease" }} />
  </div>
);

const ChartTooltipStyle = { background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 8, color: theme.text, fontSize: 13, padding: "8px 12px" };

// ── TAB: SYSTEM LIVE ──
const SystemLive = ({ data }) => {
  const totalEmailRev = data.emailFlows.filter(f => f.status === "live").reduce((s, f) => s + (f.revenue || 0), 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Revenue Trend */}
      <div style={{ background: theme.card, borderRadius: 12, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: theme.text }}>Revenue Trend</div>
            <div style={{ fontSize: 13, color: theme.textMuted }}>Daily revenue with email attribution — last 30 days</div>
          </div>
          <Pill color={theme.green}>Trending Up</Pill>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data.kpi}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={theme.cyan} stopOpacity={0.25} /><stop offset="100%" stopColor={theme.cyan} stopOpacity={0} /></linearGradient>
              <linearGradient id="emailGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={theme.purple} stopOpacity={0.25} /><stop offset="100%" stopColor={theme.purple} stopOpacity={0} /></linearGradient>
            </defs>
            <XAxis dataKey="date" tick={{ fill: theme.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: theme.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
            <Tooltip contentStyle={ChartTooltipStyle} formatter={(v) => [`$${v.toLocaleString()}`, ""]} />
            <Area type="monotone" dataKey="revenue" stroke={theme.cyan} strokeWidth={2} fill="url(#revGrad)" name="Total Revenue" />
            <Area type="monotone" dataKey="emailRev" stroke={theme.purple} strokeWidth={2} fill="url(#emailGrad)" name="Email Revenue" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Channel Performance */}
      <div>
        <div style={{ fontSize: 16, fontWeight: 600, color: theme.text, marginBottom: 12 }}>Channel Performance</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {data.channels.map(ch => (
            <div key={ch.name} style={{ background: theme.card, borderRadius: 12, padding: 20, borderLeft: `3px solid ${ch.color}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: theme.text }}>{ch.name}</div>
                <Pill color={ch.trend > 0.1 ? theme.green : theme.textSec}>{ch.trend > 0 ? "+" : ""}{(ch.trend * 100).toFixed(0)}% ROAS</Pill>
              </div>
              <MiniSparkline data={ch.data} color={ch.color} />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
                <div><div style={{ fontSize: 11, color: theme.textMuted }}>ROAS</div><div style={{ fontSize: 20, fontWeight: 700, color: theme.text }}>{ch.roas}x</div></div>
                <div><div style={{ fontSize: 11, color: theme.textMuted }}>SPEND</div><div style={{ fontSize: 20, fontWeight: 700, color: theme.text }}>${(ch.spend / 1000).toFixed(1)}K</div></div>
                <div><div style={{ fontSize: 11, color: theme.textMuted }}>REVENUE</div><div style={{ fontSize: 14, fontWeight: 600, color: theme.textSec }}>${(ch.revenue / 1000).toFixed(1)}K</div></div>
                <div><div style={{ fontSize: 11, color: theme.textMuted }}>CONV.</div><div style={{ fontSize: 14, fontWeight: 600, color: theme.textSec }}>{ch.conversions}</div></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Email Flows */}
      <div style={{ background: theme.card, borderRadius: 12, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: theme.text }}>Email Flow Performance</div>
            <div style={{ fontSize: 13, color: theme.textMuted }}>{data.emailFlows.filter(f => f.status === "live").length} active flows — ${totalEmailRev.toLocaleString()} revenue recovered</div>
          </div>
          <Pill color={theme.purple}>{data.emailFlows.filter(f => f.status === "live").length} / {data.emailFlows.length} Live</Pill>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${theme.border}` }}>
                {["Flow", "Status", "Trigger", "Open Rate", "Click Rate", "Revenue"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "8px 12px", fontSize: 11, color: theme.textMuted, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.emailFlows.map((f, i) => (
                <tr key={i} style={{ borderBottom: `1px solid ${theme.border}22` }}>
                  <td style={{ padding: "10px 12px", fontSize: 14, fontWeight: 500, color: theme.text }}>{f.name} <span style={{ color: theme.textMuted, fontSize: 12 }}>({f.emails})</span></td>
                  <td style={{ padding: "10px 12px" }}><Pill color={f.status === "live" ? theme.green : theme.textMuted}>{f.status}</Pill></td>
                  <td style={{ padding: "10px 12px", fontSize: 13, color: theme.textSec }}>{f.trigger}</td>
                  <td style={{ padding: "10px 12px", fontSize: 14, color: f.openRate ? theme.text : theme.textMuted }}>{f.openRate ? `${f.openRate}%` : "—"}</td>
                  <td style={{ padding: "10px 12px", fontSize: 14, color: f.clickRate ? theme.text : theme.textMuted }}>{f.clickRate ? `${f.clickRate}%` : "—"}</td>
                  <td style={{ padding: "10px 12px", fontSize: 14, fontWeight: 600, color: f.revenue ? theme.green : theme.textMuted }}>{f.revenue ? `$${f.revenue.toLocaleString()}` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Agents */}
      <div>
        <div style={{ fontSize: 16, fontWeight: 600, color: theme.text, marginBottom: 12 }}>AI Agent Status</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
          {data.agents.map(a => (
            <div key={a.name} style={{ background: theme.card, borderRadius: 12, padding: 20, display: "flex", gap: 16, alignItems: "flex-start" }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: a.status === "running" ? theme.green + "20" : theme.textMuted + "15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                {a.status === "running" ? "⚡" : "💤"}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: theme.text }}>{a.name}</div>
                  <Pill color={a.status === "running" ? theme.green : theme.amber}>{a.status}</Pill>
                </div>
                <div style={{ fontSize: 13, color: theme.textSec, margin: "4px 0" }}>{a.desc}</div>
                <div style={{ display: "flex", gap: 16, fontSize: 12, color: theme.textMuted }}>
                  <span>{a.tasks} tasks completed</span>
                  <span>Mode: {a.mode}</span>
                  <span>Last run: {a.lastRun}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── TAB: CURRENT STATE ──
const CurrentState = ({ data }) => {
  const resolved = data.gaps.filter(g => g.status === "resolved").length;
  const inProg = data.gaps.filter(g => g.status === "in_progress").length;
  const readiness = Math.round(((resolved * 2 + inProg) / (data.gaps.length * 2)) * 100);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Readiness + Integrations row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* Readiness Score */}
        <div style={{ background: theme.card, borderRadius: 12, padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ fontSize: 13, color: theme.textMuted, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 16 }}>System Readiness</div>
          <div style={{ position: "relative", width: 160, height: 160 }}>
            <svg viewBox="0 0 160 160" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="80" cy="80" r="70" fill="none" stroke={theme.border} strokeWidth="10" />
              <circle cx="80" cy="80" r="70" fill="none" stroke={theme.cyan} strokeWidth="10" strokeDasharray={`${readiness * 4.4} ${440 - readiness * 4.4}`} strokeLinecap="round" />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontSize: 40, fontWeight: 700, color: theme.text }}>{readiness}%</div>
              <div style={{ fontSize: 12, color: theme.textMuted }}>OPERATIONAL</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 24, marginTop: 16 }}>
            <div style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 700, color: theme.green }}>{resolved}</div><div style={{ fontSize: 11, color: theme.textMuted }}>Resolved</div></div>
            <div style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 700, color: theme.amber }}>{inProg}</div><div style={{ fontSize: 11, color: theme.textMuted }}>In Progress</div></div>
            <div style={{ textAlign: "center" }}><div style={{ fontSize: 20, fontWeight: 700, color: theme.textMuted }}>{data.gaps.length - resolved - inProg}</div><div style={{ fontSize: 11, color: theme.textMuted }}>Planned</div></div>
          </div>
        </div>

        {/* Integrations */}
        <div style={{ background: theme.card, borderRadius: 12, padding: 24 }}>
          <div style={{ fontSize: 13, color: theme.textMuted, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase", marginBottom: 16 }}>Connected Integrations</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {data.integrations.map(int => (
              <div key={int.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", background: theme.bg, borderRadius: 8 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 18 }}>{int.icon}</span>
                  <span style={{ fontSize: 14, fontWeight: 500, color: theme.text }}>{int.name}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 12, color: theme.textMuted }}>{int.points} points</span>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: int.status === "connected" ? theme.green : theme.red }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Gap Analysis */}
      <div>
        <div style={{ fontSize: 16, fontWeight: 600, color: theme.text, marginBottom: 4 }}>Gap Analysis</div>
        <div style={{ fontSize: 13, color: theme.textMuted, marginBottom: 16 }}>5 critical gaps identified — addressing each to achieve full autonomous operation</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {data.gaps.map(g => (
            <div key={g.id} style={{ background: theme.card, borderRadius: 12, padding: 20, borderLeft: `3px solid ${g.status === "resolved" ? theme.green : g.status === "in_progress" ? theme.amber : theme.textMuted}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 15, fontWeight: 600, color: theme.text }}>Gap {g.id}: {g.title}</span>
                    <Pill color={g.status === "resolved" ? theme.green : g.status === "in_progress" ? theme.amber : theme.textMuted}>{g.status.replace("_", " ")}</Pill>
                  </div>
                  <div style={{ fontSize: 13, color: theme.textSec, marginTop: 4 }}>{g.desc}</div>
                </div>
                <div style={{ background: (g.status === "resolved" ? theme.green : theme.amber) + "15", padding: "4px 12px", borderRadius: 8, fontSize: 12, fontWeight: 600, color: g.status === "resolved" ? theme.green : theme.amber, whiteSpace: "nowrap" }}>{g.impact}</div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 24px 1fr", gap: 12, marginTop: 12 }}>
                <div style={{ background: theme.bg, borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, color: theme.red, fontWeight: 600, marginBottom: 4 }}>BEFORE</div>
                  <div style={{ fontSize: 13, color: theme.textSec }}>{g.before}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", color: theme.textMuted }}>→</div>
                <div style={{ background: theme.bg, borderRadius: 8, padding: 12 }}>
                  <div style={{ fontSize: 11, color: theme.green, fontWeight: 600, marginBottom: 4 }}>AFTER</div>
                  <div style={{ fontSize: 13, color: theme.textSec }}>{g.after}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ── TAB: PHASE 1 ──
const Phase1 = ({ data }) => {
  const complete = data.deliverables.filter(d => d.status === "complete").length;
  const totalProgress = Math.round(data.deliverables.reduce((s, d) => s + d.progress, 0) / data.deliverables.length);
  const weekGroups = [1, 2, 3, 4].map(w => ({ week: w, items: data.deliverables.filter(d => d.week === w) }));

  const projectionData = [
    { label: "Current", adRev: 0, emailRev: 0, total: 0 },
    { label: "Week 1", adRev: 8500, emailRev: 0, total: 8500 },
    { label: "Week 2", adRev: 12000, emailRev: 4200, total: 16200 },
    { label: "Week 3", adRev: 18500, emailRev: 9800, total: 28300 },
    { label: "Week 4", adRev: 24000, emailRev: 14500, total: 38500 },
    { label: "Month 2", adRev: 32000, emailRev: 22000, total: 54000 },
    { label: "Month 3", adRev: 45000, emailRev: 35000, total: 80000 },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Progress Overview */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16 }}>
        <div style={{ background: theme.card, borderRadius: 12, padding: 24, textAlign: "center", borderTop: `3px solid ${theme.cyan}` }}>
          <div style={{ fontSize: 40, fontWeight: 700, color: theme.text }}>{totalProgress}%</div>
          <div style={{ fontSize: 13, color: theme.textMuted }}>Overall Progress</div>
          <ProgressBar progress={totalProgress} />
        </div>
        <div style={{ background: theme.card, borderRadius: 12, padding: 24, textAlign: "center", borderTop: `3px solid ${theme.green}` }}>
          <div style={{ fontSize: 40, fontWeight: 700, color: theme.text }}>{complete}/{data.deliverables.length}</div>
          <div style={{ fontSize: 13, color: theme.textMuted }}>Deliverables Complete</div>
        </div>
        <div style={{ background: theme.card, borderRadius: 12, padding: 24, textAlign: "center", borderTop: `3px solid ${theme.purple}` }}>
          <div style={{ fontSize: 40, fontWeight: 700, color: theme.text }}>$38.5K</div>
          <div style={{ fontSize: 13, color: theme.textMuted }}>Projected Month 1 Revenue</div>
        </div>
      </div>

      {/* Timeline */}
      <div style={{ background: theme.card, borderRadius: 12, padding: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: theme.text, marginBottom: 16 }}>Build Timeline — 4 Week Delivery</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {weekGroups.map((wg, wi) => (
            <div key={wg.week}>
              <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                {/* Timeline dot */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 32, flexShrink: 0 }}>
                  <div style={{ width: 16, height: 16, borderRadius: "50%", background: wg.items.every(i => i.status === "complete") ? theme.green : wg.items.some(i => i.status === "in_progress") ? theme.amber : theme.border, border: `2px solid ${theme.bg}` }} />
                  {wi < 3 && <div style={{ width: 2, height: 60, background: theme.border }} />}
                </div>
                {/* Week content */}
                <div style={{ flex: 1, paddingBottom: 16 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, color: theme.text, marginBottom: 8 }}>
                    Week {wg.week}
                    {wg.items.every(i => i.status === "complete") && <span style={{ color: theme.green, marginLeft: 8, fontSize: 12 }}>✓ Complete</span>}
                    {wg.items.some(i => i.status === "in_progress") && !wg.items.every(i => i.status === "complete") && <span style={{ color: theme.amber, marginLeft: 8, fontSize: 12 }}>In Progress</span>}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {wg.items.map(item => (
                      <div key={item.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "6px 12px", background: theme.bg, borderRadius: 8 }}>
                        <div style={{ width: 10, height: 10, borderRadius: "50%", background: item.status === "complete" ? theme.green : item.status === "in_progress" ? theme.amber : theme.border, flexShrink: 0 }} />
                        <div style={{ flex: 1, fontSize: 13, color: theme.text }}>{item.name}</div>
                        <div style={{ width: 80 }}><ProgressBar progress={item.progress} color={item.status === "complete" ? theme.green : theme.cyan} /></div>
                        <div style={{ fontSize: 12, color: theme.textMuted, width: 35, textAlign: "right" }}>{item.progress}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Revenue Projection */}
      <div style={{ background: theme.card, borderRadius: 12, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 600, color: theme.text }}>Revenue Projection</div>
            <div style={{ fontSize: 13, color: theme.textMuted }}>Estimated monthly revenue as integrations go live</div>
          </div>
          <div style={{ display: "flex", gap: 16, fontSize: 12 }}>
            <span style={{ color: theme.cyan }}>● Ad Revenue</span>
            <span style={{ color: theme.purple }}>● Email Revenue</span>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={projectionData} barGap={2}>
            <XAxis dataKey="label" tick={{ fill: theme.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: theme.textMuted, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
            <Tooltip contentStyle={ChartTooltipStyle} formatter={(v) => [`$${v.toLocaleString()}`, ""]} />
            <Bar dataKey="adRev" stackId="a" fill={theme.cyan} radius={[0, 0, 0, 0]} name="Ad Revenue" />
            <Bar dataKey="emailRev" stackId="a" fill={theme.purple} radius={[4, 4, 0, 0]} name="Email Revenue" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ROI Box */}
      <div style={{ background: `linear-gradient(135deg, ${theme.cyan}15, ${theme.purple}15)`, border: `1px solid ${theme.cyan}30`, borderRadius: 12, padding: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: theme.text, marginBottom: 8 }}>Phase 1 ROI Summary</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
          <div><div style={{ fontSize: 11, color: theme.textMuted }}>INVESTMENT</div><div style={{ fontSize: 24, fontWeight: 700, color: theme.text }}>$6,000</div></div>
          <div><div style={{ fontSize: 11, color: theme.textMuted }}>PROJECTED MONTH 1</div><div style={{ fontSize: 24, fontWeight: 700, color: theme.green }}>$38,500</div></div>
          <div><div style={{ fontSize: 11, color: theme.textMuted }}>EMAIL RECOVERY</div><div style={{ fontSize: 24, fontWeight: 700, color: theme.purple }}>$8-15K/mo</div></div>
          <div><div style={{ fontSize: 11, color: theme.textMuted }}>TIME SAVED</div><div style={{ fontSize: 24, fontWeight: 700, color: theme.cyan }}>47+ hrs/mo</div></div>
        </div>
      </div>
    </div>
  );
};

// ── MAIN DASHBOARD ──
export default function AQUALADashboard() {
  const [tab, setTab] = useState("live");
  const [dbConnected, setDbConnected] = useState(false);
  const [data, setData] = useState(MOCK);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Outfit:wght@600;700;800&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);

    // Try Supabase
    sbFetch("integrations", "select=*").then(res => {
      if (res && res.length > 0) setDbConnected(true);
    });

    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const tabs = [
    { id: "live", label: "System Live", icon: "⚡" },
    { id: "state", label: "Current State", icon: "📊" },
    { id: "phase1", label: "Phase 1", icon: "🚀" },
  ];

  const latestKPI = data.kpi[data.kpi.length - 1];

  return (
    <div style={{ background: theme.bg, minHeight: "100vh", color: theme.text, fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}>
      {/* Demo Banner */}
      <div style={{ background: `linear-gradient(90deg, ${theme.cyan}20, ${theme.purple}20)`, padding: "8px 24px", fontSize: 12, color: theme.textSec, display: "flex", alignItems: "center", gap: 8, borderBottom: `1px solid ${theme.border}` }}>
        <span>🔬</span>
        <span>Demo Environment — All data is illustrative. Connect Shopify, Klaviyo, Meta, Google, and TikTok to activate real-time sync.</span>
      </div>

      {/* Header */}
      <div style={{ padding: "16px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${theme.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div>
            <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: 22, fontWeight: 800, lineHeight: 1 }}>
              <span style={{ color: theme.cyan }}>AQUALA</span>
            </div>
            <div style={{ fontSize: 10, color: theme.textMuted, fontWeight: 600, letterSpacing: 2, textTransform: "uppercase" }}>Intelligence Dashboard</div>
          </div>
          <div style={{ height: 28, width: 1, background: theme.border }} />
          <div style={{ fontSize: 12, color: theme.textMuted }}>MDC Water Group</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12 }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: dbConnected ? theme.green : theme.amber }} />
            <span style={{ color: theme.textMuted }}>{dbConnected ? "Supabase Connected" : "Using Demo Data"}</span>
          </div>
          <div style={{ fontSize: 12, color: theme.textMuted }}>
            Live · {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </div>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: theme.cyan + "30", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: theme.cyan }}>A</div>
        </div>
      </div>

      {/* Integration Bar */}
      <div style={{ padding: "10px 32px", display: "flex", alignItems: "center", gap: 12, borderBottom: `1px solid ${theme.border}`, background: theme.card + "60" }}>
        <span style={{ fontSize: 12, color: theme.textMuted, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Connected</span>
        {["Shopify", "Klaviyo", "Meta Ads", "Google Ads", "TikTok Ads", "Supabase"].map(name => (
          <span key={name} style={{ display: "inline-flex", alignItems: "center", gap: 5, background: theme.bg, padding: "3px 10px", borderRadius: 12, fontSize: 12, color: theme.textSec }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: theme.green }} />
            {name}
          </span>
        ))}
        <span style={{ marginLeft: "auto", fontSize: 11, color: theme.textMuted }}>7 / 7 sources live</span>
      </div>

      <div style={{ padding: "24px 32px" }}>
        {/* KPI Cards */}
        <div style={{ display: "flex", gap: 16, marginBottom: 24 }}>
          <KPICard label="Total Revenue / Day" value={`$${(latestKPI.revenue / 1000).toFixed(1)}K`} accent={theme.green} trend={14.1} sub="vs last month" />
          <KPICard label="Blended ROAS" value={`${latestKPI.roas}x`} accent={theme.blue} trend={0.3} sub="vs last month" />
          <KPICard label="Email Revenue / Day" value={`$${(latestKPI.emailRev / 1000).toFixed(1)}K`} accent={theme.purple} trend={28.5} sub="vs last month" />
          <KPICard label="Active Flows" value="5 / 26" accent={theme.cyan} sub="Top 5 ROI flows deployed" />
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 0, marginBottom: 24, borderBottom: `1px solid ${theme.border}` }}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                background: "none", border: "none", cursor: "pointer",
                padding: "12px 24px", fontSize: 14, fontWeight: 600,
                color: tab === t.id ? theme.cyan : theme.textMuted,
                borderBottom: tab === t.id ? `2px solid ${theme.cyan}` : "2px solid transparent",
                fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6,
                transition: "all 0.2s",
              }}
            >
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {tab === "live" && <SystemLive data={data} />}
        {tab === "state" && <CurrentState data={data} />}
        {tab === "phase1" && <Phase1 data={data} />}

        {/* Activity Feed */}
        <div style={{ marginTop: 32, background: theme.card, borderRadius: 12, padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: theme.text }}>AI Activity</div>
              <Pill color={theme.cyan}>Last 24h</Pill>
            </div>
            <div style={{ fontSize: 12, color: theme.textMuted }}>{data.activity.length} autonomous actions · 0 human-hours required</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {data.activity.map((a, i) => (
              <div key={i} style={{ display: "flex", gap: 16, padding: "12px 0", borderBottom: i < data.activity.length - 1 ? `1px solid ${theme.border}22` : "none" }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: a.status === "pending" ? theme.amber + "20" : theme.green + "15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                  {a.status === "pending" ? "⚠️" : "✓"}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: theme.text }}>{a.action}</div>
                    <div style={{ fontSize: 12, color: theme.textMuted }}>{a.time}</div>
                  </div>
                  <div style={{ fontSize: 13, color: theme.textSec, marginTop: 2 }}>{a.detail}</div>
                  <div style={{ fontSize: 11, color: theme.textMuted, marginTop: 4 }}>{a.agent}{a.status === "pending" && <span style={{ color: theme.amber, marginLeft: 8 }}>· Pending approval</span>}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Powered By */}
        <div style={{ textAlign: "center", padding: "24px 0 12px", fontSize: 11, color: theme.textMuted }}>
          Powered by <span style={{ color: theme.cyan, fontWeight: 600 }}>Maupan</span> · AI Marketing Intelligence
        </div>
      </div>
    </div>
  );
}
