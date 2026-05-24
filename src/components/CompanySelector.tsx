import React, { useState } from "react";
import { Building2, Plus, Sparkles, Check, RefreshCw } from "lucide-react";
import { Company } from "../types";

interface CompanySelectorProps {
  companies: Company[];
  activeCompanyId: string;
  onSelectCompany: (id: string) => void;
  onAddCompany: (company: { name: string; industry: string; keywords: string; defaultTone: string; color: string }) => Promise<void>;
}

export default function CompanySelector({
  companies,
  activeCompanyId,
  onSelectCompany,
  onAddCompany,
}: CompanySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [keywords, setKeywords] = useState("");
  const [defaultTone, setDefaultTone] = useState("Professional");
  const [color, setColor] = useState("#3b82f6");
  const [loading, setLoading] = useState(false);

  const activeCompany = companies.find((c) => c.id === activeCompanyId) || companies[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    try {
      await onAddCompany({ name, industry, keywords, defaultTone, color });
      setName("");
      setIndustry("");
      setKeywords("");
      setDefaultTone("Professional");
      setColor("#3b82f6");
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const colors = [
    { value: "#3b82f6", label: "Blue" },
    { value: "#10b981", label: "Emerald" },
    { value: "#8b5cf6", label: "Violet" },
    { value: "#f59e0b", label: "Amber" },
    { value: "#ec4899", label: "Pink" },
    { value: "#ef4444", label: "Coral" },
  ];

  return (
    <div className="relative z-40">
      {/* Trigger Button */}
      <button
        id="btn-company-trigger"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-4 py-2.5 bg-white border border-slate-200 rounded-xl shadow-xs hover:border-slate-300 transition-all text-left w-full min-w-[240px]"
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold"
          style={{ backgroundColor: activeCompany?.color || "#3b82f6" }}
        >
          {activeCompany?.logoText || "CO"}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-medium text-slate-400 tracking-wider uppercase font-mono">
            Active Workspace
          </p>
          <p className="text-sm font-semibold text-slate-800 truncate">
            {activeCompany?.name || "Select Workspace"}
          </p>
        </div>
        <div className="flex flex-col gap-0.5 text-slate-400">
          <span className="block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        </div>
      </button>

      {/* Popover Card */}
      {isOpen && (
        <div className="absolute top-full mt-2 left-0 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-4 animate-in fade-in slide-in-from-top-1 duration-200">
          {!showAddForm ? (
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-500">
                  Switch Workspace
                </span>
                <button
                  id="btn-show-add-workspace"
                  onClick={() => setShowAddForm(true)}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus size={14} /> New Company
                </button>
              </div>

              <div className="space-y-1 max-h-60 overflow-y-auto">
                {companies.map((company) => (
                  <button
                    id={`company-item-${company.id}`}
                    key={company.id}
                    onClick={() => {
                      onSelectCompany(company.id);
                      setIsOpen(false);
                    }}
                    className={`flex items-center gap-3 w-full p-2.5 rounded-xl text-left transition-all ${
                      company.id === activeCompanyId
                        ? "bg-slate-50 border border-slate-150"
                        : "hover:bg-slate-50/50 border border-transparent"
                    }`}
                  >
                    <div
                      className="w-7 h-7 rounded-md flex items-center justify-center text-white text-[10px] font-bold"
                      style={{ backgroundColor: company.color }}
                    >
                      {company.logoText}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">
                        {company.name}
                      </p>
                      <p className="text-xs text-slate-400 truncate">
                        {company.industry}
                      </p>
                    </div>
                    {company.id === activeCompanyId && (
                      <Check size={16} className="text-blue-600" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                <span className="text-xs font-bold text-slate-600">
                  Create Corporate Workspace
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  Cancel
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Company Legal Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Acme Solar Corp"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Industry / Sector
                </label>
                <input
                  type="text"
                  placeholder="e.g. Clean Energy Tech"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Branding Keywords (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Solar, Ecology, Clean Grid"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Brand Theme Tone
                </label>
                <select
                  value={defaultTone}
                  onChange={(e) => setDefaultTone(e.target.value)}
                  className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 bg-white text-slate-800"
                >
                  <option value="Professional">Professional & Trustworthy</option>
                  <option value="Engaging">High-energy & Engaging</option>
                  <option value="Bold & Technical">Bold & Technical</option>
                  <option value="Warm & Cozy">Warm & Inspirational</option>
                  <option value="Trendy & Snappy">Trendy & Snappy</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Accent Color
                </label>
                <div className="flex gap-1.5">
                  {colors.map((c) => (
                    <button
                      type="button"
                      key={c.value}
                      onClick={() => setColor(c.value)}
                      className="w-6 h-6 rounded-full border border-slate-100 relative cursor-pointer"
                      style={{ backgroundColor: c.value }}
                      title={c.label}
                    >
                      {color === c.value && (
                        <span className="absolute inset-0 flex items-center justify-center text-white text-[10px] font-bold">
                          ✓
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <RefreshCw className="animate-spin" size={12} />
                ) : (
                  <Sparkles size={12} />
                )}
                Initialize Workspace
              </button>
            </form>
          )}
        </div>
      )}

      {/* Backdrop for closing Popover */}
      {isOpen && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
