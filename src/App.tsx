import { useEffect, useState } from "react";
import { Company, Account, Post, PostingLog } from "./types";
import CompanySelector from "./components/CompanySelector";
import DashboardView from "./components/DashboardView";
import ComposeView from "./components/ComposeView";
import CalendarQueueView from "./components/CalendarQueueView";
import AccountsView from "./components/AccountsView";
import CompaniesView from "./components/CompaniesView";
import { 
  Share2, 
  BarChart3, 
  Calendar, 
  Wifi, 
  HelpCircle, 
  Layers, 
  RefreshCw, 
  Sparkles, 
  Building2,
  Lock,
  UserCheck,
  LogOut
} from "lucide-react";

// Real-time Database Firestore and Authentication SDKs
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  getDocs 
} from "firebase/firestore";
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInAnonymously, 
  signOut, 
  User 
} from "firebase/auth";
import { db, auth, handleFirestoreError, OperationType } from "./firebase";

export default function App() {
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);

  // App core state synchronized with real-time Firebase Database
  const [companies, setCompanies] = useState<Company[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [logs, setLogs] = useState<PostingLog[]>([]);

  // Selected company and view routing
  const [activeCompanyId, setActiveCompanyId] = useState("co_1");
  const [activeTab, setActiveTab] = useState<"dashboard" | "compose" | "calendar" | "accounts" | "companies">("dashboard");

  // Real-time Seeding Engine if database collections are fully empty
  const seedDatabaseIfEmpty = async () => {
    try {
      const companiesSnap = await getDocs(collection(db, "companies"));
      if (companiesSnap.empty) {
        console.log("Real-time database empty! Rooting multi-tenant sovereign corporate assets...");
        
        // 4 sovereign companies including high-priority "Manie's Coffee Den"
        const defaultCompanies: Company[] = [
          {
            id: "co_1",
            name: "Amazizi Services",
            industry: "Bespoke Strategic Advisory & Legacy Systems",
            keywords: "Wealth Advisory, Legacy systems, Strategic Capex, Sovereign assets",
            defaultTone: "Elite & Professional",
            logoText: "AS",
            color: "#c2410c",
          },
          {
            id: "co_2",
            name: "Amazizi Transport Holdings",
            industry: "Maritime Logistics & Bulk Carrier Networks",
            keywords: "Sovereign Trade Corridors, Bulk shipping, Supply chains, Port facilities",
            defaultTone: "Professional",
            logoText: "AT",
            color: "#15803d",
          },
          {
            id: "co_3",
            name: "Horizon Venture Labs",
            industry: "Pioneering Artificial Intelligence research incubator",
            keywords: "Frontier models, Quantum computing, Venture studio, Disruption",
            defaultTone: "Pioneering & Bold",
            logoText: "HV",
            color: "#8b5cf6",
          },
          {
            id: "co_4",
            name: "Manie's Coffee Den",
            industry: "Specialty Coffee Roastery & Community Cafe",
            keywords: "Artisanal espresso, Single-origin beans, Barista workshops, Freshly baked pastries, Cozy workspace",
            defaultTone: "Eco-Conscious & Warm",
            logoText: "MC",
            color: "#b45309",
          }
        ];

        for (const co of defaultCompanies) {
          await setDoc(doc(db, "companies", co.id), co);
        }

        // 15 unified accounts encompassing Amazon, Twitter, Instagram trackers
        const defaultAccounts: Account[] = [
          { id: "acc_1", companyId: "co_1", platform: "twitter", handle: "@AmaziziAdvisory", avatar: "🛡️", connected: true, followers: 45000 },
          { id: "acc_2", companyId: "co_1", platform: "linkedin", handle: "Amazizi Bespoke Advisory", avatar: "🏛️", connected: true, followers: 125000 },
          { id: "acc_3", companyId: "co_1", platform: "facebook", handle: "AmaziziGlobal", avatar: "🌐", connected: true, followers: 89000 },
          { id: "acc_4", companyId: "co_1", platform: "instagram", handle: "@amazizi_services", avatar: "📸", connected: false, followers: 0 },
          
          { id: "acc_5", companyId: "co_2", platform: "twitter", handle: "@AmaziziLogistics", avatar: "⚓", connected: true, followers: 12400 },
          { id: "acc_6", companyId: "co_2", platform: "linkedin", handle: "Amazizi Transport Labs", avatar: "🚢", connected: true, followers: 31200 },
          { id: "acc_7", companyId: "co_2", platform: "facebook", handle: "AmaziziShipping", avatar: "🌊", connected: true, followers: 41000 },
          { id: "acc_8", companyId: "co_2", platform: "instagram", handle: "@amazizi_logistics", avatar: "🗺️", connected: true, followers: 5200 },
          
          { id: "acc_9", companyId: "co_3", platform: "twitter", handle: "@HorizonLabsAI", avatar: "🖲️", connected: true, followers: 78500 },
          { id: "acc_10", companyId: "co_3", platform: "linkedin", handle: "Horizon Venture Labs", avatar: "🚀", connected: true, followers: 16400 },
          { id: "acc_11", companyId: "co_3", platform: "facebook", handle: "HorizonVentureTech", avatar: "🌌", connected: false, followers: 0 },
          { id: "acc_12", companyId: "co_3", platform: "instagram", handle: "@horizon_labs", avatar: "📡", connected: true, followers: 24700 },

          { id: "acc_13", companyId: "co_4", platform: "instagram", handle: "@manies_coffeedan", avatar: "☕", connected: true, followers: 8500 },
          { id: "acc_14", companyId: "co_4", platform: "twitter", handle: "@ManiesCoffeeDen", avatar: "🐦", connected: true, followers: 3100 },
          { id: "acc_15", companyId: "co_4", platform: "facebook", handle: "Manies Coffee Den", avatar: "🍪", connected: true, followers: 12400 }
        ];

        for (const acc of defaultAccounts) {
          await setDoc(doc(db, "accounts", acc.id), acc);
        }

        // Live campaigns seed records
        const defaultPosts: Post[] = [
          {
            id: "p_1",
            companyId: "co_1",
            platforms: ["twitter", "linkedin"],
            caption: "A sovereign balance sheet requires rigorous risk mitigation and institutional foresight. We coordinate Capex corridors that optimize capital allocation ratios while honoring legacy generational wealth. Read our Q2 memorandum.",
            hashtags: ["WealthAdvisory", "GenerationalWealth", "SovereignAdvisory"],
            imagePrompt: "An elegant, heavy mahogany corporate desk featuring pristine silver executive pens, blurred modern cityscape in the glass background, warm sunset tones.",
            imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=720&auto=format&fit=crop",
            isVideo: false,
            scheduledTime: "2026-05-24T08:00:00Z",
            status: "published",
            postedAt: "2026-05-24T08:01:25Z",
            customImagePromptUsed: false,
            metrics: { impressions: 8400, clicks: 1205, engagements: 2110 }
          },
          {
            id: "p_coffee_1",
            companyId: "co_4",
            platforms: ["instagram", "facebook"],
            caption: "Mondays are for fresh beginnings and perfectly extracted double shots. Drop by the Den today to try our newly imported Ethiopian Yirgacheffe single-origin, featuring bright notes of blueberry and citrus jasmine. ☕✨",
            hashtags: ["SpecialtyCoffee", "EspressoBar", "LocalCoffeeDen", "EthiopianCoffee"],
            imagePrompt: "A rustic wooden cafe bar showing an elegant ceramic cup of latte with beautiful tulip milk art in warm morning sunlight.",
            imageUrl: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=720&auto=format&fit=crop",
            isVideo: false,
            scheduledTime: "2026-05-24T14:30:00Z",
            status: "published",
            postedAt: "2026-05-24T14:32:00Z",
            customImagePromptUsed: false,
            metrics: { impressions: 4500, clicks: 310, engagements: 680 }
          },
          {
            id: "p_coffee_2",
            companyId: "co_4",
            platforms: ["instagram", "twitter"],
            caption: "Learn to master the perfect pour-over. This Saturday, our master baristas are hosting an interactive brewing crash-course. Learn how grind consistency, water ratios, and bean degassing unlock the cleanest notes. 🔬☕",
            hashtags: ["BrewingWorkshop", "PouroverCoffee", "BaristaTricks", "CoffeeNerds"],
            imagePrompt: "Close-up of hot steam rising as boiled water is carefully poured from a goose-neck bronze kettle over coffee grounds in a glass dripper, warm ambient morning shadows.",
            imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=720&auto=format&fit=crop",
            isVideo: false,
            scheduledTime: "2026-05-27T09:00:00Z",
            status: "scheduled",
            postedAt: null,
            customImagePromptUsed: false
          }
        ];

        for (const p of defaultPosts) {
          await setDoc(doc(db, "posts", p.id), p);
        }
      }
    } catch (e: any) {
      console.error("Relational Seeding Failure:", e);
    }
  };

  // Sync real-time database based on Firebase Auth Operator Session State
  useEffect(() => {
    let unsubs: (() => void)[] = [];

    const unsubscribeAuth = auth.onAuthStateChanged(async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);

      if (currentUser) {
        setLoading(true);
        setError(null);
        await seedDatabaseIfEmpty();

        // Subscribe to Companies
        const unsubCompanies = onSnapshot(collection(db, "companies"), (snap) => {
          const cos: Company[] = [];
          snap.forEach((doc) => {
            cos.push(doc.data() as Company);
          });
          // Preserve deterministic sorting, with co_1 matching original specs
          cos.sort((a,b) => a.id.localeCompare(b.id));
          setCompanies(cos);
        }, (err) => {
          handleFirestoreError(err, OperationType.GET, "companies");
        });
        unsubs.push(unsubCompanies);

        // Subscribe to Channel Accounts
        const unsubAccounts = onSnapshot(collection(db, "accounts"), (snap) => {
          const accs: Account[] = [];
          snap.forEach((doc) => {
            accs.push(doc.data() as Account);
          });
          accs.sort((a,b) => a.id.localeCompare(b.id));
          setAccounts(accs);
        }, (err) => {
          handleFirestoreError(err, OperationType.GET, "accounts");
        });
        unsubs.push(unsubAccounts);

        // Subscribe to Campaigns
        const unsubPosts = onSnapshot(collection(db, "posts"), (snap) => {
          const pts: Post[] = [];
          snap.forEach((doc) => {
            pts.push(doc.data() as Post);
          });
          setPosts(pts);
        }, (err) => {
          handleFirestoreError(err, OperationType.GET, "posts");
        });
        unsubs.push(unsubPosts);

        // Subscribe to Audit Posting Log Tracker
        const unsubLogs = onSnapshot(collection(db, "postingLogs"), (snap) => {
          const lgs: PostingLog[] = [];
          snap.forEach((doc) => {
            lgs.push(doc.data() as PostingLog);
          });
          lgs.sort((a,b) => b.timestamp.localeCompare(a.timestamp));
          setLogs(lgs);
          setLoading(false);
        }, (err) => {
          handleFirestoreError(err, OperationType.GET, "postingLogs");
        });
        unsubs.push(unsubLogs);

      } else {
        // Disconnected state
        setCompanies([]);
        setAccounts([]);
        setPosts([]);
        setLogs([]);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      unsubs.forEach(fn => fn());
    };
  }, []);

  // Post CRUD Actions
  const handleAddPost = async (postPayload: Partial<Post>) => {
    const newId = postPayload.id || "p_" + Date.now();
    try {
      await setDoc(doc(db, "posts", newId), {
        id: newId,
        companyId: postPayload.companyId,
        platforms: postPayload.platforms || [],
        caption: postPayload.caption || "",
        hashtags: postPayload.hashtags || [],
        imagePrompt: postPayload.imagePrompt || "",
        imageUrl: postPayload.imageUrl || "https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=720&auto=format&fit=crop",
        isVideo: postPayload.isVideo || false,
        videoUrl: postPayload.videoUrl || null,
        scheduledTime: postPayload.scheduledTime || new Date().toISOString(),
        status: postPayload.status || "draft",
        postedAt: postPayload.postedAt || null,
        customImagePromptUsed: postPayload.customImagePromptUsed || false,
        metrics: postPayload.metrics || null
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `posts/${newId}`);
    }
  };

  const handleUpdatePost = async (postPayload: Partial<Post>) => {
    if (!postPayload.id) return;
    try {
      await updateDoc(doc(db, "posts", postPayload.id), postPayload);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `posts/${postPayload.id}`);
    }
  };

  const handleDeletePost = async (id: string) => {
    try {
      await deleteDoc(doc(db, "posts", id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `posts/${id}`);
    }
  };

  const handleTriggerPublish = async (id: string) => {
    const post = posts.find((p) => p.id === id);
    if (!post) return;
    try {
      const simulatedMetrics = {
        impressions: Math.floor(Math.random() * 8000) + 1500,
        clicks: Math.floor(Math.random() * 500) + 50,
        engagements: Math.floor(Math.random() * 1200) + 100,
      };

      await updateDoc(doc(db, "posts", id), {
        status: "published",
        postedAt: new Date().toISOString(),
        metrics: simulatedMetrics,
      });

      // Instantly inject complete audit record log tracking
      const logId = "log_" + Date.now();
      const connectedHandles = accounts
        .filter((a) => a.companyId === post.companyId && post.platforms.includes(a.platform))
        .map((a) => a.handle);

      await setDoc(doc(db, "postingLogs", logId), {
        id: logId,
        postId: id,
        companyId: post.companyId,
        platforms: post.platforms,
        captionExcerpt: post.caption.slice(0, 80) + "...",
        timestamp: new Date().toISOString(),
        status: "success",
        targetAccounts: connectedHandles,
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `posts/${id}`);
    }
  };

  // Company CRUD Actions
  const handleAddCompany = async (companyPayload: { name: string; industry: string; keywords: string; defaultTone: string; color: string }) => {
    const newId = "co_" + Date.now();
    try {
      await setDoc(doc(db, "companies", newId), {
        id: newId,
        name: companyPayload.name,
        industry: companyPayload.industry,
        keywords: companyPayload.keywords,
        defaultTone: companyPayload.defaultTone,
        logoText: companyPayload.name.slice(0, 2).toUpperCase(),
        color: companyPayload.color,
      });

      // Auto instantiate beautiful sandbox target handles to avoid orphan voids
      const initialPlatforms = ["instagram", "twitter", "facebook"];
      for (const [i, p] of initialPlatforms.entries()) {
        const accId = "acc_" + Date.now() + "_" + i;
        await setDoc(doc(db, "accounts", accId), {
          id: accId,
          companyId: newId,
          platform: p,
          handle: "@" + companyPayload.name.toLowerCase().replace(/[^a-z0-9]/g, "") + (p === "instagram" ? "_den" : ""),
          avatar: p === "instagram" ? "📸" : p === "twitter" ? "🐦" : "📘",
          connected: true,
          followers: Math.floor(Math.random() * 15000) + 1200,
        });
      }

      setActiveCompanyId(newId);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `companies/${newId}`);
    }
  };

  const handleUpdateCompany = async (companyPayload: Partial<Company>) => {
    if (!companyPayload.id) return;
    try {
      await updateDoc(doc(db, "companies", companyPayload.id), companyPayload);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `companies/${companyPayload.id}`);
    }
  };

  const handleDeleteCompany = async (id: string) => {
    if (id === "co_1") {
      alert("Prohibited: The primary Amazizi Services master tenant namespace is critical for platform bootstrap.");
      return;
    }
    try {
      await deleteDoc(doc(db, "companies", id));
      
      // Cascade delete target parameters
      const orphanAccounts = accounts.filter(a => a.companyId === id);
      for (const acc of orphanAccounts) {
        await deleteDoc(doc(db, "accounts", acc.id));
      }
      const orphanPosts = posts.filter(p => p.companyId === id);
      for (const p of orphanPosts) {
        await deleteDoc(doc(db, "posts", p.id));
      }

      if (activeCompanyId === id) {
        setActiveCompanyId("co_1");
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `companies/${id}`);
    }
  };

  // Accounts CRUD Actions
  const handleToggleAccount = async (id: string) => {
    const acc = accounts.find(a => a.id === id);
    if (!acc) return;
    try {
      await updateDoc(doc(db, "accounts", id), {
        connected: !acc.connected
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `accounts/${id}`);
    }
  };

  const handleAddAccount = async (accountPayload: { companyId: string; platform: string; handle: string; followers: number; connected: boolean }) => {
    const newId = "acc_" + Date.now();
    try {
      await setDoc(doc(db, "accounts", newId), {
        id: newId,
        companyId: accountPayload.companyId,
        platform: accountPayload.platform,
        handle: accountPayload.handle,
        avatar: accountPayload.platform === "twitter" ? "🐦" : accountPayload.platform === "linkedin" ? "💼" : accountPayload.platform === "facebook" ? "📘" : "📸",
        connected: accountPayload.connected,
        followers: accountPayload.followers
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `accounts/${newId}`);
    }
  };

  const handleUpdateAccount = async (accountPayload: Partial<Account>) => {
    if (!accountPayload.id) return;
    try {
      await updateDoc(doc(db, "accounts", accountPayload.id), {
        handle: accountPayload.handle,
        followers: Number(accountPayload.followers)
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `accounts/${accountPayload.id}`);
    }
  };

  const handleDeleteAccount = async (id: string) => {
    try {
      await deleteDoc(doc(db, "accounts", id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `accounts/${id}`);
    }
  };

  const activeCompany = companies.find((c) => c.id === activeCompanyId) || companies[0];
  const brandColor = activeCompany?.color || "#c2410c";

  // Render Loader if Auth status is unresolved
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#fafaf9] flex flex-col items-center justify-center p-6 space-y-4">
        <RefreshCw className="animate-spin text-stone-650" size={32} />
        <p className="text-xs font-semibold text-stone-500 font-mono tracking-wider uppercase">Connecting with Multi-Tenant Registry...</p>
      </div>
    );
  }

  // Render Sovereign Login Overlay if not authenticated
  if (!user) {
    return (
      <div className="min-h-screen bg-[#0c0a09] text-stone-100 flex flex-col justify-between items-center p-6 font-sans relative overflow-hidden">
        {/* Subtle decorative glowing background shapes */}
        <div className="absolute top-0 left-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none -translate-x-1/2 -translate-y-1/2 animate-pulse" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-600/5 rounded-full blur-3xl pointer-events-none translate-x-1/2 translate-y-1/2" />
        
        <div className="my-auto w-full max-w-md bg-stone-900 border border-stone-800 rounded-3xl p-8 shadow-2xl space-y-8 relative z-10">
          
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-600 to-orange-750 flex items-center justify-center text-white font-black text-2xl shadow-xl shadow-amber-950/20">
              ☕
            </div>
            
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[9px] uppercase font-mono font-bold px-3 py-1 rounded-full">
                Sovereign Tenant Gateway
              </span>
              <h2 className="text-xl font-extrabold tracking-tight text-white font-sans">
                Amazizi Strategic Portal
              </h2>
              <p className="text-xs text-stone-400 max-w-sm">
                Secure real-time coordination suite configured for enterprise brands & Manie's Coffee Den
              </p>
            </div>
          </div>

          <div className="space-y-4">
            
            <button
              id="google-signin-trigger"
              onClick={async () => {
                const provider = new GoogleAuthProvider();
                try {
                  await signInWithPopup(auth, provider);
                } catch (err: any) {
                  console.error(err);
                  setError("Google sign-in popup encountered a sandbox cross-origin blocking error. Please try the credentials-free sandbox option below.");
                }
              }}
              className="w-full bg-white hover:bg-stone-100 text-stone-950 font-bold py-3 px-4 rounded-xl border border-stone-200 shadow-sm transition-all duration-200 cursor-pointer text-xs flex items-center justify-center gap-2.5 active:scale-98"
            >
              <Lock size={14} className="text-stone-800" />
              <span>Authorize with Google Workspace</span>
            </button>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-stone-800"></div>
              <span className="flex-shrink mx-4 text-[9px] font-mono text-stone-500 uppercase">Sandbox Bypass Option</span>
              <div className="flex-grow border-t border-stone-800"></div>
            </div>

            <button
              id="sandbox-signin-trigger"
              onClick={async () => {
                try {
                  await signInAnonymously(auth);
                } catch (err: any) {
                  console.error(err);
                  setError("Anonymous sandbox session initialization blocked: " + err.message);
                }
              }}
              className="w-full bg-gradient-to-r from-amber-600 to-orange-700 hover:brightness-110 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all duration-200 cursor-pointer text-xs flex items-center justify-center gap-2.5 active:scale-98 animate-shimmer"
            >
              <UserCheck size={14} />
              <span>Sovereign Operator Sandbox Session</span>
            </button>

            <p className="text-[10px] text-stone-500 text-center leading-relaxed">
              * Recommended fallback if popup or cross-domain constraints block Google authentication in the preview container.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-950/40 border border-red-900/50 rounded-xl text-[10px] text-red-300 font-mono leading-relaxed">
              ⚠️ {error}
            </div>
          )}

          <div className="border-t border-stone-800/60 pt-4 flex flex-col space-y-2 text-[10px] text-stone-500 uppercase font-mono">
            <div className="flex justify-between">
              <span>Primary Workspace:</span>
              <span className="text-stone-300 font-bold">Amazizi Services</span>
            </div>
            <div className="flex justify-between">
              <span>Tenant Target:</span>
              <span className="text-amber-400 font-bold">Manie's Coffee Den ☕ (Active)</span>
            </div>
          </div>

        </div>

        <div className="text-[11px] text-stone-600 font-mono pb-4">
          © 2026 SaaS Multi-tenant Portal • Live Real-time Database Synchronized
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] text-stone-800 font-sans antialiased selection:bg-amber-600 selection:text-white">
      
      {/* Dynamic Network Status / User Info Header Strip */}
      <div className="bg-stone-900 text-stone-400 text-[10px] font-mono py-1.5 px-4 md:px-8 border-b border-stone-800 flex flex-col sm:flex-row justify-between items-center gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-amber-500 font-semibold animate-pulse">
            <span className="block w-1.5 h-1.5 rounded-full bg-amber-500" />
            Amazizi Multi-tenant Social Cluster: Online
          </span>
          <span className="hidden md:inline text-stone-700">|</span>
          <span className="hidden md:inline font-mono">
            Operator Session: {user.email || "Guest Sandbox Operator (" + user.uid.slice(0, 6) + ")"}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span>UTC: 2026-05-24 22:45:00</span>
          
          <span className="text-amber-400 font-bold bg-stone-950 px-2 py-0.5 rounded-sm border border-stone-800/40">
            SaaS Tier: Executive Suite
          </span>

          <button
            onClick={() => signOut(auth)}
            className="flex items-center gap-1 bg-stone-800 hover:bg-stone-700 hover:text-white transition-colors cursor-pointer text-[9px] uppercase font-black px-2 py-0.5 rounded border border-stone-700"
            title="Terminate Active Operator Session"
          >
            <LogOut size={10} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main SaaS Brand Navigation Header */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold text-lg shadow-sm transition-all duration-300" 
              style={{ 
                backgroundColor: brandColor,
                backgroundImage: "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(0,0,0,0.15) 100%)" 
              }}
            >
              {activeCompany?.logoText || "AS"}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-base font-extrabold text-stone-900 tracking-tight font-sans">
                  {activeCompany?.name || "Amazizi Services"}
                </h1>
                <span className="bg-stone-100 text-stone-800 font-bold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider">Campaign Engine v4.0</span>
              </div>
              <p className="text-[10px] text-stone-500 font-medium font-sans">Bespoke Strategic Advisory & Multi-Channel Distribution Coordinator</p>
            </div>
          </div>

          {/* Multi-company workspace dropdown */}
          <div className="flex items-center gap-3">
            {loading ? (
              <div className="w-48 h-10 bg-slate-100 rounded-xl animate-pulse" />
            ) : (
              <CompanySelector
                companies={companies}
                activeCompanyId={activeCompanyId}
                onSelectCompany={setActiveCompanyId}
                onAddCompany={handleAddCompany}
              />
            )}
          </div>
        </div>
      </header>

      {/* Primary Grid Layout Frame */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {loading ? (

          <div className="py-24 flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="animate-spin text-blue-600" size={32} />
            <p className="text-xs font-semibold text-slate-500 font-mono">Initializing corporate tenant configurations...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-900 p-5 rounded-2xl flex flex-col items-center justify-center text-center space-y-3">
            <p className="font-bold">System Connection Loss Detected</p>
            <p className="text-xs opacity-90 max-w-md">{error}</p>
            <button
              id="btn-retry-sync"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-red-600 hover:bg-red-750 text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            
            {/* Primary Router Switch Tabs */}
            <div className="flex border-b border-stone-200 gap-1 overflow-x-auto pb-px">
              <button
                id="tab-btn-dashboard"
                onClick={() => setActiveTab("dashboard")}
                className="py-3 px-5 text-xs font-bold transition-all border-b-2 whitespace-nowrap cursor-pointer"
                style={{
                  borderBottomColor: activeTab === "dashboard" ? brandColor : "transparent",
                  color: activeTab === "dashboard" ? brandColor : "#78716c",
                }}
              >
                🔮 General Workspace Dashboard
              </button>

              <button
                id="tab-btn-compose"
                onClick={() => setActiveTab("compose")}
                className="py-3 px-5 text-xs font-bold transition-all border-b-2 whitespace-nowrap cursor-pointer"
                style={{
                  borderBottomColor: activeTab === "compose" ? brandColor : "transparent",
                  color: activeTab === "compose" ? brandColor : "#78716c",
                }}
              >
                ✨ AI Campaign Composer
              </button>

              <button
                id="tab-btn-calendar"
                onClick={() => setActiveTab("calendar")}
                className="py-3 px-5 text-xs font-bold transition-all border-b-2 whitespace-nowrap cursor-pointer"
                style={{
                  borderBottomColor: activeTab === "calendar" ? brandColor : "transparent",
                  color: activeTab === "calendar" ? brandColor : "#78716c",
                }}
              >
                📅 Editorial Queue Calendar
              </button>

              <button
                id="tab-btn-accounts"
                onClick={() => setActiveTab("accounts")}
                className="py-3 px-5 text-xs font-bold transition-all border-b-2 whitespace-nowrap cursor-pointer"
                style={{
                  borderBottomColor: activeTab === "accounts" ? brandColor : "transparent",
                  color: activeTab === "accounts" ? brandColor : "#78716c",
                }}
              >
                🔒 Authorized Publisher Keys
              </button>

              <button
                id="tab-btn-companies"
                onClick={() => setActiveTab("companies")}
                className="py-3 px-5 text-xs font-bold transition-all border-b-2 whitespace-nowrap cursor-pointer"
                style={{
                  borderBottomColor: activeTab === "companies" ? brandColor : "transparent",
                  color: activeTab === "companies" ? brandColor : "#78716c",
                }}
              >
                🏢 Strategic Corporate Registry
              </button>
            </div>

            {/* Render Active View Router Block with Context Data */}
            {activeTab === "dashboard" && activeCompany && (
              <DashboardView
                activeCompany={activeCompany}
                accounts={accounts}
                posts={posts}
                logs={logs}
                onTriggerPublish={handleTriggerPublish}
                onNavigateToCompose={() => setActiveTab("compose")}
              />
            )}

            {activeTab === "compose" && activeCompany && (
              <ComposeView
                activeCompany={activeCompany}
                accounts={accounts}
                onAddPost={handleAddPost}
              />
            )}

            {activeTab === "calendar" && activeCompany && (
              <CalendarQueueView
                activeCompany={activeCompany}
                posts={posts}
                accounts={accounts}
                onTriggerPublish={handleTriggerPublish}
                onDeletePost={handleDeletePost}
                onUpdatePost={handleUpdatePost}
              />
            )}

            {activeTab === "accounts" && activeCompany && (
              <AccountsView
                activeCompany={activeCompany}
                companies={companies}
                accounts={accounts}
                onToggleAccount={handleToggleAccount}
                onAddAccount={handleAddAccount}
                onUpdateAccount={handleUpdateAccount}
                onDeleteAccount={handleDeleteAccount}
              />
            )}

            {activeTab === "companies" && (
              <CompaniesView
                companies={companies}
                accounts={accounts}
                posts={posts}
                activeCompanyId={activeCompanyId}
                onAddCompany={handleAddCompany}
                onUpdateCompany={handleUpdateCompany}
                onDeleteCompany={handleDeleteCompany}
                onSelectCompany={setActiveCompanyId}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer System Strip */}
      <footer className="bg-white border-t border-slate-200 mt-24 py-8 text-xs text-slate-400 font-mono">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>© 2026 SaaS Social Scheduling Services. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="flex items-center gap-1"><Wifi size={12} className="text-emerald-500" /> Automated Cron Executions online</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
