import React, { useState } from "react";
import { Company, Account } from "../types";
import { 
  Link2, 
  Link2Off, 
  Plus, 
  Wifi, 
  Check, 
  Sparkles, 
  TrendingUp, 
  Info, 
  Building2, 
  Trash2, 
  Edit3, 
  Sliders, 
  X, 
  ShieldCheck,
  Radio,
  ExternalLink
} from "lucide-react";

interface AccountsViewProps {
  activeCompany: Company;
  companies: Company[];
  accounts: Account[];
  onToggleAccount: (id: string) => Promise<void>;
  onAddAccount: (accountPayload: { 
    companyId: string; 
    platform: string; 
    handle: string; 
    followers: number; 
    connected: boolean; 
  }) => Promise<void>;
  onUpdateAccount: (accountPayload: Partial<Account>) => Promise<void>;
  onDeleteAccount: (id: string) => Promise<void>;
}

export default function AccountsView({
  activeCompany,
  companies,
  accounts,
  onToggleAccount,
  onAddAccount,
  onUpdateAccount,
  onDeleteAccount,
}: AccountsViewProps) {
  // Selected company filter: "all" or specific companyId
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>("all");
  
  // Interactive handle creation form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCompanyId, setNewCompanyId] = useState(activeCompany.id);
  const [newPlatform, setNewPlatform] = useState("twitter");
  const [newHandle, setNewHandle] = useState("");
  const [newFollowers, setNewFollowers] = useState("12000");
  const [newConnected, setNewConnected] = useState(true);

  // Editing account state
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [editHandle, setEditHandle] = useState("");
  const [editFollowers, setEditFollowers] = useState("");

  const [formError, setFormError] = useState<string | null>(null);

  // Platform definitions helper
  const platformsMetadata: Record<string, { label: string; icon: string; desc: string; defaultPlaceholder: string }> = {
    twitter: { label: "Twitter / X", icon: "🐦", desc: "Short-form, real-time corporate updates", defaultPlaceholder: "@AmaziziAdvisory" },
    linkedin: { label: "LinkedIn Enterprise", icon: "💼", desc: "Thought-leadership and heavy industry briefs", defaultPlaceholder: "in/AmaziziServices" },
    facebook: { label: "Facebook Page", icon: "📘", desc: "Continuous regional community engagement", defaultPlaceholder: "AmaziziGlobal" },
    instagram: { label: "Instagram Visuals", icon: "📸", desc: "Logistics photo highlights & visual banners", defaultPlaceholder: "@amazizi_services" },
  };

  // Filter accounts
  const displayedAccounts = selectedCompanyId === "all" 
    ? accounts 
    : accounts.filter(acc => acc.companyId === selectedCompanyId);

  // Trigger registration
  const handleCreateAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHandle.trim()) {
      setFormError("Platform Handle name is required.");
      return;
    }

    const cleanedHandle = newHandle.trim().startsWith("@") || newHandle.trim().startsWith("in/")
      ? newHandle.trim()
      : newPlatform === "twitter" || newPlatform === "instagram" 
        ? `@${newHandle.trim()}` 
        : newHandle.trim();

    try {
      await onAddAccount({
        companyId: newCompanyId,
        platform: newPlatform,
        handle: cleanedHandle,
        followers: Number(newFollowers) || 0,
        connected: newConnected
      });
      // reset
      setNewHandle("");
      setNewFollowers("12000");
      setNewConnected(true);
      setShowAddForm(false);
      setFormError(null);
    } catch (err) {
      console.error(err);
      setFormError("Could not connect social account.");
    }
  };

  // Trigger inline save
  const handleSaveInlineEdit = async (id: string) => {
    if (!editHandle.trim()) return;
    try {
      await onUpdateAccount({
        id,
        handle: editHandle.trim(),
        followers: Number(editFollowers) || 0
      });
      setEditingAccountId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const startEditing = (acc: Account) => {
    setEditingAccountId(acc.id);
    setEditHandle(acc.handle);
    setEditFollowers(String(acc.followers));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* SaaS Multi-Tenant Control Panel Header Strip */}
      <div className="bg-stone-900 text-stone-100 p-6 rounded-3xl border border-stone-800 shadow-xl flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-10 translate-x-12 -translate-y-12 shrink-0 pointer-events-none">
          <Sliders size={280} className="text-stone-300" />
        </div>
        
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-2">
            <span className="bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-mono font-bold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
              <Radio size={10} className="animate-pulse" /> Multi-Workspace API
            </span>
            <span className="text-[10px] text-stone-400 font-mono">Sync Uptime: 99.999%</span>
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight">Social Page Controller</h3>
          <p className="text-xs text-stone-400 max-w-2xl leading-relaxed">
            Configure, re-route, and balance social media credentials for multiple companies registered on your tenant roster.
            Active scheduling pipelines instantly utilize corresponding active channels when distributing campaign releases.
          </p>
        </div>

        <button
          id="btn-trigger-register-channel"
          onClick={() => {
            setShowAddForm(!showAddForm);
            setFormError(null);
          }}
          className="bg-amber-600 hover:bg-amber-700 text-stone-950 font-bold py-2.5 px-4 rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-amber-950/20 shrink-0 z-10 active:scale-95 text-white"
        >
          {showAddForm ? <X size={14} /> : <Plus size={14} />}
          <span>{showAddForm ? "Close Registrar" : "Register Social Channel"}</span>
        </button>
      </div>

      {/* Register Channel Drawer / Inline Form */}
      {showAddForm && (
        <form 
          onSubmit={handleCreateAccountSubmit}
          className="bg-white border-2 border-amber-500/20 rounded-2xl p-6 shadow-sm space-y-4 animate-in slide-in-from-top-4 duration-300"
        >
          <div className="flex justify-between items-center border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
              <h4 className="text-sm font-bold text-stone-900">Configure Platform Authorization Interface</h4>
            </div>
            <p className="text-[10px] text-stone-400 font-mono">Secure OAuth Integration Mock</p>
          </div>

          {formError && (
            <div className="p-3 bg-red-50 border border-red-150 rounded-xl text-[11px] text-red-800 font-medium">
              ⚠️ {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            
            {/* Choose target company */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase">Target Workspace</label>
              <select
                value={newCompanyId}
                onChange={(e) => setNewCompanyId(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-stone-200 rounded-xl bg-stone-50 text-stone-800 focus:outline-none focus:border-amber-500"
              >
                {companies.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Choose Platform */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase">Platform Network</label>
              <select
                value={newPlatform}
                onChange={(e) => setNewPlatform(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-stone-200 rounded-xl bg-stone-50 text-stone-800 focus:outline-none focus:border-amber-500"
              >
                <option value="twitter">🐦 Twitter / X</option>
                <option value="linkedin">💼 LinkedIn Enterprise</option>
                <option value="facebook">📘 Facebook Page</option>
                <option value="instagram">📸 Instagram Visuals</option>
              </select>
            </div>

            {/* Handle Name */}
            <div className="space-y-1 md:col-span-1 lg:col-span-2">
              <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase">Channel Handle / URL ID</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder={platformsMetadata[newPlatform]?.defaultPlaceholder || "@handle"}
                  value={newHandle}
                  onChange={(e) => setNewHandle(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-stone-200 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Starting Followers */}
            <div className="space-y-1">
              <label className="block text-[10px] font-mono font-bold text-stone-500 uppercase">Est. Followers / Likes</label>
              <input
                type="number"
                value={newFollowers}
                onChange={(e) => setNewFollowers(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-stone-200 rounded-xl text-stone-800 focus:outline-none focus:border-amber-500"
              />
            </div>

          </div>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pt-2 bg-stone-50 p-3 rounded-xl border border-stone-100">
            <div className="flex items-center gap-2">
              <input
                id="checkbox-new-connected"
                type="checkbox"
                checked={newConnected}
                onChange={(e) => setNewConnected(e.target.checked)}
                className="rounded border-stone-300 text-amber-600 focus:ring-amber-500 w-4 h-4 cursor-pointer"
              />
              <label htmlFor="checkbox-new-connected" className="text-xs font-semibold text-stone-700 cursor-pointer">
                Authorize and instantly enable live API scheduling queue
              </label>
            </div>

            <button
              id="btn-submit-new-page"
              type="submit"
              className="bg-stone-900 hover:bg-stone-800 text-white font-bold py-2 px-4 rounded-xl text-xs transition-all cursor-pointer shadow-sm w-full sm:w-auto"
            >
              Confirm Authorization
            </button>
          </div>
        </form>
      )}

      {/* Workspace Selector Segment Controls */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-stone-200/60">
        <span className="text-xs font-bold text-stone-400 uppercase font-mono tracking-wider shrink-0 mr-2">
          Workspace Scope:
        </span>
        <button
          id="btn-filter-all-companies"
          onClick={() => setSelectedCompanyId("all")}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 ${
            selectedCompanyId === "all"
              ? "bg-stone-900 text-white"
              : "bg-white border border-stone-200 text-stone-600 hover:text-stone-900 hover:border-stone-300"
          }`}
        >
          <span>🌐 Show All Companies ({accounts.length})</span>
        </button>

        {companies.map((co) => {
          const isSelected = selectedCompanyId === co.id;
          const companyChannelCount = accounts.filter(a => a.companyId === co.id).length;
          
          return (
            <button
              id={`btn-filter-company-${co.id}`}
              key={co.id}
              onClick={() => setSelectedCompanyId(co.id)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex items-center gap-2"
              style={{
                backgroundColor: isSelected ? co.color : '#ffffff',
                color: isSelected ? '#ffffff' : '#4b5563',
                border: isSelected ? 'none' : '1px solid #e5e7eb'
              }}
            >
              <div 
                className="w-1.5 h-1.5 rounded-full" 
                style={{ backgroundColor: isSelected ? '#ffffff' : co.color }}
              />
              <span>{co.name} ({companyChannelCount})</span>
            </button>
          );
        })}
      </div>

      {/* Pages Cards Grid */}
      {displayedAccounts.length === 0 ? (
        <div className="py-16 text-center bg-white border border-stone-150 rounded-2xl space-y-3">
          <p className="text-4xl">🪹</p>
          <div className="space-y-1">
            <h4 className="text-stone-800 font-bold text-sm">No Accounts Configured</h4>
            <p className="text-xs text-stone-400 max-w-sm mx-auto">
              There are no registered pages in this view's selected company filter. Click "Register Social Channel" above to quickly bind handles.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedAccounts.map((acc) => {
            const co = companies.find((c) => c.id === acc.companyId);
            const isConnected = acc.connected;
            const platformConfig = platformsMetadata[acc.platform] || {
              label: acc.platform,
              icon: "📱",
              desc: "Generic API Integration Feed"
            };

            const isEditing = editingAccountId === acc.id;

            return (
              <div 
                key={acc.id}
                className={`bg-white border rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:shadow-xs transition-all relative ${
                  isConnected ? "border-stone-250" : "border-stone-200/60 bg-stone-50/20"
                }`}
              >
                {/* Header Profile Info inside company scope */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-xl bg-stone-50 border border-stone-100 flex items-center justify-center text-xl shrink-0">
                      {platformConfig.icon}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-stone-900 uppercase tracking-tight">
                          {platformConfig.label}
                        </span>
                        
                        {/* Company Badge Identifier */}
                        {co && (
                          <span 
                            className="text-[9px] font-bold px-2 py-0.2 rounded-full text-white"
                            style={{ backgroundColor: co.color }}
                          >
                            {co.name}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-400 mt-0.5 leading-tight">{platformConfig.desc}</p>
                    </div>

                    {/* Delete Option */}
                    <button
                      id={`btn-delete-account-${acc.id}`}
                      onClick={() => {
                        if (confirm(`Decommission all scheduling configurations for key platform page ${acc.handle}?`)) {
                          onDeleteAccount(acc.id);
                        }
                      }}
                      className="text-stone-300 hover:text-red-500 p-1 rounded-lg hover:bg-red-50 transition-colors cursor-pointer shrink-0"
                      title="Decommission API Access"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  {/* Editing handle / stat card */}
                  <div className="mt-4 pt-3 border-t border-stone-100 space-y-3">
                    {isEditing ? (
                      <div className="bg-stone-50 p-3 rounded-xl space-y-3 border border-stone-150">
                        <div className="space-y-1">
                          <label className="block text-[8px] font-mono text-stone-500 uppercase">Target Page Handle</label>
                          <input
                            type="text"
                            value={editHandle}
                            onChange={(e) => setEditHandle(e.target.value)}
                            className="w-full text-xs px-2.5 py-1.5 border border-stone-200 rounded-lg text-stone-800 bg-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[8px] font-mono text-stone-500 uppercase">Interactive Followers Count</label>
                          <input
                            type="number"
                            value={editFollowers}
                            onChange={(e) => setEditFollowers(e.target.value)}
                            className="w-full text-xs px-2.5 py-1.5 border border-stone-200 rounded-lg text-stone-800 bg-white"
                          />
                        </div>
                        <div className="flex gap-2 justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingAccountId(null)}
                            className="px-2.5 py-1 rounded bg-white border border-stone-200 text-[10px] font-bold text-stone-600 hover:bg-stone-50"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveInlineEdit(acc.id)}
                            className="px-2.5 py-1 rounded bg-stone-900 text-white text-[10px] font-bold hover:bg-stone-800"
                          >
                            Save Updates
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-xs">
                        <div>
                          <p className="text-[10px] text-stone-400 font-mono">Synced Target Handle</p>
                          <div className="flex items-center gap-1.5 group">
                            <p className="font-bold text-stone-750 font-sans truncate max-w-[140px]">
                              {acc.handle}
                            </p>
                            <button 
                              onClick={() => startEditing(acc)}
                              className="text-stone-300 hover:text-stone-700 opacity-0 group-hover:opacity-100 transition-opacity p-0.5"
                              title="Edit Credentials"
                            >
                              <Edit3 size={11} />
                            </button>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="text-[10px] text-stone-400 font-mono">Current Audience</p>
                          <div className="flex items-center gap-1 justify-end group">
                            <p className="font-extrabold text-stone-900">
                              📈 {isConnected ? acc.followers.toLocaleString() : "Disconnected"}
                            </p>
                            <button
                              onClick={() => startEditing(acc)}
                              className="text-stone-300 hover:text-stone-700 opacity-0 group-hover:opacity-100 transition-opacity p-0.5"
                            >
                              <Edit3 size={11} />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Switch Toggle */}
                <div className="flex items-center justify-between gap-2 pt-2">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-500" : "bg-stone-300 animate-pulse"}`} />
                    <span className="text-[10px] font-mono uppercase text-stone-500 font-semibold">
                      {isConnected ? "Live API: OK" : "API Sandbox Offline"}
                    </span>
                  </div>

                  <button
                    id={`btn-toggle-connection-${acc.id}`}
                    onClick={() => onToggleAccount(acc.id)}
                    className={`py-1.5 px-3 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-all ${
                      isConnected 
                        ? "bg-stone-100 text-stone-600 hover:bg-stone-200" 
                        : "bg-stone-900 text-white hover:bg-stone-800 shadow-xs"
                    }`}
                  >
                    {isConnected ? (
                      <>
                        <Link2Off size={12} />
                        <span>Disconnect</span>
                      </>
                    ) : (
                      <>
                        <Link2 size={12} />
                        <span>Authorize Link</span>
                      </>
                    )}
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* Advisory Note */}
      <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl flex gap-3 text-xs text-amber-900">
        <ShieldCheck size={18} className="text-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Multi-Workspace & Tenant Integrity Protection</p>
          <p className="mt-0.5 opacity-90 leading-relaxed font-sans">
            Amazizi Services operates strict credentials namespaces. Moving accounts under separate companies guarantees total tenant safety. The automated publisher schedules only route data to corresponding active channels when a campaign release triggers.
          </p>
        </div>
      </div>

    </div>
  );
}
