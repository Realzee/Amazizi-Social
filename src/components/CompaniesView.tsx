import React, { useState } from "react";
import { Company, Account, Post } from "../types";
import { 
  Building2, 
  Plus, 
  Trash2, 
  Edit3, 
  Sparkles, 
  ShieldAlert, 
  Globe, 
  Layers, 
  Check, 
  X, 
  Tag, 
  Award,
  Calendar,
  Settings
} from "lucide-react";

interface CompaniesViewProps {
  companies: Company[];
  accounts: Account[];
  posts: Post[];
  activeCompanyId: string;
  onAddCompany: (companyPayload: { name: string; industry: string; keywords: string; defaultTone: string; color: string }) => Promise<void>;
  onUpdateCompany: (companyPayload: Partial<Company>) => Promise<void>;
  onDeleteCompany: (id: string) => Promise<void>;
  onSelectCompany: (id: string) => void;
}

export default function CompaniesView({
  companies,
  accounts,
  posts,
  activeCompanyId,
  onAddCompany,
  onUpdateCompany,
  onDeleteCompany,
  onSelectCompany,
}: CompaniesViewProps) {
  
  // Create state
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [keywords, setKeywords] = useState("");
  const [defaultTone, setDefaultTone] = useState("Professional");
  const [color, setColor] = useState("#2563eb"); // default active blue
  const [formError, setFormError] = useState<string | null>(null);

  // Edit states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editIndustry, setEditIndustry] = useState("");
  const [editKeywords, setEditKeywords] = useState("");
  const [editTone, setEditTone] = useState("");
  const [editColor, setEditColor] = useState("");

  const presetColors = [
    { name: "Bronze Terracotta", hex: "#c2410c" },
    { name: "Sovereign Blue", hex: "#1d4ed8" },
    { name: "Forest Guard", hex: "#15803d" },
    { name: "Violet Royal", hex: "#6d28d9" },
    { name: "Rose Gold", hex: "#be185d" },
    { name: "Deep Charcoal", hex: "#374151" },
    { name: "Golden Harvest", hex: "#b45309" },
    { name: "Caribbean Teal", hex: "#0f766e" },
  ];

  const handleCreateCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !industry.trim()) {
      setFormError("Both Workspace Title and Primary Industry Sector are required.");
      return;
    }

    try {
      await onAddCompany({
        name: name.trim(),
        industry: industry.trim(),
        keywords: keywords.trim(),
        defaultTone,
        color,
      });
      // reset forms
      setName("");
      setIndustry("");
      setKeywords("");
      setDefaultTone("Professional");
      setColor("#2563eb");
      setShowAddForm(false);
      setFormError(null);
    } catch (err) {
      console.error(err);
      setFormError("Could not provision workspace.");
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!editName.trim() || !editIndustry.trim()) return;
    try {
      await onUpdateCompany({
        id,
        name: editName.trim(),
        industry: editIndustry.trim(),
        keywords: editKeywords.trim(),
        defaultTone: editTone,
        color: editColor
      });
      setEditingId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const startEditing = (co: Company) => {
    setEditingId(co.id);
    setEditName(co.name);
    setEditIndustry(co.industry);
    setEditKeywords(co.keywords || "");
    setEditTone(co.defaultTone);
    setEditColor(co.color);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Master Corporate Workspace Anchor Card */}
      <div className="bg-gradient-to-br from-stone-900 via-stone-950 to-amber-955 p-6 md:p-8 rounded-3xl text-white border border-stone-800 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-15 translate-x-1/4 translate-y-1/4 pointer-events-none">
          <Building2 size={320} className="text-stone-100" />
        </div>
        
        <div className="max-w-3xl space-y-3 z-10 relative">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] uppercase font-mono font-bold px-3 py-1 rounded-full">
            <Award size={12} /> Master Tenant Sovereign Panel
          </div>
          
          <h2 className="text-xl md:text-2xl font-extrabold tracking-tight font-sans">
            Sovereign Tenant Portfolio Controller
          </h2>
          
          <p className="text-xs md:text-sm text-stone-300 leading-relaxed font-sans font-light">
            You are operating under the administrative umbrella of <strong className="font-semibold text-white">Amazizi Services</strong>. 
            Configure high-performing corporate subsidiaries, coordinate distribution scopes, assign voice models, and enforce strict client separation while maintaining visual cohesion across the automated scheduling suite.
          </p>
          
          <div className="flex flex-wrap gap-4 pt-4 text-xs font-mono text-stone-400">
            <div className="flex items-center gap-2 bg-stone-900/60 p-2.5 rounded-xl border border-stone-800">
              <span className="text-stone-500">Parent Tenant ID:</span>
              <span className="text-amber-400 font-bold">co_1 (Amazizi)</span>
            </div>
            <div className="flex items-center gap-2 bg-stone-900/60 p-2.5 rounded-xl border border-stone-800">
              <span className="text-stone-500">Subsidiaries Tracked:</span>
              <span className="text-white font-bold">{companies.length - 1} Registered</span>
            </div>
            <div className="flex items-center gap-2 bg-stone-900/60 p-2.5 rounded-xl border border-stone-800">
              <span className="text-stone-500">Security Encrypted API Routing:</span>
              <span className="text-emerald-400 font-bold">AES-256</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid containing Company list and Quick Add Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Companies Roster column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wider font-mono">
              Registrar Index
            </h3>
            <span className="text-[11px] text-stone-400 font-medium">Click to select active workspace context</span>
          </div>

          <div className="space-y-3">
            {companies.map((co) => {
              const isMainCompany = co.id === "co_1";
              const isSelected = co.id === activeCompanyId;
              const isEditing = editingId === co.id;

              // Calculate connected channels for this company
              const companyAccounts = accounts.filter(a => a.companyId === co.id);
              const activeCount = companyAccounts.filter(a => a.connected).length;
              
              // Calculate scheduled campaigns for this company
              const companyPosts = posts.filter(p => p.companyId === co.id);
              const scheduledCount = companyPosts.filter(p => p.status === "scheduled").length;

              return (
                <div 
                  key={co.id}
                  className={`border rounded-2xl p-5 transition-all bg-white relative ${
                    isSelected 
                      ? "ring-2 ring-amber-500/20 border-stone-400 hover:border-stone-400" 
                      : "border-stone-200 hover:border-stone-300"
                  }`}
                >
                  <div className="absolute top-4 right-4 flex gap-1 items-center">
                    {/* Primary badge */}
                    {isMainCompany && (
                      <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[9px] font-mono px-2 py-0.5 rounded font-extrabold uppercase">
                        Master Tenant
                      </span>
                    )}
                    
                    {/* Active routing indicator */}
                    {isSelected && (
                      <span className="bg-stone-900 text-stone-100 text-[9px] font-mono px-2 py-0.5 rounded font-bold uppercase flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-emerald-400 animate-ping" />
                        Selected
                      </span>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-4 pt-1">
                      <div className="flex justify-between items-center border-b border-stone-100 pb-2">
                        <h4 className="text-xs font-bold text-stone-900">Update Subsidiary Registration Key</h4>
                        <button 
                          onClick={() => setEditingId(null)}
                          className="text-stone-400 hover:text-stone-700 p-1"
                        >
                          <X size={14} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="space-y-1">
                          <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase">Legal Entity Name</label>
                          <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="w-full text-xs px-2.5 py-1.5 border border-stone-200 rounded-lg text-stone-850 bg-stone-50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase">Socio-Economic Industry</label>
                          <input
                            type="text"
                            value={editIndustry}
                            onChange={(e) => setEditIndustry(e.target.value)}
                            className="w-full text-xs px-2.5 py-1.5 border border-stone-200 rounded-lg text-stone-850 bg-stone-50"
                          />
                        </div>
                        <div className="space-y-1 md:col-span-2">
                          <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase">Primary Focus Keywords (comma-separated)</label>
                          <input
                            type="text"
                            value={editKeywords}
                            onChange={(e) => setEditKeywords(e.target.value)}
                            className="w-full text-xs px-2.5 py-1.5 border border-stone-200 rounded-lg text-stone-850 bg-stone-50"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase">Voice Tone Strategy</label>
                          <select
                            value={editTone}
                            onChange={(e) => setEditTone(e.target.value)}
                            className="w-full text-xs px-2 px-1.5 py-1.5 border border-stone-200 rounded-lg text-stone-850 bg-stone-50"
                          >
                            <option value="Professional">Professional (Sophisticated, enterprise-grade)</option>
                            <option value="Elite & Professional">Elite & Professional (Corporate advising, legacy)</option>
                            <option value="Pioneering & Bold">Pioneering & Bold (Innovative growth, tech-led)</option>
                            <option value="Eco-Conscious & Warm">Eco-Conscious & Warm (Organic, green focus)</option>
                            <option value="Disruptive & Witty">Disruptive & Witty (Bold marketing, humor)</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase">Theme Color Identifier</label>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {presetColors.map((pc) => (
                              <button
                                key={pc.hex}
                                type="button"
                                onClick={() => setEditColor(pc.hex)}
                                className={`w-5 h-5 rounded-full border cursor-pointer relative transition-all ${
                                  editColor === pc.hex ? "ring-2 ring-stone-900 border-white scale-110" : "border-stone-200 opacity-80"
                                }`}
                                style={{ backgroundColor: pc.hex }}
                                title={pc.name}
                              />
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 text-xs font-bold text-stone-600 bg-white border border-stone-200 rounded-xl hover:bg-stone-50"
                        >
                          Discard
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(co.id)}
                          className="px-3 py-1.5 text-xs font-bold text-white bg-stone-900 rounded-xl hover:bg-stone-800"
                        >
                          Apply Customization
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex gap-3 items-start cursor-pointer" onClick={() => onSelectCompany(co.id)}>
                        <div 
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shadow-xs shrink-0 transition-transform"
                          style={{ backgroundColor: co.color }}
                        >
                          {co.logoText || (co.name ? co.name.slice(0, 2).toUpperCase() : "CO")}
                        </div>

                        <div>
                          <h4 className="text-sm font-extrabold text-stone-900 group-hover:underline">
                            {co.name}
                          </h4>
                          <p className="text-[11px] text-stone-500 mt-0.5 font-medium">
                            {co.industry}
                          </p>
                        </div>
                      </div>

                      {/* Display Keywords Tag Strip */}
                      {co.keywords && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {co.keywords.split(",").map((k, i) => (
                            <span 
                              key={i} 
                              className="bg-stone-50 text-stone-500 text-[9px] font-mono px-2 py-0.5 rounded border border-stone-100"
                            >
                              #{k.trim()}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Interconnected System Counts */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 pt-3 mt-3 border-t border-stone-100 text-xs font-medium">
                        
                        <div>
                          <p className="text-[10px] text-stone-400 font-mono">Platform Channels</p>
                          <p className="text-stone-800 font-semibold mt-0.5">
                            💼 {companyAccounts.length} Connected ({activeCount} enabled)
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-stone-400 font-mono">Publisher Buffer</p>
                          <p className="text-stone-800 font-semibold mt-0.5 flex items-center gap-1.5">
                            📅 {companyPosts.length} Campaigns ({scheduledCount} queues)
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-stone-400 font-mono">Default Prompt Voice</p>
                          <p className="text-amber-700 font-bold mt-0.5 italic">
                            🎭 {co.defaultTone}
                          </p>
                        </div>

                      </div>

                      {/* Action Triggers */}
                      <div className="flex items-center justify-between pt-3 border-t border-stone-100 text-xs">
                        <button
                          onClick={() => onSelectCompany(co.id)}
                          className={`text-xs font-bold transition-colors cursor-pointer ${
                            isSelected ? "text-stone-900 font-extrabold" : "text-stone-400 hover:text-stone-700"
                          }`}
                        >
                          {isSelected ? "✓ Actively Controlling This Target" : "→ Switch Workspace Context"}
                        </button>

                        <div className="flex gap-2">
                          <button
                            id={`btn-edit-company-${co.id}`}
                            onClick={() => startEditing(co)}
                            className="bg-stone-50 hover:bg-stone-100 text-stone-600 p-1.5 rounded-lg border border-stone-150 transition-colors cursor-pointer"
                            title="Edit Corporate Preferences"
                          >
                            <Edit3 size={12} />
                          </button>

                          {!isMainCompany && (
                            <button
                              id={`btn-delete-company-${co.id}`}
                              onClick={() => {
                                if (confirm(`Decommission all corporate infrastructure profiles, accounts, and automated scheduled release logs for company: ${co.name}? This action cannot be reverted.`)) {
                                  onDeleteCompany(co.id);
                                }
                              }}
                              className="bg-red-50 hover:bg-red-100 text-red-650 p-1.5 rounded-lg border border-red-150 transition-colors cursor-pointer"
                              title="Delete Subsidiary Space"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              );
            })}
          </div>
        </div>

        {/* Roster addition form */}
        <div className="space-y-4">
          <div className="bg-white border border-stone-200 p-5 rounded-2xl shadow-xs space-y-4">
            <div className="border-b border-stone-100 pb-3">
              <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider font-mono">
                Subsidiary Provisioner
              </h3>
              <p className="text-[10px] text-stone-400 mt-0.5">Register custom portfolio assets securely</p>
            </div>

            {formError && (
              <div className="p-3 bg-red-50 border border-red-150 rounded-xl text-[11px] text-red-800 font-medium leading-tight">
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handleCreateCompany} className="space-y-4 text-xs font-semibold">
              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-stone-400">LES / BRAND TITLE</label>
                <input
                  type="text"
                  placeholder="e.g. Amazizi Transport Holdings"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl focus:outline-none focus:border-amber-500 bg-stone-50/60 text-stone-800 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-stone-400">CORPORATE BLUEPRINT SECTOR</label>
                <input
                  type="text"
                  placeholder="e.g. Maritime Logistics & Capex"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl focus:outline-none focus:border-amber-500 bg-stone-50/60 text-stone-800 font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-stone-400">AI PROMPTING METADATA KEYWORDS</label>
                <input
                  type="text"
                  placeholder="e.g. Bulk Carrier, Trade corridors, Hubs"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl focus:outline-none focus:border-amber-500 bg-stone-50/60 text-stone-800 font-medium"
                />
                <p className="text-[9px] text-stone-400 font-light leading-tight">Enriches automatic synthesis for custom campaign prompts</p>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-stone-400">DEFAULT AI TONE VOCALIZATION</label>
                <select
                  value={defaultTone}
                  onChange={(e) => setDefaultTone(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl bg-stone-50 text-stone-800 focus:outline-none focus:border-amber-500"
                >
                  <option value="Professional">Professional (Sophisticated, enterprise-grade)</option>
                  <option value="Elite & Professional">Elite & Professional (Corporate advising, legacy)</option>
                  <option value="Pioneering & Bold">Pioneering & Bold (Innovative growth, tech-led)</option>
                  <option value="Eco-Conscious & Warm">Eco-Conscious & Warm (Organic, green focus)</option>
                  <option value="Disruptive & Witty">Disruptive & Witty (Bold marketing, humor)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-mono text-stone-400">PORTFOLIO THEME COLOR CODE</label>
                <div className="flex flex-wrap gap-2 pt-1">
                  {presetColors.map((pc) => (
                    <button
                      key={pc.hex}
                      type="button"
                      onClick={() => setColor(pc.hex)}
                      className={`w-6 h-6 rounded-full border cursor-pointer relative transition-all ${
                        color === pc.hex ? "ring-2 ring-stone-900 border-white scale-110" : "border-stone-150 opacity-80"
                      }`}
                      style={{ backgroundColor: pc.hex }}
                      title={pc.name}
                    />
                  ))}
                </div>
              </div>

              <button
                id="btn-submit-new-enterprise-partner"
                type="submit"
                className="w-full text-white font-bold py-2.5 rounded-xl transition-all cursor-pointer shadow-xs text-xs flex items-center justify-center gap-2 mt-4 hover:brightness-110 active:scale-98"
                style={{ backgroundColor: presetColors[0].hex }} // Defaults to Bronze Terracotta for Amazizi
              >
                <Plus size={14} />
                <span>Instantiate Subsidiary Workspace</span>
              </button>

            </form>
          </div>

          {/* Secure Access Guard advisory and notes */}
          <div className="bg-white border border-stone-200 p-5 rounded-2xl flex flex-col gap-3 font-medium text-stone-600 text-xs">
            <span className="flex items-center gap-1.5 text-amber-600 font-extrabold font-mono text-[10px] uppercase">
              <ShieldAlert size={14} className="text-amber-600" /> Administrative Protections
            </span>
            <p className="text-[11px] leading-relaxed text-stone-500">
              When a secondary company is provisioned, the scheduler automatically instantiates a complete set of sandbox target credentials with partial initial followers to ease testing immediately.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
