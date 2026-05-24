export interface Company {
  id: string;
  name: string;
  industry: string;
  keywords: string;
  defaultTone: string;
  logoText: string;
  color: string;
}

export interface Account {
  id: string;
  companyId: string;
  platform: string;
  handle: string;
  avatar: string;
  connected: boolean;
  followers: number;
}

export interface Post {
  id: string;
  companyId: string;
  platforms: string[];
  caption: string;
  hashtags: string[];
  imagePrompt: string;
  imageUrl: string;
  isVideo: boolean;
  videoUrl?: string | null;
  scheduledTime: string;
  status: "scheduled" | "published" | "draft";
  postedAt: string | null;
  customImagePromptUsed?: boolean;
  metrics?: {
    impressions: number;
    clicks: number;
    engagements: number;
  };
}

export interface PostingLog {
  id: string;
  postId: string;
  companyId: string;
  platforms: string[];
  captionExcerpt: string;
  timestamp: string;
  status: "success" | "failed";
  targetAccounts: string[];
}

export interface AppState {
  companies: Company[];
  accounts: Account[];
  posts: Post[];
  postingQueueLogs: PostingLog[];
}
