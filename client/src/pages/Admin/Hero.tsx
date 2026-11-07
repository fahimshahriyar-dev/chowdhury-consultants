import React, { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout";
import { apiRequest } from "../../utils/api";
import {
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Type,
  FileText,
  Eye,
  Tag,
} from "lucide-react";

const Hero: React.FC = () => {
  const [badge, setBadge] = useState("");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchHero();
  }, []);

  const fetchHero = async () => {
    try {
      setLoading(true);
      const res = await apiRequest("/hero");
      setBadge(res.badge || "");
      setTitle(res.title || "");
      setSubtitle(res.subtitle || "");
    } catch (err: any) {
      setError("Failed to fetch Hero content.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      setSaving(true);
      const res = await apiRequest("/hero", {
        method: "PUT",
        body: JSON.stringify({ badge, title, subtitle }),
      });
      setMessage("Hero badge, title and subtitle updated successfully!");
      setBadge(res.badge);
      setTitle(res.title);
      setSubtitle(res.subtitle);
    } catch (err: any) {
      setError(err.message || "Failed to update Hero content.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Hero Section"
      subtitle="Customize the main headline and introduction displayed on the homepage"
    >
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          {message && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex items-center gap-3 text-blue-700 text-sm">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-700 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-white border border-zinc-200/80 rounded-3xl p-6 sm:p-8 shadow-xs">
            <div className="flex items-center gap-3 pb-5 border-b border-zinc-100">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-zinc-900">
                  Headline Content
                </h3>
                <p className="text-xs text-zinc-500">
                  Changes made here immediately synchronize with the live homepage
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-6">
              {/* Badge */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-zinc-400" />
                  <span>Hero Badge</span>
                </label>
                <input
                  type="text"
                  required
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="Since 2001"
                  className="w-full p-3.5 bg-zinc-50/60 border border-zinc-200 rounded-xl text-sm text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-blue-600 focus:bg-white"
                />
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2 flex items-center gap-2">
                  <Type className="w-4 h-4 text-zinc-400" />
                  <span>Hero Title</span>
                </label>
                <textarea
                  rows={2}
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Trusted Tax, VAT & Corporate Advisory for Businesses in Bangladesh"
                  className="w-full p-3.5 bg-zinc-50/60 border border-zinc-200 rounded-xl text-sm text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-blue-600 focus:bg-white resize-none"
                />
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-zinc-400" />
                  <span>Hero Subtitle</span>
                </label>
                <textarea
                  rows={4}
                  required
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Tax, VAT, RJSC and BIDA services for multinationals..."
                  className="w-full p-3.5 bg-zinc-50/60 border border-zinc-200 rounded-xl text-sm text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-blue-600 focus:bg-white resize-none leading-relaxed"
                />
              </div>

              {/* Live Preview Card */}
              <div className="p-5 bg-zinc-50 rounded-2xl border border-zinc-200/80">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 mb-2 rounded-full bg-white/70 border border-zinc-200 text-[11px] font-semibold text-zinc-700">
                  <Sparkles className="w-3 h-3 text-blue-600" />
                  {badge || "Hero Badge Preview"}
                </span>
                <h2 className="text-lg font-bold text-zinc-900 leading-snug">
                  {title || "Hero Title Preview"}
                </h2>
                <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                  {subtitle || "Hero Subtitle Preview"}
                </p>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-sm shadow-blue-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Save Hero Changes</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default Hero;
