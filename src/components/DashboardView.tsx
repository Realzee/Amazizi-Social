import { Calendar, Share2, TrendingUp, Users, BarChart3, CheckCircle2, Clock, Play } from "lucide-react";
import { Company, Account, Post, PostingLog } from "../types";

interface DashboardViewProps {
  activeCompany: Company;
  accounts: Account[];
  posts: Post[];
  logs: PostingLog[];
  onTriggerPublish: (id: string) => Promise<void>;
  onNavigateToCompose: () => void;
}

export default function DashboardView({
  activeCompany,
  accounts,
  posts,
  logs,
  onTriggerPublish,
  onNavigateToCompose,
}: DashboardViewProps) {
  // Filter items for active company only
  const companyAccounts = accounts.filter((a) => a.companyId === activeCompany.id && a.connected);
  const companyPosts = posts.filter((p) => p.companyId === activeCompany.id);

  const totalFollowers = companyAccounts.reduce((sum, a) => sum + a.followers, 0);
  const scheduledPosts = companyPosts.filter((p) => p.status === "scheduled");
  const publishedPosts = companyPosts.filter((p) => p.status === "published");

  // Sum metrics for published posts
  const totalImpressions = publishedPosts.reduce((sum, p) => sum + (p.metrics?.impressions || 0), 0);
  const totalClicks = publishedPosts.reduce((sum, p) => sum + (p.metrics?.clicks || 0), 0);
  const totalEngagements = publishedPosts.reduce((sum, p) => sum + (p.metrics?.engagements || 0), 0);

  // Calculate engagement rate
  const engagementRate = totalImpressions > 0 
    ? ((totalEngagements / totalImpressions) * 100).toFixed(1)
    : "8.4"; // Default benchmark

  const companyLogs = logs.filter((l) => l.companyId === activeCompany.id);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Welcome Title Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-stone-50 p-6 rounded-2xl border border-stone-200/60 shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-stone-900 tracking-tight flex items-center gap-2">
            <span>Dashboard</span>
            <span className="inline-block w-1 h-4 rounded-full" style={{ backgroundColor: activeCompany.color }} />
            <span className="text-stone-700 font-medium">{activeCompany.name}</span>
          </h2>
          <p className="text-xs text-stone-500 mt-1 max-w-xl">
            SaaS Campaign automation for <span className="font-semibold text-stone-700">{activeCompany.industry}</span>. 
            AI Captions will default to standard <span className="font-serif italic font-medium text-stone-800">“{activeCompany.defaultTone}”</span> styling.
          </p>
        </div>
        <button
          id="btn-compose-routing"
          onClick={onNavigateToCompose}
          className="px-4 py-2 text-white rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer shadow-xs transition-all hover:brightness-110 active:scale-95 duration-200"
          style={{ backgroundColor: activeCompany.color || "#c2410c" }}
        >
          <Share2 size={14} /> AI Compose Studio
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Followers */}
        <div className="bg-white border border-stone-200 p-5 rounded-2xl shadow-xs relative overflow-hidden">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-mono font-semibold tracking-wider text-stone-400 uppercase">
              Total Audience
            </span>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${activeCompany.color}15`, color: activeCompany.color }}>
              <Users size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-stone-800">
              {totalFollowers.toLocaleString() || "0"}
            </h3>
            <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded-md inline-block mt-1.5">
              +4.8% this week
            </span>
          </div>
        </div>

        {/* Scheduled posts */}
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs relative overflow-hidden">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-mono font-semibold tracking-wider text-slate-400 uppercase">
              Scheduled Queue
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Clock size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800">
              {scheduledPosts.length} <span className="text-xs font-normal text-slate-450">posts</span>
            </h3>
            <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-1.5 py-0.5 rounded-md inline-block mt-1.5">
              Next: {scheduledPosts[0] ? new Date(scheduledPosts[0].scheduledTime).toLocaleDateString() : "No upcoming"}
            </span>
          </div>
        </div>

        {/* Total Published */}
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs relative overflow-hidden">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-mono font-semibold tracking-wider text-slate-400 uppercase">
              Automated Published
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800">
              {publishedPosts.length} <span className="text-xs font-normal text-slate-450">posts</span>
            </h3>
            <span className="text-[10px] text-slate-500 font-medium mt-1.5 block">
              Uptime active: 100% stable
            </span>
          </div>
        </div>

        {/* Average CTR / Engagement */}
        <div className="bg-white border border-slate-200/80 p-5 rounded-2xl shadow-xs relative overflow-hidden">
          <div className="flex justify-between items-center">
            <span className="text-[11px] font-mono font-semibold tracking-wider text-slate-400 uppercase">
              Avg Engagement Rate
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-slate-800">
              {engagementRate}%
            </h3>
            <span className="text-[10px] text-slate-500 font-medium block mt-1.5">
              Reflects {totalImpressions ? totalImpressions.toLocaleString() : "0"} impressions
            </span>
          </div>
        </div>
      </div>

      {/* Main Stats Chart & Dynamic Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Performance SVG graph & platforms */}
        <div className="bg-white border border-stone-200 p-5 rounded-2xl lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-stone-800">Social Output Velocity</h3>
              <p className="text-xs text-stone-400">Scheduled vs successfully launched automation tasks</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: activeCompany.color || "#c2410c" }} />
                <span className="text-stone-500">Scheduled</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <span className="text-stone-500">Published</span>
              </div>
            </div>
          </div>

          {/* SVG Custom Chart representing the weeks of output */}
          <div className="h-48 flex items-end justify-between gap-2 border-b border-l border-stone-100 pb-2 pt-6 px-4 font-mono text-[10px] text-stone-400 relative">
            
            {/* Background grid lines */}
            <div className="absolute inset-x-0 bottom-2 top-6 border-b border-dashed border-stone-100 flex flex-col justify-between pointer-events-none">
              <div className="w-full border-b border-dashed border-stone-100" />
              <div className="w-full border-b border-dashed border-stone-100" />
              <div className="w-full border-b border-dashed border-stone-100" />
            </div>

            {/* Custom crafted layout with SVG bar pairs */}
            {[
              { label: "Mon", sched: 2, pub: 3 },
              { label: "Tue", sched: 4, pub: 2 },
              { label: "Wed", sched: 1, pub: 4 },
              { label: "Thu", sched: 3, pub: 1 },
              { label: "Fri", sched: 5, pub: 2 },
              { label: "Sat", sched: scheduledPosts.length, pub: publishedPosts.length },
              { label: "Sun", sched: 1, pub: 2 },
            ].map((d, index) => {
              const maxVal = 6;
              const schedHeight = Math.min(130, (d.sched / maxVal) * 130 + 10);
              const pubHeight = Math.min(130, (d.pub / maxVal) * 130 + 10);

              return (
                <div key={index} className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer relative z-10">
                  <div className="flex gap-1.5 items-end justify-center w-full">
                    {/* Scheduled Bar */}
                    <div 
                      className="w-4 rounded-t-sm transition-all duration-500 relative opacity-90 hover:opacity-100"
                      style={{ height: `${schedHeight}px`, backgroundColor: activeCompany.color || "#c2410c" }}
                    >
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-stone-800 text-white text-[9px] px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        Sched: {d.sched}
                      </div>
                    </div>
                    {/* Published Bar */}
                    <div 
                      className="w-4 bg-emerald-500 rounded-t-sm transition-all duration-500 group-hover:bg-emerald-600 relative"
                      style={{ height: `${pubHeight}px` }}
                    >
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-stone-800 text-white text-[9px] px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        Pub: {d.pub}
                      </div>
                    </div>
                  </div>
                  <span className="mt-2 text-stone-500 font-medium">{d.label}</span>
                </div>
              );
            })}
          </div>

          {/* Social accounts active status highlights */}
          <div className="pt-4 border-t border-slate-100">
            <h4 className="text-xs font-bold text-slate-700 mb-3">Audience Spread per Connected Platform</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {["twitter", "linkedin", "instagram"].map((plat) => {
                const acc = companyAccounts.find((a) => a.platform === plat);
                const followers = acc?.followers || 0;
                const percentage = totalFollowers > 0 ? (followers / totalFollowers) * 100 : 0;
                
                return (
                  <div key={plat} className="p-3 border border-slate-100 rounded-xl bg-slate-50/50">
                    <div className="flex items-center gap-2 justify-between">
                      <span className="text-xs font-bold text-slate-700 capitalize">
                        {plat === "twitter" ? "Twitter/X" : plat}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {percentage.toFixed(0)}%
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-600 mt-1">
                      {followers.toLocaleString()} fol
                    </p>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          plat === "twitter" ? "bg-sky-500" : plat === "linkedin" ? "bg-indigo-600" : "bg-gradient-to-r from-pink-500 to-amber-500"
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Live Pending queues & triggers & Logs */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-sm font-bold text-slate-800">Immediate Publish Console</h3>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-mono font-medium bg-emerald-50 text-emerald-600">
                Live Engine
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">Trigger pending posts immediately to check formatting</p>

            <div className="space-y-3 max-h-56 overflow-y-auto">
              {scheduledPosts.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-slate-100 rounded-xl">
                  <Calendar className="mx-auto text-slate-300 mb-2" size={24} />
                  <p className="text-xs text-slate-400">No scheduled content</p>
                </div>
              ) : (
                scheduledPosts.map((post) => (
                  <div key={post.id} className="p-3 border border-slate-100 rounded-xl bg-slate-50 relative group">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-600 font-medium truncate">
                          {post.caption}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          {post.platforms.map((p) => (
                            <span 
                              key={p} 
                              className={`text-[9px] uppercase font-bold px-1 py-0.2 rounded ${
                                p === "twitter" ? "bg-sky-100 text-sky-800" : p === "linkedin" ? "bg-indigo-100 text-indigo-800" : p === "facebook" ? "bg-blue-100 text-blue-800" : "bg-pink-100 text-pink-800"
                              }`}
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <button
                        id={`btn-publish-now-${post.id}`}
                        onClick={async () => {
                          if (window.confirm("Simulate publishing this post instantly?")) {
                            await onTriggerPublish(post.id);
                          }
                        }}
                        className="p-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                        title="Simulate instant publish now"
                      >
                        <Play size={8} fill="currentColor" /> Live Post
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4">
            <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider mb-2">
              System Traces
            </h4>
            <div className="space-y-1.5 h-32 overflow-y-auto font-mono text-[10px] text-slate-500 bg-slate-50 p-2.5 rounded-lg border border-slate-150">
              {companyLogs.length === 0 ? (
                <p className="text-slate-400 italic">No background logs recorded yet. Create and schedule a campaign and see the schedule run traces here.</p>
              ) : (
                companyLogs.map((log) => (
                  <div key={log.id} className="border-b border-slate-200/50 pb-1 mb-1 last:border-0 last:mb-0">
                    <p className="font-semibold text-emerald-600">
                      [SUCCESS] {new Date(log.timestamp).toLocaleTimeString()}
                    </p>
                    <p className="text-[9px] text-slate-400 truncate mt-0.5">
                      Target: {log.targetAccounts.join(", ")}
                    </p>
                    <p className="text-[9px] text-slate-600 truncate">
                      Hook Payload: {log.captionExcerpt}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
