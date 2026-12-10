/**
 * Realistic editorial fashion & portrait storyboard illustrations.
 * Crafted with proportional figure anatomy, charcoal/sepia directional light washes,
 * sculpted facial features, natural fabric drapery, and subtle studio framing.
 */

export type SketchArchetype =
  | "over_shoulder"
  | "seated_window"
  | "editorial_walk"
  | "couples_embrace"
  | "collarbone_closeup"
  | "leaning_wall"
  | "stool_profile"
  | "couples_walk";

export const POSE_ILLUSTRATIONS: Record<SketchArchetype, string> = {
  over_shoulder: "/poses/over-shoulder.jpg",
  seated_window: "/poses/seated-window.jpg",
  editorial_walk: "/poses/editorial-walk.jpg",
  couples_embrace: "/poses/couples-embrace.jpg",
  collarbone_closeup: "/poses/collarbone-closeup.jpg",
  leaning_wall: "/poses/leaning-wall.jpg",
  stool_profile: "/poses/stool-profile.jpg",
  couples_walk: "/poses/couples-walk.jpg",
};

export function pickArchetypeByKeywords(text: string, index = 0): SketchArchetype {
  const lower = text.toLowerCase();
  if (
    lower.includes("couple") ||
    lower.includes("par") ||
    lower.includes("wedding") ||
    lower.includes("bröllop") ||
    lower.includes("bride") ||
    lower.includes("brud")
  ) {
    if (
      lower.includes("walk") ||
      lower.includes("promenad") ||
      lower.includes("outdoor") ||
      lower.includes("utomhus")
    ) {
      return "couples_walk";
    }
    return "couples_embrace";
  }
  if (lower.includes("seat") || lower.includes("sit") || lower.includes("window") || lower.includes("fönster") || lower.includes("bench")) {
    return "seated_window";
  }
  if (lower.includes("stool") || lower.includes("pall") || lower.includes("chair")) {
    return "stool_profile";
  }
  if (lower.includes("close") || lower.includes("närbild") || lower.includes("beauty") || lower.includes("headshot") || lower.includes("ring") || lower.includes("collar")) {
    return "collarbone_closeup";
  }
  if (lower.includes("walk") || lower.includes("stride") || lower.includes("motion") || lower.includes("rörelse") || lower.includes("coat")) {
    return "editorial_walk";
  }
  if (lower.includes("suit") || lower.includes("groom") || lower.includes("tux") || lower.includes("man") || lower.includes("wall") || lower.includes("lean") || lower.includes("branding")) {
    return "leaning_wall";
  }
  if (lower.includes("shoulder") || lower.includes("axel") || lower.includes("turn")) {
    return "over_shoulder";
  }

  const keys = Object.keys(POSE_ILLUSTRATIONS) as SketchArchetype[];
  return keys[index % keys.length];
}

export function pickIllustrationByKeywords(text: string, index = 0): string {
  return POSE_ILLUSTRATIONS[pickArchetypeByKeywords(text, index)];
}

export const EDITORIAL_SKETCHES: Record<SketchArchetype, string> = {
  over_shoulder: `<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg" fill="none">
  <defs>
    <radialGradient id="bg-os" cx="72%" cy="22%" r="75%">
      <stop offset="0%" stop-color="#FDFBF7"/>
      <stop offset="60%" stop-color="#F5EFE6"/>
      <stop offset="100%" stop-color="#E9E0D3"/>
    </radialGradient>
    <linearGradient id="wash-os" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4A3F38" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#29221E" stop-opacity="0.06"/>
    </linearGradient>
    <linearGradient id="coat-os" x1="0.2" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="#E5DACB"/>
      <stop offset="55%" stop-color="#CFC1AF"/>
      <stop offset="100%" stop-color="#A89784"/>
    </linearGradient>
  </defs>
  <rect width="320" height="400" fill="url(#bg-os)"/>
  <!-- Subtle key light glow top right -->
  <circle cx="268" cy="54" r="52" fill="#E8C79A" fill-opacity="0.16"/>
  <path d="M258 64 L218 98" stroke="#B68B56" stroke-width="0.9" stroke-dasharray="3 3" opacity="0.7"/>
  <!-- Soft hair volume shadow behind neck -->
  <path d="M138 98 C144 68 188 64 205 92 C216 110 212 146 196 172 C188 184 198 202 184 218 C176 200 176 178 178 160 C162 162 146 150 138 98 Z" fill="#3B312B" fill-opacity="0.18"/>
  <!-- Sculpted blazer / shoulder silhouette with tonal wash -->
  <path d="M150 176 C122 180 94 198 86 234 L76 356 L242 356 L234 226 C228 194 206 174 182 168 L174 176 L150 176 Z" fill="url(#coat-os)" fill-opacity="0.58"/>
  <!-- Shadow fold under raised near shoulder -->
  <path d="M90 236 C108 242 134 252 152 274 C140 304 128 332 122 356 L76 356 L90 236 Z" fill="url(#wash-os)"/>
  <!-- Tailored blazer lapel & drapery lines -->
  <path d="M148 176 C120 181 94 200 86 236 L76 356" stroke="#26201D" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M184 170 C208 176 228 196 234 228 L242 356" stroke="#26201D" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M152 178 L166 248 L184 174" stroke="#26201D" stroke-width="1.15" stroke-linejoin="round"/>
  <path d="M136 184 C144 206 152 232 166 254 C156 286 150 322 148 356" stroke="#4A4039" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M114 224 C126 242 140 256 156 266" stroke="#5A4F47" stroke-width="0.95" stroke-linecap="round" opacity="0.75"/>
  <path d="M204 218 C210 258 214 304 214 356" stroke="#5A4F47" stroke-width="0.9" stroke-linecap="round" opacity="0.65"/>
  <!-- Neck & sternocleidomastoid shadow -->
  <path d="M154 148 C154 160 151 170 148 178 L176 176 C175 166 176 155 180 146 Z" fill="#E8D8C8" fill-opacity="0.55"/>
  <path d="M155 148 C154 160 151 170 148 178" stroke="#26201D" stroke-width="1.35" stroke-linecap="round"/>
  <path d="M177 146 C176 157 177 167 180 174" stroke="#26201D" stroke-width="1.25" stroke-linecap="round"/>
  <path d="M160 154 C164 164 166 171 164 178" stroke="#7A6A5E" stroke-width="0.9" opacity="0.6"/>
  <!-- Realistic 3/4 turned head & jawline -->
  <path d="M140 108 C139 86 154 74 172 76 C190 78 198 94 196 114 C194 134 182 150 165 153 C152 155 142 146 139 132 C138 124 139 116 140 108 Z" fill="#FBF5EE" stroke="#26201D" stroke-width="1.45"/>
  <!-- Cheekbone & jaw soft shading -->
  <path d="M168 124 C178 126 186 122 192 114 C191 132 180 149 164 152 C156 153 150 148 148 142 C158 143 166 136 168 124 Z" fill="#6E5D52" fill-opacity="0.14"/>
  <!-- Delicate facial features -->
  <path d="M145 107 C149 104 155 104 159 106" stroke="#26201D" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M167 106 C172 103 178 104 182 106" stroke="#26201D" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M147 113 C151 111 155 111 158 113 C155 115 151 115 147 113 Z" fill="#26201D"/>
  <path d="M168 113 C172 111 176 111 179 113 C176 115 172 115 168 113 Z" fill="#26201D"/>
  <!-- Nose bridge & tip -->
  <path d="M162 110 C161 118 159 124 156 127 C159 129 163 129 165 127" stroke="#26201D" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>
  <!-- Soft natural lips -->
  <path d="M153 136 C158 134 162 135 165 135 C168 135 171 134 173 136" stroke="#26201D" stroke-width="1.15" stroke-linecap="round"/>
  <path d="M155 138 C160 142 167 141 172 137" stroke="#6E5549" stroke-width="0.95" stroke-linecap="round"/>
  <!-- Flowing editorial hair strands -->
  <path d="M138 110 C134 86 150 66 176 68 C200 70 212 92 208 122 C205 146 196 168 190 192" stroke="#26201D" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M148 78 C168 74 192 84 198 110 C202 130 196 152 186 174" stroke="#3D332D" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M174 72 C194 78 206 102 200 138 C196 158 188 180 182 204" stroke="#5A4E46" stroke-width="0.9" stroke-linecap="round" opacity="0.75"/>
  <!-- Minimalist viewfinder corner marks -->
  <path d="M18 30 L18 18 L30 18 M290 18 L302 18 L302 30 M18 370 L18 382 L30 382 M290 382 L302 382 L302 370" stroke="#BEB3A4" stroke-width="1"/>
  <text x="28" y="376" fill="#7D7267" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.8">3/4 OVER-THE-SHOULDER · 85MM</text>
</svg>`,

  seated_window: `<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg" fill="none">
  <defs>
    <linearGradient id="bg-sw" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0%" stop-color="#FFFDF9"/>
      <stop offset="48%" stop-color="#F4EDE3"/>
      <stop offset="100%" stop-color="#E4D9CB"/>
    </linearGradient>
    <linearGradient id="beam-sw" x1="0" y1="0.2" x2="1" y2="0.7">
      <stop offset="0%" stop-color="#FFF9EE" stop-opacity="0.7"/>
      <stop offset="100%" stop-color="#E8D8BE" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="320" height="400" fill="url(#bg-sw)"/>
  <!-- Architectural studio window & diagonal sunlight wash -->
  <rect x="18" y="24" width="84" height="260" fill="#FFFDF8" stroke="#D3C8B9" stroke-width="1.1"/>
  <line x1="60" y1="24" x2="60" y2="284" stroke="#D3C8B9" stroke-width="1"/>
  <line x1="18" y1="154" x2="102" y2="154" stroke="#D3C8B9" stroke-width="1"/>
  <polygon points="102,42 260,152 238,290 102,268" fill="url(#beam-sw)"/>
  <!-- Minimalist wooden studio bench -->
  <path d="M142 262 L258 262 L258 271 L142 271 Z" fill="#D5C7B6" stroke="#7A6D60" stroke-width="1.1"/>
  <line x1="158" y1="271" x2="152" y2="358" stroke="#7A6D60" stroke-width="1.5" stroke-linecap="round"/>
  <line x1="242" y1="271" x2="248" y2="358" stroke="#7A6D60" stroke-width="1.5" stroke-linecap="round"/>
  <!-- Soft seated trouser legs -->
  <path d="M168 232 C142 236 116 244 108 264 C104 282 114 318 122 356 L154 356 C150 322 146 292 148 272 C164 268 188 266 208 258 Z" fill="#CFC4B6" fill-opacity="0.58"/>
  <path d="M166 234 C138 238 114 246 108 266 C104 284 114 320 122 356" stroke="#26201D" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M148 274 C146 300 150 328 154 356" stroke="#26201D" stroke-width="1.35" stroke-linecap="round"/>
  <path d="M210 256 C188 268 164 274 148 274" stroke="#26201D" stroke-width="1.3" stroke-linecap="round"/>
  <!-- Back leg slightly staggered -->
  <path d="M180 268 C176 298 178 328 184 356" stroke="#4D433C" stroke-width="1.3" stroke-linecap="round"/>
  <!-- Knit sweater torso leaning gently toward light -->
  <path d="M184 142 C164 152 152 178 156 218 C158 232 164 244 176 254 C196 258 214 256 224 244 C232 214 226 172 208 144 Z" fill="#EBE2D6" stroke="#26201D" stroke-width="1.5" stroke-linejoin="round"/>
  <!-- Shadow side of back (away from window) -->
  <path d="M204 146 C220 174 226 212 220 244 C212 252 202 254 192 253 C206 232 210 192 198 150 Z" fill="#4A3E36" fill-opacity="0.16"/>
  <!-- Knit sleeve & forearm resting naturally on knee -->
  <path d="M174 158 C156 178 140 202 134 224 C132 232 142 242 158 242 C166 242 174 238 180 232" stroke="#26201D" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M168 184 C158 198 152 212 152 222 L176 226" stroke="#4A4039" stroke-width="1.1" stroke-linecap="round"/>
  <!-- Relaxed draped hand -->
  <path d="M178 228 C186 228 192 232 194 238 C188 240 182 239 176 236" stroke="#26201D" stroke-width="1.2" stroke-linecap="round"/>
  <!-- Neck & soft profile head gazing into window light -->
  <path d="M180 124 L182 146 M197 126 L202 146" stroke="#26201D" stroke-width="1.35" stroke-linecap="round"/>
  <path d="M176 80 C194 78 208 92 206 112 C204 128 194 138 182 136 C172 135 166 128 164 120 L158 116 L164 108 C164 94 168 82 176 80 Z" fill="#FBF5EE" stroke="#26201D" stroke-width="1.45" stroke-linejoin="round"/>
  <!-- Profile eye & soft lip -->
  <path d="M168 104 C172 103 175 104 177 106" stroke="#26201D" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M164 122 C167 123 170 123 172 122" stroke="#26201D" stroke-width="1.05" stroke-linecap="round"/>
  <!-- Soft bun / swept editorial hair -->
  <path d="M174 80 C188 72 212 80 214 104 C216 118 208 130 198 136 C196 122 194 108 184 96 C178 90 174 84 174 80 Z" fill="#3B312B" fill-opacity="0.22" stroke="#26201D" stroke-width="1.35"/>
  <circle cx="218" cy="108" r="11" fill="#3B312B" fill-opacity="0.2" stroke="#26201D" stroke-width="1.3"/>
  <path d="M18 30 L18 18 L30 18 M290 18 L302 18 L302 30 M18 370 L18 382 L30 382 M290 382 L302 382 L302 370" stroke="#BEB3A4" stroke-width="1"/>
  <text x="28" y="376" fill="#7D7267" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.8">WINDOW SIDE-LIGHT · SEATED PROFILE</text>
</svg>`,

  editorial_walk: `<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg" fill="none">
  <defs>
    <linearGradient id="bg-ew" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FAF6F0"/>
      <stop offset="82%" stop-color="#F0E9DE"/>
      <stop offset="100%" stop-color="#E3D9CA"/>
    </linearGradient>
    <linearGradient id="trench-ew" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="#DFD2C0"/>
      <stop offset="100%" stop-color="#B9A894"/>
    </linearGradient>
  </defs>
  <rect width="320" height="400" fill="url(#bg-ew)"/>
  <!-- Horizon / studio floor shadow -->
  <line x1="24" y1="346" x2="296" y2="346" stroke="#CFC4B5" stroke-width="1"/>
  <ellipse cx="164" cy="348" rx="68" ry="7" fill="#5A4D42" fill-opacity="0.12"/>
  <!-- Subtle stride motion arcs -->
  <path d="M72 214 C86 210 98 212 108 218" stroke="#B68B56" stroke-width="0.95" stroke-dasharray="3 3" opacity="0.7"/>
  <path d="M214 268 C230 264 244 268 256 276" stroke="#B68B56" stroke-width="0.95" stroke-dasharray="3 3" opacity="0.7"/>
  <!-- Striding legs -->
  <path d="M144 236 L124 316 L112 344 L126 346 L142 308 L158 242 Z" fill="#3B332E" fill-opacity="0.18" stroke="#26201D" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M174 232 L198 312 L218 338 L206 344 L182 304 L162 240 Z" fill="#3B332E" fill-opacity="0.12" stroke="#26201D" stroke-width="1.4" stroke-linejoin="round"/>
  <!-- Flowing long editorial coat catching movement -->
  <path d="M150 96 L128 112 C116 146 106 196 96 248 C118 256 140 250 156 242 C172 252 198 254 224 242 C212 192 200 144 188 110 L170 96 Z" fill="url(#trench-ew)" fill-opacity="0.65" stroke="#26201D" stroke-width="1.45" stroke-linejoin="round"/>
  <!-- Inner coat shadow & lapel lines -->
  <path d="M154 102 L160 164 L148 244" stroke="#4A3F38" stroke-width="1.15" stroke-linecap="round"/>
  <path d="M168 102 L162 164 L180 246" stroke="#4A3F38" stroke-width="1.15" stroke-linecap="round"/>
  <path d="M114 198 C124 216 132 232 136 248" stroke="#5E5248" stroke-width="0.95" opacity="0.65"/>
  <!-- Naturally swinging arms -->
  <path d="M128 114 C114 142 104 170 98 194 C98 202 106 206 112 198 L124 156" fill="#E6DACB" fill-opacity="0.7" stroke="#26201D" stroke-width="1.35" stroke-linecap="round"/>
  <path d="M188 112 C202 138 214 162 220 184 C222 192 214 196 208 188 L194 150" fill="#D5C7B6" fill-opacity="0.7" stroke="#26201D" stroke-width="1.35" stroke-linecap="round"/>
  <!-- Neck & poised head glancing slightly off-camera -->
  <path d="M154 84 L152 98 M166 84 L168 98" stroke="#26201D" stroke-width="1.3"/>
  <path d="M148 64 C148 48 158 42 168 44 C178 46 182 58 179 72 C176 82 168 88 159 87 C151 86 147 76 148 64 Z" fill="#FBF5EE" stroke="#26201D" stroke-width="1.4"/>
  <!-- Swept hair in motion -->
  <path d="M148 60 C150 40 174 36 184 52 C192 64 196 76 204 82 C194 86 184 82 178 74" fill="#3B312B" fill-opacity="0.24" stroke="#26201D" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M154 63 Q158 61 161 63 M166 63 Q170 61 173 63" stroke="#26201D" stroke-width="1" stroke-linecap="round"/>
  <path d="M159 76 Q163 78 167 76" stroke="#26201D" stroke-width="0.95" stroke-linecap="round"/>
  <path d="M18 30 L18 18 L30 18 M290 18 L302 18 L302 30 M18 370 L18 382 L30 382 M290 382 L302 382 L302 370" stroke="#BEB3A4" stroke-width="1"/>
  <text x="28" y="376" fill="#7D7267" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.8">MID-STRIDE MOTION · 35MM FULL LENGTH</text>
</svg>`,

  couples_embrace: `<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg" fill="none">
  <defs>
    <radialGradient id="bg-ce" cx="50%" cy="28%" r="72%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="55%" stop-color="#F5EFE6"/>
      <stop offset="100%" stop-color="#E6DDD0"/>
    </radialGradient>
  </defs>
  <rect width="320" height="400" fill="url(#bg-ce)"/>
  <!-- Warm golden backlight halo behind heads -->
  <circle cx="160" cy="116" r="68" fill="#E8C79A" fill-opacity="0.18"/>
  <!-- Partner A torso (left) -->
  <path d="M114 142 C84 152 68 182 66 238 L66 356 L162 356 L162 178 C154 158 140 146 114 142 Z" fill="#CFC4B7" fill-opacity="0.52" stroke="#26201D" stroke-width="1.45"/>
  <!-- Partner B torso (right) -->
  <path d="M206 154 C232 164 248 192 248 246 L246 356 L154 356 L156 188 C168 168 186 156 206 154 Z" fill="#E9DFD3" fill-opacity="0.72" stroke="#26201D" stroke-width="1.45"/>
  <!-- Partner A head (tilted slightly down right) -->
  <path d="M114 126 C112 102 122 82 142 82 C158 82 166 96 164 114 C162 132 150 144 134 144 C122 144 115 136 114 126 Z" fill="#FBF5EE" stroke="#26201D" stroke-width="1.45"/>
  <!-- Partner A hair -->
  <path d="M112 114 C110 86 126 74 148 76 C160 78 166 86 164 96 C152 90 134 92 122 104 Z" fill="#3B312B" fill-opacity="0.28" stroke="#26201D" stroke-width="1.3"/>
  <!-- Partner A closed serene eye & profile -->
  <path d="M148 110 C152 112 156 111 159 109" stroke="#26201D" stroke-width="1.15" stroke-linecap="round"/>
  <path d="M158 122 C161 124 162 126 159 128" stroke="#26201D" stroke-width="1.05" stroke-linecap="round"/>
  <!-- Partner B head (leaning forehead softly into Partner A) -->
  <path d="M162 112 C164 94 178 88 194 94 C208 100 212 118 206 134 C200 148 186 154 174 150 C164 146 160 128 162 112 Z" fill="#FBF5EE" stroke="#26201D" stroke-width="1.45"/>
  <!-- Partner B flowing hair -->
  <path d="M174 90 C196 86 218 102 220 132 C222 156 214 178 208 198 C200 180 202 158 204 138 C206 116 196 100 174 90 Z" fill="#3B312B" fill-opacity="0.24" stroke="#26201D" stroke-width="1.35"/>
  <!-- Partner B closed eye & gentle smile -->
  <path d="M167 118 C171 120 175 119 178 117" stroke="#26201D" stroke-width="1.15" stroke-linecap="round"/>
  <path d="M164 132 C168 134 171 134 174 133" stroke="#26201D" stroke-width="1.05" stroke-linecap="round"/>
  <!-- Partner B hand resting warmly on Partner A's chest/lapel -->
  <path d="M236 226 C214 234 188 230 162 214 C150 206 138 202 128 206 C126 212 134 218 146 222 C168 232 198 246 232 248" fill="#F5ECE2" stroke="#26201D" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M128 206 C122 204 118 207 122 212 M130 212 C124 212 122 216 128 218" stroke="#26201D" stroke-width="1.1" stroke-linecap="round"/>
  <!-- Partner A arm wrapping softly around waist -->
  <path d="M78 234 C104 268 148 286 198 278 C206 276 210 268 202 264 C162 268 122 254 96 222" fill="#C7BBA9" fill-opacity="0.5" stroke="#26201D" stroke-width="1.4" stroke-linecap="round"/>
  <path d="M18 30 L18 18 L30 18 M290 18 L302 18 L302 30 M18 370 L18 382 L30 382 M290 382 L302 382 L302 370" stroke="#BEB3A4" stroke-width="1"/>
  <text x="28" y="376" fill="#7D7267" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.8">FOREHEAD EMBRACE · INTIMATE 85MM</text>
</svg>`,

  collarbone_closeup: `<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg" fill="none">
  <defs>
    <radialGradient id="bg-cc" cx="50%" cy="35%" r="72%">
      <stop offset="0%" stop-color="#FDFBF7"/>
      <stop offset="65%" stop-color="#F3ECE2"/>
      <stop offset="100%" stop-color="#E4DACB"/>
    </radialGradient>
  </defs>
  <rect width="320" height="400" fill="url(#bg-cc)"/>
  <!-- Subtle golden-ratio portrait guides -->
  <line x1="108" y1="22" x2="108" y2="352" stroke="#E0D6C8" stroke-width="0.7"/>
  <line x1="212" y1="22" x2="212" y2="352" stroke="#E0D6C8" stroke-width="0.7"/>
  <line x1="22" y1="138" x2="298" y2="138" stroke="#E0D6C8" stroke-width="0.7"/>
  <!-- Hair halo behind head -->
  <path d="M104 166 C94 114 114 58 162 56 C210 54 232 106 222 166 C216 196 206 218 194 236 L128 236 C116 216 108 192 104 166 Z" fill="#3B312B" fill-opacity="0.18"/>
  <!-- Shoulders & sculpted collarbone -->
  <path d="M44 356 C52 292 84 258 134 244 L188 244 C238 258 268 292 276 356 Z" fill="#F4E9DC" fill-opacity="0.75"/>
  <path d="M44 356 C52 292 84 258 134 244" stroke="#26201D" stroke-width="1.45" stroke-linecap="round"/>
  <path d="M276 356 C268 292 238 258 188 244" stroke="#26201D" stroke-width="1.45" stroke-linecap="round"/>
  <!-- Collarbone shadow & highlight contour -->
  <path d="M98 268 C122 258 144 258 158 266 C172 258 196 258 220 268" stroke="#5A4B40" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M108 272 C128 265 144 266 158 272 C172 266 188 265 208 272" stroke="#8C7A6B" stroke-width="0.8" opacity="0.5"/>
  <!-- Neck with chin shadow -->
  <path d="M138 204 L134 248 L188 248 L184 204 Z" fill="#F5EAE0"/>
  <path d="M139 206 C152 220 172 220 183 206 L184 222 C170 230 150 230 138 222 Z" fill="#5A4A40" fill-opacity="0.14"/>
  <path d="M138 204 L134 246 M184 204 L188 246" stroke="#26201D" stroke-width="1.35" stroke-linecap="round"/>
  <!-- Face contour -->
  <path d="M118 128 C116 94 136 74 162 74 C188 74 206 94 204 128 C202 164 186 206 161 208 C136 206 120 164 118 128 Z" fill="#FBF5EE" stroke="#26201D" stroke-width="1.5"/>
  <!-- Cheek shadow (right side) -->
  <path d="M188 134 C194 156 184 194 164 205 C178 192 186 166 188 134 Z" fill="#6E5D52" fill-opacity="0.14"/>
  <!-- Eyebrows, luminous eyes, nose, natural lips -->
  <path d="M130 124 C138 119 148 120 155 123" stroke="#26201D" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M168 123 C175 120 185 119 193 124" stroke="#26201D" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M133 135 C139 131 147 131 152 135 C147 138 139 138 133 135 Z" stroke="#26201D" stroke-width="1.15"/>
  <circle cx="143" cy="135" r="2.6" fill="#26201D"/>
  <path d="M170 135 C176 131 184 131 189 135 C184 138 176 138 170 135 Z" stroke="#26201D" stroke-width="1.15"/>
  <circle cx="179" cy="135" r="2.6" fill="#26201D"/>
  <path d="M161 134 L158 156 C158 160 164 160 166 157" stroke="#26201D" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M148 175 C154 172 158 174 161 174 C164 174 168 172 174 175" stroke="#26201D" stroke-width="1.2" stroke-linecap="round"/>
  <path d="M150 177 C156 183 166 183 172 177" stroke="#7A5A4E" stroke-width="1.05" stroke-linecap="round"/>
  <!-- Hair framing face -->
  <path d="M118 134 C112 96 130 62 162 62 C194 62 212 96 206 134" stroke="#26201D" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M116 122 C108 156 112 192 122 222 M208 122 C216 156 212 192 202 222" stroke="#3D332D" stroke-width="1.2" stroke-linecap="round"/>
  <!-- Graceful hand hovering lightly near collarbone -->
  <path d="M104 356 C110 318 122 288 138 266 C144 256 152 248 158 246 C162 246 163 251 159 257 C155 263 148 270 144 278 C154 268 164 256 172 252 C176 251 177 255 172 262 C166 270 156 280 148 290 C140 310 132 334 128 356 Z" fill="#FBF4EC" stroke="#B65F43" stroke-width="1.45" stroke-linejoin="round"/>
  <path d="M18 30 L18 18 L30 18 M290 18 L302 18 L302 30 M18 370 L18 382 L30 382 M290 382 L302 382 L302 370" stroke="#BEB3A4" stroke-width="1"/>
  <text x="28" y="376" fill="#7D7267" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.6">TIGHT 85MM · HAND AT COLLARBONE</text>
</svg>`,

  leaning_wall: `<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg" fill="none">
  <defs>
    <linearGradient id="bg-lw" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#FAF6F0"/>
      <stop offset="68%" stop-color="#EFE8DD"/>
      <stop offset="100%" stop-color="#DDD2C3"/>
    </linearGradient>
  </defs>
  <rect width="320" height="400" fill="url(#bg-lw)"/>
  <!-- Architectural warm plaster wall edge -->
  <rect x="218" y="20" width="84" height="328" fill="#E3D9CB" stroke="#C7BBA9" stroke-width="1.1"/>
  <line x1="20" y1="348" x2="302" y2="348" stroke="#C7BBA9" stroke-width="1.1"/>
  <!-- Soft contact shadow on wall -->
  <path d="M218 106 C206 146 206 208 214 282 L218 282 Z" fill="#5A4D42" fill-opacity="0.14"/>
  <!-- Standing straight support leg -->
  <path d="M168 216 L154 338 L138 346 L166 346 L178 264 L188 218 Z" fill="#D5C9BA" fill-opacity="0.6" stroke="#26201D" stroke-width="1.4" stroke-linejoin="round"/>
  <!-- Bent casual leg with foot resting back on wall -->
  <path d="M196 214 L170 264 L212 294 L218 282 L190 258 L208 220 Z" fill="#C4B6A4" fill-opacity="0.65" stroke="#26201D" stroke-width="1.4" stroke-linejoin="round"/>
  <!-- Tailored jacket torso leaning casually against wall -->
  <path d="M174 106 C158 118 152 146 156 184 L164 222 L212 218 C218 176 216 134 202 108 Z" fill="#EAE1D5" stroke="#26201D" stroke-width="1.45" stroke-linejoin="round"/>
  <!-- Sleeve with hand tucked into pocket -->
  <path d="M164 118 C146 140 138 168 144 190 L166 208 L174 196 L158 178 C156 164 162 146 172 132" fill="#DFD4C5" stroke="#26201D" stroke-width="1.35" stroke-linejoin="round"/>
  <!-- Head resting back slightly, confident gaze -->
  <path d="M180 94 L180 108 M194 94 L196 108" stroke="#26201D" stroke-width="1.3"/>
  <path d="M172 72 C172 56 182 48 194 50 C204 52 210 64 206 78 C202 90 194 96 184 95 C176 94 172 84 172 72 Z" fill="#FBF5EE" stroke="#26201D" stroke-width="1.4"/>
  <path d="M172 68 C174 48 196 42 208 56 C214 66 214 80 208 92 C204 78 202 64 190 58 Z" fill="#3B312B" fill-opacity="0.26" stroke="#26201D" stroke-width="1.25"/>
  <path d="M178 70 Q182 68 185 70 M190 70 Q194 68 197 70" stroke="#26201D" stroke-width="1" stroke-linecap="round"/>
  <path d="M182 83 Q187 86 192 83" stroke="#26201D" stroke-width="0.95" stroke-linecap="round"/>
  <path d="M18 30 L18 18 L30 18 M290 18 L302 18 L302 30 M18 370 L18 382 L30 382 M290 382 L302 382 L302 370" stroke="#BEB3A4" stroke-width="1"/>
  <text x="28" y="376" fill="#7D7267" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.8">ARCHITECTURAL WALL LEAN · 50MM</text>
</svg>`,

  stool_profile: `<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg" fill="none">
  <defs>
    <radialGradient id="bg-sp" cx="28%" cy="20%" r="76%">
      <stop offset="0%" stop-color="#FFFDF8"/>
      <stop offset="60%" stop-color="#F4EDE3"/>
      <stop offset="100%" stop-color="#E4D9CA"/>
    </radialGradient>
  </defs>
  <rect width="320" height="400" fill="url(#bg-sp)"/>
  <!-- Feathered studio key light wash -->
  <circle cx="56" cy="56" r="56" fill="#E8C79A" fill-opacity="0.15"/>
  <line x1="24" y1="350" x2="296" y2="350" stroke="#CFC4B5" stroke-width="1"/>
  <!-- Minimalist wooden studio high stool -->
  <ellipse cx="164" cy="242" rx="40" ry="7" fill="#D5C7B6" stroke="#7A6D60" stroke-width="1.2"/>
  <line x1="138" y1="247" x2="124" y2="350" stroke="#7A6D60" stroke-width="1.6" stroke-linecap="round"/>
  <line x1="190" y1="247" x2="204" y2="350" stroke="#7A6D60" stroke-width="1.6" stroke-linecap="round"/>
  <line x1="131" y1="304" x2="197" y2="304" stroke="#7A6D60" stroke-width="1.4" stroke-linecap="round"/>
  <!-- Staggered legs (one floor, one hooked on stool rung) -->
  <path d="M148 242 L140 342 L128 348 L152 348 L160 250 Z" fill="#CFC4B6" fill-opacity="0.6" stroke="#26201D" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M178 240 L204 274 L182 302 L172 296 L188 274 L166 248 Z" fill="#BFAE9A" fill-opacity="0.65" stroke="#26201D" stroke-width="1.4" stroke-linejoin="round"/>
  <!-- Upright editorial torso -->
  <path d="M148 118 C134 128 134 166 142 238 L186 238 C194 168 192 130 178 118 Z" fill="#EAE1D5" stroke="#26201D" stroke-width="1.45" stroke-linejoin="round"/>
  <!-- Shadow on far side of torso -->
  <path d="M174 122 C188 134 190 172 184 236 L168 236 C174 186 176 146 174 122 Z" fill="#4A3E36" fill-opacity="0.14"/>
  <!-- Arm resting naturally on stool edge -->
  <path d="M184 134 C198 164 204 198 198 236 L188 242" stroke="#26201D" stroke-width="1.45" stroke-linecap="round"/>
  <path d="M142 134 C128 164 126 196 146 218" stroke="#26201D" stroke-width="1.4" stroke-linecap="round"/>
  <!-- Neck & poised head -->
  <path d="M156 102 L154 118 M170 102 L172 118" stroke="#26201D" stroke-width="1.3"/>
  <path d="M146 76 C146 58 156 50 166 50 C178 50 184 62 182 78 C180 94 172 104 162 104 C152 104 146 92 146 76 Z" fill="#FBF5EE" stroke="#26201D" stroke-width="1.45"/>
  <path d="M144 74 C144 50 162 42 180 50 C190 56 192 74 186 92 C182 76 178 62 166 58 C154 56 148 64 144 74 Z" fill="#3B312B" fill-opacity="0.24" stroke="#26201D" stroke-width="1.25"/>
  <path d="M153 76 Q157 74 160 76 M166 76 Q170 74 173 76" stroke="#26201D" stroke-width="1.05" stroke-linecap="round"/>
  <path d="M158 90 Q163 93 168 90" stroke="#26201D" stroke-width="1" stroke-linecap="round"/>
  <path d="M18 30 L18 18 L30 18 M290 18 L302 18 L302 30 M18 370 L18 382 L30 382 M290 382 L302 382 L302 370" stroke="#BEB3A4" stroke-width="1"/>
  <text x="28" y="376" fill="#7D7267" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.8">STUDIO STOOL · STAGGERED GEOMETRY</text>
</svg>`,

  couples_walk: `<svg viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg" fill="none">
  <defs>
    <linearGradient id="bg-cw" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FCF9F3"/>
      <stop offset="80%" stop-color="#F1EAE0"/>
      <stop offset="100%" stop-color="#E2D8C9"/>
    </linearGradient>
  </defs>
  <rect width="320" height="400" fill="url(#bg-cw)"/>
  <line x1="22" y1="348" x2="298" y2="348" stroke="#CFC4B5" stroke-width="1"/>
  <ellipse cx="160" cy="350" rx="88" ry="8" fill="#5A4D42" fill-opacity="0.11"/>
  <!-- Person 1 (left, striding forward, glancing toward partner) -->
  <path d="M104 224 L92 338 L104 344 L118 242 Z" fill="#C7BBA9" fill-opacity="0.55" stroke="#26201D" stroke-width="1.35" stroke-linejoin="round"/>
  <path d="M126 222 L144 334 L132 342 L114 240 Z" fill="#D8CEC0" fill-opacity="0.55" stroke="#26201D" stroke-width="1.35" stroke-linejoin="round"/>
  <path d="M108 108 L88 122 L86 226 L138 226 L138 122 L122 108 Z" fill="#D5C8B8" fill-opacity="0.68" stroke="#26201D" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M102 82 C102 66 112 58 122 60 C132 62 136 74 133 88 C130 98 122 104 113 103 C106 102 102 92 102 82 Z" fill="#FBF5EE" stroke="#26201D" stroke-width="1.35"/>
  <path d="M100 78 C102 58 122 52 134 64 C136 68 136 72 134 76 C124 68 110 68 100 78 Z" fill="#3B312B" fill-opacity="0.28" stroke="#26201D" stroke-width="1.2"/>
  <path d="M122 86 Q126 89 130 86" stroke="#26201D" stroke-width="0.95" stroke-linecap="round"/>
  <!-- Person 2 (right, flowing dress/coat, laughing toward partner) -->
  <path d="M188 232 L176 340 L188 344 L200 242 Z" fill="#D8CEC0" fill-opacity="0.55" stroke="#26201D" stroke-width="1.35" stroke-linejoin="round"/>
  <path d="M208 230 L226 336 L214 342 L198 242 Z" fill="#C7BBA9" fill-opacity="0.55" stroke="#26201D" stroke-width="1.35" stroke-linejoin="round"/>
  <path d="M192 118 L174 132 L166 238 C184 244 214 244 232 234 L220 132 L206 118 Z" fill="#EAE0D4" fill-opacity="0.78" stroke="#26201D" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M186 92 C186 78 194 70 204 72 C214 74 218 84 216 96 C214 106 206 112 198 111 C190 110 186 102 186 92 Z" fill="#FBF5EE" stroke="#26201D" stroke-width="1.35"/>
  <path d="M196 70 C212 70 226 84 226 106 C226 122 222 136 218 148 C212 132 214 114 214 96 C214 82 206 74 196 70 Z" fill="#3B312B" fill-opacity="0.24" stroke="#26201D" stroke-width="1.25"/>
  <path d="M190 96 Q194 99 198 96" stroke="#26201D" stroke-width="0.95" stroke-linecap="round"/>
  <!-- Joined hands swinging softly in center -->
  <path d="M136 130 C146 158 152 182 158 198" stroke="#26201D" stroke-width="1.45" stroke-linecap="round"/>
  <path d="M176 138 C170 162 164 182 160 198" stroke="#26201D" stroke-width="1.45" stroke-linecap="round"/>
  <circle cx="159" cy="200" r="6" fill="#B65F43" fill-opacity="0.2" stroke="#B65F43" stroke-width="1.25"/>
  <path d="M18 30 L18 18 L30 18 M290 18 L302 18 L302 30 M18 370 L18 382 L30 382 M290 382 L302 382 L302 370" stroke="#BEB3A4" stroke-width="1"/>
  <text x="28" y="376" fill="#7D7267" font-family="Georgia, serif" font-size="9.5" letter-spacing="1.8">HAND-IN-HAND WALK · CANDID 35MM</text>
</svg>`,
};

/**
 * Sanitizes an AI-generated or stored SVG string so it can be safely rendered
 * inline without scripts, external refs, or event handlers.
 */
export function sanitizeSvg(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  const svgMatch = trimmed.match(/<svg[\s\S]*?<\/svg>/i);
  if (!svgMatch) return null;

  let clean = svgMatch[0];
  clean = clean.replace(/<(script|foreignObject|iframe|object|embed|style|link)[\s\S]*?<\/\1>/gi, "");
  clean = clean.replace(/<(script|foreignObject|iframe|object|embed|style|link)[^>]*\/?>/gi, "");
  clean = clean.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  clean = clean.replace(/(href|xlink:href)\s*=\s*("javascript:[^"]*"|'javascript:[^']*')/gi, "");
  return clean;
}

export function pickSketchByKeywords(text: string, index = 0): string {
  const lower = text.toLowerCase();
  if (lower.includes("couple") || lower.includes("par") || lower.includes("wedding") || lower.includes("bröllop")) {
    if (lower.includes("walk") || lower.includes("promenad") || lower.includes("outdoor") || lower.includes("utomhus")) {
      return EDITORIAL_SKETCHES.couples_walk;
    }
    return EDITORIAL_SKETCHES.couples_embrace;
  }
  if (lower.includes("seat") || lower.includes("sit") || lower.includes("window") || lower.includes("fönster")) {
    return EDITORIAL_SKETCHES.seated_window;
  }
  if (lower.includes("stool") || lower.includes("pall") || lower.includes("chair")) {
    return EDITORIAL_SKETCHES.stool_profile;
  }
  if (lower.includes("close") || lower.includes("närbild") || lower.includes("beauty") || lower.includes("headshot")) {
    return EDITORIAL_SKETCHES.collarbone_closeup;
  }
  if (lower.includes("walk") || lower.includes("stride") || lower.includes("motion") || lower.includes("rörelse")) {
    return EDITORIAL_SKETCHES.editorial_walk;
  }
  if (lower.includes("wall") || lower.includes("lean") || lower.includes("vägg") || lower.includes("architect")) {
    return EDITORIAL_SKETCHES.leaning_wall;
  }
  if (lower.includes("shoulder") || lower.includes("axel") || lower.includes("turn")) {
    return EDITORIAL_SKETCHES.over_shoulder;
  }

  const all = Object.values(EDITORIAL_SKETCHES);
  return all[index % all.length];
}
