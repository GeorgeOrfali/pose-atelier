import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { EDITORIAL_SKETCHES, POSE_ILLUSTRATIONS } from "@/lib/svg-sketches";
import type {
  ClientInspiration,
  CommentAuthorRole,
  LibraryPose,
  PoseComment,
  Shoot,
  ShootLook,
  ShootPose,
  ShootSummary,
  StudioSettings,
} from "@/lib/types";
import type {
  CreateLibraryPoseInput,
  CreateShootInput,
  CreateShootPoseInput,
  DataRepository,
  UpdateLibraryPoseInput,
  UpdateShootInput,
  UpdateShootPoseInput,
} from "./types";

interface LocalDatabase {
  settings: StudioSettings;
  libraryPoses: LibraryPose[];
  shoots: Shoot[];
}

const IS_READONLY_FS = Boolean(process.env.VERCEL);
const DATA_DIR = IS_READONLY_FS
  ? path.join("/tmp", "pose-atelier-data")
  : path.join(process.cwd(), ".local-data");
const DB_PATH = path.join(DATA_DIR, "db.json");
const UPLOAD_DIR = IS_READONLY_FS
  ? path.join("/tmp", "pose-atelier-uploads")
  : path.join(process.cwd(), "public", "uploads");

function stripUndefined<T extends object>(obj: T): Partial<T> {
  const out: Partial<T> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      (out as Record<string, unknown>)[k] = v;
    }
  }
  return out;
}

function nowIso(): string {
  return new Date().toISOString();
}

function generateId(): string {
  return crypto.randomUUID();
}

function generateShareToken(): string {
  return crypto.randomBytes(9).toString("base64url");
}

function buildSeedDatabase(): LocalDatabase {
  const created = nowIso();

  const lib1Id = generateId();
  const lib2Id = generateId();
  const lib3Id = generateId();
  const lib4Id = generateId();
  const lib5Id = generateId();
  const lib6Id = generateId();
  const lib7Id = generateId();
  const lib8Id = generateId();

  const libraryPoses: LibraryPose[] = [
    {
      id: lib1Id,
      title: "Over-the-Shoulder Turn",
      clientCue:
        "Turn your body 45° away from the camera, drop your front shoulder slightly, and glance softly back over your shoulder with a relaxed jaw.",
      photographerNote:
        "85mm f/2.0 · Key softbox 45° camera-right · Shoot just above eye level to lengthen the neck.",
      imageUrl: POSE_ILLUSTRATIONS.over_shoulder,
      svgSketch: EDITORIAL_SKETCHES.over_shoulder,
      tags: ["Portrait", "Editorial", "Studio", "Standing"],
      source: "ai_sketch",
      createdAt: created,
    },
    {
      id: lib2Id,
      title: "Window Light Seated Profile",
      clientCue:
        "Sit sideways on the bench near the window, lean gently forward with one elbow resting on your knee, and look softly toward the daylight.",
      photographerNote:
        "50mm f/1.8 · Natural side-light from north window · Expose for highlights, keep shadow side rich.",
      imageUrl: POSE_ILLUSTRATIONS.seated_window,
      svgSketch: EDITORIAL_SKETCHES.seated_window,
      tags: ["Portrait", "Seated", "Natural Light", "Editorial"],
      source: "ai_sketch",
      createdAt: created,
    },
    {
      id: lib3Id,
      title: "Mid-Stride Coat Motion",
      clientCue:
        "Walk slowly toward the camera at an easy pace, let your coat catch a little air, and glance slightly off-lens as you take a long step.",
      photographerNote:
        "35mm f/2.8 · 1/640s continuous AF · Capture when the front foot just clears the ground.",
      imageUrl: POSE_ILLUSTRATIONS.editorial_walk,
      svgSketch: EDITORIAL_SKETCHES.editorial_walk,
      tags: ["Editorial", "Standing", "Outdoor", "Motion"],
      source: "ai_sketch",
      createdAt: created,
    },
    {
      id: lib4Id,
      title: "Forehead Touch Embrace",
      clientCue:
        "Step close, wrap one arm softly around each other's waist, close your eyes for a breath, and let your foreheads rest gently together.",
      photographerNote:
        "85mm f/1.8 · Golden hour backlight · Step back so they have space to settle into the moment.",
      imageUrl: POSE_ILLUSTRATIONS.couples_embrace,
      svgSketch: EDITORIAL_SKETCHES.couples_embrace,
      tags: ["Couples", "Close-up", "Outdoor", "Intimate"],
      source: "ai_sketch",
      createdAt: created,
    },
    {
      id: lib5Id,
      title: "Collarbone Soft Hand Close-Up",
      clientCue:
        "Bring your fingers lightly to your collarbone with relaxed wrists—almost hovering rather than pressing—and keep a calm, open gaze.",
      photographerNote:
        "85mm f/2.2 · Large octabox overhead + silver bounce below · Watch finger angle so edges stay slender.",
      imageUrl: POSE_ILLUSTRATIONS.collarbone_closeup,
      svgSketch: EDITORIAL_SKETCHES.collarbone_closeup,
      tags: ["Portrait", "Close-up", "Studio", "Beauty"],
      source: "ai_sketch",
      createdAt: created,
    },
    {
      id: lib6Id,
      title: "Architectural Wall Lean",
      clientCue:
        "Rest one shoulder blade lightly against the wall, tuck one thumb into your pocket, and bend your outside knee with the heel resting back.",
      photographerNote:
        "50mm f/2.5 · Open shade against warm plaster · Keep vertical wall lines straight in frame.",
      imageUrl: POSE_ILLUSTRATIONS.leaning_wall,
      svgSketch: EDITORIAL_SKETCHES.leaning_wall,
      tags: ["Editorial", "Standing", "Outdoor", "Branding"],
      source: "ai_sketch",
      createdAt: created,
    },
    {
      id: lib7Id,
      title: "Studio Stool Staggered Lines",
      clientCue:
        "Sit near the front edge of the stool with one foot on the floor and the other hooked on the rung, resting one hand effortlessly on the seat.",
      photographerNote:
        "50mm f/4.0 · Single feathered key light on seamless paper · Great for crisp editorial full-body.",
      imageUrl: POSE_ILLUSTRATIONS.stool_profile,
      svgSketch: EDITORIAL_SKETCHES.stool_profile,
      tags: ["Portrait", "Seated", "Studio", "Branding"],
      source: "ai_sketch",
      createdAt: created,
    },
    {
      id: lib8Id,
      title: "Hand-in-Hand Candid Walk",
      clientCue:
        "Walk side-by-side holding hands, bump shoulders playfully, and look over at each other mid-laugh rather than straight into the lens.",
      photographerNote:
        "35mm f/2.0 · Walk backwards ahead of them · Cue a quiet prompt so the laughter feels genuine.",
      imageUrl: POSE_ILLUSTRATIONS.couples_walk,
      svgSketch: EDITORIAL_SKETCHES.couples_walk,
      tags: ["Couples", "Outdoor", "Motion", "Standing"],
      source: "ai_sketch",
      createdAt: created,
    },
  ];

  // Sample Shoot 1 (English) — ready to explore immediately
  const shoot1Id = generateId();
  const look1Id = generateId();
  const look2Id = generateId();
  const pose1Id = generateId();
  const pose2Id = generateId();
  const pose3Id = generateId();
  const pose4Id = generateId();

  const shoot1: Shoot = {
    id: shoot1Id,
    title: "Autumn Studio Editorial",
    clientName: "Clara Lindholm",
    shootDate: "2026-12-18",
    location: "Södermalm Daylight Studio, Stockholm",
    welcomeMessage:
      "Hi Clara! Here are the pose ideas I curated for our two outfits. Tap Love, Maybe, or Pass on each one and leave any notes on angles or comfort—this helps us flow effortlessly on shoot day.",
    language: "en",
    shareToken: "clara-autumn-editorial",
    pinCode: null,
    allowClientUploads: true,
    status: "in_review",
    submittedAt: null,
    createdAt: created,
    updatedAt: created,
    inspirations: [],
    looks: [
      {
        id: look1Id,
        shootId: shoot1Id,
        title: "Look 1 — Ivory Blazer / Studio",
        description: "Clean editorial portraits on warm canvas backdrop with sculpted side-light.",
        orderIndex: 0,
        poses: [
          {
            id: pose1Id,
            lookId: look1Id,
            shootId: shoot1Id,
            libraryPoseId: lib1Id,
            title: "Over-the-Shoulder Turn",
            clientCue: libraryPoses[0].clientCue,
            photographerNote: libraryPoses[0].photographerNote,
            imageUrl: POSE_ILLUSTRATIONS.over_shoulder,
            svgSketch: EDITORIAL_SKETCHES.over_shoulder,
            tags: ["Portrait", "Editorial", "Studio"],
            source: "library",
            orderIndex: 0,
            clientVote: "love",
            shotCompleted: false,
            comments: [
              {
                id: generateId(),
                shootPoseId: pose1Id,
                authorRole: "client",
                authorName: "Clara Lindholm",
                body: "Love this angle! Could we try this with my hair swept to one side?",
                createdAt: created,
              },
              {
                id: generateId(),
                shootPoseId: pose1Id,
                authorRole: "photographer",
                authorName: "Atelier Nord",
                body: "Yes! Sweeping hair over the back shoulder will keep the jawline super clean.",
                createdAt: created,
              },
            ],
            createdAt: created,
          },
          {
            id: pose2Id,
            lookId: look1Id,
            shootId: shoot1Id,
            libraryPoseId: lib7Id,
            title: "Studio Stool Staggered Lines",
            clientCue: libraryPoses[6].clientCue,
            photographerNote: libraryPoses[6].photographerNote,
            imageUrl: POSE_ILLUSTRATIONS.stool_profile,
            svgSketch: EDITORIAL_SKETCHES.stool_profile,
            tags: ["Portrait", "Seated", "Studio"],
            source: "library",
            orderIndex: 1,
            clientVote: "love",
            shotCompleted: false,
            comments: [],
            createdAt: created,
          },
          {
            id: pose3Id,
            lookId: look1Id,
            shootId: shoot1Id,
            libraryPoseId: lib5Id,
            title: "Collarbone Soft Hand Close-Up",
            clientCue: libraryPoses[4].clientCue,
            photographerNote: libraryPoses[4].photographerNote,
            imageUrl: POSE_ILLUSTRATIONS.collarbone_closeup,
            svgSketch: EDITORIAL_SKETCHES.collarbone_closeup,
            tags: ["Portrait", "Close-up", "Studio"],
            source: "library",
            orderIndex: 2,
            clientVote: "maybe",
            shotCompleted: false,
            comments: [],
            createdAt: created,
          },
        ],
      },
      {
        id: look2Id,
        shootId: shoot1Id,
        title: "Look 2 — Cashmere Knit / Window Light",
        description: "Soft, intimate daylight frames near the tall studio windows.",
        orderIndex: 1,
        poses: [
          {
            id: pose4Id,
            lookId: look2Id,
            shootId: shoot1Id,
            libraryPoseId: lib2Id,
            title: "Window Light Seated Profile",
            clientCue: libraryPoses[1].clientCue,
            photographerNote: libraryPoses[1].photographerNote,
            imageUrl: POSE_ILLUSTRATIONS.seated_window,
            svgSketch: EDITORIAL_SKETCHES.seated_window,
            tags: ["Portrait", "Seated", "Natural Light"],
            source: "library",
            orderIndex: 0,
            clientVote: null,
            shotCompleted: false,
            comments: [],
            createdAt: created,
          },
        ],
      },
    ],
  };

  // Sample Shoot 2 (Swedish) with optional 4-digit PIN
  const shoot2Id = generateId();
  const s2Look1Id = generateId();
  const shoot2: Shoot = {
    id: shoot2Id,
    title: "Höstporträtt i Djurgården",
    clientName: "Erik & Maja",
    shootDate: "2026-12-22",
    location: "Rosendals Trädgård, Stockholm",
    welcomeMessage:
      "Hej Erik & Maja! Här är några avslappnade poseringar jag valt ut inför vår fotografering. Markera gärna vad ni älskar, kanske vill testa eller vill hoppa över – och skriv om ni har egna önskemål!",
    language: "sv",
    shareToken: "erik-maja-djurgarden",
    pinCode: "2468",
    allowClientUploads: true,
    status: "draft",
    submittedAt: null,
    createdAt: created,
    updatedAt: created,
    inspirations: [],
    looks: [
      {
        id: s2Look1Id,
        shootId: shoot2Id,
        title: "Look 1 — Gyllene timmen utomhus",
        description: "Varma, naturliga bilder i rörelse och nära porträtt bland träden.",
        orderIndex: 0,
        poses: [
          {
            id: generateId(),
            lookId: s2Look1Id,
            shootId: shoot2Id,
            libraryPoseId: lib4Id,
            title: "Panna mot panna – nära kram",
            clientCue:
              "Stå tätt intill varandra, lägg en arm mjukt runt midjan, slut ögonen en sekund och vila pannorna lätt mot varandra.",
            photographerNote:
              "85mm f/1.8 · Motljus i gyllene timmen · Låt dem landa i stunden innan avtryck.",
            imageUrl: POSE_ILLUSTRATIONS.couples_embrace,
            svgSketch: EDITORIAL_SKETCHES.couples_embrace,
            tags: ["Couples", "Outdoor", "Close-up"],
            source: "library",
            orderIndex: 0,
            clientVote: null,
            shotCompleted: false,
            comments: [],
            createdAt: created,
          },
          {
            id: generateId(),
            lookId: s2Look1Id,
            shootId: shoot2Id,
            libraryPoseId: lib8Id,
            title: "Hand i hand i rörelse",
            clientCue:
              "Promenera lugnt hand i hand mot kameran, titta på varandra och småskratta istället för att fokusera på linsen.",
            photographerNote: "35mm f/2.0 · 1/500s · Gå baklänges framför paret i mjukt motljus.",
            imageUrl: POSE_ILLUSTRATIONS.couples_walk,
            svgSketch: EDITORIAL_SKETCHES.couples_walk,
            tags: ["Couples", "Outdoor", "Motion"],
            source: "library",
            orderIndex: 1,
            clientVote: null,
            shotCompleted: false,
            comments: [],
            createdAt: created,
          },
        ],
      },
    ],
  };

  return {
    settings: {
      id: "default",
      studioName: "Atelier Nord",
      tagline: "Editorial Portrait & Storyboard Studio",
      logoUrl: null,
      whatsappPhone: "+46701234567",
      defaultLanguage: "en",
      dashboardPassword: "studio1234",
      updatedAt: created,
    },
    libraryPoses,
    shoots: [shoot1, shoot2],
  };
}

function summarizeShoot(shoot: Shoot): ShootSummary {
  const allPoses = shoot.looks.flatMap((l) => l.poses);
  const firstPose = allPoses[0];
  return {
    id: shoot.id,
    title: shoot.title,
    clientName: shoot.clientName,
    shootDate: shoot.shootDate,
    location: shoot.location,
    welcomeMessage: shoot.welcomeMessage,
    language: shoot.language,
    shareToken: shoot.shareToken,
    pinCode: shoot.pinCode,
    allowClientUploads: shoot.allowClientUploads ?? true,
    status: shoot.status,
    submittedAt: shoot.submittedAt,
    createdAt: shoot.createdAt,
    updatedAt: shoot.updatedAt,
    lookCount: shoot.looks.length,
    poseCount: allPoses.length,
    loveCount: allPoses.filter((p) => p.clientVote === "love").length,
    maybeCount: allPoses.filter((p) => p.clientVote === "maybe").length,
    passCount: allPoses.filter((p) => p.clientVote === "pass").length,
    commentCount: allPoses.reduce((sum, p) => sum + p.comments.length, 0),
    inspirationCount: (shoot.inspirations ?? []).length,
    shotCount: allPoses.filter((p) => p.shotCompleted).length,
    coverImageUrl: firstPose?.imageUrl ?? null,
    coverSvgSketch: firstPose?.svgSketch ?? null,
  };
}

let writeQueue: Promise<unknown> = Promise.resolve();

function serializeWrite<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.catch(() => {});
  return next;
}

async function readDb(): Promise<LocalDatabase> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as LocalDatabase;
    // Ensure backwards compatibility with existing local JSON files
    parsed.shoots = parsed.shoots.map((s) => ({
      ...s,
      allowClientUploads: s.allowClientUploads ?? true,
      inspirations: s.inspirations ?? [],
    }));
    return parsed;
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const seed = buildSeedDatabase();
    await fs.writeFile(DB_PATH, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

async function writeDb(db: LocalDatabase): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${DB_PATH}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmpPath, DB_PATH);
}

export class LocalRepository implements DataRepository {
  async getSettings(): Promise<StudioSettings> {
    const db = await readDb();
    return db.settings;
  }

  async updateSettings(
    patch: Partial<Omit<StudioSettings, "id" | "updatedAt">>
  ): Promise<StudioSettings> {
    return serializeWrite(async () => {
      const db = await readDb();
      db.settings = {
        ...db.settings,
        ...stripUndefined(patch),
        updatedAt: nowIso(),
      };
      await writeDb(db);
      return db.settings;
    });
  }

  async listLibraryPoses(): Promise<LibraryPose[]> {
    const db = await readDb();
    return [...db.libraryPoses].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createLibraryPose(input: CreateLibraryPoseInput): Promise<LibraryPose> {
    return serializeWrite(async () => {
      const db = await readDb();
      const pose: LibraryPose = {
        id: generateId(),
        title: input.title,
        clientCue: input.clientCue,
        photographerNote: input.photographerNote,
        imageUrl: input.imageUrl ?? null,
        svgSketch: input.svgSketch ?? null,
        tags: input.tags,
        source: input.source,
        createdAt: nowIso(),
      };
      db.libraryPoses.unshift(pose);
      await writeDb(db);
      return pose;
    });
  }

  async updateLibraryPose(
    id: string,
    patch: UpdateLibraryPoseInput
  ): Promise<LibraryPose | null> {
    return serializeWrite(async () => {
      const db = await readDb();
      const idx = db.libraryPoses.findIndex((p) => p.id === id);
      if (idx === -1) return null;
      db.libraryPoses[idx] = { ...db.libraryPoses[idx], ...stripUndefined(patch) };
      await writeDb(db);
      return db.libraryPoses[idx];
    });
  }

  async deleteLibraryPose(id: string): Promise<boolean> {
    return serializeWrite(async () => {
      const db = await readDb();
      const before = db.libraryPoses.length;
      db.libraryPoses = db.libraryPoses.filter((p) => p.id !== id);
      if (db.libraryPoses.length === before) return false;
      await writeDb(db);
      return true;
    });
  }

  async listShoots(): Promise<ShootSummary[]> {
    const db = await readDb();
    return [...db.shoots]
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map(summarizeShoot);
  }

  async getShootById(id: string): Promise<Shoot | null> {
    const db = await readDb();
    return db.shoots.find((s) => s.id === id) ?? null;
  }

  async getShootByShareToken(token: string): Promise<Shoot | null> {
    const db = await readDb();
    return db.shoots.find((s) => s.shareToken === token) ?? null;
  }

  async createShoot(input: CreateShootInput): Promise<Shoot> {
    return serializeWrite(async () => {
      const db = await readDb();
      const id = generateId();
      const now = nowIso();
      const lang = input.language ?? db.settings.defaultLanguage ?? "en";
      const looks: ShootLook[] = (
        input.initialLooks && input.initialLooks.length > 0
          ? input.initialLooks
          : [
              {
                title: lang === "sv" ? "Look 1 — Huvudscen" : "Look 1 — Main Scene",
                description: "",
              },
            ]
      ).map((l, idx) => ({
        id: generateId(),
        shootId: id,
        title: l.title,
        description: l.description ?? "",
        orderIndex: idx,
        poses: [],
      }));

      const shoot: Shoot = {
        id,
        title: input.title,
        clientName: input.clientName,
        shootDate: input.shootDate ?? null,
        location: input.location ?? "",
        welcomeMessage:
          input.welcomeMessage ??
          (lang === "sv"
            ? `Hej ${input.clientName}! Här är poseringsidéerna inför vår fotografering. Markera gärna Älskar, Kanske eller Hoppa över och lämna kommentarer.`
            : `Hi ${input.clientName}! Here are the poses I curated for our shoot. Tap Love, Maybe, or Pass on each one and add any notes you'd like to discuss.`),
        language: lang,
        shareToken: generateShareToken(),
        pinCode: input.pinCode?.trim() ? input.pinCode.trim() : null,
        allowClientUploads: input.allowClientUploads ?? true,
        status: "draft",
        submittedAt: null,
        createdAt: now,
        updatedAt: now,
        looks,
        inspirations: [],
      };

      db.shoots.unshift(shoot);
      await writeDb(db);
      return shoot;
    });
  }

  async updateShoot(id: string, patch: UpdateShootInput): Promise<Shoot | null> {
    return serializeWrite(async () => {
      const db = await readDb();
      const idx = db.shoots.findIndex((s) => s.id === id);
      if (idx === -1) return null;
      db.shoots[idx] = {
        ...db.shoots[idx],
        ...stripUndefined(patch),
        pinCode:
          patch.pinCode !== undefined
            ? patch.pinCode?.trim() || null
            : db.shoots[idx].pinCode,
        updatedAt: nowIso(),
      };
      await writeDb(db);
      return db.shoots[idx];
    });
  }

  async deleteShoot(id: string): Promise<boolean> {
    return serializeWrite(async () => {
      const db = await readDb();
      const before = db.shoots.length;
      db.shoots = db.shoots.filter((s) => s.id !== id);
      if (db.shoots.length === before) return false;
      await writeDb(db);
      return true;
    });
  }

  async createLook(shootId: string, title: string, description = ""): Promise<ShootLook> {
    return serializeWrite(async () => {
      const db = await readDb();
      const shoot = db.shoots.find((s) => s.id === shootId);
      if (!shoot) throw new Error("Shoot not found");
      const look: ShootLook = {
        id: generateId(),
        shootId,
        title,
        description,
        orderIndex: shoot.looks.length,
        poses: [],
      };
      shoot.looks.push(look);
      shoot.updatedAt = nowIso();
      await writeDb(db);
      return look;
    });
  }

  async updateLook(
    lookId: string,
    patch: { title?: string; description?: string; orderIndex?: number }
  ): Promise<ShootLook | null> {
    return serializeWrite(async () => {
      const db = await readDb();
      for (const shoot of db.shoots) {
        const look = shoot.looks.find((l) => l.id === lookId);
        if (look) {
          if (patch.title !== undefined) look.title = patch.title;
          if (patch.description !== undefined) look.description = patch.description;
          if (patch.orderIndex !== undefined) look.orderIndex = patch.orderIndex;
          shoot.looks.sort((a, b) => a.orderIndex - b.orderIndex);
          shoot.updatedAt = nowIso();
          await writeDb(db);
          return look;
        }
      }
      return null;
    });
  }

  async deleteLook(lookId: string): Promise<boolean> {
    return serializeWrite(async () => {
      const db = await readDb();
      for (const shoot of db.shoots) {
        const before = shoot.looks.length;
        shoot.looks = shoot.looks.filter((l) => l.id !== lookId);
        if (shoot.looks.length !== before) {
          shoot.looks.forEach((l, i) => {
            l.orderIndex = i;
          });
          shoot.updatedAt = nowIso();
          await writeDb(db);
          return true;
        }
      }
      return false;
    });
  }

  async addPoseToLook(input: CreateShootPoseInput): Promise<ShootPose> {
    return serializeWrite(async () => {
      const db = await readDb();
      const shoot = db.shoots.find((s) => s.id === input.shootId);
      if (!shoot) throw new Error("Shoot not found");
      const look = shoot.looks.find((l) => l.id === input.lookId);
      if (!look) throw new Error("Look not found");

      const pose: ShootPose = {
        id: generateId(),
        lookId: input.lookId,
        shootId: input.shootId,
        libraryPoseId: input.libraryPoseId ?? null,
        title: input.title,
        clientCue: input.clientCue,
        photographerNote: input.photographerNote,
        imageUrl: input.imageUrl ?? null,
        svgSketch: input.svgSketch ?? null,
        tags: input.tags ?? [],
        source: input.source,
        orderIndex: look.poses.length,
        clientVote: null,
        shotCompleted: false,
        comments: [],
        createdAt: nowIso(),
      };
      look.poses.push(pose);
      shoot.updatedAt = nowIso();
      await writeDb(db);
      return pose;
    });
  }

  async updateShootPose(
    poseId: string,
    patch: UpdateShootPoseInput
  ): Promise<ShootPose | null> {
    return serializeWrite(async () => {
      const db = await readDb();
      for (const shoot of db.shoots) {
        for (const look of shoot.looks) {
          const idx = look.poses.findIndex((p) => p.id === poseId);
          if (idx !== -1) {
            const existing = look.poses[idx];
            const updated: ShootPose = {
              ...existing,
              ...stripUndefined(patch),
            };

            // Handle moving pose to another Look
            if (patch.lookId && patch.lookId !== look.id) {
              const targetLook = shoot.looks.find((l) => l.id === patch.lookId);
              if (targetLook) {
                look.poses.splice(idx, 1);
                updated.orderIndex = targetLook.poses.length;
                targetLook.poses.push(updated);
              } else {
                look.poses[idx] = updated;
              }
            } else {
              look.poses[idx] = updated;
            }

            if (patch.clientVote !== undefined && shoot.status === "draft") {
              shoot.status = "in_review";
            }
            shoot.updatedAt = nowIso();
            await writeDb(db);
            return updated;
          }
        }
      }
      return null;
    });
  }

  async deleteShootPose(poseId: string): Promise<boolean> {
    return serializeWrite(async () => {
      const db = await readDb();
      for (const shoot of db.shoots) {
        for (const look of shoot.looks) {
          const before = look.poses.length;
          look.poses = look.poses.filter((p) => p.id !== poseId);
          if (look.poses.length !== before) {
            look.poses.forEach((p, i) => {
              p.orderIndex = i;
            });
            shoot.updatedAt = nowIso();
            await writeDb(db);
            return true;
          }
        }
      }
      return false;
    });
  }

  async addPoseComment(
    poseId: string,
    authorRole: CommentAuthorRole,
    authorName: string,
    body: string
  ): Promise<PoseComment> {
    return serializeWrite(async () => {
      const db = await readDb();
      for (const shoot of db.shoots) {
        for (const look of shoot.looks) {
          const pose = look.poses.find((p) => p.id === poseId);
          if (pose) {
            const comment: PoseComment = {
              id: generateId(),
              shootPoseId: poseId,
              authorRole,
              authorName,
              body,
              createdAt: nowIso(),
            };
            pose.comments.push(comment);
            if (authorRole === "client" && shoot.status === "draft") {
              shoot.status = "in_review";
            }
            shoot.updatedAt = nowIso();
            await writeDb(db);
            return comment;
          }
        }
      }
      throw new Error("Pose not found");
    });
  }

  async submitClientReview(shareToken: string): Promise<Shoot | null> {
    return serializeWrite(async () => {
      const db = await readDb();
      const shoot = db.shoots.find((s) => s.shareToken === shareToken);
      if (!shoot) return null;
      shoot.status = "submitted";
      shoot.submittedAt = nowIso();
      shoot.updatedAt = nowIso();
      await writeDb(db);
      return shoot;
    });
  }

  async addClientInspiration(
    shootId: string,
    uploaderName: string,
    imageUrl: string,
    note: string
  ): Promise<ClientInspiration> {
    return serializeWrite(async () => {
      const db = await readDb();
      const shoot = db.shoots.find((s) => s.id === shootId);
      if (!shoot) throw new Error("Shoot not found");
      if (!shoot.inspirations) shoot.inspirations = [];
      const item: ClientInspiration = {
        id: generateId(),
        shootId,
        uploaderName,
        imageUrl,
        note,
        createdAt: nowIso(),
      };
      shoot.inspirations.push(item);
      if (shoot.status === "draft") {
        shoot.status = "in_review";
      }
      shoot.updatedAt = nowIso();
      await writeDb(db);
      return item;
    });
  }

  async deleteClientInspiration(inspirationId: string): Promise<boolean> {
    return serializeWrite(async () => {
      const db = await readDb();
      for (const shoot of db.shoots) {
        const before = (shoot.inspirations ?? []).length;
        shoot.inspirations = (shoot.inspirations ?? []).filter((i) => i.id !== inspirationId);
        if (shoot.inspirations.length !== before) {
          shoot.updatedAt = nowIso();
          await writeDb(db);
          return true;
        }
      }
      return false;
    });
  }

  async saveUploadedImage(
    fileBuffer: Buffer,
    filename: string,
    _contentType: string
  ): Promise<string> {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    const ext = path.extname(filename).toLowerCase() || ".webp";
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"].includes(ext)
      ? ext
      : ".webp";
    const outName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${safeExt}`;
    await fs.writeFile(path.join(UPLOAD_DIR, outName), fileBuffer);
    return `/api/uploads/${outName}`;
  }
}
