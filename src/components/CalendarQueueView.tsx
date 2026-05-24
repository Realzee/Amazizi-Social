import { useState } from "react";
import { Clock, Calendar, AlertTriangle, Play, Trash2, CheckCircle2, TrendingUp, Sparkles, Filter, Edit3, X, Save } from "lucide-react";
import { Company, Account, Post } from "../types";

interface CalendarQueueViewProps {
  activeCompany: Company;
  posts: Post[];
  accounts: Account[];
  onTriggerPublish: (id: string) => Promise<void>;
  onDeletePost: (id: string) => Promise<void>;
  onUpdatePost: (post: Partial<Post>) => Promise<void>;
}

export default function CalendarQueueView({
  activeCompany,
  posts,
  accounts,
  onTriggerPublish,
  onDeletePost,
  onUpdatePost,
}: CalendarQueueViewProps) {
  // Filters
  const [platformFilter, setPlatformFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all"); // all | scheduled | published | draft

  // Inline editing state
  const [editingPostId, setEditingPostId] = useState<string | null>(null);
  const [editCaption, setEditCaption] = useState("");
  const [editScheduledTime, setEditScheduledTime] = useState("");
  const [savingPost, setSavingPost] = useState(false);

  // Filter posts to current active company
  const companyPosts = posts.filter((p) => p.companyId === activeCompany.id);

  const filteredPosts = companyPosts.filter((post) => {
    const matchesPlatform = platformFilter === "all" || post.platforms.includes(platformFilter);
    const matchesStatus = statusFilter === "all" || post.status === statusFilter;
    return matchesPlatform && matchesStatus;
  });

  // Sort: scheduled posts soonest first, published posts most recent first
  const sortedPosts = [...filteredPosts].sort((a, b) => {
    if (a.status === "published" && b.status === "published") {
      return new Date(b.postedAt || b.scheduledTime).getTime() - new Date(a.postedAt || a.scheduledTime).getTime();
    }
    return new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime();
  });

  const startEditing = (p: Post) => {
    setEditingPostId(p.id);
    setEditCaption(p.caption);
    // Convert to datetime-local format
    setEditScheduledTime(new Date(p.scheduledTime).toISOString().slice(0, 16));
  };

  const handleSaveEdit = async (post: Post) => {
    setSavingPost(true);
    try {
      await onUpdatePost({
        id: post.id,
        caption: editCaption,
        scheduledTime: new Date(editScheduledTime).toISOString(),
      });
      setEditingPostId(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingPost(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-slate-200 p-4 rounded-xl shadow-xs">
        <div className="flex items-center gap-2">
          <Filter size={15} className="text-slate-400" />
          <span className="text-xs font-bold text-slate-700 font-mono uppercase">Filter Queue</span>
        </div>

        <div className="flex flex-wrap gap-2.5 w-full sm:w-auto">
          {/* Platform Filter */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-mono font-medium text-slate-400">Platform:</span>
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="text-xs px-2 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:border-blue-500 text-slate-800"
            >
              <option value="all">All Channels</option>
              <option value="twitter">X / Twitter</option>
              <option value="linkedin">LinkedIn</option>
              <option value="facebook">Facebook</option>
              <option value="instagram">Instagram</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-mono font-medium text-slate-400">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs px-2 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-none focus:border-blue-500 text-slate-800"
            >
              <option value="all">All States</option>
              <option value="scheduled">Scheduled Queue</option>
              <option value="published">Completed/Published</option>
              <option value="draft">Drafts Folder</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main content listed queue */}
      {sortedPosts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-16 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto text-slate-300 border border-slate-100">
            <Calendar size={20} />
          </div>
          <h3 className="font-bold text-slate-800 text-sm">No Pinned Social Posts Found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Broaden your filters or navigate to the AI Compose Studio block above to assemble your campaign narratives.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sortedPosts.map((post) => {
            const isEditing = editingPostId === post.id;
            
            return (
              <div 
                key={post.id} 
                className={`bg-white border rounded-2xl overflow-hidden transition-all shadow-xs ${
                  post.status === "published" 
                    ? "border-emerald-100 bg-emerald-50/10" 
                    : post.status === "draft" 
                    ? "border-slate-200/50 bg-slate-50/20" 
                    : "border-slate-200 hover:border-slate-250 cursor-default"
                }`}
              >
                {/* Header row details */}
                <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    {/* Active platforms badges for current post */}
                    <div className="flex gap-1">
                      {post.platforms.map((p) => (
                        <span 
                          key={p} 
                          className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded-md ${
                            p === "twitter" ? "bg-sky-100 text-sky-800" : p === "linkedin" ? "bg-indigo-100 text-indigo-800" : p === "facebook" ? "bg-blue-100 text-blue-800" : "bg-pink-100 text-pink-800"
                          }`}
                        >
                          {p === "twitter" ? "🐦 X/Twitter" : p === "linkedin" ? "💼 LinkedIn" : p === "facebook" ? "📘 Facebook" : "📸 Instagram"}
                        </span>
                      ))}
                    </div>

                    {/* Status Badge */}
                    <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-full font-mono uppercase ${
                      post.status === "published"
                        ? "bg-emerald-100 text-emerald-800"
                        : post.status === "draft"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-blue-100 text-blue-800"
                    }`}>
                      {post.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                    {post.status === "published" ? (
                      <span className="flex items-center gap-1.5 text-emerald-600">
                        <CheckCircle2 size={13} /> Posted on: {new Date(post.postedAt || post.scheduledTime).toLocaleString()}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5">
                        <Clock size={13} className="text-slate-400" /> Releases: {new Date(post.scheduledTime).toLocaleString()}
                      </span>
                    )}

                    {!isEditing && post.status !== "published" && (
                      <button
                        id={`btn-edit-post-${post.id}`}
                        onClick={() => startEditing(post)}
                        className="text-slate-500 hover:text-blue-600 p-1 rounded-md hover:bg-slate-100 transition-colors cursor-pointer"
                        title="Edit caption and time"
                      >
                        <Edit3 size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Body Content Row */}
                <div className="p-5 flex flex-col md:flex-row gap-5 items-start">
                  
                  {/* Media Visual Aspect */}
                  <div className="w-full md:w-48 shrink-0 rounded-xl overflow-hidden bg-slate-50 border border-slate-150 aspect-video md:aspect-square relative flex items-center justify-center">
                    {!post.isVideo ? (
                      <img 
                        src={post.imageUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=300"} 
                        className="w-full h-full object-cover" 
                        alt="Campaign Visual" 
                      />
                    ) : (
                      <div className="w-full h-full relative">
                        <video src={post.videoUrl || ""} muted loops className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-slate-950/20 flex items-center justify-center">
                          <span className="bg-black/70 p-1.5 rounded-full text-white text-[10px] font-bold">
                            🎥 VIDEO
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Caption copy editing & rendering */}
                  <div className="flex-1 min-w-0 space-y-3 w-full">
                    {isEditing ? (
                      <div className="space-y-3 bg-slate-50 p-3 rounded-lg border border-slate-150">
                        <div>
                          <label className="block text-[10px] uppercase font-mono text-slate-400 font-bold mb-1">
                            Modify Caption
                          </label>
                          <textarea
                            rows={4}
                            value={editCaption}
                            onChange={(e) => setEditCaption(e.target.value)}
                            className="w-full text-xs p-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] uppercase font-mono text-slate-400 font-bold mb-1">
                            Adjust Target Release Clock
                          </label>
                          <input
                            type="datetime-local"
                            value={editScheduledTime}
                            onChange={(e) => setEditScheduledTime(e.target.value)}
                            className="text-xs p-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800 bg-white"
                          />
                        </div>

                        <div className="flex gap-2 justify-end pt-1">
                          <button
                            id={`btn-cancel-post-edit-${post.id}`}
                            onClick={() => setEditingPostId(null)}
                            className="px-2.5 py-1 text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            id={`btn-save-post-edit-${post.id}`}
                            disabled={savingPost}
                            onClick={() => handleSaveEdit(post)}
                            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <Save size={12} /> Save changes
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line font-medium select-text">
                          {post.caption}
                        </p>
                        
                        {post.hashtags && post.hashtags.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {post.hashtags.map((tag) => (
                              <span key={tag} className="text-[10px] text-blue-600 font-mono font-medium">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        {post.imagePrompt && (
                          <p className="text-[10px] text-slate-450 italic font-mono bg-slate-50 p-2 rounded-md border border-slate-100">
                            🎨 Asset prompt used: "{post.imagePrompt}"
                          </p>
                        )}
                      </>
                    )}

                    {/* Engagement report panel for published posts */}
                    {post.status === "published" && post.metrics && (
                      <div className="grid grid-cols-3 gap-2 p-3 bg-emerald-500/5 border border-emerald-100/50 rounded-xl pt-3">
                        <div>
                          <p className="text-[9px] font-mono text-slate-400 uppercase">Impressions</p>
                          <p className="text-xs font-bold text-slate-750 mt-0.5">
                            📈 {post.metrics.impressions.toLocaleString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] font-mono text-slate-400 uppercase">Interactive Clicks</p>
                          <p className="text-xs font-bold text-slate-755 mt-0.5">
                            ⚡ {post.metrics.clicks}
                          </p>
                        </div>
                        <div>
                          <p className="text-[9px] font-mono text-slate-400 uppercase">Engagement</p>
                          <p className="text-xs font-bold text-slate-760 mt-0.5">
                            🔥 {post.metrics.engagements}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions buttons */}
                  {!isEditing && (
                    <div className="flex flex-row md:flex-col gap-2 w-full md:w-auto shrink-0 justify-end md:justify-start pt-2 md:pt-0">
                      {post.status !== "published" && (
                        <button
                          id={`btn-manual-publish-action-${post.id}`}
                          onClick={async () => {
                            if (window.confirm("Trigger automated posting trace instantly now?")) {
                              await onTriggerPublish(post.id);
                            }
                          }}
                          className="flex-1 md:flex-initial text-xs font-semibold px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-colors"
                          title="Trigger scheduling queue right now"
                        >
                          <Play size={12} fill="currentColor" /> Instant Send
                        </button>
                      )}

                      <button
                        id={`btn-delete-post-action-${post.id}`}
                        onClick={async () => {
                          if (window.confirm("Permanently unschedule and delete this entry from the database?")) {
                            await onDeletePost(post.id);
                          }
                        }}
                        className="flex-1 md:flex-initial text-xs text-red-600 hover:text-white hover:bg-red-650 px-3 py-1.5 rounded-xl border border-red-200 hover:border-transparent flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                        title="Remove from scheduling engine"
                      >
                        <Trash2 size={12} /> Unschedule
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
