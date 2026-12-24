"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Database,
  ExternalLink,
  Loader2,
  Lock,
  Save,
  Shield,
  Sparkles,
  Trash2,
} from "lucide-react";
import { OCCASIONS, THEMES } from "@/lib/constants";
import type { AdminSurpriseItem, AiUsageLog, PlatformSettings, ThemeId } from "@/lib/types";
import { formatShortDate } from "@/lib/utils";
import { useToast } from "./Toast";

interface AdminOverviewData {
  configured: boolean;
  storageMode: "supabase" | "local";
  aiStatus: {
    configured: boolean;
    activeProvider: string | null;
    model: string | null;
  };
  stats: {
    totalSurprises: number;
    activeSurprises: number;
    expiredSurprises: number;
    totalViews: number;
    totalAiRequests: number;
    aiSuccessCount: number;
    aiErrorCount: number;
  };
  occasionBreakdown: Record<string, number>;
  aiByProvider: Record<string, number>;
  surprises: AdminSurpriseItem[];
  recentAiLogs: AiUsageLog[];
  settings: PlatformSettings;
}

export function AdminClient() {
  const { toast } = useToast();
  const [adminKey, setAdminKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [settingsDraft, setSettingsDraft] = useState<PlatformSettings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [filter, setFilter] = useState<"all" | "active" | "expired">("all");

  const fetchOverview = async (keyToUse: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/overview", {
        headers: { "x-admin-key": keyToUse.trim() },
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to unlock admin panel.");
        setData(null);
        return;
      }
      setData(json as AdminOverviewData);
      setSettingsDraft(json.settings as PlatformSettings);
    } catch {
      setError("Network error while connecting to admin API.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (slug: string) => {
    if (!window.confirm(`Permanently remove surprise "${slug}"?`)) return;
    try {
      const res = await fetch(`/api/admin/surprises/${encodeURIComponent(slug)}`, {
        method: "DELETE",
        headers: { "x-admin-key": adminKey.trim() },
      });
      if (!res.ok) throw new Error("Delete failed.");
      toast("Surprise removed by moderator.", "info");
      await fetchOverview(adminKey);
    } catch {
      toast("Could not delete surprise.", "error");
    }
  };

  const handleSaveSettings = async () => {
    if (!settingsDraft) return;
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminKey.trim(),
        },
        body: JSON.stringify({
          default_expiration_days: settingsDraft.default_expiration_days,
          disabled_themes: settingsDraft.disabled_themes,
          disabled_occasions: settingsDraft.disabled_occasions,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Save failed.");
      setSettingsDraft(json.settings);
      toast("Platform settings updated!", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not save settings.", "error");
    } finally {
      setSavingSettings(false);
    }
  };

  const toggleTheme = (id: ThemeId) => {
    if (!settingsDraft) return;
    const disabled = settingsDraft.disabled_themes.includes(id);
    setSettingsDraft({
      ...settingsDraft,
      disabled_themes: disabled
        ? settingsDraft.disabled_themes.filter((t) => t !== id)
        : [...settingsDraft.disabled_themes, id],
    });
  };

  const toggleOccasion = (id: string) => {
    if (!settingsDraft) return;
    const disabled = settingsDraft.disabled_occasions.includes(id);
    setSettingsDraft({
      ...settingsDraft,
      disabled_occasions: disabled
        ? settingsDraft.disabled_occasions.filter((o) => o !== id)
        : [...settingsDraft.disabled_occasions, id],
    });
  };

  if (!data) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="rounded-[2rem] bg-white/95 border border-rosewood-100 shadow-luxe p-7 sm:p-8 space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-rosewood-100 text-rosewood-700 flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-serif text-3xl font-bold text-rosewood-950">Admin Console</h1>
            <p className="text-sm text-rosewood-700/80 mt-1">
              Enter your server <code className="font-mono text-xs bg-rosewood-50 px-1.5 py-0.5 rounded">ADMIN_SECRET</code> to inspect usage, moderate content, and manage themes & occasions.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchOverview(adminKey);
            }}
            className="space-y-4"
          >
            <div className="relative">
              <Lock className="w-4 h-4 text-rosewood-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={adminKey}
                onChange={(e) => setAdminKey(e.target.value)}
                placeholder="Admin passphrase"
                required
                className="w-full rounded-2xl border border-rosewood-200 bg-white pl-10 pr-4 py-3 text-base sm:text-sm text-rosewood-950 outline-none focus:border-rosewood-500 focus:ring-2 focus:ring-rosewood-100"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-rosewood-600 to-rosewood-800 shadow-md disabled:opacity-60"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Unlock Admin Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredSurprises = data.surprises.filter((s) => {
    if (filter === "active") return s.is_active && !s.is_expired;
    if (filter === "expired") return s.is_expired || !s.is_active;
    return true;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] font-semibold text-rosewood-600">
            LOVEONE Moderation & Ops
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-rosewood-950">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold bg-white border border-rosewood-200 text-rosewood-900">
            <Database className="w-3.5 h-3.5 text-rosewood-600" />
            Storage: {data.storageMode === "supabase" ? "Supabase PostgreSQL" : "Local File Store"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold bg-white border border-rosewood-200 text-rosewood-900">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            AI:{" "}
            {data.aiStatus.configured
              ? `${data.aiStatus.activeProvider} (${data.aiStatus.model})`
              : "Not configured"}
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Surprises", value: data.stats.totalSurprises },
          { label: "Active Pages", value: data.stats.activeSurprises },
          { label: "Expired Pages", value: data.stats.expiredSurprises },
          { label: "AI Generations", value: data.stats.totalAiRequests },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-3xl bg-white/90 border border-rosewood-100 p-5 shadow-soft"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-rosewood-600">
              {stat.label}
            </p>
            <p className="font-serif text-3xl font-bold text-rosewood-950 mt-2">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Platform Settings */}
      {settingsDraft && (
        <div className="rounded-3xl bg-white/90 border border-rosewood-100 p-6 shadow-soft space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-rosewood-950">
                Platform Settings
              </h2>
              <p className="text-xs text-rosewood-700/80">
                Configure default expiration and toggle available themes or occasions.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveSettings}
              disabled={savingSettings}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white bg-rosewood-700 hover:bg-rosewood-800 disabled:opacity-60"
            >
              {savingSettings ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              Save Settings
            </button>
          </div>

          <div className="max-w-xs">
            <label className="block text-xs font-semibold text-rosewood-800 mb-1.5">
              Default Expiration (Days)
            </label>
            <input
              type="number"
              min={1}
              max={3650}
              value={settingsDraft.default_expiration_days}
              onChange={(e) =>
                setSettingsDraft({
                  ...settingsDraft,
                  default_expiration_days: Math.max(1, Number(e.target.value) || 90),
                })
              }
              className="w-full rounded-xl border border-rosewood-200 px-3.5 py-2 text-sm text-rosewood-950"
            />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-rosewood-800">Manage Themes (click to enable/disable)</p>
            <div className="flex flex-wrap gap-2">
              {THEMES.map((t) => {
                const disabled = settingsDraft.disabled_themes.includes(t.id);
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleTheme(t.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                      disabled
                        ? "bg-slate-100 border-slate-300 text-slate-500 line-through"
                        : "bg-rosewood-50 border-rosewood-200 text-rosewood-900"
                    }`}
                  >
                    {t.emoji} {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-rosewood-800">Manage Occasions</p>
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map((o) => {
                const disabled = settingsDraft.disabled_occasions.includes(o.id);
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => toggleOccasion(o.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                      disabled
                        ? "bg-slate-100 border-slate-300 text-slate-500 line-through"
                        : "bg-white border-rosewood-200 text-rosewood-900"
                    }`}
                  >
                    {o.emoji} {o.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Surprises Moderation Table */}
      <div className="rounded-3xl bg-white/90 border border-rosewood-100 p-6 shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold text-rosewood-950">
            Surprise Pages ({filteredSurprises.length})
          </h2>
          <div className="flex gap-1.5">
            {(["all", "active", "expired"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition ${
                  filter === f
                    ? "bg-rosewood-700 text-white"
                    : "bg-rosewood-50 text-rosewood-800 hover:bg-rosewood-100"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile stacked cards */}
        <div className="md:hidden space-y-3">
          {filteredSurprises.map((s) => (
            <div
              key={s.id}
              className="rounded-2xl border border-rosewood-100 bg-rosewood-50/35 p-4 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-serif text-base font-semibold text-rosewood-950 truncate">
                    {s.recipient_name}
                  </p>
                  <p className="text-xs text-rosewood-700/85">
                    {s.occasion} • {s.language}
                  </p>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    s.is_expired || !s.is_active
                      ? "bg-slate-100 text-slate-600"
                      : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {s.is_expired || !s.is_active ? "Expired" : "Active"}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-rosewood-100/80 text-[11px] text-rosewood-600">
                <span>
                  {s.view_count} views • {formatShortDate(s.created_at)}
                </span>
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/surprise/${s.public_slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-rosewood-200 text-rosewood-800 font-medium"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Open
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(s.public_slug)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-medium"
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredSurprises.length === 0 && (
            <p className="py-6 text-center text-xs text-rosewood-500">
              No surprises in this filter.
            </p>
          )}
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-rosewood-100 text-rosewood-600 uppercase tracking-wider">
              <tr>
                <th className="py-2.5 pr-4">Recipient</th>
                <th className="py-2.5 pr-4">Occasion</th>
                <th className="py-2.5 pr-4">Language</th>
                <th className="py-2.5 pr-4">Views</th>
                <th className="py-2.5 pr-4">Created</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rosewood-50">
              {filteredSurprises.map((s) => (
                <tr key={s.id} className="hover:bg-rosewood-50/40">
                  <td className="py-3 pr-4 font-semibold text-rosewood-950">{s.recipient_name}</td>
                  <td className="py-3 pr-4 text-rosewood-800">{s.occasion}</td>
                  <td className="py-3 pr-4 text-rosewood-700">{s.language}</td>
                  <td className="py-3 pr-4 text-rosewood-700">{s.view_count}</td>
                  <td className="py-3 pr-4 text-rosewood-700">{formatShortDate(s.created_at)}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        s.is_expired || !s.is_active
                          ? "bg-slate-100 text-slate-600"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {s.is_expired || !s.is_active ? "Expired" : "Active"}
                    </span>
                  </td>
                  <td className="py-3 text-right whitespace-nowrap space-x-1.5">
                    <Link
                      href={`/surprise/${s.public_slug}`}
                      target="_blank"
                      className="inline-flex items-center p-1.5 rounded-lg text-rosewood-700 hover:bg-rosewood-100"
                      aria-label="Open surprise"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(s.public_slug)}
                      className="inline-flex items-center p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                      aria-label="Delete surprise"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredSurprises.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-rosewood-500">
                    No surprises in this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent AI Usage Logs */}
      <div className="rounded-3xl bg-white/90 border border-rosewood-100 p-6 shadow-soft space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-rosewood-600" />
          <h2 className="font-serif text-2xl font-bold text-rosewood-950">
            Recent AI Generation Logs
          </h2>
        </div>
        <p className="text-xs text-rosewood-700/80">
          Success: {data.stats.aiSuccessCount} • Errors: {data.stats.aiErrorCount} • Private message contents are never logged here.
        </p>

        {/* Mobile stacked AI logs */}
        <div className="md:hidden space-y-2.5">
          {data.recentAiLogs.map((l) => (
            <div
              key={l.id}
              className="rounded-2xl border border-rosewood-100 bg-rosewood-50/30 p-3.5 text-xs space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-rosewood-950">{l.provider}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    l.success
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700"
                  }`}
                >
                  {l.success ? "OK" : "Error"}
                </span>
              </div>
              <p className="text-rosewood-800">
                {l.occasion} • {l.language} • {l.message_length}
              </p>
              <p className="text-[11px] text-rosewood-500">{formatShortDate(l.created_at)}</p>
            </div>
          ))}
          {data.recentAiLogs.length === 0 && (
            <p className="py-4 text-center text-xs text-rosewood-500">
              No AI generation calls recorded yet.
            </p>
          )}
        </div>

        {/* Desktop AI logs table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-rosewood-100 text-rosewood-600 uppercase tracking-wider">
              <tr>
                <th className="py-2 pr-4">Provider</th>
                <th className="py-2 pr-4">Occasion</th>
                <th className="py-2 pr-4">Language</th>
                <th className="py-2 pr-4">Length</th>
                <th className="py-2 pr-4">Result</th>
                <th className="py-2">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rosewood-50">
              {data.recentAiLogs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2.5 pr-4 font-mono">{l.provider}</td>
                  <td className="py-2.5 pr-4">{l.occasion}</td>
                  <td className="py-2.5 pr-4">{l.language}</td>
                  <td className="py-2.5 pr-4">{l.message_length}</td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        l.success
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {l.success ? "OK" : "Error"}
                    </span>
                  </td>
                  <td className="py-2.5 text-rosewood-600">{formatShortDate(l.created_at)}</td>
                </tr>
              ))}
              {data.recentAiLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-rosewood-500">
                    No AI generation calls recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
