import crypto from "crypto";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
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
import type {
  CreateLibraryPoseInput,
  CreateShootInput,
  CreateShootPoseInput,
  DataRepository,
  UpdateLibraryPoseInput,
  UpdateShootInput,
  UpdateShootPoseInput,
} from "./types";

function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase environment variables are not configured.");
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function generateShareToken(): string {
  return crypto.randomBytes(9).toString("base64url");
}

function mapSettings(row: Record<string, unknown>): StudioSettings {
  return {
    id: String(row.id),
    studioName: String(row.studio_name ?? "Atelier Nord"),
    tagline: String(row.tagline ?? ""),
    logoUrl: (row.logo_url as string | null) ?? null,
    whatsappPhone: String(row.whatsapp_phone ?? ""),
    defaultLanguage: (row.default_language as Language) ?? "en",
    dashboardPassword: String(row.dashboard_password ?? "studio1234"),
    updatedAt: String(row.updated_at ?? new Date().toISOString()),
  };
}

function mapLibraryPose(row: Record<string, unknown>): LibraryPose {
  return {
    id: String(row.id),
    title: String(row.title),
    clientCue: String(row.client_cue ?? ""),
    photographerNote: String(row.photographer_note ?? ""),
    imageUrl: (row.image_url as string | null) ?? null,
    svgSketch: (row.svg_sketch as string | null) ?? null,
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    source: (row.source as Exclude<PoseSource, "library">) ?? "upload",
    createdAt: String(row.created_at),
  };
}

function mapComment(row: Record<string, unknown>): PoseComment {
  return {
    id: String(row.id),
    shootPoseId: String(row.shoot_pose_id),
    authorRole: row.author_role as CommentAuthorRole,
    authorName: String(row.author_name),
    body: String(row.body),
    createdAt: String(row.created_at),
  };
}

function mapInspiration(row: Record<string, unknown>): ClientInspiration {
  return {
    id: String(row.id),
    shootId: String(row.shoot_id),
    uploaderName: String(row.uploader_name ?? ""),
    imageUrl: String(row.image_url),
    note: String(row.note ?? ""),
    createdAt: String(row.created_at),
  };
}

function mapShootPose(row: Record<string, unknown>, comments: PoseComment[] = []): ShootPose {
  return {
    id: String(row.id),
    lookId: String(row.look_id),
    shootId: String(row.shoot_id),
    libraryPoseId: (row.library_pose_id as string | null) ?? null,
    title: String(row.title),
    clientCue: String(row.client_cue ?? ""),
    photographerNote: String(row.photographer_note ?? ""),
    imageUrl: (row.image_url as string | null) ?? null,
    svgSketch: (row.svg_sketch as string | null) ?? null,
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    source: (row.source as PoseSource) ?? "upload",
    orderIndex: Number(row.order_index ?? 0),
    clientVote: (row.client_vote as PoseVote) ?? null,
    shotCompleted: Boolean(row.shot_completed),
    comments,
    createdAt: String(row.created_at),
  };
}

export class SupabaseRepository implements DataRepository {
  private client(): SupabaseClient {
    return getSupabaseAdmin();
  }

  private async hydrateShoot(shootRow: Record<string, unknown>): Promise<Shoot> {
    const sb = this.client();
    const shootId = String(shootRow.id);

    const [{ data: lookRows }, { data: poseRows }, { data: inspRows }] = await Promise.all([
      sb
        .from("shoot_looks")
        .select("*")
        .eq("shoot_id", shootId)
        .order("order_index", { ascending: true }),
      sb
        .from("shoot_poses")
        .select("*")
        .eq("shoot_id", shootId)
        .order("order_index", { ascending: true }),
      sb
        .from("client_inspirations")
        .select("*")
        .eq("shoot_id", shootId)
        .order("created_at", { ascending: true }),
    ]);

    const poseIds = (poseRows ?? []).map((p) => String(p.id));
    let commentRows: Record<string, unknown>[] = [];
    if (poseIds.length > 0) {
      const { data } = await sb
        .from("pose_comments")
        .select("*")
        .in("shoot_pose_id", poseIds)
        .order("created_at", { ascending: true });
      commentRows = (data ?? []) as Record<string, unknown>[];
    }

    const commentsByPose = new Map<string, PoseComment[]>();
    for (const c of commentRows) {
      const mapped = mapComment(c);
      const list = commentsByPose.get(mapped.shootPoseId) ?? [];
      list.push(mapped);
      commentsByPose.set(mapped.shootPoseId, list);
    }

    const posesByLook = new Map<string, ShootPose[]>();
    for (const p of (poseRows ?? []) as Record<string, unknown>[]) {
      const mapped = mapShootPose(p, commentsByPose.get(String(p.id)) ?? []);
      const list = posesByLook.get(mapped.lookId) ?? [];
      list.push(mapped);
      posesByLook.set(mapped.lookId, list);
    }

    const looks: ShootLook[] = ((lookRows ?? []) as Record<string, unknown>[]).map((l) => ({
      id: String(l.id),
      shootId,
      title: String(l.title),
      description: String(l.description ?? ""),
      orderIndex: Number(l.order_index ?? 0),
      poses: posesByLook.get(String(l.id)) ?? [],
    }));

    return {
      id: shootId,
      title: String(shootRow.title),
      clientName: String(shootRow.client_name),
      shootDate: (shootRow.shoot_date as string | null) ?? null,
      location: String(shootRow.location ?? ""),
      welcomeMessage: String(shootRow.welcome_message ?? ""),
      language: (shootRow.language as Language) ?? "en",
      shareToken: String(shootRow.share_token),
      pinCode: (shootRow.pin_code as string | null) ?? null,
      allowClientUploads: shootRow.allow_client_uploads !== false,
      status: (shootRow.status as ShootStatus) ?? "draft",
      submittedAt: (shootRow.submitted_at as string | null) ?? null,
      createdAt: String(shootRow.created_at),
      updatedAt: String(shootRow.updated_at),
      looks,
      inspirations: ((inspRows ?? []) as Record<string, unknown>[]).map(mapInspiration),
    };
  }

  async getSettings(): Promise<StudioSettings> {
    const sb = this.client();
    const { data, error } = await sb
      .from("studio_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      const { data: inserted, error: insertError } = await sb
        .from("studio_settings")
        .insert({ id: "default" })
        .select("*")
        .single();
      if (insertError) throw insertError;
      return mapSettings(inserted as Record<string, unknown>);
    }
    return mapSettings(data as Record<string, unknown>);
  }

  async updateSettings(
    patch: Partial<Omit<StudioSettings, "id" | "updatedAt">>
  ): Promise<StudioSettings> {
    const sb = this.client();
    const updatePayload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (patch.studioName !== undefined) updatePayload.studio_name = patch.studioName;
    if (patch.tagline !== undefined) updatePayload.tagline = patch.tagline;
    if (patch.logoUrl !== undefined) updatePayload.logo_url = patch.logoUrl;
    if (patch.whatsappPhone !== undefined) updatePayload.whatsapp_phone = patch.whatsappPhone;
    if (patch.defaultLanguage !== undefined) updatePayload.default_language = patch.defaultLanguage;
    if (patch.dashboardPassword !== undefined) {
      updatePayload.dashboard_password = patch.dashboardPassword;
    }

    const { data, error } = await sb
      .from("studio_settings")
      .upsert({ id: "default", ...updatePayload })
      .select("*")
      .single();
    if (error) throw error;
    return mapSettings(data as Record<string, unknown>);
  }

  async listLibraryPoses(): Promise<LibraryPose[]> {
    const sb = this.client();
    const { data, error } = await sb
      .from("library_poses")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return ((data ?? []) as Record<string, unknown>[]).map(mapLibraryPose);
  }

  async createLibraryPose(input: CreateLibraryPoseInput): Promise<LibraryPose> {
    const sb = this.client();
    const { data, error } = await sb
      .from("library_poses")
      .insert({
        title: input.title,
        client_cue: input.clientCue,
        photographer_note: input.photographerNote,
        image_url: input.imageUrl ?? null,
        svg_sketch: input.svgSketch ?? null,
        tags: input.tags,
        source: input.source,
      })
      .select("*")
      .single();
    if (error) throw error;
    return mapLibraryPose(data as Record<string, unknown>);
  }

  async updateLibraryPose(
    id: string,
    patch: UpdateLibraryPoseInput
  ): Promise<LibraryPose | null> {
    const sb = this.client();
    const payload: Record<string, unknown> = {};
    if (patch.title !== undefined) payload.title = patch.title;
    if (patch.clientCue !== undefined) payload.client_cue = patch.clientCue;
    if (patch.photographerNote !== undefined) payload.photographer_note = patch.photographerNote;
    if (patch.imageUrl !== undefined) payload.image_url = patch.imageUrl;
    if (patch.svgSketch !== undefined) payload.svg_sketch = patch.svgSketch;
    if (patch.tags !== undefined) payload.tags = patch.tags;

    const { data, error } = await sb
      .from("library_poses")
      .update(payload)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    return data ? mapLibraryPose(data as Record<string, unknown>) : null;
  }

  async deleteLibraryPose(id: string): Promise<boolean> {
    const sb = this.client();
    const { error } = await sb.from("library_poses").delete().eq("id", id);
    if (error) throw error;
    return true;
  }

  async listShoots(): Promise<ShootSummary[]> {
    const sb = this.client();
    const [{ data: shoots }, { data: looks }, { data: poses }, { data: comments }, { data: inspirations }] =
      await Promise.all([
        sb.from("shoots").select("*").order("updated_at", { ascending: false }),
        sb.from("shoot_looks").select("id, shoot_id"),
        sb
          .from("shoot_poses")
          .select("id, shoot_id, client_vote, shot_completed, image_url, svg_sketch, order_index")
          .order("order_index", { ascending: true }),
        sb.from("pose_comments").select("id, shoot_pose_id"),
        sb.from("client_inspirations").select("id, shoot_id"),
      ]);

    const commentsByPose = new Map<string, number>();
    for (const c of (comments ?? []) as Record<string, unknown>[]) {
      const pid = String(c.shoot_pose_id);
      commentsByPose.set(pid, (commentsByPose.get(pid) ?? 0) + 1);
    }

    return ((shoots ?? []) as Record<string, unknown>[]).map((s) => {
      const sid = String(s.id);
      const sLooks = ((looks ?? []) as Record<string, unknown>[]).filter(
        (l) => String(l.shoot_id) === sid
      );
      const sPoses = ((poses ?? []) as Record<string, unknown>[]).filter(
        (p) => String(p.shoot_id) === sid
      );
      const firstPose = sPoses[0];

      return {
        id: sid,
        title: String(s.title),
        clientName: String(s.client_name),
        shootDate: (s.shoot_date as string | null) ?? null,
        location: String(s.location ?? ""),
        welcomeMessage: String(s.welcome_message ?? ""),
        language: (s.language as Language) ?? "en",
        shareToken: String(s.share_token),
        pinCode: (s.pin_code as string | null) ?? null,
        allowClientUploads: s.allow_client_uploads !== false,
        status: (s.status as ShootStatus) ?? "draft",
        submittedAt: (s.submitted_at as string | null) ?? null,
        createdAt: String(s.created_at),
        updatedAt: String(s.updated_at),
        lookCount: sLooks.length,
        poseCount: sPoses.length,
        loveCount: sPoses.filter((p) => p.client_vote === "love").length,
        maybeCount: sPoses.filter((p) => p.client_vote === "maybe").length,
        passCount: sPoses.filter((p) => p.client_vote === "pass").length,
        shotCount: sPoses.filter((p) => Boolean(p.shot_completed)).length,
        commentCount: sPoses.reduce(
          (acc, p) => acc + (commentsByPose.get(String(p.id)) ?? 0),
          0
        ),
        inspirationCount: ((inspirations ?? []) as Record<string, unknown>[]).filter(
          (i) => String(i.shoot_id) === sid
        ).length,
        coverImageUrl: (firstPose?.image_url as string | null) ?? null,
        coverSvgSketch: (firstPose?.svg_sketch as string | null) ?? null,
      };
    });
  }

  async getShootById(id: string): Promise<Shoot | null> {
    const sb = this.client();
    const { data, error } = await sb.from("shoots").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return this.hydrateShoot(data as Record<string, unknown>);
  }

  async getShootByShareToken(token: string): Promise<Shoot | null> {
    const sb = this.client();
    const { data, error } = await sb
      .from("shoots")
      .select("*")
      .eq("share_token", token)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return this.hydrateShoot(data as Record<string, unknown>);
  }

  async createShoot(input: CreateShootInput): Promise<Shoot> {
    const sb = this.client();
    const settings = await this.getSettings();
    const lang = input.language ?? settings.defaultLanguage ?? "en";

    const welcomeMessage =
      input.welcomeMessage ??
      (lang === "sv"
        ? `Hej ${input.clientName}! Här är poseringsidéerna inför vår fotografering. Markera gärna Älskar, Kanske eller Hoppa över och lämna kommentarer.`
        : `Hi ${input.clientName}! Here are the poses I curated for our shoot. Tap Love, Maybe, or Pass on each one and add any notes you'd like to discuss.`);

    const { data: shootRow, error } = await sb
      .from("shoots")
      .insert({
        title: input.title,
        client_name: input.clientName,
        shoot_date: input.shootDate ?? null,
        location: input.location ?? "",
        welcome_message: welcomeMessage,
        language: lang,
        share_token: generateShareToken(),
        pin_code: input.pinCode?.trim() || null,
        allow_client_uploads: input.allowClientUploads ?? true,
        status: "draft",
      })
      .select("*")
      .single();

    if (error) throw error;

    const initialLooks =
      input.initialLooks && input.initialLooks.length > 0
        ? input.initialLooks
        : [
            {
              title: lang === "sv" ? "Look 1 — Huvudscen" : "Look 1 — Main Scene",
              description: "",
            },
          ];

    await sb.from("shoot_looks").insert(
      initialLooks.map((l, idx) => ({
        shoot_id: shootRow.id,
        title: l.title,
        description: l.description ?? "",
        order_index: idx,
      }))
    );

    return this.hydrateShoot(shootRow as Record<string, unknown>);
  }

  async updateShoot(id: string, patch: UpdateShootInput): Promise<Shoot | null> {
    const sb = this.client();
    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (patch.title !== undefined) payload.title = patch.title;
    if (patch.clientName !== undefined) payload.client_name = patch.clientName;
    if (patch.shootDate !== undefined) payload.shoot_date = patch.shootDate;
    if (patch.location !== undefined) payload.location = patch.location;
    if (patch.welcomeMessage !== undefined) payload.welcome_message = patch.welcomeMessage;
    if (patch.language !== undefined) payload.language = patch.language;
    if (patch.pinCode !== undefined) payload.pin_code = patch.pinCode?.trim() || null;
    if (patch.allowClientUploads !== undefined) {
      payload.allow_client_uploads = patch.allowClientUploads;
    }
    if (patch.status !== undefined) payload.status = patch.status;

    const { data, error } = await sb
      .from("shoots")
      .update(payload)
      .eq("id", id)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return this.hydrateShoot(data as Record<string, unknown>);
  }

  async deleteShoot(id: string): Promise<boolean> {
    const sb = this.client();
    const { error } = await sb.from("shoots").delete().eq("id", id);
    if (error) throw error;
    return true;
  }

  async createLook(shootId: string, title: string, description = ""): Promise<ShootLook> {
    const sb = this.client();
    const { count } = await sb
      .from("shoot_looks")
      .select("id", { count: "exact", head: true })
      .eq("shoot_id", shootId);

    const { data, error } = await sb
      .from("shoot_looks")
      .insert({
        shoot_id: shootId,
        title,
        description,
        order_index: count ?? 0,
      })
      .select("*")
      .single();
    if (error) throw error;

    await sb.from("shoots").update({ updated_at: new Date().toISOString() }).eq("id", shootId);

    return {
      id: String(data.id),
      shootId,
      title: String(data.title),
      description: String(data.description ?? ""),
      orderIndex: Number(data.order_index ?? 0),
      poses: [],
    };
  }

  async updateLook(
    lookId: string,
    patch: { title?: string; description?: string; orderIndex?: number }
  ): Promise<ShootLook | null> {
    const sb = this.client();
    const payload: Record<string, unknown> = {};
    if (patch.title !== undefined) payload.title = patch.title;
    if (patch.description !== undefined) payload.description = patch.description;
    if (patch.orderIndex !== undefined) payload.order_index = patch.orderIndex;

    const { data, error } = await sb
      .from("shoot_looks")
      .update(payload)
      .eq("id", lookId)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;

    return {
      id: String(data.id),
      shootId: String(data.shoot_id),
      title: String(data.title),
      description: String(data.description ?? ""),
      orderIndex: Number(data.order_index ?? 0),
      poses: [],
    };
  }

  async deleteLook(lookId: string): Promise<boolean> {
    const sb = this.client();
    const { error } = await sb.from("shoot_looks").delete().eq("id", lookId);
    if (error) throw error;
    return true;
  }

  async addPoseToLook(input: CreateShootPoseInput): Promise<ShootPose> {
    const sb = this.client();
    const { count } = await sb
      .from("shoot_poses")
      .select("id", { count: "exact", head: true })
      .eq("look_id", input.lookId);

    const { data, error } = await sb
      .from("shoot_poses")
      .insert({
        shoot_id: input.shootId,
        look_id: input.lookId,
        library_pose_id: input.libraryPoseId ?? null,
        title: input.title,
        client_cue: input.clientCue,
        photographer_note: input.photographerNote,
        image_url: input.imageUrl ?? null,
        svg_sketch: input.svgSketch ?? null,
        tags: input.tags ?? [],
        source: input.source,
        order_index: count ?? 0,
      })
      .select("*")
      .single();
    if (error) throw error;

    await sb
      .from("shoots")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", input.shootId);

    return mapShootPose(data as Record<string, unknown>, []);
  }

  async updateShootPose(
    poseId: string,
    patch: UpdateShootPoseInput
  ): Promise<ShootPose | null> {
    const sb = this.client();
    const payload: Record<string, unknown> = {};
    if (patch.lookId !== undefined) payload.look_id = patch.lookId;
    if (patch.title !== undefined) payload.title = patch.title;
    if (patch.clientCue !== undefined) payload.client_cue = patch.clientCue;
    if (patch.photographerNote !== undefined) payload.photographer_note = patch.photographerNote;
    if (patch.imageUrl !== undefined) payload.image_url = patch.imageUrl;
    if (patch.svgSketch !== undefined) payload.svg_sketch = patch.svgSketch;
    if (patch.tags !== undefined) payload.tags = patch.tags;
    if (patch.orderIndex !== undefined) payload.order_index = patch.orderIndex;
    if (patch.clientVote !== undefined) payload.client_vote = patch.clientVote;
    if (patch.shotCompleted !== undefined) payload.shot_completed = patch.shotCompleted;

    const { data, error } = await sb
      .from("shoot_poses")
      .update(payload)
      .eq("id", poseId)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;

    if (patch.clientVote !== undefined) {
      await sb
        .from("shoots")
        .update({ status: "in_review", updated_at: new Date().toISOString() })
        .eq("id", data.shoot_id)
        .eq("status", "draft");
    }

    const { data: commentRows } = await sb
      .from("pose_comments")
      .select("*")
      .eq("shoot_pose_id", poseId)
      .order("created_at", { ascending: true });

    return mapShootPose(
      data as Record<string, unknown>,
      ((commentRows ?? []) as Record<string, unknown>[]).map(mapComment)
    );
  }

  async deleteShootPose(poseId: string): Promise<boolean> {
    const sb = this.client();
    const { error } = await sb.from("shoot_poses").delete().eq("id", poseId);
    if (error) throw error;
    return true;
  }

  async addPoseComment(
    poseId: string,
    authorRole: CommentAuthorRole,
    authorName: string,
    body: string
  ): Promise<PoseComment> {
    const sb = this.client();
    const { data, error } = await sb
      .from("pose_comments")
      .insert({
        shoot_pose_id: poseId,
        author_role: authorRole,
        author_name: authorName,
        body,
      })
      .select("*")
      .single();
    if (error) throw error;

    if (authorRole === "client") {
      const { data: poseRow } = await sb
        .from("shoot_poses")
        .select("shoot_id")
        .eq("id", poseId)
        .maybeSingle();
      if (poseRow?.shoot_id) {
        await sb
          .from("shoots")
          .update({ status: "in_review", updated_at: new Date().toISOString() })
          .eq("id", poseRow.shoot_id)
          .eq("status", "draft");
      }
    }

    return mapComment(data as Record<string, unknown>);
  }

  async submitClientReview(shareToken: string): Promise<Shoot | null> {
    const sb = this.client();
    const now = new Date().toISOString();
    const { data, error } = await sb
      .from("shoots")
      .update({ status: "submitted", submitted_at: now, updated_at: now })
      .eq("share_token", shareToken)
      .select("*")
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return this.hydrateShoot(data as Record<string, unknown>);
  }

  async addClientInspiration(
    shootId: string,
    uploaderName: string,
    imageUrl: string,
    note: string
  ): Promise<ClientInspiration> {
    const sb = this.client();
    const { data, error } = await sb
      .from("client_inspirations")
      .insert({
        shoot_id: shootId,
        uploader_name: uploaderName,
        image_url: imageUrl,
        note,
      })
      .select("*")
      .single();
    if (error) throw error;

    await sb
      .from("shoots")
      .update({ status: "in_review", updated_at: new Date().toISOString() })
      .eq("id", shootId)
      .eq("status", "draft");

    return mapInspiration(data as Record<string, unknown>);
  }

  async deleteClientInspiration(inspirationId: string): Promise<boolean> {
    const sb = this.client();
    const { error } = await sb.from("client_inspirations").delete().eq("id", inspirationId);
    if (error) throw error;
    return true;
  }

  async saveUploadedImage(
    fileBuffer: Buffer,
    filename: string,
    contentType: string
  ): Promise<string> {
    const sb = this.client();
    const ext = path.extname(filename).toLowerCase() || ".webp";
    const safeExt = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"].includes(ext)
      ? ext
      : ".webp";
    const storagePath = `poses/${Date.now()}-${crypto.randomBytes(6).toString("hex")}${safeExt}`;

    const { error } = await sb.storage.from("pose-images").upload(storagePath, fileBuffer, {
      contentType: contentType || "image/webp",
      upsert: false,
    });
    if (error) throw error;

    const { data } = sb.storage.from("pose-images").getPublicUrl(storagePath);
    return data.publicUrl;
  }
}
