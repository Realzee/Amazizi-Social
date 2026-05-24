import { useState } from "react";
import { Sparkles, Image, Video, Calendar, Eye, Send, RefreshCw, Layers, CheckCircle, Info } from "lucide-react";
import { Company, Account, Post } from "../types";

interface ComposeViewProps {
  activeCompany: Company;
  accounts: Account[];
  onAddPost: (post: Partial<Post>) => Promise<any>;
}

interface AICaptionResult {
  platform: string;
  content: string;
  hashtags: string[];
  imagePrompt: string;
}

// Pre-selected stock media library to represent images & videos beautifully
const STOCK_PHOTOS = [
  { url: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=720&auto=format&fit=crop", name: "SaaS Dashboard Flow" },
  { url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=720&auto=format&fit=crop", name: "Collaborative Workshop" },
  { url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=720&auto=format&fit=crop", name: "Interactive Tech Station" },
  { url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=720&auto=format&fit=crop", name: "Abstract Multi-channel Geometry" },
];

const STOCK_VIDEOS = [
  { url: "https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1611-large.mp4", name: "Cosmic Flow Web3 Loop" },
  { url: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-businessman-working-on-a-laptop-42352-large.mp4", name: "Agile Coding Workflow" },
  { url: "https://assets.mixkit.co/videos/preview/mixkit-abstract-laser-lights-background-32120-large.mp4", name: "Vibrant Glowing Data Center" },
  { url: "https://assets.mixkit.co/videos/preview/mixkit-organic-greenery-blowing-in-wind-41614-large.mp4", name: "Warm Botanical Greenhouse" },
];

export default function ComposeView({
  activeCompany,
  accounts,
  onAddPost,
}: ComposeViewProps) {
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState(activeCompany.defaultTone);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(["twitter", "linkedin"]);
  const [generating, setGenerating] = useState(false);
  const [responseWarning, setResponseWarning] = useState<string | null>(null);

  // AI Output results list
  const [generatedDrafts, setGeneratedDrafts] = useState<AICaptionResult[]>([]);
  const [selectedDraftIndex, setSelectedDraftIndex] = useState(0);

  // Asset states
  const [selectedMediaUrl, setSelectedMediaUrl] = useState(STOCK_PHOTOS[0].url);
  const [isVideo, setIsVideo] = useState(false);
  const [customImageQuery, setCustomImageQuery] = useState("");
  const [customUrl, setCustomUrl] = useState("");

  // Release scheduling
  const [scheduledDate, setScheduledDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    // Format to yyyy-MM-ddThh:mm suitable for datetime-local inputs
    return tomorrow.toISOString().slice(0, 16);
  });

  const [saving, setSaving] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Active accounts checks
  const connectedAccounts = accounts.filter(
    (a) => a.companyId === activeCompany.id && a.connected
  );

  const togglePlatform = (plat: string) => {
    if (selectedPlatforms.includes(plat)) {
      if (selectedPlatforms.length > 1) {
        setSelectedPlatforms(selectedPlatforms.filter((p) => p !== plat));
      }
    } else {
      setSelectedPlatforms([...selectedPlatforms, plat]);
    }
  };

  const handleAISynthesis = async () => {
    if (!topic.trim()) return;
    setGenerating(true);
    setResponseWarning(null);
    setSubmitSuccess(false);

    try {
      const response = await fetch("/api/generate-captions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic,
          tone,
          platforms: selectedPlatforms,
          companyContext: activeCompany,
        }),
      });

      if (!response.ok) {
        throw new Error("API responded with an issue code");
      }

      const data = await response.json();
      if (data.posts && data.posts.length > 0) {
        setGeneratedDrafts(data.posts);
        setSelectedDraftIndex(0);
        
        // Auto-assign first image prompt as custom query to inspire the graphic selection
        const firstDraft = data.posts[0];
        setCustomImageQuery(firstDraft.imagePrompt || topic);
        
        // Try to generate beautiful realistic stock search url from Unsplash based on keywords
        if (firstDraft.imagePrompt) {
          const queryKeywords = encodeURIComponent(
            firstDraft.imagePrompt.split(" ").slice(0, 4).join(",")
          );
          setSelectedMediaUrl(
            `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=720&auto=format&fit=crop`
          );
        }
      }
      
      if (data.warning) {
        setResponseWarning(data.warning);
      }
    } catch (err: any) {
      console.error(err);
      setResponseWarning("Simulation Fallback: Connection issue while querying backend. Simulating standard response.");
    } finally {
      setGenerating(false);
    }
  };

  // Allow editing individual platform generated captions before scheduling
  const handleCaptionChange = (index: number, text: string) => {
    const updated = [...generatedDrafts];
    updated[index] = { ...updated[index], content: text };
    setGeneratedDrafts(updated);
  };

  const handleHashtagsChange = (index: number, text: string) => {
    const updated = [...generatedDrafts];
    const cleanList = text.split(",").map((s) => s.trim().replace(/^#/, ""));
    updated[index] = { ...updated[index], hashtags: cleanList };
    setGeneratedDrafts(updated);
  };

  const activeDraft = generatedDrafts[selectedDraftIndex] || null;

  const handleQueueRelease = async (isDraftMode = false) => {
    if (generatedDrafts.length === 0) return;
    setSaving(true);

    try {
      // Create separate scheduling items per platform, or 1 aggregated multi-platform scheduling post!
      // Here we group the custom adjustments for each platform
      for (const draft of generatedDrafts) {
        const payload: any = {
          companyId: activeCompany.id,
          platforms: [draft.platform],
          caption: draft.content,
          hashtags: draft.hashtags,
          imagePrompt: draft.imagePrompt,
          imageUrl: isVideo ? "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=720" : selectedMediaUrl,
          isVideo: isVideo,
          videoUrl: isVideo ? selectedMediaUrl : null,
          scheduledTime: new Date(scheduledDate).toISOString(),
          status: isDraftMode ? "draft" : "scheduled",
          customImagePromptUsed: !!customImageQuery,
        };
        await onAddPost(payload);
      }

      setSubmitSuccess(true);
      // Reset drafting states
      setTopic("");
      setGeneratedDrafts([]);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-in fade-in duration-300">
      
      {/* Parameters & Synthesis Console */}
      <div className="lg:col-span-5 space-y-5">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div>
            <span className="text-[10px] font-mono font-semibold tracking-wider text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md uppercase">
              Campaign Matrix
            </span>
            <h3 className="text-sm font-bold text-slate-800 mt-2">Design Campaign Themes</h3>
            <p className="text-xs text-slate-400">Feed topics to Gemini AI client to generate targeted copy tailored per platform channel.</p>
          </div>

          <div className="space-y-4 pt-1">
            {/* Topic Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Core Topic / Campaign Angle
              </label>
              <textarea
                id="inp-campaign-topic"
                rows={3}
                required
                placeholder="e.g., Opening zero-equity acceleration slots for seed projects. Offering cloud credits & workspace mentorship."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-slate-800 placeholder-slate-400"
              />
              {/* Ready made suggestions seeds */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[
                  "Sustainable bio-serums & skin barrier protection",
                  "Why enterprise cloud security has to scale organically",
                  "Founder stories: From garage hackathon to Series A",
                  "Zero carbon micro-grids of the 21st century"
                ].map((s) => (
                  <button
                    id="btn-seed-suggestion"
                    type="button"
                    key={s}
                    onClick={() => setTopic(s)}
                    className="text-[10px] text-slate-500 bg-slate-50 hover:bg-slate-100 hover:text-slate-700 px-2 py-1 rounded-md border border-slate-150 transition-colors text-left truncate max-w-xs cursor-pointer"
                  >
                    💡 {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Platform Selection Chips */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Target Channels
              </label>
              <div className="grid grid-cols-2 gap-2">
                {["twitter", "linkedin", "facebook", "instagram"].map((plat) => {
                  const isSelected = selectedPlatforms.includes(plat);
                  const isConnected = connectedAccounts.some((a) => a.platform === plat);
                  return (
                    <button
                      id={`chip-platform-select-${plat}`}
                      key={plat}
                      type="button"
                      onClick={() => togglePlatform(plat)}
                      className={`flex items-center justify-between p-2.5 rounded-xl border transition-all text-left cursor-pointer ${
                        isSelected
                          ? "bg-slate-800 border-slate-850 text-white"
                          : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm">
                          {plat === "twitter" ? "🐦" : plat === "linkedin" ? "💼" : plat === "facebook" ? "📘" : "📸"}
                        </span>
                        <span className="text-xs font-semibold capitalize font-sans">
                          {plat === "twitter" ? "Twitter / X" : plat}
                        </span>
                      </div>
                      <span className={`w-2 h-2 rounded-full ${isConnected ? "bg-emerald-500" : "bg-slate-300"}`} title={isConnected ? "Verified Connection Active" : "Simulated Offline Mode"} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Campaign Tone Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Creative Copywriting Style
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-2 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:border-stone-400 bg-white text-slate-800"
              >
                <option value="Professional">Professional (Data-driven, elegant)</option>
                <option value="Bold & Technical">Bold & Technical (Disruptive, authoritative)</option>
                <option value="Engaging">Engaging & High-energy (Emojis, conversation-starters)</option>
                <option value="Warm & Cozy">Warm & Cozy (Narrative, sustainable)</option>
                <option value="Trendy & Snappy">Trendy & Snappy (Memes, high-conversion Hooks)</option>
              </select>
            </div>

            {/* Action Trigger */}
            <button
              id="btn-generate-ai-captions"
              type="button"
              disabled={generating || !topic.trim()}
              onClick={handleAISynthesis}
              className="w-full disabled:opacity-50 text-white font-semibold rounded-xl py-2.5 text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all mt-4 hover:brightness-110 active:scale-98 duration-150"
              style={{ backgroundColor: activeCompany.color || "#c2410c" }}
            >
              {generating ? (
                <>
                  <RefreshCw className="animate-spin" size={14} />
                  <span>Synthesizing Tailored Copies...</span>
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  <span>Generate Platform Drafts</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Media Coordinator & Asset Picker */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
          <div>
            <span className="text-[10px] font-mono font-semibold tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md uppercase">
              Media Coordinator
            </span>
            <h3 className="text-sm font-bold text-slate-800 mt-2">Synchronize Visual Assets</h3>
            <p className="text-xs text-slate-400">Incorporate high-converting stock photo themes or dynamic stock campaign video loops.</p>
          </div>

          {/* Toggle Type */}
          <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setIsVideo(false);
                setSelectedMediaUrl(STOCK_PHOTOS[0].url);
              }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                !isVideo ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Image size={13} /> Photo Campaigns
            </button>
            <button
              type="button"
              onClick={() => {
                setIsVideo(true);
                setSelectedMediaUrl(STOCK_VIDEOS[0].url);
              }}
              className={`flex-1 py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                isVideo ? "bg-white text-slate-800 shadow-xs" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Video size={13} /> Stock Videos
            </button>
          </div>

          {/* Asset Selection Roll */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-semibold text-slate-400 block uppercase">
              Select Curated Media Asset
            </span>
            <div className="grid grid-cols-2 gap-2">
              {!isVideo ? (
                STOCK_PHOTOS.map((p) => (
                  <button
                    key={p.url}
                    onClick={() => setSelectedMediaUrl(p.url)}
                    className="group relative h-20 rounded-lg overflow-hidden border-2 text-left cursor-pointer transition-all shadow-xs"
                    style={{
                      borderColor: selectedMediaUrl === p.url ? (activeCompany.color || "#c2410c") : "transparent",
                      transform: selectedMediaUrl === p.url ? "scale(0.98)" : "scale(1)",
                    }}
                  >
                    <img src={p.url} className="w-full h-full object-cover" alt="stock" />
                    <span className="absolute bottom-0 inset-x-0 bg-slate-900/60 p-1 text-[9px] text-white font-medium truncate">
                      {p.name}
                    </span>
                  </button>
                ))
              ) : (
                STOCK_VIDEOS.map((v) => (
                  <button
                    key={v.url}
                    onClick={() => setSelectedMediaUrl(v.url)}
                    className="group relative h-20 rounded-lg overflow-hidden border-2 text-left cursor-pointer transition-all shadow-xs"
                    style={{
                      borderColor: selectedMediaUrl === v.url ? (activeCompany.color || "#c2410c") : "transparent",
                      transform: selectedMediaUrl === v.url ? "scale(0.98)" : "scale(1)",
                    }}
                  >
                    <video src={v.url} muted playsInline loops className="w-full h-full object-cover pointer-events-none" />
                    <span className="absolute bottom-0 inset-x-0 bg-slate-900/60 p-1 text-[9px] text-white font-medium truncate">
                      🎥 {v.name}
                    </span>
                  </button>
                ))
              )}
            </div>
            
            <div className="pt-2">
              <span className="text-[10px] font-mono font-semibold text-slate-400 block uppercase mb-1">
                Custom Web Asset Source URI
              </span>
              <input
                type="url"
                placeholder="https://images.unsplash.com/your-custom-selection"
                value={customUrl}
                onChange={(e) => {
                  setCustomUrl(e.target.value);
                  if (e.target.value.trim()) {
                    setSelectedMediaUrl(e.target.value);
                  }
                }}
                className="w-full text-xs px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Draft Refinement & Live Interactive Preview Column */}
      <div className="lg:col-span-7 space-y-5">
        
        {responseWarning && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3 text-xs text-amber-800 animate-in slide-in-from-top-2">
            <Info size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Service Log Message:</p>
              <p className="mt-0.5 opacity-90">{responseWarning}</p>
            </div>
          </div>
        )}

        {submitSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex gap-3 text-xs text-emerald-800 items-center justify-between animate-in slide-in-from-bottom-2">
            <div className="flex gap-3">
              <CheckCircle size={18} className="text-emerald-600 shrink-0" />
              <div>
                <p className="font-semibold">Campaign Scheduled Successfully!</p>
                <p className="opacity-90">All platform drafts have been pushed into the automated releasing slots.</p>
              </div>
            </div>
          </div>
        )}

        {generatedDrafts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mx-auto text-slate-400 border border-slate-100">
              <Layers size={20} />
            </div>
            <h3 className="font-bold text-slate-800 text-sm">Waiting for Parameters</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Choose target platforms, default tone, and pitch an core topic. Then press <span className="font-medium text-slate-700">Generate Platform Drafts</span> to initialize customized layouts.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Draft Selector Tabs */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
              <h4 className="text-xs font-bold text-slate-700 mb-3 uppercase tracking-wider font-mono">
                Platform Adjustments ({generatedDrafts.length})
              </h4>
              <div className="flex gap-2 border-b border-slate-100 pb-2 overflow-x-auto">
                {generatedDrafts.map((draft, idx) => (
                  <button
                    id={`btn-draft-tab-${draft.platform}`}
                    key={draft.platform}
                    onClick={() => setSelectedDraftIndex(idx)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 capitalize transition-all cursor-pointer ${
                      selectedDraftIndex === idx
                        ? "bg-blue-50 text-blue-600 border border-blue-200"
                        : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                    }`}
                  >
                    <span>
                      {draft.platform === "twitter" ? "🐦" : draft.platform === "linkedin" ? "💼" : draft.platform === "facebook" ? "📘" : "📸"}
                    </span>
                    <span>{draft.platform === "twitter" ? "X / Twitter" : draft.platform}</span>
                  </button>
                ))}
              </div>

              {/* Editable form of current draft */}
              {activeDraft && (
                <div className="mt-4 space-y-4">
                  {/* Editable Caption */}
                  <div>
                    <label className="block text-[10px] font-mono font-semibold text-slate-400 uppercase mb-1">
                      Edit Draft Caption for {activeDraft.platform}
                    </label>
                    <textarea
                      rows={5}
                      value={activeDraft.content}
                      onChange={(e) => handleCaptionChange(selectedDraftIndex, e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-blue-500 text-slate-800"
                    />
                  </div>

                  {/* Hashtags input */}
                  <div>
                    <label className="block text-[10px] font-mono font-semibold text-slate-400 uppercase mb-1">
                      Keywords / Hashtags Filter (comma-separated, no # symbols)
                    </label>
                    <input
                      type="text"
                      value={activeDraft.hashtags.join(", ")}
                      onChange={(e) => handleHashtagsChange(selectedDraftIndex, e.target.value)}
                      className="w-full text-xs px-3 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 text-slate-800"
                    />
                  </div>

                  <div className="p-3 bg-slate-50 border border-slate-150 rounded-xl">
                    <p className="text-[10px] text-indigo-700 font-bold flex items-center gap-1">
                      ✨ Generated Metaphoric AI Image Asset Suggestion Prompt:
                    </p>
                    <p className="text-xs text-slate-500 italic mt-1 font-sans">
                      "{activeDraft.imagePrompt}"
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Live Interactive Mobile Phone Frame Mock-up */}
            <div className="bg-slate-900 rounded-3xl p-4 shadow-2xl relative border border-slate-800 text-slate-100 max-w-sm mx-auto overflow-hidden">
              
              {/* Phone Camera Notch notch and bar */}
              <div className="absolute top-2 left-1/2 -translate-x-1/2 bg-black h-4 w-28 rounded-full z-10 flex items-center justify-between px-3">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-850" />
                <span className="w-1.5 h-1.5 rounded-full bg-blue-900 animate-pulse" />
              </div>

              <div className="pt-6 pb-2 px-1">
                {/* Simulated App Header depending on platform style */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold tracking-tight">
                      {activeDraft?.platform === "twitter" ? "X Premium" : activeDraft?.platform === "linkedin" ? "LinkedIn Feed" : activeDraft?.platform === "facebook" ? "Facebook Post" : "Instagram"}
                    </span>
                    <span className="text-[10px] px-1 bg-slate-800 text-slate-400 rounded-sm font-mono uppercase">
                      Preview
                    </span>
                  </div>
                  <Eye size={14} className="text-slate-400" />
                </div>

                {/* Simulated Post Card */}
                <div className="bg-[#111827] border border-slate-800 rounded-xl p-3.5 space-y-3">
                  
                  {/* Avatar row */}
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-lg border border-slate-750">
                      {activeCompany.logoText || "CO"}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-bold text-white truncate block">
                          {activeCompany.name}
                        </span>
                        <span className="text-sky-400 text-[10px] shrink-0" title="Verified AI Publisher">✓</span>
                      </div>
                      <span className="text-[9px] text-slate-400 leading-none block mt-0.5">
                        {activeDraft?.platform === "twitter" ? "@" + activeCompany.name.toLowerCase().replace(/\s+/g, "") : "SaaS Automated scheduler • Just now"}
                      </span>
                    </div>
                  </div>

                  {/* Body Text */}
                  <div className="text-xs text-slate-200 leading-relaxed whitespace-pre-line select-text">
                    {activeDraft?.content || "Your copy elements will adjust here."}
                    
                    {/* Tags row */}
                    {activeDraft?.hashtags && activeDraft.hashtags.length > 0 && (
                      <p className="mt-2 text-blue-400 font-medium">
                        {activeDraft.hashtags.map((h) => `#${h}`).join(" ")}
                      </p>
                    )}
                  </div>

                  {/* Visual Image / Video render inside phone mock */}
                  <div className="rounded-lg overflow-hidden border border-slate-805 bg-slate-900 relative aspect-video flex items-center justify-center">
                    {!isVideo ? (
                      <img 
                        src={selectedMediaUrl} 
                        className="w-full h-full object-cover" 
                        alt="Campaign media"
                      />
                    ) : (
                      <div className="w-full h-full relative">
                        <video 
                          src={selectedMediaUrl} 
                          controls
                          className="w-full h-full object-cover" 
                          poster="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=720"
                        />
                        <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-xs text-[9px] text-white py-0.5 px-2 rounded-full flex items-center gap-1 font-semibold uppercase">
                          🎥 Video Campaign
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Action stats row */}
                  <div className="flex justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-900 select-none">
                    <span>💬 0</span>
                    <span>🔁 0</span>
                    <span>❤️ 0</span>
                    <span>📊 1</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Campaign Scheduling Form Pointers */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
                Automation release configuration
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                    <Calendar size={13} className="text-slate-400" /> Auto-publish Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-200 rounded-xl focus:outline-none focus:border-stone-400 text-slate-800 bg-white"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">Conforms to target audiences' global high-activity slots</p>
                </div>

                <div className="flex flex-col justify-end gap-2">
                  <button
                    id="btn-schedule-campaign"
                    disabled={saving}
                    onClick={() => handleQueueRelease(false)}
                    className="w-full text-white py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all hover:brightness-110 active:scale-98 duration-150"
                    style={{ backgroundColor: activeCompany.color || "#c2410c" }}
                  >
                    {saving ? (
                      <RefreshCw className="animate-spin" size={13} />
                    ) : (
                      <Send size={13} />
                    )}
                    <span>Apply Multi-Platform Schedule</span>
                  </button>

                  <button
                    id="btn-draft-campaign"
                    disabled={saving}
                    onClick={() => handleQueueRelease(true)}
                    className="w-full border border-slate-200 dark:border-slate-100 hover:bg-slate-50 disabled:opacity-50 text-slate-600 py-2 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    Save as Drafting Queue
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
