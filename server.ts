import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini client to prevent issues if key is not defined on startup
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined");
    }
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

// In-Memory Database for persistent experience during session
const INITIAL_COMPANIES = [
  {
    id: "co_1",
    name: "Amazizi Services",
    industry: "Strategic Advisory, Global Logistics & Investment Portfolio",
    keywords: "Infrastructure growth, Africa advisory, Enterprise logistics, Capital deployment",
    defaultTone: "Elite & Professional",
    logoText: "AM",
    color: "#c2410c", // Premium Bronze Terracotta / Amber
  },
  {
    id: "co_2",
    name: "Bloom Organics",
    industry: "Health, Wellness & Organic Goods",
    keywords: "Sustainability, Vegan, Organic skincare, Wellness routine, Green Living",
    defaultTone: "Warm & Cozy",
    logoText: "BO",
    color: "#10b981", // emerald
  },
  {
    id: "co_3",
    name: "Horizon Venture Labs",
    industry: "Tech Accelerator & Web3 Venture",
    keywords: "Web3, Decentralization, Startups, Cloud Scale, Dynamic, Next-Gen Venture",
    defaultTone: "Bold & Technical",
    logoText: "HV",
    color: "#8b5cf6", // violet
  },
  {
    id: "co_4",
    name: "Manie's Coffee Den",
    industry: "Specialty Coffee Roastery & Community Cafe",
    keywords: "Artisanal espresso, Single-origin beans, Barista workshops, Freshly baked pastries, Cozy workspace",
    defaultTone: "Eco-Conscious & Warm",
    logoText: "MC",
    color: "#b45309", // Warm amber / coffee brown
  }
];

const INITIAL_ACCOUNTS = [
  // Amazizi Services accounts
  { id: "acc_1", companyId: "co_1", platform: "twitter", handle: "@AmaziziServices", avatar: "🛡️", connected: true, followers: 34500 },
  { id: "acc_2", companyId: "co_1", platform: "linkedin", handle: "Amazizi Services Global", avatar: "🏛️", connected: true, followers: 82100 },
  { id: "acc_3", companyId: "co_1", platform: "facebook", handle: "AmaziziServices", avatar: "🌐", connected: true, followers: 16400 },
  { id: "acc_4", companyId: "co_1", platform: "instagram", handle: "@amazizi_services", avatar: "📸", connected: false, followers: 0 },

  // Bloom Organics accounts
  { id: "acc_5", companyId: "co_2", platform: "instagram", handle: "@bloom_organics", avatar: "🌿", connected: true, followers: 32500 },
  { id: "acc_6", companyId: "co_2", platform: "facebook", handle: "Bloom Organics Skincare", avatar: "🌸", connected: true, followers: 14200 },
  { id: "acc_7", companyId: "co_2", platform: "twitter", handle: "@BloomOrganic", avatar: "🌻", connected: true, followers: 4800 },
  { id: "acc_8", companyId: "co_2", platform: "linkedin", handle: "Bloom Organics", avatar: "🌱", connected: false, followers: 0 },

  // Horizon Venture Labs accounts
  { id: "acc_9", companyId: "co_3", platform: "twitter", handle: "@HorizonVentures", avatar: "⚡", connected: true, followers: 98100 },
  { id: "acc_10", companyId: "co_3", platform: "linkedin", handle: "Horizon Venture Labs", avatar: "🚀", connected: true, followers: 16400 },
  { id: "acc_11", companyId: "co_3", platform: "facebook", handle: "HorizonVentureTech", avatar: "🌌", connected: false, followers: 0 },
  { id: "acc_12", companyId: "co_3", platform: "instagram", handle: "@horizon_labs", avatar: "📡", connected: true, followers: 24700 },

  // Manie's Coffee Den accounts
  { id: "acc_13", companyId: "co_4", platform: "instagram", handle: "@manies_coffeedan", avatar: "☕", connected: true, followers: 8500 },
  { id: "acc_14", companyId: "co_4", platform: "twitter", handle: "@ManiesCoffeeDen", avatar: "🐦", connected: true, followers: 3100 },
  { id: "acc_15", companyId: "co_4", platform: "facebook", handle: "Manies Coffee Den", avatar: "🍪", connected: true, followers: 12400 },
];

let database = {
  companies: [...INITIAL_COMPANIES],
  accounts: [...INITIAL_ACCOUNTS],
  posts: [
    // Pre-populated scheduled posts
    {
      id: "p_1",
      companyId: "co_1",
      platforms: ["twitter", "linkedin"],
      caption: "Precision in deployment lies at the heart of resilient infrastructure. At Amazizi Services, we synchronize heavy logistics with strategic advising, helping legacy projects scale across emerging markets securely.",
      hashtags: ["StrategicAdvisory", "CapexInvestment", "EnterpriseLogistics", "AfricaGrowth"],
      imagePrompt: "A minimal, modern architectural abstract illustration of sleek rust-colored and cream skyscrapers with golden light beams, representing legacy asset coordination.",
      imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=720&auto=format&fit=crop",
      isVideo: false,
      scheduledTime: "2026-05-25T14:30:00Z", // Tomorrow
      status: "scheduled", // scheduled | published | draft
      postedAt: null,
      customImagePromptUsed: false
    },
    {
      id: "p_2",
      companyId: "co_2",
      platforms: ["instagram", "facebook"],
      caption: "Formulated directly from nature's richest wild harvests. Our botanical serum infuses cold-pressed rosehip and clarifying tea tree to naturally restore your skin's protective barrier overnight. 🌹✨",
      hashtags: ["OrganicSkincare", "BotanicalBeauty", "GreenRoutine", "VeganSerum"],
      imagePrompt: "An artistic close-up of amber skincare bottles and green velvet leaves resting on wet cobblestones, framed by a soft, warm rays of sunlight.",
      imageUrl: "https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?q=80&w=720&auto=format&fit=crop",
      isVideo: false,
      scheduledTime: "2026-05-26T09:00:00Z",
      status: "scheduled",
      postedAt: null,
      customImagePromptUsed: false
    },
    {
      id: "p_3",
      companyId: "co_3",
      platforms: ["twitter", "linkedin", "instagram"],
      caption: "We are thrilled to open applications for the Horizon Summer Acceleration Cohort. Offering $250k in zero-equity growth capital, expert cloud credits, and direct mentorship from founders who have crossed $100M ARR.",
      hashtags: ["VentureFunding", "TechAccelerators", "FounderSupport", "CloudScale"],
      imagePrompt: "A high-contrast cinematic wide shot of a futuristic modular rocket launchpad at dusk with soft violet neon status lights surrounding it.",
      imageUrl: "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?q=80&w=720&auto=format&fit=crop",
      isVideo: true,
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-stars-in-space-background-1611-large.mp4",
      scheduledTime: "2026-05-27T16:00:00Z",
      status: "scheduled",
      postedAt: null,
      customImagePromptUsed: false
    },
    {
      id: "p_recent_1",
      companyId: "co_1",
      platforms: ["linkedin"],
      caption: "Quarterly Advisory Summary: Guided by premium market insights, Amazizi Services has successfully steered asset reallocation for three major transport hubs. Continuity, insight, and local expertise are non-negotiable.",
      hashtags: ["AssetManagement", "AdvisoryExcellence", "GlobalLogistics"],
      imagePrompt: "A warm mahogany wood conference table showing blueprints and an elegant brass globe in soft office light.",
      imageUrl: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=720&auto=format&fit=crop",
      isVideo: false,
      scheduledTime: "2026-05-23T10:00:00Z", // Past
      status: "published",
      postedAt: "2026-05-23T10:02:11Z",
      customImagePromptUsed: false,
      metrics: { impressions: 14890, clicks: 812, engagements: 1304 }
    },
    {
      id: "p_recent_2",
      companyId: "co_2",
      platforms: ["instagram"],
      caption: "Sunday stillness is the ultimate act of wellness. Pour yourself a hot matcha, leave notifications in the other room, and listen to the birds. Your nervous system will thank you. 🍵🌿",
      hashtags: ["MatchaSunday", "MindfulLiving", "SlowingDown"],
      imagePrompt: "Warm morning rays highlighting a ceramic cup filled with green frothy matcha on standard linen sheets.",
      imageUrl: "https://images.unsplash.com/photo-1536256263959-770b48d82b0a?q=80&w=720&auto=format&fit=crop",
      isVideo: false,
      scheduledTime: "2026-05-24T08:00:00Z", // Past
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
      scheduledTime: "2026-05-24T14:30:00Z", // Past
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
      scheduledTime: "2026-05-27T09:00:00Z", // Upcoming
      status: "scheduled",
      postedAt: null,
      customImagePromptUsed: false
    }
  ],
  postingQueueLogs: [] as any[]
};

// API: Get App State
app.get("/api/state", (req, res) => {
  res.json(database);
});

// API: Save / Edit Post
app.post("/api/posts", (req, res) => {
  const postData = req.body;
  
  if (postData.id) {
    // Edit existing
    const idx = database.posts.findIndex(p => p.id === postData.id);
    if (idx > -1) {
      database.posts[idx] = { 
        ...database.posts[idx], 
        ...postData,
        // Make sure date formats are correct
      };
      return res.json({ success: true, post: database.posts[idx] });
    }
    return res.status(404).json({ error: "Post not found" });
  } else {
    // Add new
    const newPost = {
      id: "p_" + Date.now(),
      companyId: postData.companyId,
      platforms: postData.platforms || ["twitter"],
      caption: postData.caption || "",
      hashtags: postData.hashtags || [],
      imagePrompt: postData.imagePrompt || "Abstract social media campaign graphics",
      imageUrl: postData.imageUrl || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=720&auto=format&fit=crop",
      isVideo: !!postData.isVideo,
      videoUrl: postData.videoUrl || null,
      scheduledTime: postData.scheduledTime || new Date(Date.now() + 86400000).toISOString(),
      status: postData.status || "scheduled",
      postedAt: null,
      customImagePromptUsed: !!postData.customImagePromptUsed,
      metrics: postData.status === "published" ? { impressions: Math.floor(Math.random() * 500) + 10, clicks: 0, engagements: 0 } : undefined
    };
    database.posts.push(newPost);
    res.json({ success: true, post: newPost });
  }
});

// API: Delete Post
app.delete("/api/posts/:id", (req, res) => {
  const { id } = req.params;
  const initialLen = database.posts.length;
  database.posts = database.posts.filter(p => p.id !== id);
  if (database.posts.length < initialLen) {
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Post not found" });
  }
});

// API: Trigger Immediate Post (Simulated automation run)
app.post("/api/posts/trigger-publish/:id", (req, res) => {
  const { id } = req.params;
  const post = database.posts.find(p => p.id === id);
  if (post) {
    post.status = "published";
    post.postedAt = new Date().toISOString();
    post.metrics = {
      impressions: Math.floor(Math.random() * 3200) + 1200,
      clicks: Math.floor(Math.random() * 250) + 40,
      engagements: Math.floor(Math.random() * 600) + 110
    };
    
    // Log trace
    database.postingQueueLogs.unshift({
      id: "log_" + Date.now(),
      postId: post.id,
      companyId: post.companyId,
      platforms: [...post.platforms],
      captionExcerpt: post.caption.slice(0, 60) + "...",
      timestamp: new Date().toISOString(),
      status: "success",
      targetAccounts: database.accounts
        .filter(a => a.companyId === post.companyId && post.platforms.includes(a.platform) && a.connected)
        .map(a => `${a.platform} (${a.handle})`)
    });

    res.json({ success: true, post });
  } else {
    res.status(404).json({ error: "Post not found" });
  }
});

// API: Add or update company profile
app.post("/api/companies", (req, res) => {
  const companyData = req.body;
  if (companyData.id) {
    const idx = database.companies.findIndex(c => c.id === companyData.id);
    if (idx > -1) {
      database.companies[idx] = { ...database.companies[idx], ...companyData };
      res.json({ success: true, company: database.companies[idx] });
    } else {
      res.status(404).json({ error: "Company not found" });
    }
  } else {
    const newCompany = {
      id: "co_" + Date.now(),
      name: companyData.name || "Unnamed Enterprise",
      industry: companyData.industry || "General Business",
      keywords: companyData.keywords || "",
      defaultTone: companyData.defaultTone || "Professional",
      logoText: (companyData.name || "XX").slice(0,2).toUpperCase(),
      color: companyData.color || "#64748b"
    };
    database.companies.push(newCompany);
    // Auto-create accounts for the new company
    ["twitter", "linkedin", "facebook", "instagram"].forEach((plat, index) => {
      database.accounts.push({
        id: "acc_" + Date.now() + "_" + index,
        companyId: newCompany.id,
        platform: plat,
        handle: `@${newCompany.name.toLowerCase().replace(/\s+/g, "")}`,
        avatar: plat === "twitter" ? "🐦" : plat === "linkedin" ? "💼" : plat === "facebook" ? "📘" : "📸",
        connected: index < 2, // Auto-connect 2 accounts for testing
        followers: index < 2 ? Math.floor(Math.random() * 12000) + 500 : 0
      });
    });
    res.json({ success: true, company: newCompany });
  }
});

// API: Delete company profile with master tenant protection
app.delete("/api/companies/:id", (req, res) => {
  const { id } = req.params;
  if (id === "co_1") {
    return res.status(403).json({ error: "Decommissioning the primary Amazizi Services master tenant is prohibited." });
  }
  const initialLen = database.companies.length;
  database.companies = database.companies.filter(c => c.id !== id);
  if (database.companies.length < initialLen) {
    // Clear orphan posts and target channels for clean database integrity
    database.accounts = database.accounts.filter(a => a.companyId !== id);
    database.posts = database.posts.filter(p => p.companyId !== id);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Company registry not found." });
  }
});

// API: Set Target Account Connection Status
app.post("/api/accounts/toggle", (req, res) => {
  const { id } = req.body;
  const acc = database.accounts.find(a => a.id === id);
  if (acc) {
    acc.connected = !acc.connected;
    acc.followers = acc.connected ? Math.floor(Math.random() * 15000) + 800 : 0;
    res.json({ success: true, account: acc });
  } else {
    res.status(404).json({ error: "Account not found" });
  }
});

// API: Save / Edit Account
app.post("/api/accounts", (req, res) => {
  const accountData = req.body;
  if (accountData.id) {
    const idx = database.accounts.findIndex(a => a.id === accountData.id);
    if (idx > -1) {
      database.accounts[idx] = {
        ...database.accounts[idx],
        ...accountData,
        followers: Number(accountData.followers) || 0
      };
      res.json({ success: true, account: database.accounts[idx] });
    } else {
      res.status(404).json({ error: "Account not found" });
    }
  } else {
    const newAccount = {
      id: "acc_" + Date.now(),
      companyId: accountData.companyId || "co_1",
      platform: accountData.platform || "twitter",
      handle: accountData.handle || `@handle_${Date.now().toString().slice(-4)}`,
      avatar: accountData.avatar || (accountData.platform === "twitter" ? "🛡️" : accountData.platform === "linkedin" ? "🏛️" : accountData.platform === "facebook" ? "🌐" : "📸"),
      connected: accountData.connected !== undefined ? accountData.connected : true,
      followers: Number(accountData.followers) || 0
    };
    database.accounts.push(newAccount);
    res.json({ success: true, account: newAccount });
  }
});

// API: Delete Account
app.delete("/api/accounts/:id", (req, res) => {
  const { id } = req.params;
  const initialLen = database.accounts.length;
  database.accounts = database.accounts.filter(a => a.id !== id);
  if (database.accounts.length < initialLen) {
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Account not found" });
  }
});

// Core AI Caption Generation endpoint
app.post("/api/generate-captions", async (req, res) => {
  const { topic, tone, platforms, companyContext } = req.body;

  if (!topic) {
    return res.status(400).json({ error: "Post topic theme is required" });
  }
  if (!platforms || !Array.isArray(platforms) || platforms.length === 0) {
    return res.status(400).json({ error: "At least one target platform must be specified" });
  }

  try {
    const ai = getGeminiClient();

    const companyInfoStr = companyContext 
      ? `Company Name: "${companyContext.name}" inside the "${companyContext.industry || "General"}" sector (Main Keywords: "${companyContext.keywords || "None"}").`
      : "Generic social media brand focus.";

    const promptMessage = `
You are an expert Social Media Marketing Copywriter and AI Campaign Planner.
Generate customized high-conversion captions and creative image generation prompts for ${platforms.join(", ")} on the core topic: "${topic}".

Context for positioning:
${companyInfoStr}
Selected Branding / Creative Tone constraints: "${tone || "Professional and Engaging"}"

For each of the requested platforms [${platforms.join(", ")}], you MUST write a distinct, tailored version that conforms to that network's cultural style and structural limits:
1. twitter: High-energy, snappy, extremely punchy, max 260 characters (excluding hashtags), with high relevance emojis.
2. linkedin: Professional, intellectual, structured with paragraph line breaks, insightful takeaways, no excessive slang, maximum authority.
3. facebook: Interactive, storytelling-driven, clear call-to-action (CTA), conversational.
4. instagram: Heavily visual-centric tone, engaging first line, rich emojis, clean layout structure, and rich tag clusters.

Your response MUST match the requested platforms exactly.
For each platform, you must also define:
- An array of highly targeted hashtags (between 2 to 5 items)
- A highly descriptive 'imagePrompt' that could be fed into an AI image generator to compose a bespoke illustration/asset relating to the caption content. Avoid generic stock photos; think metaphorical, clean, high-concept visual scenes with modern artistic styling.

You MUST satisfy the schema exactly.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptMessage,
      config: {
        systemInstruction: "You are a master social manager writing content across major networks for multiple companies. Be creative, write captivating hooks, use native platform spacing, and output pure JSON matching the requested schema. Do not output anything other than standard JSON.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            posts: {
              type: Type.ARRAY,
              description: "The list of platform-specific custom entries generated",
              items: {
                type: Type.OBJECT,
                properties: {
                  platform: {
                    type: Type.STRING,
                    description: "Lower-cased name of the platform: 'twitter', 'linkedin', 'facebook', or 'instagram'"
                  },
                  content: {
                    type: Type.STRING,
                    description: "The absolute high-conversion post caption text, with beautiful paragraphing or emoji layouts suited to the platform."
                  },
                  hashtags: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.STRING
                    },
                    description: "2 to 5 targeted keywords/tags for organic discoverability without the '#' symbol prefixes."
                  },
                  imagePrompt: {
                    type: Type.STRING,
                    description: "Bespoke creative design prompt describing a highly beautiful, metaphoric, digital art composition representing the subject."
                  }
                },
                required: ["platform", "content", "hashtags", "imagePrompt"]
              }
            }
          },
          required: ["posts"]
        }
      }
    });

    const parsedResponse = JSON.parse(response.text || "{}");
    res.json(parsedResponse);

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    
    // In case of error, or NO GEMINI_API_KEY, let's return a detailed message and a high-fidelity simulator mock so the application is STILL 100% testable and robust
    const isKeyMissing = error.message && error.message.includes("is not defined");
    
    // Create a simulation fallback that serves beautiful posts matching the topic so the user gets a working prototype even without a key, with a nice warning message
    const simulationFallbackPosts = platforms.map(plat => {
      let customContent = "";
      let tags: string[] = ["SchedulingAutomation", "SocialGrowth"];
      let imgPrompt = `Visual flat vector art illustrating ${topic}`;

      if (plat === "twitter") {
        customContent = `⚡ Automated posting is game-changing. Streamlining content for "${topic}" on Twitter lets creators focus on conversation rather than logistics. Let's build with organic reach! 📈🚀`;
        tags = ["Automation", "SocialMarketing", "XMarketing"];
      } else if (plat === "linkedin") {
        customContent = `In the modern digital landscape, consistent narrative-building is the highest leverage strategy for company growth.\n\nAutomating the scheduling of campaigns surrounding our main thesis, "${topic}", permits our operational teams to spend less time shuffling assets and more time talking to stakeholders. High execution beats pure speculation.`;
        tags = ["ProductivityEngine", "SaaSStrategy", "ScaleUp"];
      } else if (plat === "facebook") {
        customContent = `Scaling multi-channel workflows doesn't mean losing the human element. For "${topic}", automatic coordination gives company builders their time back to construct deeper relationships. What scheduling engines do you rely on? We'd love to chat below! 👇☀️`;
        tags = ["DigitalWorkflow", "SaaSLife", "CommunityFirst"];
      } else {
        customContent = `Visual flow + AI precision = infinite discovery. 🌱✨\n\nDesigning custom media for "${topic}" across platforms is our favorite part of the scheduling ecosystem. Take details off your mind and let AI schedule your next grand launch.`;
        tags = ["MediaBranding", "CreativeStudio", "ContentCreator"];
      }

      return {
        platform: plat,
        content: customContent,
        hashtags: tags,
        imagePrompt: imgPrompt
      };
    });

    res.json({
      posts: simulationFallbackPosts,
      warning: isKeyMissing 
        ? "GEMINI_API_KEY variable is missing. This response is powered by our high-fidelity client-server simulation engine. Enter your Gemini API key in the Setup panel to enable live AI caption generations."
        : `An error occurred with the Gemini API (${error.message || "Unknown error"}). Displaying simulated professional drafts.`
    });
  }
});


// Express server/client integration setup
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Social Scheduler Service] Container listening on http://localhost:${PORT}`);
  });
}

start();
