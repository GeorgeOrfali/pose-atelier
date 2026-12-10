export type Language = "en" | "sv";

export type ShootStatus = "draft" | "in_review" | "submitted";

export type PoseVote = "love" | "maybe" | "pass" | null;

export type PoseSource = "upload" | "ai_sketch" | "ai_photo" | "library";

export type CommentAuthorRole = "client" | "photographer";

export interface StudioSettings {
  id: string;
  studioName: string;
  tagline: string;
  logoUrl: string | null;
  whatsappPhone: string; // e.g. "+46701234567"
  defaultLanguage: Language;
  dashboardPassword: string; // hashed or plain in local mode, checked via auth helper
  updatedAt: string;
}

export interface LibraryPose {
  id: string;
  title: string;
  clientCue: string;
  photographerNote: string;
  imageUrl: string | null;
  svgSketch: string | null;
  tags: string[];
  source: Exclude<PoseSource, "library">;
  createdAt: string;
}

export interface PoseComment {
  id: string;
  shootPoseId: string;
  authorRole: CommentAuthorRole;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface ShootPose {
  id: string;
  lookId: string;
  shootId: string;
  libraryPoseId: string | null;
  title: string;
  clientCue: string;
  photographerNote: string;
  imageUrl: string | null;
  svgSketch: string | null;
  tags: string[];
  source: PoseSource;
  orderIndex: number;
  clientVote: PoseVote;
  shotCompleted: boolean;
  comments: PoseComment[];
  createdAt: string;
}

export interface ShootLook {
  id: string;
  shootId: string;
  title: string;
  description: string;
  orderIndex: number;
  poses: ShootPose[];
}

export interface ClientInspiration {
  id: string;
  shootId: string;
  uploaderName: string;
  imageUrl: string;
  note: string;
  createdAt: string;
}

export interface Shoot {
  id: string;
  title: string;
  clientName: string;
  shootDate: string | null;
  location: string;
  welcomeMessage: string;
  language: Language;
  shareToken: string;
  pinCode: string | null; // Optional 4-digit PIN
  allowClientUploads: boolean;
  status: ShootStatus;
  submittedAt: string | null;
  createdAt: string;
  updatedAt: string;
  looks: ShootLook[];
  inspirations: ClientInspiration[];
}

export interface ShootSummary extends Omit<Shoot, "looks" | "inspirations"> {
  lookCount: number;
  poseCount: number;
  loveCount: number;
  maybeCount: number;
  passCount: number;
  commentCount: number;
  inspirationCount: number;
  shotCount: number;
  coverImageUrl: string | null;
  coverSvgSketch: string | null;
}

/** Public client-safe pose (strips photographerNote!) */
export interface PublicShootPose {
  id: string;
  lookId: string;
  title: string;
  clientCue: string;
  imageUrl: string | null;
  svgSketch: string | null;
  tags: string[];
  orderIndex: number;
  clientVote: PoseVote;
  comments: PoseComment[];
}

export interface PublicShootLook {
  id: string;
  title: string;
  description: string;
  orderIndex: number;
  poses: PublicShootPose[];
}

export interface PublicShoot {
  id: string;
  title: string;
  clientName: string;
  shootDate: string | null;
  location: string;
  welcomeMessage: string;
  language: Language;
  allowClientUploads: boolean;
  status: ShootStatus;
  submittedAt: string | null;
  requiresPin: boolean;
  looks: PublicShootLook[];
  inspirations: ClientInspiration[];
  studio: {
    studioName: string;
    tagline: string;
    logoUrl: string | null;
    whatsappPhone: string;
  };
}

export interface GeneratedPoseSuggestion {
  title: string;
  clientCue: string;
  photographerNote: string;
  framing: string;
  lighting: string;
  tags: string[];
  imageUrl: string | null;
  imagePrompt?: string;
  svgSketch: string;
  source: "ai_sketch" | "ai_photo";
}

export interface RuntimeStatus {
  storageMode: "supabase" | "local";
  aiMode: "gemini" | "local_preview";
  photoAiMode: "cloudflare" | "huggingface" | "bundled";
  hasEnvPassword: boolean;
}
