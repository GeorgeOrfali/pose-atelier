import type {
  ClientInspiration,
  CommentAuthorRole,
  Language,
  LibraryPose,
  PoseComment,
  PoseSource,
  PoseVote,
  Shoot,
  ShootLook,
  ShootPose,
  ShootStatus,
  ShootSummary,
  StudioSettings,
} from "@/lib/types";

export interface CreateShootInput {
  title: string;
  clientName: string;
  shootDate?: string | null;
  location?: string;
  welcomeMessage?: string;
  language?: Language;
  pinCode?: string | null;
  allowClientUploads?: boolean;
  initialLooks?: { title: string; description?: string }[];
}

export interface UpdateShootInput {
  title?: string;
  clientName?: string;
  shootDate?: string | null;
  location?: string;
  welcomeMessage?: string;
  language?: Language;
  pinCode?: string | null;
  allowClientUploads?: boolean;
  status?: ShootStatus;
}

export interface CreateLibraryPoseInput {
  title: string;
  clientCue: string;
  photographerNote: string;
  imageUrl?: string | null;
  svgSketch?: string | null;
  tags: string[];
  source: Exclude<PoseSource, "library">;
}

export interface UpdateLibraryPoseInput {
  title?: string;
  clientCue?: string;
  photographerNote?: string;
  imageUrl?: string | null;
  svgSketch?: string | null;
  tags?: string[];
}

export interface CreateShootPoseInput {
  shootId: string;
  lookId: string;
  libraryPoseId?: string | null;
  title: string;
  clientCue: string;
  photographerNote: string;
  imageUrl?: string | null;
  svgSketch?: string | null;
  tags?: string[];
  source: PoseSource;
}

export interface UpdateShootPoseInput {
  lookId?: string;
  title?: string;
  clientCue?: string;
  photographerNote?: string;
  imageUrl?: string | null;
  svgSketch?: string | null;
  tags?: string[];
  orderIndex?: number;
  clientVote?: PoseVote;
  shotCompleted?: boolean;
}

export interface DataRepository {
  // Studio Settings
  getSettings(): Promise<StudioSettings>;
  updateSettings(patch: Partial<Omit<StudioSettings, "id" | "updatedAt">>): Promise<StudioSettings>;

  // Library Poses
  listLibraryPoses(): Promise<LibraryPose[]>;
  createLibraryPose(input: CreateLibraryPoseInput): Promise<LibraryPose>;
  updateLibraryPose(id: string, patch: UpdateLibraryPoseInput): Promise<LibraryPose | null>;
  deleteLibraryPose(id: string): Promise<boolean>;

  // Shoots
  listShoots(): Promise<ShootSummary[]>;
  getShootById(id: string): Promise<Shoot | null>;
  getShootByShareToken(token: string): Promise<Shoot | null>;
  createShoot(input: CreateShootInput): Promise<Shoot>;
  updateShoot(id: string, patch: UpdateShootInput): Promise<Shoot | null>;
  deleteShoot(id: string): Promise<boolean>;

  // Looks
  createLook(shootId: string, title: string, description?: string): Promise<ShootLook>;
  updateLook(lookId: string, patch: { title?: string; description?: string; orderIndex?: number }): Promise<ShootLook | null>;
  deleteLook(lookId: string): Promise<boolean>;

  // Shoot Poses
  addPoseToLook(input: CreateShootPoseInput): Promise<ShootPose>;
  updateShootPose(poseId: string, patch: UpdateShootPoseInput): Promise<ShootPose | null>;
  deleteShootPose(poseId: string): Promise<boolean>;

  // Comments & Client Actions
  addPoseComment(
    poseId: string,
    authorRole: CommentAuthorRole,
    authorName: string,
    body: string
  ): Promise<PoseComment>;
  submitClientReview(shareToken: string): Promise<Shoot | null>;

  // Client Inspiration Uploads
  addClientInspiration(
    shootId: string,
    uploaderName: string,
    imageUrl: string,
    note: string
  ): Promise<ClientInspiration>;
  deleteClientInspiration(inspirationId: string): Promise<boolean>;

  // Media Upload
  saveUploadedImage(fileBuffer: Buffer, filename: string, contentType: string): Promise<string>;
}
