import { EDITORIAL_SKETCHES, POSE_ILLUSTRATIONS } from "@/lib/svg-sketches";
import type { CreateLibraryPoseInput } from "@/lib/storage/types";

export const STARTER_LIBRARY_POSES: CreateLibraryPoseInput[] = [
  {
    title: "Over-the-Shoulder Turn",
    clientCue:
      "Turn your body 45° away from the camera, drop your front shoulder slightly, and glance softly back over your shoulder with a relaxed jaw.",
    photographerNote:
      "85mm f/2.0 · Key softbox 45° camera-right · Shoot just above eye level to lengthen the neck.",
    imageUrl: POSE_ILLUSTRATIONS.over_shoulder,
    svgSketch: EDITORIAL_SKETCHES.over_shoulder,
    tags: ["Portrait", "Editorial", "Studio", "Standing"],
    source: "ai_sketch",
  },
  {
    title: "Window Light Seated Profile",
    clientCue:
      "Sit sideways on the bench near the window, lean gently forward with one forearm resting on your knee, and let your fingers relax softly.",
    photographerNote:
      "50mm f/1.8 · Natural side-light from north window · Expose for highlights, keep shadow side rich.",
    imageUrl: POSE_ILLUSTRATIONS.seated_window,
    svgSketch: EDITORIAL_SKETCHES.seated_window,
    tags: ["Portrait", "Seated", "Natural Light", "Editorial"],
    source: "ai_sketch",
  },
  {
    title: "Mid-Stride Coat Motion",
    clientCue:
      "Walk slowly toward the camera at an easy pace, let your coat catch a little air, and glance slightly off-lens as you take a long step.",
    photographerNote:
      "35mm f/2.8 · 1/640s continuous AF · Capture when the front foot just clears the ground.",
    imageUrl: POSE_ILLUSTRATIONS.editorial_walk,
    svgSketch: EDITORIAL_SKETCHES.editorial_walk,
    tags: ["Editorial", "Standing", "Outdoor", "Motion"],
    source: "ai_sketch",
  },
  {
    title: "Wedding & Couples Head Lean",
    clientCue:
      "Stand close together, interlace your fingers softly in front, tilt your heads gently toward each other, and relax your shoulders.",
    photographerNote:
      "85mm f/1.8 · Soft diffused daylight · Keep bouquet slightly below waist so neckline and lace details stay visible.",
    imageUrl: POSE_ILLUSTRATIONS.couples_embrace,
    svgSketch: EDITORIAL_SKETCHES.couples_embrace,
    tags: ["Couples", "Portrait", "Outdoor", "Intimate"],
    source: "ai_sketch",
  },
  {
    title: "Collarbone & Ring Close-Up",
    clientCue:
      "Tilt your chin gently downward and lift both hands lightly near your collarbone—keep wrists soft and fingers gently separated.",
    photographerNote:
      "85mm f/2.2 · Tight beauty crop · Large diffused key overhead + subtle bounce below chin.",
    imageUrl: POSE_ILLUSTRATIONS.collarbone_closeup,
    svgSketch: EDITORIAL_SKETCHES.collarbone_closeup,
    tags: ["Portrait", "Close-up", "Studio", "Beauty"],
    source: "ai_sketch",
  },
  {
    title: "Tailored Suit Jacket Button",
    clientCue:
      "Angle your torso slightly to one side, stand tall, and casually fasten the center button of your jacket while keeping your wrists natural.",
    photographerNote:
      "50mm f/2.5 · Clean directional light from 45° · Classic anchor frame for grooms and personal branding.",
    imageUrl: POSE_ILLUSTRATIONS.leaning_wall,
    svgSketch: EDITORIAL_SKETCHES.leaning_wall,
    tags: ["Editorial", "Standing", "Studio", "Branding"],
    source: "ai_sketch",
  },
  {
    title: "Studio Stool Staggered Lines",
    clientCue:
      "Sit near the front edge of the stool with one foot on the floor and the other hooked on the rung, resting one hand effortlessly on the seat.",
    photographerNote:
      "50mm f/4.0 · Single feathered key light on clean backdrop · Great for crisp editorial full-body.",
    imageUrl: POSE_ILLUSTRATIONS.stool_profile,
    svgSketch: EDITORIAL_SKETCHES.stool_profile,
    tags: ["Portrait", "Seated", "Studio", "Branding"],
    source: "ai_sketch",
  },
  {
    title: "Hand-in-Hand Candid Walk",
    clientCue:
      "Walk side-by-side holding hands at an easy pace and glance over at each other mid-conversation rather than looking straight into the lens.",
    photographerNote:
      "35mm f/2.0 · Walk backwards ahead of them · Cue a quiet prompt so expressions feel unforced.",
    imageUrl: POSE_ILLUSTRATIONS.couples_walk,
    svgSketch: EDITORIAL_SKETCHES.couples_walk,
    tags: ["Couples", "Outdoor", "Motion", "Standing"],
    source: "ai_sketch",
  },
];
