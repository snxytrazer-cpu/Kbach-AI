import React, { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FlaskConical,
  Globe2,
  Camera,
  Upload,
  FileText,
  Send,
  BookOpen,
  ShieldCheck,
  History,
  Trash2,
  RefreshCw,
  Download,
  Share2,
  Eye,
  AlertCircle,
  ChevronRight,
  Search,
  MessageSquarePlus,
  X,
  Image as ImageIcon,
  FileCheck2,
  Compass,
  Atom,
  BookMarked,
  Lock,
  Unlock,
  CheckCircle2,
  ArrowUpRight,
  SlidersHorizontal,
  Layers,
} from "lucide-react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot,
  collection,
} from "firebase/firestore";

/**
 * KBACH AI (ក្បាច់ AI) — CAMBODIAN GRADE 10 AI EDUCATION PLATFORM
 * Editorial Sunlit Daylight ("Meadowbell") + Refractive Liquid-Glass ("Planetary Pulse")
 *
 * Subjects:
 *  - Chemistry (គីមីវិទ្យា ថ្នាក់ទី១០)
 *  - Geography (ភូមិវិទ្យា ថ្នាក់ទី១០)
 *
 * Firebase Persistence:
 *  - Public Textbooks: /artifacts/{appId}/public/data/kbach_documents
 *  - Private History:  /artifacts/{appId}/users/{userId}/kbach_history
 */

// ---------------------------------------------------------------------------
// 1. FIREBASE INITIALIZATION (OUTSIDE COMPONENT)
// ---------------------------------------------------------------------------

let firebaseApp = null;
let auth = null;
let db = null;
const appId = typeof __app_id !== "undefined" ? __app_id : "kbach-ai-grade10";

try {
  if (typeof __firebase_config !== "undefined" && __firebase_config) {
    const parsedConfig =
      typeof __firebase_config === "string"
        ? JSON.parse(__firebase_config)
        : __firebase_config;
    firebaseApp = initializeApp(parsedConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  }
} catch {
  firebaseApp = null;
  auth = null;
  db = null;
}

// ---------------------------------------------------------------------------
// 2. CURRICULUM CONSTANTS, SAMPLE PROMPTS & PAPER THEMES
// ---------------------------------------------------------------------------

const ADMIN_DEMO_PIN = "1234";

const PRIORITY_SOURCES = [
  {
    id: "p1-chem",
    priority: 1,
    priorityLabelEn: "Priority 1 — Official Textbook",
    priorityLabelKm: "អាទិភាពទី១ — សៀវភៅពុម្ភផ្លូវការ",
    titleKm: "សៀវភៅពុម្ភគីមីវិទ្យាថ្នាក់ទី១០",
    titleEn: "Grade 10 Chemistry Official Textbook",
    subject: "Chemistry",
  },
  {
    id: "p1-geo",
    priority: 1,
    priorityLabelEn: "Priority 1 — Official Textbook",
    priorityLabelKm: "អាទិភាពទី១ — សៀវភៅពុម្ភផ្លូវការ",
    titleKm: "សៀវភៅភូមិវិទ្យាថ្នាក់ទី១០",
    titleEn: "Grade 10 Geography Official Textbook",
    subject: "Geography",
  },
  {
    id: "p2-chem",
    priority: 2,
    priorityLabelEn: "Priority 2 — Solution Book",
    priorityLabelKm: "អាទិភាពទី២ — សៀវភៅកំណែ",
    titleKm: "សៀវភៅកំណែគីមីវិទ្យាថ្នាក់ទី១០",
    titleEn: "Grade 10 Chemistry Solution Book",
    subject: "Chemistry",
  },
  {
    id: "p2-geo",
    priority: 2,
    priorityLabelEn: "Priority 2 — Solution Book",
    priorityLabelKm: "អាទិភាពទី២ — សៀវភៅកំណែ",
    titleKm: "សៀវភៅកំណែភូមិវិទ្យាថ្នាក់ទី១០",
    titleEn: "Grade 10 Geography Solution Book",
    subject: "Geography",
  },
];

const SAMPLE_PROMPTS = [
  {
    subject: "Chemistry",
    labelEn: "Balance CH4 + O2 -> CO2 + H2O & find molar mass of CH4",
    labelKm: "ថ្លឹងសមីការ CH4 + O2 -> CO2 + H2O និងរកម៉ាសម៉ូល CH4",
    prompt:
      "Balance the chemical equation CH4 + O2 -> CO2 + H2O, count atoms on both sides to verify, and calculate the molar mass of CH4 (C=12, H=1).",
  },
  {
    subject: "Chemistry",
    labelEn: "Calculate moles in 18 g of H2O (H=1, O=16)",
    labelKm: "គណនាចំនួនម៉ូលនៃទឹក (H2O) ទម្ងន់ 18 g",
    prompt:
      "Calculate the number of moles in 18 g of water (H2O), given H = 1 g/mol and O = 16 g/mol. Show Given, Find, Formula, Solution, and Answer.",
  },
  {
    subject: "Geography",
    labelEn: "Weather vs. Climate & factors affecting climate",
    labelKm: "ភាពខុសគ្នារវាងធាតុអាកាស និងអាកាសធាតុ",
    prompt:
      "Explain the difference between weather and climate with clear Cambodian Grade 10 school-style definitions, structured points, and key climate factors.",
  },
];

const PAPER_THEMES = {
  cream: {
    labelEn: "Warm Cream Textbook",
    labelKm: "ក្រដាសសៀវភៅពណ៌ក្រែម",
    bgTop: "#faf6ec",
    bgBottom: "#f3ede0",
    headerBg: "#13221d",
    headerSub: "#d6e0d9",
    accent: "#3f6f4c",
    ink: "#13221d",
    muted: "#4f6159",
    line: "rgba(19, 34, 29, 0.10)",
    margin: "rgba(200, 100, 50, 0.42)",
    boxBg: "#eef4ef",
    boxBorder: "#3f6f4c",
  },
  sage: {
    labelEn: "Sage Fieldnotes",
    labelKm: "កំណត់ត្រាបៃតងស្រាល",
    bgTop: "#f1f6f2",
    bgBottom: "#e7f0e9",
    headerBg: "#2b4d37",
    headerSub: "#d3e5d8",
    accent: "#2b4d37",
    ink: "#13221d",
    muted: "#475c52",
    line: "rgba(43, 77, 55, 0.11)",
    margin: "rgba(200, 100, 50, 0.36)",
    boxBg: "#ffffff",
    boxBorder: "#3f6f4c",
  },
  sky: {
    labelEn: "Sky Ledger",
    labelKm: "សន្លឹកពណ៌ផ្ទៃមេឃ",
    bgTop: "#f2f7fc",
    bgBottom: "#e8f1fa",
    headerBg: "#1c4978",
    headerSub: "#d2e5f7",
    accent: "#2463a6",
    ink: "#13221d",
    muted: "#485d72",
    line: "rgba(36, 99, 166, 0.11)",
    margin: "rgba(200, 100, 50, 0.38)",
    boxBg: "#ffffff",
    boxBorder: "#2463a6",
  },
};

// ---------------------------------------------------------------------------
// 3. BESPOKE STORYBOOK ILLUSTRATIONS & SCENIC BACKDROP (ZERO AI SLOP)
// ---------------------------------------------------------------------------

/**
 * Sunlit Painterly Cambodian Afternoon Sky & Meadow Horizon Backdrop
 * Inspired by Meadowbell's daylight warmth without any neon blobs.
 */
function SunlitMeadowBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Daylight sky gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #7db8e8 0%, #a8d2f0 32%, #d5e8f6 64%, #f3efe4 100%)",
        }}
      />

      {/* Soft sunlit atmospheric horizon glow */}
      <div
        className="absolute left-1/2 top-[12%] h-[420px] w-[780px] -translate-x-1/2 rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(255, 250, 232, 0.85) 0%, rgba(255, 250, 232, 0) 70%)",
        }}
      />

      {/* Subtle drifting painterly cumulus clouds */}
      <motion.svg
        animate={{ x: [-18, 22, -18] }}
        transition={{ duration: 48, repeat: Infinity, ease: "easeInOut" }}
        viewBox="0 0 1440 360"
        fill="none"
        className="absolute left-0 top-0 w-full opacity-70"
        preserveAspectRatio="xMidYMin slice"
      >
        <path
          d="M90 135 C90 108 118 92 148 98 C162 72 204 68 228 88 C256 82 288 98 292 126 C312 132 318 154 294 162 H104 C82 162 76 144 90 135 Z"
          fill="#ffffff"
          fillOpacity="0.65"
        />
        <path
          d="M1040 112 C1040 86 1072 72 1102 80 C1122 54 1172 52 1198 76 C1226 70 1258 88 1262 116 C1284 122 1286 144 1260 150 H1054 C1030 150 1026 126 1040 112 Z"
          fill="#ffffff"
          fillOpacity="0.6"
        />
        <path
          d="M580 185 C580 168 602 158 622 163 C634 146 664 145 680 160 C700 156 720 168 722 186 C734 190 734 204 718 208 H590 C574 208 570 194 580 185 Z"
          fill="#ffffff"
          fillOpacity="0.45"
        />
      </motion.svg>

      {/* Rolling Cambodian Meadow-Green Hills along lower horizon */}
      <svg
        viewBox="0 0 1440 340"
        fill="none"
        className="absolute bottom-0 left-0 w-full min-w-[960px]"
        preserveAspectRatio="none"
      >
        <path
          d="M0 190 C220 125 460 155 720 188 C980 220 1220 140 1440 175 L1440 340 L0 340 Z"
          fill="#a3c29d"
          fillOpacity="0.52"
        />
        <path
          d="M0 230 C280 170 540 235 840 212 C1110 192 1290 168 1440 206 L1440 340 L0 340 Z"
          fill="#7ba874"
          fillOpacity="0.58"
        />
        <path
          d="M0 268 C310 238 620 286 960 256 C1180 238 1340 245 1440 262 L1440 340 L0 340 Z"
          fill="#56845c"
          fillOpacity="0.46"
        />
      </svg>
    </div>
  );
}

/**
 * Off-screen SVG filter definitions for Planetary Pulse liquid-glass subtle bevel
 */
function LiquidGlassFilterDefs() {
  return (
    <svg className="pointer-events-none fixed h-0 w-0" aria-hidden="true">
      <defs>
        <filter id="kbach-liquid-glass" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.2" result="blur" />
          <feSpecularLighting
            in="blur"
            surfaceScale="2"
            specularConstant="0.45"
            specularExponent="22"
            lightingColor="#ffffff"
            result="specOut"
          >
            <fePointLight x="-120" y="-180" z="220" />
          </feSpecularLighting>
          <feComposite in="specOut" in2="SourceAlpha" operator="in" result="specMask" />
          <feComposite
            in="SourceGraphic"
            in2="specMask"
            operator="arithmetic"
            k1="0"
            k2="1"
            k3="0.18"
            k4="0"
          />
        </filter>
      </defs>
    </svg>
  );
}

/**
 * Chamfered Geometric Primary CTA Button (Planetary Pulse craft)
 * 14px top-left & bottom-right chamfer with crisp non-scaling SVG border.
 */
function ChamferButton({
  children,
  onClick,
  disabled = false,
  type = "button",
  variant = "primary",
  className = "",
}) {
  const isPrimary = variant === "primary";
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`group relative inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold tracking-tight transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50 ${
        isPrimary
          ? "bg-[#13221d] text-[#f7f5ee] hover:bg-[#1e382d]"
          : "bg-white/65 text-[#13221d] backdrop-blur-xl hover:bg-white/85"
      } ${className}`}
      style={{
        clipPath:
          "polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px)",
      }}
    >
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 200 48"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <polygon
          points="14,1 199,1 199,34 186,47 1,47 1,14"
          fill="none"
          stroke={isPrimary ? "rgba(255,255,255,0.22)" : "rgba(19,34,29,0.22)"}
          strokeWidth="1.2"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {children}
    </button>
  );
}

/**
 * Storybook Editorial Illustration — Sokha (សុខា)
 * Cambodian Grade 10 student boy in crisp white collared shirt, navy trousers,
 * school pocket badge, holding MoEYS-style Chemistry textbook & beaker.
 */
function SokhaStorybookSVG({ className = "w-36 h-44" }) {
  return (
    <svg
      viewBox="0 0 180 215"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Sokha — Cambodian Grade 10 Chemistry Student"
    >
      {/* Subtle warm sunlit paper halo */}
      <circle cx="90" cy="112" r="74" fill="#f6efe0" fillOpacity="0.72" />
      <circle
        cx="90"
        cy="112"
        r="74"
        stroke="#13221d"
        strokeOpacity="0.1"
        strokeWidth="1.2"
        strokeDasharray="3 4"
      />

      {/* Navy trousers */}
      <path
        d="M65 150 H115 L119 198 H97 L90 174 L83 198 H61 L65 150 Z"
        fill="#1e365c"
        stroke="#13221d"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="64" y="147" width="52" height="6" rx="2" fill="#13221d" />
      <rect x="85" y="148" width="10" height="4" rx="1" fill="#d4a253" />

      {/* Crisp white uniform shirt */}
      <path
        d="M56 98 C56 90 66 86 90 86 C114 86 124 90 124 98 L131 124 L116 127 L115 148 H65 L64 127 L49 124 L56 98 Z"
        fill="#fcfbf7"
        stroke="#13221d"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Shirt collar */}
      <path
        d="M77 86 L90 100 L103 86"
        fill="#eef2ee"
        stroke="#13221d"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* Buttons */}
      <circle cx="90" cy="111" r="1.8" fill="#8b9892" />
      <circle cx="90" cy="124" r="1.8" fill="#8b9892" />
      <circle cx="90" cy="136" r="1.8" fill="#8b9892" />
      {/* Pocket & Cambodian school badge */}
      <rect
        x="98"
        y="105"
        width="13"
        height="12"
        rx="2"
        fill="#f3f5f2"
        stroke="#13221d"
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />
      <circle cx="104.5" cy="111" r="3" fill="#2463a6" />
      <circle cx="104.5" cy="111" r="1.2" fill="#e6c068" />

      {/* Arms */}
      <path
        d="M52 123 C46 133 50 141 61 139"
        stroke="#e8ba93"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M128 123 C135 132 132 141 121 139"
        stroke="#e8ba93"
        strokeWidth="10"
        strokeLinecap="round"
      />

      {/* MoEYS-style Grade 10 Chemistry Textbook */}
      <g transform="translate(28, 123) rotate(-8)">
        <rect
          x="0"
          y="0"
          width="32"
          height="39"
          rx="3"
          fill="#2463a6"
          stroke="#13221d"
          strokeWidth="1.7"
        />
        <rect x="4" y="5" width="24" height="7" rx="1.5" fill="#f7f4ec" />
        <circle cx="16" cy="25" r="6" stroke="#f7f4ec" strokeWidth="1.5" />
        <circle cx="16" cy="25" r="2" fill="#e6c068" />
      </g>

      {/* Glass Chemistry Beaker */}
      <g transform="translate(122, 117) rotate(6)">
        <path
          d="M8 4 H23 L28 30 C29 34 26 37 22 37 H9 C5 37 2 34 3 30 L8 4 Z"
          fill="#e7f3fa"
          stroke="#13221d"
          strokeWidth="1.7"
        />
        <path
          d="M5 23 H26 L28 30 C29 34 26 37 22 37 H9 C5 37 2 34 3 30 L5 23 Z"
          fill="#5f9c72"
          fillOpacity="0.82"
        />
        <circle cx="13" cy="29" r="1.8" fill="#ffffff" />
        <circle cx="19" cy="26" r="1.4" fill="#ffffff" />
      </g>

      {/* Neck & Head */}
      <rect x="83" y="74" width="14" height="13" rx="5" fill="#e8ba93" />
      <circle
        cx="90"
        cy="56"
        r="27.5"
        fill="#f0c59f"
        stroke="#13221d"
        strokeWidth="1.8"
      />
      <circle cx="62.5" cy="58" r="4.5" fill="#e8ba93" stroke="#13221d" strokeWidth="1.6" />
      <circle cx="117.5" cy="58" r="4.5" fill="#e8ba93" stroke="#13221d" strokeWidth="1.6" />

      {/* Neat black hair */}
      <path
        d="M62 53 C62 33 75 24 91 24 C107 24 119 34 118 53 C114 43 105 39 95 40 C86 40 78 37 73 43 C68 47 65 50 62 53 Z"
        fill="#1e2825"
        stroke="#13221d"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Warm subtle cheeks, eyes, gentle smile */}
      <ellipse cx="74" cy="63" rx="4" ry="2.2" fill="#d97b66" opacity="0.32" />
      <ellipse cx="106" cy="63" rx="4" ry="2.2" fill="#d97b66" opacity="0.32" />
      <circle cx="80" cy="56" r="3" fill="#13221d" />
      <circle cx="81" cy="55" r="1" fill="#ffffff" />
      <circle cx="100" cy="56" r="3" fill="#13221d" />
      <circle cx="101" cy="55" r="1" fill="#ffffff" />
      <path
        d="M82 66 Q90 73 98 66"
        stroke="#13221d"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Storybook Editorial Illustration — Maly (ម៉ាលី)
 * Cambodian Grade 10 student girl in crisp white collared shirt, navy pleated skirt,
 * terracotta hairclip, holding a Geography textbook & brass compass.
 */
function MalyStorybookSVG({ className = "w-36 h-44" }) {
  return (
    <svg
      viewBox="0 0 180 215"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Maly — Cambodian Grade 10 Geography Student"
    >
      {/* Subtle warm sunlit paper halo */}
      <circle cx="90" cy="112" r="74" fill="#edf4ee" fillOpacity="0.78" />
      <circle
        cx="90"
        cy="112"
        r="74"
        stroke="#13221d"
        strokeOpacity="0.1"
        strokeWidth="1.2"
        strokeDasharray="3 4"
      />

      {/* Back hair */}
      <path
        d="M57 58 C54 78 57 96 66 104 H114 C123 96 126 78 123 58 Z"
        fill="#1e2825"
      />

      {/* Navy pleated Cambodian school skirt */}
      <path
        d="M65 148 H115 L126 196 H54 L65 148 Z"
        fill="#1e365c"
        stroke="#13221d"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <line x1="77" y1="149" x2="71" y2="195" stroke="#13221d" strokeWidth="1.2" opacity="0.45" />
      <line x1="90" y1="149" x2="90" y2="195" stroke="#13221d" strokeWidth="1.2" opacity="0.45" />
      <line x1="103" y1="149" x2="109" y2="195" stroke="#13221d" strokeWidth="1.2" opacity="0.45" />

      {/* Crisp white collared shirt */}
      <path
        d="M57 98 C57 90 67 86 90 86 C113 86 123 90 123 98 L130 124 L115 127 L115 148 H65 L65 127 L50 124 L57 98 Z"
        fill="#fcfbf7"
        stroke="#13221d"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M75 87 C78 96 85 99 90 96 C95 99 102 96 105 87"
        fill="#eef2ee"
        stroke="#13221d"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* School badge */}
      <rect
        x="98"
        y="106"
        width="12"
        height="11"
        rx="2"
        fill="#f3f5f2"
        stroke="#13221d"
        strokeOpacity="0.35"
        strokeWidth="1.2"
      />
      <circle cx="104" cy="111.5" r="2.8" fill="#3f6f4c" />

      {/* Arms */}
      <path
        d="M53 123 C47 132 51 140 62 138"
        stroke="#e8ba93"
        strokeWidth="9.5"
        strokeLinecap="round"
      />
      <path
        d="M127 123 C134 132 131 140 120 138"
        stroke="#e8ba93"
        strokeWidth="9.5"
        strokeLinecap="round"
      />

      {/* Earth Globe in left hand */}
      <g transform="translate(27, 118)">
        <circle cx="19" cy="19" r="16" fill="#7db8e8" stroke="#13221d" strokeWidth="1.7" />
        <path d="M11 12 C15 10 20 12 19 17 C18 20 13 20 11 17 Z" fill="#56845c" />
        <path d="M22 18 C26 17 29 21 27 25 C25 29 21 28 20 24 Z" fill="#56845c" />
        <path d="M9 36 H29" stroke="#13221d" strokeWidth="1.8" strokeLinecap="round" />
      </g>

      {/* Geography Field Notebook in right hand */}
      <g transform="translate(120, 122) rotate(7)">
        <rect
          x="0"
          y="0"
          width="30"
          height="36"
          rx="3"
          fill="#d9a45b"
          stroke="#13221d"
          strokeWidth="1.7"
        />
        <rect x="4" y="6" width="22" height="6" rx="1.2" fill="#fcfbf7" />
        <line x1="6" y1="18" x2="22" y2="18" stroke="#13221d" strokeOpacity="0.5" strokeWidth="1.4" />
        <line x1="6" y1="24" x2="18" y2="24" stroke="#13221d" strokeOpacity="0.5" strokeWidth="1.4" />
      </g>

      {/* Neck & Head */}
      <rect x="83" y="74" width="14" height="13" rx="5" fill="#e8ba93" />
      <circle
        cx="90"
        cy="56"
        r="27"
        fill="#f0c59f"
        stroke="#13221d"
        strokeWidth="1.8"
      />

      {/* Neat black bangs */}
      <path
        d="M63 54 C63 33 75 24 90 24 C105 24 117 33 117 54 C111 44 102 40 90 40 C78 40 69 44 63 54 Z"
        fill="#1e2825"
        stroke="#13221d"
        strokeWidth="1.6"
      />
      {/* Warm terracotta hairclip */}
      <g transform="translate(105, 33) rotate(18)">
        <rect x="-6" y="-3" width="12" height="6" rx="3" fill="#c86432" stroke="#13221d" strokeWidth="1.2" />
      </g>

      {/* Eyes & gentle smile */}
      <ellipse cx="74" cy="63" rx="4" ry="2.2" fill="#d97b66" opacity="0.32" />
      <ellipse cx="106" cy="63" rx="4" ry="2.2" fill="#d97b66" opacity="0.32" />
      <circle cx="80" cy="56" r="3" fill="#13221d" />
      <circle cx="81" cy="55" r="1" fill="#ffffff" />
      <circle cx="100" cy="56" r="3" fill="#13221d" />
      <circle cx="101" cy="55" r="1" fill="#ffffff" />
      <path
        d="M82 66 Q90 73 98 66"
        stroke="#13221d"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// 4. CHEMICAL NOTATION & RAG SIMILARITY HELPERS
// ---------------------------------------------------------------------------

function renderChemicalNotation(text = "") {
  if (!text) return null;
  const tokenRegex =
    /(\b(?:H2O|CO2|CH4|O2|H2|N2|SO2|SO3|NH3|HCl|NaOH|CaCO3|H2SO4|HNO3|NaCl|C6H12O6|Fe2O3|Al2O3)\b)/g;

  const parts = String(text).split(tokenRegex);
  return parts.map((part, idx) => {
    if (tokenRegex.test(part)) {
      tokenRegex.lastIndex = 0;
      const subParts = part.split(/(\d+)/);
      return (
        <span key={idx} className="font-mono font-semibold text-[#1c4978]">
          {subParts.map((sp, sIdx) =>
            /^\d+$/.test(sp) ? (
              <sub key={sIdx} className="text-[0.72em] text-[#2463a6]">
                {sp}
              </sub>
            ) : (
              <span key={sIdx}>{sp}</span>
            )
          )}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function computeLocalEmbedding(text = "") {
  const dims = 64;
  const vec = new Array(dims).fill(0);
  const cleaned = text.toLowerCase().replace(/[^\p{L}\p{N}\s]+/gu, " ");
  const tokens = cleaned.split(/\s+/).filter(Boolean);

  for (const tok of tokens) {
    let hash = 2166136261;
    for (let i = 0; i < tok.length; i++) {
      hash ^= tok.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const idx = Math.abs(hash) % dims;
    vec[idx] += 1;
    if (tok.length >= 2) {
      const idx2 = (Math.abs(hash >> 5) + tok.length) % dims;
      vec[idx2] += 0.5;
    }
  }

  const norm = Math.sqrt(vec.reduce((acc, v) => acc + v * v, 0)) || 1;
  return vec.map((v) => v / norm);
}

function cosineSimilarity(a = [], b = []) {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
  }
  return dot;
}

function chunkExtractedText(rawText, docMeta) {
  const normalized = (rawText || "").replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const paragraphs = normalized
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 10);

  const chunks = [];
  let buffer = "";
  let chunkIndex = 1;

  for (const p of paragraphs) {
    const pageMatch = p.match(/(?:page|p\.|ទំព័រ(?:\s*ទី)?)\s*[:\-]?\s*([0-9០-៩]+)/i);
    const detectedPage = pageMatch ? pageMatch[1] : docMeta.page || null;

    if ((buffer + "\n\n" + p).length > 650 && buffer.length > 0) {
      chunks.push({
        id: `${docMeta.id}-c${chunkIndex++}`,
        docId: docMeta.id,
        docTitle: docMeta.title,
        subject: docMeta.subject,
        priority: docMeta.priority,
        chapter: docMeta.chapter || "Unspecified Chapter",
        page: detectedPage,
        content: buffer.trim(),
        embedding: computeLocalEmbedding(buffer),
      });
      buffer = p;
    } else {
      buffer = buffer ? `${buffer}\n\n${p}` : p;
    }
  }

  if (buffer.trim().length > 0) {
    chunks.push({
      id: `${docMeta.id}-c${chunkIndex++}`,
      docId: docMeta.id,
      docTitle: docMeta.title,
      subject: docMeta.subject,
      priority: docMeta.priority,
      chapter: docMeta.chapter || "Unspecified Chapter",
      page: docMeta.page || null,
      content: buffer.trim(),
      embedding: computeLocalEmbedding(buffer),
    });
  }

  return chunks;
}

// ---------------------------------------------------------------------------
// 5. GEMINI API INTEGRATION WITH EXPONENTIAL BACKOFF
// ---------------------------------------------------------------------------

async function callGeminiWithBackoff(payload, retries = 3) {
  const apiKey = "";
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  let delay = 1000;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        if ((response.status === 429 || response.status >= 500) && attempt < retries) {
          await new Promise((r) => setTimeout(r, delay));
          delay *= 2;
          continue;
        }
        const errText = await response.text().catch(() => "");
        throw new Error(`Gemini API request failed (${response.status}): ${errText}`);
      }

      const data = await response.json();
      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((part) => part?.text || "")
          .join("\n")
          .trim() || "";

      if (!text) {
        throw new Error("Empty response received from Gemini model.");
      }
      return text;
    } catch (err) {
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, delay));
        delay *= 2;
      } else {
        throw err;
      }
    }
  }
}

async function extractTextFromUploadedFile(file, subject, chapter) {
  const isTextLike =
    file.type.startsWith("text/") || /\.(txt|md|csv|json)$/i.test(file.name);

  if (isTextLike) {
    const content = await file.text();
    if (!content.trim()) throw new Error("The uploaded text file is empty.");
    return { text: content, method: "Direct Text Extraction" };
  }

  const base64Data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const commaIdx = result.indexOf(",");
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to read uploaded file."));
    reader.readAsDataURL(file);
  });

  const mimeType =
    file.type || (/\.pdf$/i.test(file.name) ? "application/pdf" : "image/jpeg");

  const prompt = `You are an OCR and textbook extraction engine for Kbach AI (Cambodian Grade 10 ${subject}, Chapter: ${chapter || "Unspecified"}).
Extract and transcribe all readable Khmer and English text, chemical equations, numbers, formulas, and visible page numbers.
Do NOT invent illegible text or fake page numbers. Mark unreadable parts as [UNCLEAR].`;

  const extracted = await callGeminiWithBackoff({
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }, { inlineData: { mimeType, data: base64Data } }],
      },
    ],
  });

  return { text: extracted, method: `Gemini Multimodal OCR (${mimeType})` };
}

async function solveHomeworkWithKbachAI({
  questionText,
  imageDataUrl,
  subjectHint,
  language,
  learningLevel,
  retrievedChunks,
  indexedDocsCount,
  followUpContext,
}) {
  const hasChunks = Array.isArray(retrievedChunks) && retrievedChunks.length > 0;
  const contextBlock = hasChunks
    ? retrievedChunks
        .map(
          (c, i) =>
            `[Source ${i + 1} | Priority ${c.priority} | Doc: "${c.docTitle}" | Chapter: "${c.chapter}"${
              c.page ? ` | Page: ${c.page}` : " | Page: Not specified"
            }]\n${c.content}`
        )
        .join("\n\n---\n\n")
    : "NO UPLOADED TEXTBOOK OR SOLUTION BOOK PASSAGES MATCHED IN KNOWLEDGE BASE.";

  const systemInstruction = `You are Kbach AI (ក្បាច់ AI), a calm, accurate Cambodian Grade 10 teacher specializing in Chemistry (គីមីវិទ្យា ថ្នាក់ទី១០) and Geography (ភូមិវិទ្យា ថ្នាក់ទី១០).

CRITICAL RULES:
1. Priority 1: Official Textbooks (សៀវភៅពុម្ភគីមីវិទ្យាថ្នាក់ទី១០, សៀវភៅភូមិវិទ្យាថ្នាក់ទី១០). Priority 2: Solution Books (សៀវភៅកំណែគីមីវិទ្យាថ្នាក់ទី១០, សៀវភៅកំណែភូមិវិទ្យាថ្នាក់ទី១០).
2. NEVER invent textbook page numbers or claim books were read if not in the provided context. If no chunks are provided, clearly state that no official textbook passage is uploaded yet and that this is a supplementary Grade 10 explanation.
3. If an uploaded image is too blurry or unreadable, set unclearImage: true and ask for a clearer photo instead of guessing.
4. For Chemistry calculations, always verify atomic masses, units, and atom counts on both sides of balanced equations.
5. Language: ${language === "km" ? "Khmer (ភាសាខ្មែរ) with clear chemical/scientific notation" : "English (with Khmer curriculum terms where helpful)"}.
6. Level: ${learningLevel}.

Return ONLY valid JSON matching this schema:
{
  "unclearImage": boolean,
  "clarityMessage": string,
  "questionRecognition": string,
  "subjectIdentification": "Chemistry" | "Geography",
  "relevantLesson": string,
  "givenInformation": string[],
  "requiredInformation": string[],
  "formulaAndMethod": string,
  "stepByStepSolution": string[],
  "chemistryCalculation": {
    "isCalculation": boolean,
    "given": string[],
    "find": string[],
    "formula": string,
    "solutionSteps": string[],
    "answer": string,
    "balancingOrVerification": string
  },
  "geographyBreakdown": {
    "isGeography": boolean,
    "definitions": string[],
    "structuredPoints": string[],
    "diagramOrMapNotes": string
  },
  "finalAnswer": string,
  "textbookReference": string,
  "learningNotes": string[],
  "sourceGroundingSummary": string
}`;

  const parts = [];
  const userPromptText = `${
    followUpContext
      ? `FOLLOW-UP CONTEXT:\nPrevious Question: ${followUpContext.question}\nPrevious Final Answer: ${followUpContext.finalAnswer}\n\n`
      : ""
  }Subject Hint: ${subjectHint || "Auto"}
Indexed Passages Count: ${indexedDocsCount}

RETRIEVED KNOWLEDGE BASE PASSAGES:
${contextBlock}

STUDENT QUESTION:
${questionText || "(Please inspect the attached homework image or PDF.)"}`;

  parts.push({ text: userPromptText });

  if (imageDataUrl && imageDataUrl.startsWith("data:")) {
    const commaIdx = imageDataUrl.indexOf(",");
    const header = imageDataUrl.slice(0, commaIdx);
    const base64Data = imageDataUrl.slice(commaIdx + 1);
    const mimeMatch = header.match(/data:([^;]+);base64/);
    const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
    if (base64Data) {
      parts.push({ inlineData: { mimeType, data: base64Data } });
    }
  }

  const rawResult = await callGeminiWithBackoff({
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: "user", parts }],
    generationConfig: { responseMimeType: "application/json" },
  });

  const jsonStr = rawResult
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parsed = JSON.parse(jsonStr);

  const verifiedRef = hasChunks
    ? parsed.textbookReference ||
      retrievedChunks
        .map(
          (c) =>
            `${c.docTitle} — ${c.chapter}${c.page ? ` (p. ${c.page})` : " (page unverified)"}`
        )
        .join("; ")
    : language === "km"
    ? "មិនទាន់មានសៀវភៅពុម្ភ ឬសៀវភៅកំណែត្រូវបានផ្ទុកឡើងសម្រាប់មេរៀននេះទេ (ចម្លើយនេះជាការពន្យល់បន្ថែមទូទៅសម្រាប់ថ្នាក់ទី១០)។"
    : "No official textbook or solution book passage is uploaded for this topic yet (this is a supplementary Grade 10 explanation).";

  return {
    unclearImage: Boolean(parsed.unclearImage),
    clarityMessage: parsed.clarityMessage || "",
    questionRecognition:
      parsed.questionRecognition || questionText || "Uploaded Homework Question",
    subjectIdentification:
      parsed.subjectIdentification === "Geography" ? "Geography" : "Chemistry",
    relevantLesson:
      parsed.relevantLesson ||
      (hasChunks
        ? retrievedChunks[0].chapter
        : "Grade 10 Curriculum (Awaiting Textbook Upload)"),
    givenInformation: Array.isArray(parsed.givenInformation)
      ? parsed.givenInformation
      : [],
    requiredInformation: Array.isArray(parsed.requiredInformation)
      ? parsed.requiredInformation
      : [],
    formulaAndMethod: parsed.formulaAndMethod || "",
    stepByStepSolution: Array.isArray(parsed.stepByStepSolution)
      ? parsed.stepByStepSolution
      : [],
    chemistryCalculation: {
      isCalculation: Boolean(parsed.chemistryCalculation?.isCalculation),
      given: Array.isArray(parsed.chemistryCalculation?.given)
        ? parsed.chemistryCalculation.given
        : [],
      find: Array.isArray(parsed.chemistryCalculation?.find)
        ? parsed.chemistryCalculation.find
        : [],
      formula: parsed.chemistryCalculation?.formula || "",
      solutionSteps: Array.isArray(parsed.chemistryCalculation?.solutionSteps)
        ? parsed.chemistryCalculation.solutionSteps
        : [],
      answer: parsed.chemistryCalculation?.answer || "",
      balancingOrVerification:
        parsed.chemistryCalculation?.balancingOrVerification || "",
    },
    geographyBreakdown: {
      isGeography:
        Boolean(parsed.geographyBreakdown?.isGeography) ||
        parsed.subjectIdentification === "Geography",
      definitions: Array.isArray(parsed.geographyBreakdown?.definitions)
        ? parsed.geographyBreakdown.definitions
        : [],
      structuredPoints: Array.isArray(parsed.geographyBreakdown?.structuredPoints)
        ? parsed.geographyBreakdown.structuredPoints
        : [],
      diagramOrMapNotes: parsed.geographyBreakdown?.diagramOrMapNotes || "",
    },
    finalAnswer: parsed.finalAnswer || "",
    textbookReference: verifiedRef,
    learningNotes: Array.isArray(parsed.learningNotes) ? parsed.learningNotes : [],
    retrievedSources: hasChunks
      ? retrievedChunks.map((c) => ({
          docTitle: c.docTitle,
          chapter: c.chapter,
          priority: c.priority,
          page: c.page,
        }))
      : [],
  };
}

// ---------------------------------------------------------------------------
// 6. HIGH-DPI SCHOOL NOTEBOOK ANSWER SHEET PNG GENERATOR
// ---------------------------------------------------------------------------

async function renderAnswerSheetImage(
  answerData,
  questionLabel,
  language,
  themeKey = "cream"
) {
  const theme = PAPER_THEMES[themeKey] || PAPER_THEMES.cream;
  const width = 1200;
  const lines = [];

  const pushWrapped = (label, text, maxChars = 76, isBold = false, color = theme.ink) => {
    const full = label ? `${label}: ${text}` : text;
    if (!full) return;
    const words = String(full).split(/\s+/);
    let current = "";
    for (const w of words) {
      if ((current + " " + w).trim().length > maxChars) {
        lines.push({ text: current.trim(), isBold, color });
        current = w;
      } else {
        current = current ? `${current} ${w}` : w;
      }
    }
    if (current.trim()) {
      lines.push({ text: current.trim(), isBold, color });
    }
  };

  pushWrapped(
    "SUBJECT",
    `${answerData.subjectIdentification} — Grade 10 (ថ្នាក់ទី១០)`,
    74,
    true,
    theme.accent
  );
  pushWrapped("QUESTION", questionLabel || answerData.questionRecognition, 74, true, theme.ink);
  pushWrapped("LESSON", answerData.relevantLesson, 74, false, theme.muted);
  lines.push({ text: "", isBold: false, color: theme.muted });

  if (answerData.chemistryCalculation?.isCalculation) {
    pushWrapped("GIVEN", (answerData.chemistryCalculation.given || []).join(" | "), 74, true, theme.ink);
    pushWrapped("FIND", (answerData.chemistryCalculation.find || []).join(" | "), 74, true, theme.ink);
    pushWrapped("FORMULA", answerData.chemistryCalculation.formula, 74, true, theme.accent);
    (answerData.chemistryCalculation.solutionSteps || []).forEach((st, i) => {
      pushWrapped(`Step ${i + 1}`, st, 74, false, theme.ink);
    });
    if (answerData.chemistryCalculation.balancingOrVerification) {
      pushWrapped("VERIFICATION", answerData.chemistryCalculation.balancingOrVerification, 74, false, "#3f6f4c");
    }
  } else {
    (answerData.stepByStepSolution || []).forEach((st, i) => {
      pushWrapped(`Step ${i + 1}`, st, 74, false, theme.ink);
    });
    if (answerData.geographyBreakdown?.structuredPoints?.length) {
      answerData.geographyBreakdown.structuredPoints.forEach((pt, i) => {
        pushWrapped(`Point ${i + 1}`, pt, 74, false, theme.ink);
      });
    }
  }

  lines.push({ text: "", isBold: false, color: theme.muted });
  pushWrapped("REFERENCE", answerData.textbookReference, 74, false, theme.muted);
  (answerData.learningNotes || []).slice(0, 3).forEach((note) => {
    pushWrapped("NOTE", note, 74, false, theme.muted);
  });

  const lineHeight = 38;
  const headerHeight = 152;
  const answerBoxHeight = 96;
  const footerHeight = 68;
  const height = Math.max(
    840,
    headerHeight + lines.length * lineHeight + answerBoxHeight + footerHeight + 48
  );

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  // Warm paper background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, theme.bgTop);
  bgGrad.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Notebook horizontal ruled lines
  ctx.strokeStyle = theme.line;
  ctx.lineWidth = 1.4;
  for (let y = headerHeight + 28; y < height - footerHeight; y += lineHeight) {
    ctx.beginPath();
    ctx.moveTo(56, y);
    ctx.lineTo(width - 56, y);
    ctx.stroke();
  }

  // Notebook vertical red margin line
  ctx.strokeStyle = theme.margin;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(98, headerHeight);
  ctx.lineTo(98, height - footerHeight);
  ctx.stroke();

  // Header Banner
  ctx.fillStyle = theme.headerBg;
  ctx.fillRect(0, 0, width, headerHeight);

  // Subtle Sokha/Maly Emblem Badge in Header
  ctx.fillStyle = "#faf6ec";
  ctx.beginPath();
  ctx.arc(88, 76, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f0c59f";
  ctx.beginPath();
  ctx.arc(88, 70, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1e2825";
  ctx.beginPath();
  ctx.arc(88, 65, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#fcfbf7";
  ctx.fillRect(74, 86, 28, 12);
  ctx.fillStyle = "#1e365c";
  ctx.fillRect(74, 96, 28, 8);

  // Header Title
  ctx.fillStyle = "#faf6ec";
  ctx.font = "bold 30px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("KBACH AI (ក្បាច់ AI)  //  SOLUTION SHEET", 146, 70);

  ctx.fillStyle = theme.headerSub;
  ctx.font = "19px 'Kantumruy Pro', sans-serif";
  ctx.fillText(
    language === "km"
      ? "សន្លឹកដំណោះស្រាយគីមីវិទ្យា និងភូមិវិទ្យា ថ្នាក់ទី១០"
      : "Cambodian Grade 10 Chemistry & Geography Verified Study Sheet",
    146,
    104
  );

  // Body Text
  let yCursor = headerHeight + 54;
  for (const item of lines) {
    if (item.text) {
      ctx.fillStyle = item.color;
      ctx.font = item.isBold
        ? "bold 21px 'Kantumruy Pro', 'Plus Jakarta Sans', sans-serif"
        : "20px 'Kantumruy Pro', 'Plus Jakarta Sans', sans-serif";
      ctx.fillText(item.text, 118, yCursor);
    }
    yCursor += lineHeight;
  }

  // Boxed Final Answer
  const boxY = yCursor + 10;
  ctx.fillStyle = theme.boxBg;
  ctx.fillRect(116, boxY, width - 176, answerBoxHeight);
  ctx.strokeStyle = theme.boxBorder;
  ctx.lineWidth = 2.2;
  ctx.strokeRect(116, boxY, width - 176, answerBoxHeight);

  ctx.fillStyle = theme.accent;
  ctx.font = "bold 15px 'JetBrains Mono', monospace";
  ctx.fillText("FINAL ANSWER // ចម្លើយចុងក្រោយ", 136, boxY + 30);

  ctx.fillStyle = theme.ink;
  ctx.font = "bold 23px 'Kantumruy Pro', 'Plus Jakarta Sans', sans-serif";
  const finalAnsText = String(
    answerData.chemistryCalculation?.answer || answerData.finalAnswer || ""
  ).slice(0, 74);
  ctx.fillText(finalAnsText, 136, boxY + 68);

  // Footer
  ctx.fillStyle = theme.muted;
  ctx.font = "15px 'JetBrains Mono', monospace";
  ctx.fillText(
    "KBACH AI  •  VERIFIED FROM STRUCTURED GRADE 10 SOLUTION",
    118,
    height - 24
  );

  return canvas.toDataURL("image/png");
}

// ---------------------------------------------------------------------------
// 7. MAIN APPLICATION COMPONENT
// ---------------------------------------------------------------------------

export default function App() {
  // Inject Editorial Typography (Kantumruy Pro, Fraunces, Plus Jakarta Sans, JetBrains Mono)
  useEffect(() => {
    const id = "kbach-editorial-fonts";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      link.href =
        "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=JetBrains+Mono:wght@400;500;600&family=Kantumruy+Pro:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap";
      document.head.appendChild(link);
    }
  }, []);

  // Navigation, Drawer & Preferences
  const [activeTab, setActiveTab] = useState("home"); // 'home' | 'workspace' | 'history' | 'admin'
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [language, setLanguage] = useState("km"); // 'km' | 'en'
  const [learningLevel, setLearningLevel] = useState("Standard"); // 'Simple' | 'Standard' | 'Detailed'

  // Close editorial drawer on Escape key
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // Firebase Auth & Persisted Data State
  const [user, setUser] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [historyItems, setHistoryItems] = useState([]);

  // 1. Firebase Auth FIRST
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== "undefined" && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch {
        // Graceful fallback
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // 2. Firebase Firestore Listeners (Guarded by user)
  useEffect(() => {
    if (!db || !user) return;

    const docsRef = collection(db, "artifacts", appId, "public", "data", "kbach_documents");
    const unsubDocs = onSnapshot(
      docsRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => {
          const data = d.data();
          let parsedChunks = [];
          try {
            parsedChunks = data.chunksJson ? JSON.parse(data.chunksJson) : [];
          } catch {
            parsedChunks = [];
          }
          return { ...data, id: d.id, chunks: parsedChunks };
        });
        list.sort((a, b) => (b.uploadedAt || "").localeCompare(a.uploadedAt || ""));
        setDocuments(list);
      },
      () => {}
    );

    const histRef = collection(db, "artifacts", appId, "users", user.uid, "kbach_history");
    const unsubHist = onSnapshot(
      histRef,
      (snapshot) => {
        const list = snapshot.docs.map((d) => {
          const data = d.data();
          let parsedSol = null;
          try {
            parsedSol = data.solutionJson ? JSON.parse(data.solutionJson) : null;
          } catch {
            parsedSol = null;
          }
          return { ...data, id: d.id, solution: parsedSol };
        });
        list.sort((a, b) => (b.timestamp || "").localeCompare(a.timestamp || ""));
        setHistoryItems(list);
      },
      () => {}
    );

    return () => {
      unsubDocs();
      unsubHist();
    };
  }, [user]);

  const indexedChunks = useMemo(() => {
    return documents
      .filter((d) => d.status === "Indexed" && Array.isArray(d.chunks))
      .flatMap((d) => d.chunks);
  }, [documents]);

  const chemIndexedCount = useMemo(
    () => indexedChunks.filter((c) => c.subject === "Chemistry").length,
    [indexedChunks]
  );
  const geoIndexedCount = useMemo(
    () => indexedChunks.filter((c) => c.subject === "Geography").length,
    [indexedChunks]
  );

  // Homework Solver State
  const [subjectHint, setSubjectHint] = useState("Auto");
  const [questionInput, setQuestionInput] = useState("");
  const [uploadedImageUrl, setUploadedImageUrl] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [isSolving, setIsSolving] = useState(false);
  const [solverError, setSolverError] = useState("");
  const [currentSolution, setCurrentSolution] = useState(null);
  const [answerViewMode, setAnswerViewMode] = useState("written");
  const [sheetTheme, setSheetTheme] = useState("cream");
  const [generatedSheetUrl, setGeneratedSheetUrl] = useState("");
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [followUpQuestion, setFollowUpQuestion] = useState("");
  const [shareToast, setShareToast] = useState("");

  // History Filter State
  const [historySearch, setHistorySearch] = useState("");
  const [historySubjectFilter, setHistorySubjectFilter] = useState("All");

  // Camera & File Refs
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const phoneCameraInputRef = useRef(null);
  const pdfInputRef = useRef(null);

  // Admin Dashboard State
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [adminSubject, setAdminSubject] = useState("Chemistry");
  const [adminPriority, setAdminPriority] = useState(1);
  const [adminSourceTitle, setAdminSourceTitle] = useState("សៀវភៅពុម្ភគីមីវិទ្យាថ្នាក់ទី១០");
  const [adminChapter, setAdminChapter] = useState("");
  const [adminPage, setAdminPage] = useState("");
  const [adminNotesText, setAdminNotesText] = useState("");
  const [adminError, setAdminError] = useState("");
  const [adminTestQuery, setAdminTestQuery] = useState("");
  const [adminTestResults, setAdminTestResults] = useState([]);
  const [selectedDocId, setSelectedDocId] = useState(null);

  useEffect(() => {
    const matched = PRIORITY_SOURCES.find(
      (s) => s.subject === adminSubject && s.priority === Number(adminPriority)
    );
    if (matched) setAdminSourceTitle(matched.titleKm);
  }, [adminSubject, adminPriority]);

  const saveDocumentRecord = async (docObj) => {
    setDocuments((prev) => {
      const exists = prev.some((d) => d.id === docObj.id);
      return exists
        ? prev.map((d) => (d.id === docObj.id ? docObj : d))
        : [docObj, ...prev];
    });

    if (db && user) {
      try {
        const ref = doc(db, "artifacts", appId, "public", "data", "kbach_documents", docObj.id);
        await setDoc(ref, {
          title: docObj.title,
          sourceBook: docObj.sourceBook,
          subject: docObj.subject,
          priority: docObj.priority,
          chapter: docObj.chapter,
          page: docObj.page || "",
          fileType: docObj.fileType,
          uploadedAt: docObj.uploadedAt,
          status: docObj.status,
          extractionMethod: docObj.extractionMethod || "",
          errorMessage: docObj.errorMessage || "",
          chunksJson: JSON.stringify(docObj.chunks || []),
        });
      } catch {
        // Fallback to in-memory
      }
    }
  };

  const saveHistoryRecord = async (entry) => {
    setHistoryItems((prev) => [entry, ...prev]);
    if (db && user) {
      try {
        const ref = doc(db, "artifacts", appId, "users", user.uid, "kbach_history", entry.id);
        await setDoc(ref, {
          timestamp: entry.timestamp,
          subject: entry.subject,
          question: entry.question,
          rawPrompt: entry.rawPrompt,
          fileName: entry.fileName || "",
          language: entry.language,
          learningLevel: entry.learningLevel,
          solutionJson: JSON.stringify(entry.solution),
        });
      } catch {
        // Fallback to in-memory
      }
    }
  };

  // Live Camera Modal
  const startCamera = async () => {
    setCameraError("");
    setCameraOpen(true);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          language === "km"
            ? "កម្មវិធីរុករកនេះមិនគាំទ្រកាមេរ៉ាផ្ទាល់ទេ។ សូមប្រើប៊ូតុងថតរូបទូរស័ព្ទ។"
            : "Live camera preview is unavailable here. Please use the photo capture option."
        );
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      setCameraError(
        language === "km"
          ? "មិនអាចបើកកាមេរ៉ាបានទេ។ សូមពិនិត្យការអនុញ្ញាតកាមេរ៉ា។"
          : "Unable to access camera. Check browser permissions or upload an image."
      );
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  const capturePhotoFromCamera = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth || 960;
    canvas.height = videoRef.current.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    setUploadedImageUrl(canvas.toDataURL("image/jpeg", 0.9));
    setUploadedFileName("camera-homework.jpg");
    stopCamera();
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const handleWorkspaceFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSolverError("");
    const reader = new FileReader();
    reader.onload = () => {
      setUploadedImageUrl(String(reader.result || ""));
      setUploadedFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const retrieveRelevantChunks = (queryText, preferredSubject) => {
    if (!indexedChunks.length) return [];
    const qEmb = computeLocalEmbedding(queryText);

    const scored = indexedChunks.map((chunk) => {
      let score = cosineSimilarity(qEmb, chunk.embedding);
      if (preferredSubject && preferredSubject !== "Auto" && chunk.subject === preferredSubject) {
        score += 0.12;
      }
      if (chunk.priority === 1) score += 0.05;
      if (chunk.priority === 2) score += 0.03;

      const words = queryText.toLowerCase().split(/\s+/).filter((w) => w.length >= 2);
      const lowerContent = chunk.content.toLowerCase();
      for (const w of words) {
        if (lowerContent.includes(w)) score += 0.05;
      }
      return { ...chunk, score };
    });

    return scored
      .filter((item) => item.score > 0.06)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  };

  const handleSolveQuestion = async (overrideFollowUp = "") => {
    const effectiveQuestion = overrideFollowUp
      ? overrideFollowUp.trim()
      : questionInput.trim();

    if (!effectiveQuestion && !uploadedImageUrl) {
      setSolverError(
        language === "km"
          ? "សូមវាយសំណួរ ផ្ទុករូបភាព ថតរូប ឬផ្ទុក PDF មុនពេលដោះស្រាយ។"
          : "Please type a question, upload a photo, use the camera, or attach a PDF."
      );
      return;
    }

    setSolverError("");
    setIsSolving(true);
    setGeneratedSheetUrl("");

    try {
      const retrievalQuery = `${effectiveQuestion} ${
        currentSolution && overrideFollowUp ? currentSolution.questionRecognition : ""
      }`.trim();

      const relevant = retrieveRelevantChunks(retrievalQuery, subjectHint);

      const solved = await solveHomeworkWithKbachAI({
        questionText: effectiveQuestion,
        imageDataUrl: overrideFollowUp ? "" : uploadedImageUrl,
        subjectHint,
        language,
        learningLevel,
        retrievedChunks: relevant,
        indexedDocsCount: indexedChunks.length,
        followUpContext:
          overrideFollowUp && currentSolution
            ? {
                question: currentSolution.questionRecognition,
                finalAnswer: currentSolution.finalAnswer,
              }
            : null,
      });

      setCurrentSolution(solved);
      setAnswerViewMode("written");

      const newEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: new Date().toISOString(),
        subject: solved.subjectIdentification,
        question: solved.questionRecognition || effectiveQuestion,
        rawPrompt: effectiveQuestion,
        fileName: overrideFollowUp ? "" : uploadedFileName,
        language,
        learningLevel,
        solution: solved,
      };

      await saveHistoryRecord(newEntry);
      if (overrideFollowUp) setFollowUpQuestion("");
    } catch (err) {
      setSolverError(
        err?.message ||
          (language === "km"
            ? "មានបញ្ហាក្នុងការដោះស្រាយ។ សូមព្យាយាមម្តងទៀត។"
            : "Something went wrong while solving. Please try again.")
      );
    } finally {
      setIsSolving(false);
    }
  };

  const handleGenerateAnswerImage = async (overrideTheme = sheetTheme) => {
    if (!currentSolution) return;
    setIsGeneratingImage(true);
    setSolverError("");
    try {
      const url = await renderAnswerSheetImage(
        currentSolution,
        currentSolution.questionRecognition || questionInput,
        language,
        overrideTheme
      );
      setGeneratedSheetUrl(url);
      setAnswerViewMode("image");
    } catch {
      setSolverError(
        language === "km"
          ? "មិនអាចបង្កើតរូបភាពសន្លឹកចម្លើយបានទេ។"
          : "Could not render the answer sheet image."
      );
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleDownloadSheet = () => {
    if (!generatedSheetUrl) return;
    const a = document.createElement("a");
    a.href = generatedSheetUrl;
    a.download = `kbach-ai-${(currentSolution?.subjectIdentification || "solution").toLowerCase()}.png`;
    a.click();
  };

  const handleShareSolution = async () => {
    if (!currentSolution) return;
    const summary = [
      `Kbach AI (ក្បាច់ AI) — ${currentSolution.subjectIdentification}`,
      `Question: ${currentSolution.questionRecognition}`,
      `Final Answer: ${currentSolution.finalAnswer}`,
      `Reference: ${currentSolution.textbookReference}`,
    ].join("\n");

    try {
      if (navigator.share) {
        await navigator.share({ title: "Kbach AI Solution", text: summary });
        setShareToast(language === "km" ? "បានចែករំលែក" : "Shared");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(summary);
        setShareToast(language === "km" ? "បានចម្លង" : "Copied");
      }
    } catch {
      setShareToast(language === "km" ? "មិនអាចចែករំលែក" : "Unable to share");
    }
    setTimeout(() => setShareToast(""), 2400);
  };

  // Admin handlers
  const handleUnlockAdmin = (e) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_DEMO_PIN) {
      setAdminUnlocked(true);
      setPinError("");
      setPinInput("");
    } else {
      setPinError(
        language === "km"
          ? "លេខកូដ PIN មិនត្រឹមត្រូវ (សាកល្បង៖ 1234)"
          : "Incorrect PIN (Demo PIN: 1234)"
      );
    }
  };

  const handleAdminFileUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setAdminError("");

    for (const file of files) {
      const docId = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      let docObj = {
        id: docId,
        title: file.name,
        sourceBook: adminSourceTitle,
        subject: adminSubject,
        priority: Number(adminPriority),
        chapter: adminChapter.trim() || "Unspecified Chapter",
        page: adminPage.trim(),
        fileType: file.type || "Document",
        uploadedAt: new Date().toISOString(),
        status: "Uploaded",
        extractionMethod: "",
        chunks: [],
        errorMessage: "",
      };

      await saveDocumentRecord(docObj);
      docObj = { ...docObj, status: "Processing" };
      await saveDocumentRecord(docObj);

      try {
        const extracted = await extractTextFromUploadedFile(file, adminSubject, adminChapter);
        docObj = {
          ...docObj,
          status: "Text extraction complete",
          extractionMethod: extracted.method,
        };
        await saveDocumentRecord(docObj);

        const chunks = chunkExtractedText(extracted.text, {
          id: docId,
          title: `${adminSourceTitle} (${file.name})`,
          subject: adminSubject,
          priority: Number(adminPriority),
          chapter: docObj.chapter,
          page: docObj.page,
        });

        docObj = { ...docObj, status: "Indexed", chunks };
        await saveDocumentRecord(docObj);
      } catch (err) {
        docObj = {
          ...docObj,
          status: "Failed",
          errorMessage: err?.message || "Extraction failed",
        };
        await saveDocumentRecord(docObj);
      }
    }
    e.target.value = "";
  };

  const handleIngestDirectText = async () => {
    if (!adminNotesText.trim()) {
      setAdminError(
        language === "km"
          ? "សូមបញ្ចូលអត្ថបទមេរៀនមុនពេលធ្វើលិបិក្រម។"
          : "Please paste textbook or solution text to index."
      );
      return;
    }
    setAdminError("");
    const docId = `doc-txt-${Date.now()}`;
    const chapterName = adminChapter.trim() || "Unspecified Chapter";
    const chunks = chunkExtractedText(adminNotesText, {
      id: docId,
      title: adminSourceTitle,
      subject: adminSubject,
      priority: Number(adminPriority),
      chapter: chapterName,
      page: adminPage.trim(),
    });

    await saveDocumentRecord({
      id: docId,
      title: `${adminSourceTitle} — ${chapterName}`,
      sourceBook: adminSourceTitle,
      subject: adminSubject,
      priority: Number(adminPriority),
      chapter: chapterName,
      page: adminPage.trim(),
      fileType: "Textbook Text",
      uploadedAt: new Date().toISOString(),
      status: chunks.length ? "Indexed" : "Failed",
      extractionMethod: "Direct Admin Input",
      chunks,
      errorMessage: chunks.length ? "" : "Could not segment text.",
    });
    setAdminNotesText("");
  };

  const handleReprocessDocument = async (docId) => {
    const target = documents.find((d) => d.id === docId);
    if (!target) return;
    const existingText = (target.chunks || []).map((c) => c.content).join("\n\n");
    if (existingText.trim()) {
      const rebuilt = chunkExtractedText(existingText, {
        id: target.id,
        title: target.sourceBook || target.title,
        subject: target.subject,
        priority: target.priority,
        chapter: target.chapter,
        page: target.page,
      });
      await saveDocumentRecord({ ...target, status: "Indexed", chunks: rebuilt, errorMessage: "" });
    } else {
      await saveDocumentRecord({
        ...target,
        status: "Failed",
        errorMessage: "No raw text retained; please re-upload the file.",
      });
    }
  };

  const handleDeleteDocument = async (docId) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    if (selectedDocId === docId) setSelectedDocId(null);
    if (db && user) {
      try {
        await deleteDoc(doc(db, "artifacts", appId, "public", "data", "kbach_documents", docId));
      } catch {
        // ignore
      }
    }
  };

  const handleRunAdminTestQuery = () => {
    if (!adminTestQuery.trim()) return;
    setAdminTestResults(retrieveRelevantChunks(adminTestQuery.trim(), adminSubject));
  };

  const filteredHistory = useMemo(() => {
    return historyItems.filter((item) => {
      const matchSubj =
        historySubjectFilter === "All" || item.subject === historySubjectFilter;
      const q = historySearch.trim().toLowerCase();
      const matchText =
        !q ||
        (item.question || "").toLowerCase().includes(q) ||
        (item.solution?.finalAnswer || "").toLowerCase().includes(q);
      return matchSubj && matchText;
    });
  }, [historyItems, historySubjectFilter, historySearch]);

  // Calibrated Planetary Pulse Liquid-Glass Surface Style
  const liquidGlassStyle = {
    background: "rgba(255, 255, 255, 0.60)",
    backdropFilter: "blur(22px) saturate(140%)",
    WebkitBackdropFilter: "blur(22px) saturate(140%)",
    border: "1px solid rgba(19, 34, 29, 0.13)",
    boxShadow:
      "0 14px 36px rgba(19, 34, 29, 0.06), inset 0 1.5px 2px rgba(255, 255, 255, 0.78), inset 0 -1px 2px rgba(19, 34, 29, 0.07)",
  };

  const navItems = [
    { id: "home", code: "//01", labelEn: "Overview", labelKm: "ទំព័រដើម" },
    { id: "workspace", code: "//02", labelEn: "Solver", labelKm: "ដោះស្រាយ" },
    { id: "history", code: "//03", labelEn: "History", labelKm: "ប្រវត្តិ", badge: historyItems.length },
    { id: "admin", code: "//04", labelEn: "Admin", labelKm: "សៀវភៅ", badge: indexedChunks.length },
  ];

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden text-[#13221d] selection:bg-[#3f6f4c]/20"
      style={{ fontFamily: "'Kantumruy Pro', 'Plus Jakarta Sans', sans-serif" }}
    >
      <LiquidGlassFilterDefs />
      <SunlitMeadowBackdrop />

      {/* PLANETARY PULSE ARCHITECTURAL MARGIN RULES (DESKTOP ONLY) */}
      <div className="pointer-events-none fixed inset-y-0 left-5 z-20 hidden w-px bg-[#13221d]/14 xl:block">
        <span className="absolute -left-[4.5px] top-24 font-mono text-[10px] text-[#13221d]/40">+</span>
        <span className="absolute -left-[4.5px] top-1/2 font-mono text-[10px] text-[#13221d]/40">+</span>
        <span className="absolute -left-[4.5px] bottom-20 font-mono text-[10px] text-[#13221d]/40">+</span>
      </div>
      <div className="pointer-events-none fixed inset-y-0 right-5 z-20 hidden w-px bg-[#13221d]/14 xl:block">
        <span className="absolute -left-[4.5px] top-24 font-mono text-[10px] text-[#13221d]/40">+</span>
        <span className="absolute -left-[4.5px] top-1/2 font-mono text-[10px] text-[#13221d]/40">+</span>
        <span className="absolute -left-[4.5px] bottom-20 font-mono text-[10px] text-[#13221d]/40">+</span>
      </div>

      {/* TOP NAVIGATION BAR (MEADOWBELL SAGE PILL + PLANETARY PULSE DRAWER TRIGGER) */}
      <header className="sticky top-0 z-40 mx-auto max-w-7xl px-4 pt-4 sm:px-8">
        <div
          className="flex items-center justify-between gap-3 rounded-2xl px-4 py-2.5 sm:px-5"
          style={liquidGlassStyle}
        >
          {/* Left: Menu Drawer Trigger + Wordmark */}
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-[#13221d]/15 bg-white/55 px-3 py-1.5 text-xs font-semibold text-[#13221d] transition hover:bg-white/85"
              aria-label="Open Navigation Drawer"
            >
              <span className="flex flex-col gap-[3.5px]">
                <span className="block h-[1.5px] w-4 bg-[#13221d]" />
                <span className="block h-[1.5px] w-3 bg-[#13221d]" />
                <span className="block h-[1.5px] w-4 bg-[#13221d]" />
              </span>
              <span className="hidden sm:inline">{language === "km" ? "ម៉ឺនុយ" : "Menu"}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("home")}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#13221d]/15 bg-[#3f6f4c] text-[#f7f5ee]">
                <BookOpen className="h-4 w-4" />
              </div>
              <div className="leading-tight">
                <div className="flex items-baseline gap-1.5">
                  <span
                    className="text-base font-bold tracking-tight text-[#13221d]"
                    style={{ fontFamily: "'Fraunces', serif" }}
                  >
                    Kbach AI
                  </span>
                  <span className="font-mono text-[11px] font-medium text-[#3f6f4c]">ក្បាច់ AI</span>
                </div>
                <p className="hidden text-[10px] font-medium text-[#13221d]/60 sm:block">
                  Grade 10 • គីមីវិទ្យា & ភូមិវិទ្យា
                </p>
              </div>
            </button>
          </div>

          {/* Center: Meadowbell Translucent Sage-Glass Nav Pill */}
          <nav
            className="hidden items-center gap-1 rounded-full border border-[#13221d]/12 bg-[#3f6f4c]/10 p-1 backdrop-blur-xl md:flex"
            aria-label="Primary"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#13221d] text-[#f7f5ee] shadow-sm"
                      : "text-[#13221d]/75 hover:bg-white/60 hover:text-[#13221d]"
                  }`}
                >
                  <span>{language === "km" ? item.labelKm : item.labelEn}</span>
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span
                      className={`font-mono text-[10px] ${
                        active ? "text-[#a3c29d]" : "text-[#3f6f4c]"
                      }`}
                    >
                      [{item.badge}]
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Live KB Dot + Bilingual Toggle */}
          <div className="flex items-center gap-2.5">
            <div
              className="hidden items-center gap-1.5 rounded-full border border-[#13221d]/12 bg-white/55 px-2.5 py-1 font-mono text-[10px] font-medium text-[#13221d]/75 lg:flex"
              title="Knowledge Base Status"
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  indexedChunks.length > 0 ? "bg-[#3f6f4c]" : "bg-[#c86432]"
                }`}
              />
              <span>
                {indexedChunks.length > 0
                  ? `${indexedChunks.length} KB PASSAGES`
                  : "SUPPLEMENTARY MODE"}
              </span>
            </div>

            <div className="flex items-center rounded-lg border border-[#13221d]/15 bg-white/60 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setLanguage("km")}
                className={`rounded-md px-2.5 py-1 transition ${
                  language === "km"
                    ? "bg-[#13221d] text-[#f7f5ee]"
                    : "text-[#13221d]/65 hover:text-[#13221d]"
                }`}
              >
                ខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => setLanguage("en")}
                className={`rounded-md px-2.5 py-1 transition ${
                  language === "en"
                    ? "bg-[#13221d] text-[#f7f5ee]"
                    : "text-[#13221d]/65 hover:text-[#13221d]"
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* PLANETARY PULSE SLIDE-IN EDITORIAL DRAWER (#f5f4f0 WARM PAPER) */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 z-50 bg-[#13221d]/30 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="fixed inset-y-0 left-0 z-50 flex w-full max-w-sm flex-col justify-between border-r border-[#13221d]/15 bg-[#f5f4f0] p-6 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-[#13221d]/12 pb-4">
                  <span className="font-mono text-xs font-semibold uppercase tracking-widest text-[#13221d]/60">
                    KBACH AI // DIRECTORY
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    className="rounded-lg border border-[#13221d]/15 p-1.5 text-[#13221d] hover:bg-[#13221d]/5"
                    aria-label="Close Menu"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-6 space-y-2">
                  {navItems.map((item, idx) => (
                    <motion.button
                      key={item.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => {
                        setActiveTab(item.id);
                        setDrawerOpen(false);
                      }}
                      className={`flex w-full items-center justify-between border-b border-[#13221d]/10 py-3.5 text-left transition hover:pl-2 ${
                        activeTab === item.id ? "text-[#3f6f4c]" : "text-[#13221d]"
                      }`}
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-xs text-[#13221d]/45">{item.code}</span>
                        <span
                          className="text-xl font-semibold"
                          style={{ fontFamily: "'Fraunces', 'Kantumruy Pro', serif" }}
                        >
                          {language === "km" ? item.labelKm : item.labelEn}
                        </span>
                      </div>
                      <ArrowUpRight className="h-4 w-4 opacity-50" />
                    </motion.button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#13221d]/12 bg-white/70 p-4 text-xs leading-relaxed text-[#13221d]/75">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#3f6f4c]">
                  CURRICULUM PRIORITY
                </p>
                <p className="mt-1">
                  1. សៀវភៅពុម្ភគីមីវិទ្យា & ភូមិវិទ្យា ថ្នាក់ទី១០
                  <br />
                  2. សៀវភៅកំណែគីមីវិទ្យា & ភូមិវិទ្យា ថ្នាក់ទី១០
                </p>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-8">
        <AnimatePresence mode="wait">
          {/* =============================================================== */}
          {/* VIEW 1: EDITORIAL HOME SHOWCASE (MEADOWBELL + PLANETARY PULSE)  */}
          {/* =============================================================== */}
          {activeTab === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-10"
            >
              {/* DIAGONAL EDITORIAL HERO COMPOSITION */}
              <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
                {/* Top-Left Editorial Headline & CTA */}
                <div className="space-y-6 pt-2 lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[#13221d]/70">
                    <span className="rounded-md border border-[#13221d]/15 bg-white/60 px-2.5 py-1 font-semibold text-[#3f6f4c]">
                      //01 CAMBODIAN GRADE 10
                    </span>
                    <span>CHEMISTRY & GEOGRAPHY PLATFORM</span>
                  </div>

                  <h1
                    className="text-4xl font-bold leading-[1.12] tracking-tight text-[#13221d] sm:text-5xl lg:text-[3.5rem]"
                    style={{
                      fontFamily:
                        language === "km"
                          ? "'Kantumruy Pro', sans-serif"
                          : "'Fraunces', serif",
                    }}
                  >
                    {language === "km"
                      ? "រៀនគីមីវិទ្យា និងភូមិវិទ្យា ថ្នាក់ទី១០ តាមសៀវភៅពុម្ភផ្លូវការ"
                      : "Official Grade 10 Chemistry & Geography, Explained Clearly."}
                  </h1>

                  <p className="max-w-xl text-base leading-relaxed text-[#13221d]/75">
                    {language === "km"
                      ? "ក្បាច់ AI ជួយសិស្សថ្នាក់ទី១០ ដោះស្រាយលំហាត់ វិភាគរូបភាពសៀវភៅ និងផ្ទៀងផ្ទាត់ដំណោះស្រាយតាមសៀវភៅពុម្ភ និងសៀវភៅកំណែផ្លូវការ ព្រមទាំងបង្កើតសន្លឹកចម្លើយស្អាតៗសម្រាប់ទុករៀន។"
                      : "Kbach AI helps Cambodian Grade 10 students solve homework, verify chemical equations, and understand geography lessons aligned with official textbooks and solution books."}
                  </p>

                  <div className="flex flex-wrap items-center gap-3.5 pt-1">
                    <ChamferButton onClick={() => setActiveTab("workspace")}>
                      <span>
                        {language === "km" ? "ចាប់ផ្តើមដោះស្រាយលំហាត់" : "Open Homework Solver"}
                      </span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </ChamferButton>

                    <ChamferButton variant="secondary" onClick={() => setActiveTab("admin")}>
                      <BookOpen className="h-4 w-4 text-[#3f6f4c]" />
                      <span>
                        {language === "km" ? "បណ្ណាល័យសៀវភៅពុម្ភ" : "Textbook Knowledge Base"}
                      </span>
                    </ChamferButton>
                  </div>
                </div>

                {/* Bottom-Right Framed Hero Liquid-Glass Showcase Card with Sokha & Maly */}
                <div className="lg:col-span-5 lg:mt-8">
                  <div className="rounded-2xl p-5 sm:p-6" style={liquidGlassStyle}>
                    <div className="mb-4 flex items-center justify-between border-b border-[#13221d]/10 pb-3 font-mono text-[11px] text-[#13221d]/65">
                      <span>GRADE 10 STUDY GUIDES</span>
                      <span className="text-[#3f6f4c]">SOKHA & MALY</span>
                    </div>

                    <div className="flex items-end justify-center gap-4 py-2">
                      <div className="flex flex-col items-center">
                        <SokhaStorybookSVG className="h-40 w-32 sm:h-44 sm:w-36" />
                        <span className="mt-1 font-mono text-[11px] font-semibold text-[#2463a6]">
                          សុខា • Chemistry
                        </span>
                      </div>
                      <div className="flex flex-col items-center">
                        <MalyStorybookSVG className="h-40 w-32 sm:h-44 sm:w-36" />
                        <span className="mt-1 font-mono text-[11px] font-semibold text-[#3f6f4c]">
                          ម៉ាលី • Geography
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between rounded-xl border border-[#13221d]/10 bg-white/60 px-3.5 py-2.5 text-xs">
                      <span className="font-medium text-[#13221d]/75">
                        {indexedChunks.length > 0
                          ? `${indexedChunks.length} indexed textbook passages`
                          : language === "km"
                          ? "រង់ចាំការផ្ទុកសៀវភៅពុម្ភផ្លូវការ"
                          : "Awaiting official textbook uploads"}
                      </span>
                      <span className="font-mono text-[10px] font-semibold uppercase text-[#c86432]">
                        {indexedChunks.length > 0 ? "RAG ACTIVE" : "SUPPLEMENTARY"}
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              {/* MEADOWBELL-STYLE 3 CURRICULUM CHAPTER PREVIEW CARDS */}
              <section className="space-y-4">
                <div className="flex items-baseline justify-between border-b border-[#13221d]/12 pb-2.5">
                  <span className="font-mono text-xs font-semibold text-[#13221d]/60">
                    //02 CURRICULUM MODULES
                  </span>
                  <span className="text-xs font-medium text-[#13221d]/65">
                    {language === "km" ? "ជ្រើសរើសមុខវិជ្ជាដើម្បីចាប់ផ្តើម" : "Select a module to begin"}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  {/* Card 1: Chemistry */}
                  <div
                    onClick={() => {
                      setSubjectHint("Chemistry");
                      setActiveTab("workspace");
                    }}
                    className="group cursor-pointer rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1"
                    style={liquidGlassStyle}
                  >
                    <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[#2463a6]">
                      <span>MODULE 01 // CHEMISTRY</span>
                      <FlaskConical className="h-4 w-4" />
                    </div>
                    <h2
                      className="text-xl font-bold text-[#13221d]"
                      style={{ fontFamily: "'Fraunces', 'Kantumruy Pro', serif" }}
                    >
                      {language === "km" ? "គីមីវិទ្យា ថ្នាក់ទី១០" : "Grade 10 Chemistry"}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#13221d]/70">
                      {language === "km"
                        ? "ថ្លឹងសមីការគីមី គណនាម៉ូល ម៉ាសម៉ូលេគុល និងបង្ហាញតាមទម្រង់ បម្រាប់ / រក / រូបមន្ត / ដំណោះស្រាយ / ចម្លើយ។"
                        : "Chemical equations, molar mass, mole calculations, and strict Given / Find / Formula / Solution / Answer verification."}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#13221d]/10 pt-3 text-xs font-semibold text-[#2463a6]">
                      <span>{chemIndexedCount} indexed passages</span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>

                  {/* Card 2: Geography */}
                  <div
                    onClick={() => {
                      setSubjectHint("Geography");
                      setActiveTab("workspace");
                    }}
                    className="group cursor-pointer rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1"
                    style={liquidGlassStyle}
                  >
                    <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[#3f6f4c]">
                      <span>MODULE 02 // GEOGRAPHY</span>
                      <Globe2 className="h-4 w-4" />
                    </div>
                    <h2
                      className="text-xl font-bold text-[#13221d]"
                      style={{ fontFamily: "'Fraunces', 'Kantumruy Pro', serif" }}
                    >
                      {language === "km" ? "ភូមិវិទ្យា ថ្នាក់ទី១០" : "Grade 10 Geography"}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#13221d]/70">
                      {language === "km"
                        ? "និយមន័យ អាកាសធាតុ ធនធានធម្មជាតិ ប្រជាជន និងការបកស្រាយផែនទី ឬដ្យាក្រាមតាមបែបសៀវភៅពុម្ភ។"
                        : "Textbook definitions, climate & weather, natural resources, population, and map or diagram interpretation."}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#13221d]/10 pt-3 text-xs font-semibold text-[#3f6f4c]">
                      <span>{geoIndexedCount} indexed passages</span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>

                  {/* Card 3: Official Solution-Book Method */}
                  <div
                    onClick={() => setActiveTab("admin")}
                    className="group cursor-pointer rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1"
                    style={liquidGlassStyle}
                  >
                    <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-[#c86432]">
                      <span>MODULE 03 // SOLUTION BOOKS</span>
                      <BookMarked className="h-4 w-4" />
                    </div>
                    <h2
                      className="text-xl font-bold text-[#13221d]"
                      style={{ fontFamily: "'Fraunces', 'Kantumruy Pro', serif" }}
                    >
                      {language === "km" ? "វិធីដោះស្រាយតាមសៀវភៅកំណែ" : "Official Solution-Book Method"}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[#13221d]/70">
                      {language === "km"
                        ? "ផ្ទុកសៀវភៅពុម្ភ (អាទិភាពទី១) និងសៀវភៅកំណែ (អាទិភាពទី២) ដើម្បីឱ្យ AI ប្រើវិធីសាស្ត្រដោះស្រាយតាមសាលា។"
                        : "Upload official textbooks (Priority 1) and solution books (Priority 2) so RAG retrieves exact Cambodian school methods."}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-[#13221d]/10 pt-3 text-xs font-semibold text-[#c86432]">
                      <span>{documents.length} uploaded files</span>
                      <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {/* =============================================================== */}
          {/* VIEW 2: HOMEWORK SOLVER WORKSPACE                               */}
          {/* =============================================================== */}
          {activeTab === "workspace" && (
            <motion.div
              key="workspace"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              {/* Honest Knowledge Base Status Strip */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-xs"
                style={liquidGlassStyle}
              >
                <div className="flex items-center gap-2.5">
                  <AlertCircle
                    className={`h-4 w-4 shrink-0 ${
                      indexedChunks.length > 0 ? "text-[#3f6f4c]" : "text-[#c86432]"
                    }`}
                  />
                  <span className="text-[#13221d]/85">
                    {indexedChunks.length === 0
                      ? language === "km"
                        ? "ស្ថានភាព៖ កំពុងរង់ចាំការផ្ទុកសៀវភៅពុម្ភផ្លូវការ (Supplementary Mode) — Kbach AI នឹងមិនបង្កើតលេខទំព័រក្លែងក្លាយទេ។"
                        : "Status: Awaiting Official Grade 10 Uploads (Supplementary Mode) — Kbach AI never fabricates page numbers."
                      : language === "km"
                      ? `ស្ថានភាព៖ មានអត្ថបទសៀវភៅចំនួន ${indexedChunks.length} កំណាត់ត្រូវបានធ្វើលិបិក្រមរួចរាល់។`
                      : `Status: ${indexedChunks.length} verified official textbook/solution passage(s) indexed for RAG retrieval.`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab("admin")}
                  className="font-mono text-[11px] font-semibold text-[#2463a6] underline-offset-4 hover:underline"
                >
                  MANAGE TEXTBOOKS
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* LEFT: HOMEWORK INPUT PANEL */}
                <div className="space-y-5 rounded-2xl p-5 lg:col-span-5 sm:p-6" style={liquidGlassStyle}>
                  {/* Subtle Study Buddy Strip */}
                  <div className="flex items-center gap-3 border-b border-[#13221d]/10 pb-4">
                    {subjectHint === "Geography" ? (
                      <MalyStorybookSVG className="h-16 w-14 shrink-0" />
                    ) : (
                      <SokhaStorybookSVG className="h-16 w-14 shrink-0" />
                    )}
                    <div>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#3f6f4c]">
                        //02 HOMEWORK WORKSPACE
                      </span>
                      <h2 className="text-sm font-bold text-[#13221d]">
                        {isSolving
                          ? language === "km"
                            ? "កំពុងវិភាគ និងផ្ទៀងផ្ទាត់ដំណោះស្រាយ..."
                            : "Analyzing & verifying steps..."
                          : language === "km"
                          ? "ដាក់លំហាត់គីមីវិទ្យា ឬភូមិវិទ្យា"
                          : "Submit Chemistry or Geography Homework"}
                      </h2>
                    </div>
                  </div>

                  {/* Subject & Learning Level Controls */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block font-mono text-[10px] font-semibold uppercase text-[#13221d]/60">
                        {language === "km" ? "មុខវិជ្ជា" : "Subject"}
                      </label>
                      <select
                        value={subjectHint}
                        onChange={(e) => setSubjectHint(e.target.value)}
                        className="w-full rounded-xl border border-[#13221d]/15 bg-white/75 px-3 py-2 text-xs font-semibold text-[#13221d] outline-none focus:border-[#3f6f4c]"
                      >
                        <option value="Auto">{language === "km" ? "ស្វ័យប្រវត្តិ (Auto)" : "Auto-detect"}</option>
                        <option value="Chemistry">Chemistry • គីមីវិទ្យា</option>
                        <option value="Geography">Geography • ភូមិវិទ្យា</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block font-mono text-[10px] font-semibold uppercase text-[#13221d]/60">
                        {language === "km" ? "កម្រិតពន្យល់" : "Learning Level"}
                      </label>
                      <select
                        value={learningLevel}
                        onChange={(e) => setLearningLevel(e.target.value)}
                        className="w-full rounded-xl border border-[#13221d]/15 bg-white/75 px-3 py-2 text-xs font-semibold text-[#13221d] outline-none focus:border-[#3f6f4c]"
                      >
                        <option value="Simple">{language === "km" ? "ងាយយល់ (Simple)" : "Simple"}</option>
                        <option value="Standard">{language === "km" ? "សៀវភៅពុម្ភ (Standard)" : "Standard"}</option>
                        <option value="Detailed">{language === "km" ? "លម្អិត (Detailed)" : "Detailed"}</option>
                      </select>
                    </div>
                  </div>

                  {/* Upload / Phone Camera / Live Camera / PDF */}
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleWorkspaceFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#13221d]/14 bg-white/65 p-3 text-xs font-semibold text-[#13221d] transition hover:bg-white"
                    >
                      <Upload className="h-4 w-4 text-[#2463a6]" />
                      <span>{language === "km" ? "រូបភាព" : "Image"}</span>
                    </button>

                    {/* Direct Phone Camera Capture + Live Camera fallback */}
                    <input
                      ref={phoneCameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleWorkspaceFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={startCamera}
                      className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#13221d]/14 bg-white/65 p-3 text-xs font-semibold text-[#13221d] transition hover:bg-white"
                    >
                      <Camera className="h-4 w-4 text-[#3f6f4c]" />
                      <span>{language === "km" ? "កាមេរ៉ា" : "Camera"}</span>
                    </button>

                    <input
                      ref={pdfInputRef}
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={handleWorkspaceFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => pdfInputRef.current?.click()}
                      className="flex flex-col items-center justify-center gap-1.5 rounded-xl border border-[#13221d]/14 bg-white/65 p-3 text-xs font-semibold text-[#13221d] transition hover:bg-white"
                    >
                      <FileText className="h-4 w-4 text-[#c86432]" />
                      <span>PDF</span>
                    </button>
                  </div>

                  {/* Attachment Preview */}
                  {uploadedImageUrl && (
                    <div className="rounded-xl border border-[#13221d]/15 bg-white/75 p-3">
                      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-[#13221d]">
                        <span className="truncate">{uploadedFileName || "Attachment"}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setUploadedImageUrl("");
                            setUploadedFileName("");
                          }}
                          className="rounded-md p-1 text-[#c86432] hover:bg-[#c86432]/10"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {uploadedImageUrl.startsWith("data:image/") ? (
                        <img
                          src={uploadedImageUrl}
                          alt="Homework attachment"
                          className="max-h-44 w-full rounded-lg object-contain"
                        />
                      ) : (
                        <div className="flex items-center gap-2 rounded-lg bg-[#f3efe4] px-3 py-2 text-xs font-medium text-[#13221d]">
                          <FileCheck2 className="h-4 w-4 text-[#3f6f4c]" />
                          <span>PDF Ready for AI Extraction</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Question Textarea */}
                  <div>
                    <textarea
                      rows={4}
                      value={questionInput}
                      onChange={(e) => setQuestionInput(e.target.value)}
                      placeholder={
                        language === "km"
                          ? "វាយសំណួរនៅទីនេះ... ឧ. ថ្លឹងសមីការ CH4 + O2 -> CO2 + H2O"
                          : "Type your Grade 10 question here... e.g., Balance CH4 + O2 -> CO2 + H2O"
                      }
                      className="w-full rounded-xl border border-[#13221d]/15 bg-white/75 p-3.5 text-sm text-[#13221d] placeholder-[#13221d]/40 outline-none focus:border-[#3f6f4c]"
                    />
                  </div>

                  {/* Sample Prompts */}
                  <div className="space-y-1.5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#13221d]/55">
                      {language === "km" ? "សំណួរគំរូ" : "SAMPLE EXERCISES"}
                    </span>
                    {SAMPLE_PROMPTS.map((sp, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSubjectHint(sp.subject);
                          setQuestionInput(sp.prompt);
                        }}
                        className="flex w-full items-center justify-between rounded-xl border border-[#13221d]/12 bg-white/55 px-3 py-2 text-left text-xs font-medium text-[#13221d]/85 transition hover:bg-white/90"
                      >
                        <span className="line-clamp-1">
                          {language === "km" ? sp.labelKm : sp.labelEn}
                        </span>
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#3f6f4c]" />
                      </button>
                    ))}
                  </div>

                  {solverError && (
                    <div className="rounded-xl border border-[#c86432]/40 bg-[#c86432]/10 p-3 text-xs font-semibold text-[#9a441b]">
                      {solverError}
                    </div>
                  )}

                  <ChamferButton
                    disabled={isSolving}
                    onClick={() => handleSolveQuestion("")}
                    className="w-full"
                  >
                    {isSolving ? (
                      <>
                        <RefreshCw className="h-4 w-4 animate-spin" />
                        <span>{language === "km" ? "កំពុងដោះស្រាយ..." : "Solving..."}</span>
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        <span>{language === "km" ? "ដោះស្រាយលំហាត់" : "Solve Homework"}</span>
                      </>
                    )}
                  </ChamferButton>
                </div>

                {/* RIGHT: DUAL OUTPUT PANEL (OPTION A WRITTEN / OPTION B PNG) */}
                <div className="rounded-2xl p-5 lg:col-span-7 sm:p-6" style={liquidGlassStyle}>
                  {!currentSolution ? (
                    <div className="flex min-h-[480px] flex-col items-center justify-center rounded-xl border border-dashed border-[#13221d]/18 bg-white/35 p-6 text-center">
                      <div className="mb-3 flex items-center justify-center gap-3">
                        <SokhaStorybookSVG className="h-28 w-24" />
                        <MalyStorybookSVG className="h-28 w-24" />
                      </div>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#3f6f4c]">
                        10-PART VERIFIED SOLUTION WORKSPACE
                      </span>
                      <h3
                        className="mt-1 text-lg font-bold text-[#13221d]"
                        style={{ fontFamily: "'Fraunces', 'Kantumruy Pro', serif" }}
                      >
                        {language === "km"
                          ? "ចម្លើយលម្អិតនឹងបង្ហាញនៅទីនេះ"
                          : "Your Verified Solution Will Appear Here"}
                      </h3>
                      <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#13221d]/65">
                        {language === "km"
                          ? "បង្ហាញការស្គាល់សំណួរ រូបមន្ត ដំណោះស្រាយជាជំហានៗ ចម្លើយចុងក្រោយ និងជម្រើសបង្កើតសន្លឹករូបភាព PNG។"
                          : "Displays Question Recognition, Formula, Step-by-Step Solution, Final Answer, Textbook Reference, and a downloadable Notebook Sheet PNG."}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {/* Output Mode Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#13221d]/12 pb-4">
                        <div className="flex items-center gap-1 rounded-xl border border-[#13221d]/14 bg-white/60 p-1">
                          <button
                            type="button"
                            onClick={() => setAnswerViewMode("written")}
                            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                              answerViewMode === "written"
                                ? "bg-[#13221d] text-[#f7f5ee]"
                                : "text-[#13221d]/75 hover:bg-white/80"
                            }`}
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span>{language === "km" ? "ចម្លើយអត្ថបទ" : "Option A: Written"}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (!generatedSheetUrl) handleGenerateAnswerImage(sheetTheme);
                              else setAnswerViewMode("image");
                            }}
                            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                              answerViewMode === "image"
                                ? "bg-[#3f6f4c] text-[#f7f5ee]"
                                : "text-[#13221d]/75 hover:bg-white/80"
                            }`}
                          >
                            <ImageIcon className="h-3.5 w-3.5" />
                            <span>{language === "km" ? "សន្លឹករូបភាព PNG" : "Option B: Sheet PNG"}</span>
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          {shareToast && (
                            <span className="font-mono text-[11px] font-semibold text-[#3f6f4c]">
                              {shareToast}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={handleShareSolution}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#13221d]/15 bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#13221d] hover:bg-white"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                            <span>{language === "km" ? "ចែករំលែក" : "Share"}</span>
                          </button>
                        </div>
                      </div>

                      {currentSolution.unclearImage && (
                        <div className="rounded-xl border border-[#c86432]/40 bg-[#c86432]/10 p-3.5 text-xs font-semibold text-[#9a441b]">
                          {currentSolution.clarityMessage ||
                            "The uploaded image is unclear. Please retake a sharper photo so Kbach AI does not guess."}
                        </div>
                      )}

                      {answerViewMode === "image" ? (
                        /* OPTION B: VERIFIED NOTEBOOK SHEET PNG */
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#13221d]/12 bg-white/60 p-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {Object.entries(PAPER_THEMES).map(([key, t]) => (
                                <button
                                  key={key}
                                  type="button"
                                  onClick={() => {
                                    setSheetTheme(key);
                                    handleGenerateAnswerImage(key);
                                  }}
                                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                                    sheetTheme === key
                                      ? "bg-[#13221d] text-[#f7f5ee]"
                                      : "border border-[#13221d]/15 bg-white/75 text-[#13221d]/75 hover:bg-white"
                                  }`}
                                >
                                  {language === "km" ? t.labelKm : t.labelEn}
                                </button>
                              ))}
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={isGeneratingImage}
                                onClick={() => handleGenerateAnswerImage(sheetTheme)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#13221d]/15 bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#13221d]"
                              >
                                <RefreshCw className={`h-3.5 w-3.5 ${isGeneratingImage ? "animate-spin" : ""}`} />
                                <span>{language === "km" ? "បង្កើតឡើងវិញ" : "Regenerate"}</span>
                              </button>
                              {generatedSheetUrl && (
                                <button
                                  type="button"
                                  onClick={handleDownloadSheet}
                                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#3f6f4c] px-3.5 py-1.5 text-xs font-semibold text-[#f7f5ee]"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  <span>Download PNG</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {generatedSheetUrl ? (
                            <div className="overflow-hidden rounded-xl border border-[#13221d]/15 bg-white/80 p-2 shadow-sm">
                              <img
                                src={generatedSheetUrl}
                                alt="Verified Notebook Solution Sheet"
                                className="h-auto w-full rounded-lg"
                              />
                            </div>
                          ) : (
                            <div className="flex h-60 items-center justify-center rounded-xl bg-white/50 font-mono text-xs text-[#13221d]/60">
                              {isGeneratingImage ? "Rendering high-DPI sheet..." : "Click Regenerate"}
                            </div>
                          )}
                        </div>
                      ) : (
                        /* OPTION A: 10-PART EDITORIAL WRITTEN ANSWER */
                        <div className="space-y-3.5 text-sm leading-relaxed text-[#13221d]">
                          {/* //01 & //02 */}
                          <div className="rounded-xl border border-[#13221d]/12 bg-white/65 p-4">
                            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                              <span className="font-semibold text-[#3f6f4c]">
                                //01 {language === "km" ? "ការស្គាល់សំណួរ" : "QUESTION RECOGNITION"}
                              </span>
                              <span className="rounded-md bg-[#13221d] px-2.5 py-0.5 font-semibold text-[#f7f5ee]">
                                //02 {currentSolution.subjectIdentification}
                              </span>
                            </div>
                            <p className="font-semibold text-[#13221d]">
                              {renderChemicalNotation(currentSolution.questionRecognition)}
                            </p>
                          </div>

                          {/* //03 */}
                          <div className="rounded-xl border border-[#13221d]/12 bg-white/55 p-3.5">
                            <span className="font-mono text-[11px] font-semibold text-[#2463a6]">
                              //03 {language === "km" ? "មេរៀនពាក់ព័ន្ធ" : "RELEVANT LESSON"}
                            </span>
                            <p className="mt-0.5 font-medium text-[#13221d]">
                              {renderChemicalNotation(currentSolution.relevantLesson)}
                            </p>
                          </div>

                          {/* //04 & //05 */}
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="rounded-xl border border-[#13221d]/12 bg-white/55 p-3.5">
                              <span className="font-mono text-[11px] font-semibold text-[#3f6f4c]">
                                //04 {language === "km" ? "បម្រាប់ (GIVEN)" : "GIVEN INFORMATION"}
                              </span>
                              <ul className="mt-1 list-disc space-y-1 pl-4 text-xs sm:text-sm">
                                {(currentSolution.givenInformation || []).map((g, i) => (
                                  <li key={i}>{renderChemicalNotation(g)}</li>
                                ))}
                              </ul>
                            </div>
                            <div className="rounded-xl border border-[#13221d]/12 bg-white/55 p-3.5">
                              <span className="font-mono text-[11px] font-semibold text-[#c86432]">
                                //05 {language === "km" ? "រក / សំណួរ (REQUIRED)" : "REQUIRED INFORMATION"}
                              </span>
                              <ul className="mt-1 list-disc space-y-1 pl-4 text-xs sm:text-sm">
                                {(currentSolution.requiredInformation || []).map((r, i) => (
                                  <li key={i}>{renderChemicalNotation(r)}</li>
                                ))}
                              </ul>
                            </div>
                          </div>

                          {/* //06 */}
                          <div className="rounded-xl border border-[#13221d]/12 bg-white/55 p-3.5">
                            <span className="font-mono text-[11px] font-semibold text-[#2463a6]">
                              //06 {language === "km" ? "រូបមន្ត និងវិធីសាស្ត្រ" : "FORMULA & METHOD"}
                            </span>
                            <p className="mt-0.5">
                              {renderChemicalNotation(currentSolution.formulaAndMethod)}
                            </p>
                          </div>

                          {/* Specialized Chemistry Calculation Verification Box */}
                          {currentSolution.chemistryCalculation?.isCalculation && (
                            <div className="space-y-2 rounded-xl border border-[#2463a6]/30 bg-[#f2f7fc]/85 p-4">
                              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] font-semibold text-[#1c4978]">
                                <span className="inline-flex items-center gap-1.5">
                                  <Atom className="h-3.5 w-3.5" />
                                  CHEMISTRY CALCULATION ENGINE
                                </span>
                                <span className="inline-flex items-center gap-1 rounded bg-[#3f6f4c]/15 px-2 py-0.5 text-[10px] text-[#3f6f4c]">
                                  <CheckCircle2 className="h-3 w-3" /> VERIFIED NOTATION
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm">
                                <strong>Given:</strong>{" "}
                                {renderChemicalNotation(
                                  (currentSolution.chemistryCalculation.given || []).join("; ")
                                )}
                              </p>
                              <p className="text-xs sm:text-sm">
                                <strong>Find:</strong>{" "}
                                {renderChemicalNotation(
                                  (currentSolution.chemistryCalculation.find || []).join("; ")
                                )}
                              </p>
                              <p className="text-xs sm:text-sm">
                                <strong>Formula:</strong>{" "}
                                {renderChemicalNotation(currentSolution.chemistryCalculation.formula)}
                              </p>
                              <ol className="list-decimal space-y-1 pl-5 text-xs sm:text-sm">
                                {(currentSolution.chemistryCalculation.solutionSteps || []).map(
                                  (s, i) => (
                                    <li key={i}>{renderChemicalNotation(s)}</li>
                                  )
                                )}
                              </ol>
                              {currentSolution.chemistryCalculation.balancingOrVerification && (
                                <p className="rounded-lg border border-[#3f6f4c]/25 bg-white/80 p-2 font-mono text-xs text-[#2b4d37]">
                                  CHECK:{" "}
                                  {renderChemicalNotation(
                                    currentSolution.chemistryCalculation.balancingOrVerification
                                  )}
                                </p>
                              )}
                            </div>
                          )}

                          {/* //07 */}
                          <div className="rounded-xl border border-[#13221d]/12 bg-white/60 p-4">
                            <span className="font-mono text-[11px] font-semibold text-[#3f6f4c]">
                              //07 {language === "km" ? "ដំណោះស្រាយលម្អិត" : "STEP-BY-STEP SOLUTION"}
                            </span>
                            <ol className="mt-1.5 list-decimal space-y-1.5 pl-5 text-xs sm:text-sm">
                              {(currentSolution.stepByStepSolution || []).map((st, idx) => (
                                <li key={idx}>{renderChemicalNotation(st)}</li>
                              ))}
                            </ol>
                          </div>

                          {/* //08: Highlighted Final Answer */}
                          <div className="rounded-xl border-2 border-[#3f6f4c]/45 bg-[#eef4ef]/90 p-4">
                            <span className="font-mono text-[11px] font-semibold text-[#3f6f4c]">
                              //08 {language === "km" ? "ចម្លើយចុងក្រោយ" : "FINAL ANSWER"}
                            </span>
                            <p className="mt-1 text-base font-bold text-[#13221d]">
                              {renderChemicalNotation(currentSolution.finalAnswer)}
                            </p>
                          </div>

                          {/* //09 */}
                          <div className="rounded-xl border border-[#13221d]/12 bg-white/55 p-3.5 text-xs">
                            <span className="font-mono text-[11px] font-semibold text-[#13221d]/65">
                              //09 {language === "km" ? "ឯកសារយោងសៀវភៅ" : "TEXTBOOK REFERENCE"}
                            </span>
                            <p className="mt-1 text-[#13221d]/85">
                              {currentSolution.textbookReference}
                            </p>
                          </div>

                          {/* //10 */}
                          <div className="rounded-xl border border-[#13221d]/12 bg-[#faf6ec]/85 p-3.5 text-xs sm:text-sm">
                            <span className="font-mono text-[11px] font-semibold text-[#c86432]">
                              //10 {language === "km" ? "ចំណាំសំខាន់ៗ" : "LEARNING NOTES"}
                            </span>
                            <ul className="mt-1 list-disc space-y-1 pl-5 text-[#13221d]/85">
                              {(currentSolution.learningNotes || []).map((n, i) => (
                                <li key={i}>{renderChemicalNotation(n)}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}

                      {/* Contextual Follow-Up Input */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSolveQuestion(followUpQuestion);
                        }}
                        className="flex items-center gap-2 border-t border-[#13221d]/12 pt-4"
                      >
                        <MessageSquarePlus className="h-4 w-4 shrink-0 text-[#3f6f4c]" />
                        <input
                          type="text"
                          value={followUpQuestion}
                          onChange={(e) => setFollowUpQuestion(e.target.value)}
                          placeholder={
                            language === "km"
                              ? "សួរសំណួរបន្ថែមអំពីលំហាត់នេះ..."
                              : "Ask a follow-up question about this exercise..."
                          }
                          className="flex-1 rounded-xl border border-[#13221d]/15 bg-white/80 px-3.5 py-2 text-xs text-[#13221d] outline-none focus:border-[#3f6f4c] sm:text-sm"
                        />
                        <button
                          type="submit"
                          disabled={isSolving || !followUpQuestion.trim()}
                          className="rounded-xl bg-[#13221d] px-4 py-2 text-xs font-semibold text-[#f7f5ee] disabled:opacity-40"
                        >
                          {language === "km" ? "សួរ" : "Ask"}
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* =============================================================== */}
          {/* VIEW 3: STUDENT HISTORY DASHBOARD                               */}
          {/* =============================================================== */}
          {activeTab === "history" && (
            <motion.div
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="rounded-2xl p-5 sm:p-7"
              style={liquidGlassStyle}
            >
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#13221d]/12 pb-4">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#3f6f4c]">
                    //03 STUDENT ARCHIVE
                  </span>
                  <h2
                    className="text-xl font-bold text-[#13221d]"
                    style={{ fontFamily: "'Fraunces', 'Kantumruy Pro', serif" }}
                  >
                    {language === "km" ? "ប្រវត្តិសំណួររបស់អ្នក" : "Your Homework History"}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#13221d]/45" />
                    <input
                      type="text"
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      placeholder={language === "km" ? "ស្វែងរក..." : "Search..."}
                      className="rounded-xl border border-[#13221d]/15 bg-white/75 py-2 pl-8 pr-3 text-xs text-[#13221d] outline-none focus:border-[#3f6f4c]"
                    />
                  </div>
                  {["All", "Chemistry", "Geography"].map((subj) => (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => setHistorySubjectFilter(subj)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        historySubjectFilter === subj
                          ? "bg-[#13221d] text-[#f7f5ee]"
                          : "border border-[#13221d]/14 bg-white/60 text-[#13221d]/75"
                      }`}
                    >
                      {subj}
                    </button>
                  ))}
                </div>
              </div>

              {filteredHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#13221d]/18 bg-white/40 p-10 text-center">
                  <MalyStorybookSVG className="mb-2 h-28 w-24" />
                  <p className="text-sm font-semibold text-[#13221d]">
                    {language === "km"
                      ? "មិនទាន់មានប្រវត្តិសំណួរនៅឡើយទេ"
                      : "No saved homework history yet"}
                  </p>
                  <ChamferButton onClick={() => setActiveTab("workspace")} className="mt-4">
                    {language === "km" ? "ទៅដោះស្រាយលំហាត់" : "Go to Homework Solver"}
                  </ChamferButton>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {filteredHistory.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setCurrentSolution(item.solution);
                        setQuestionInput(item.rawPrompt || item.question);
                        setAnswerViewMode("written");
                        setActiveTab("workspace");
                      }}
                      className="cursor-pointer rounded-xl border border-[#13221d]/12 bg-white/65 p-4 transition hover:-translate-y-0.5 hover:bg-white/90"
                    >
                      <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                        <span
                          className={`font-semibold ${
                            item.subject === "Geography" ? "text-[#3f6f4c]" : "text-[#2463a6]"
                          }`}
                        >
                          {item.subject.toUpperCase()}
                        </span>
                        <span className="text-[#13221d]/50">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="line-clamp-2 text-sm font-semibold text-[#13221d]">
                        {renderChemicalNotation(item.question)}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-[#13221d]/65">
                        {renderChemicalNotation(item.solution?.finalAnswer)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* =============================================================== */}
          {/* VIEW 4: ADMIN TEXTBOOK KNOWLEDGE BASE (PIN 1234)                */}
          {/* =============================================================== */}
          {activeTab === "admin" && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="space-y-6"
            >
              {!adminUnlocked ? (
                <div
                  className="mx-auto max-w-md rounded-2xl p-7 text-center"
                  style={liquidGlassStyle}
                >
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-[#13221d]/15 bg-[#13221d] text-[#f7f5ee]">
                    <Lock className="h-5 w-5" />
                  </div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#3f6f4c]">
                    //04 ADMINISTRATOR ACCESS
                  </span>
                  <h2
                    className="mt-1 text-xl font-bold text-[#13221d]"
                    style={{ fontFamily: "'Fraunces', 'Kantumruy Pro', serif" }}
                  >
                    {language === "km" ? "គ្រប់គ្រងបណ្ណាល័យសៀវភៅពុម្ភ" : "Admin Textbook Library"}
                  </h2>
                  <p className="mt-1 text-xs text-[#13221d]/65">
                    {language === "km"
                      ? "សូមបញ្ចូលលេខកូដ PIN អ្នកគ្រប់គ្រង (លេខកូដសាកល្បង៖ 1234)"
                      : "Enter Admin PIN to upload official Grade 10 textbooks (Demo PIN: 1234)"}
                  </p>
                  <form onSubmit={handleUnlockAdmin} className="mt-5 space-y-3">
                    <input
                      type="password"
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="PIN (1234)"
                      className="w-full rounded-xl border border-[#13221d]/15 bg-white/80 px-4 py-2.5 text-center font-mono text-sm font-semibold tracking-widest text-[#13221d] outline-none focus:border-[#3f6f4c]"
                    />
                    {pinError && <p className="text-xs font-semibold text-[#c86432]">{pinError}</p>}
                    <ChamferButton type="submit" className="w-full">
                      <Unlock className="h-4 w-4" />
                      <span>{language === "km" ? "ដោះសោ" : "Unlock Admin"}</span>
                    </ChamferButton>
                  </form>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  {/* Left: Ingestion Form */}
                  <div
                    className="space-y-4 rounded-2xl p-5 lg:col-span-5 sm:p-6"
                    style={liquidGlassStyle}
                  >
                    <div className="flex items-center justify-between border-b border-[#13221d]/12 pb-3">
                      <h2 className="text-base font-bold text-[#13221d]">
                        {language === "km" ? "ផ្ទុកសៀវភៅពុម្ភ & កំណែ" : "Ingest Official Textbooks"}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setAdminUnlocked(false)}
                        className="rounded-lg border border-[#13221d]/15 bg-white/70 px-2.5 py-1 font-mono text-[11px] font-semibold text-[#13221d]"
                      >
                        LOCK
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <select
                        value={adminSubject}
                        onChange={(e) => setAdminSubject(e.target.value)}
                        className="rounded-xl border border-[#13221d]/15 bg-white/80 px-3 py-2 text-xs font-semibold text-[#13221d]"
                      >
                        <option value="Chemistry">Chemistry • គីមីវិទ្យា</option>
                        <option value="Geography">Geography • ភូមិវិទ្យា</option>
                      </select>

                      <select
                        value={adminPriority}
                        onChange={(e) => setAdminPriority(Number(e.target.value))}
                        className="rounded-xl border border-[#13221d]/15 bg-white/80 px-3 py-2 text-xs font-semibold text-[#13221d]"
                      >
                        <option value={1}>Priority 1: Official Textbook</option>
                        <option value={2}>Priority 2: Solution Book</option>
                      </select>
                    </div>

                    <input
                      type="text"
                      value={adminSourceTitle}
                      onChange={(e) => setAdminSourceTitle(e.target.value)}
                      className="w-full rounded-xl border border-[#13221d]/15 bg-white/80 px-3 py-2 text-xs font-semibold text-[#13221d]"
                    />

                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={adminChapter}
                        onChange={(e) => setAdminChapter(e.target.value)}
                        placeholder="Chapter / ជំពូក"
                        className="col-span-2 rounded-xl border border-[#13221d]/15 bg-white/80 px-3 py-2 text-xs text-[#13221d]"
                      />
                      <input
                        type="text"
                        value={adminPage}
                        onChange={(e) => setAdminPage(e.target.value)}
                        placeholder="Page / ទំព័រ"
                        className="rounded-xl border border-[#13221d]/15 bg-white/80 px-3 py-2 text-xs text-[#13221d]"
                      />
                    </div>

                    <label className="flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#3f6f4c]/50 bg-white/55 p-4 text-center transition hover:bg-white/85">
                      <Upload className="h-5 w-5 text-[#3f6f4c]" />
                      <span className="text-xs font-semibold text-[#13221d]">
                        Upload PDF, Scanned Textbook Image, or Text
                      </span>
                      <input
                        type="file"
                        multiple
                        accept=".pdf,image/*,.txt,.md,.csv"
                        onChange={handleAdminFileUpload}
                        className="hidden"
                      />
                    </label>

                    <textarea
                      rows={3}
                      value={adminNotesText}
                      onChange={(e) => setAdminNotesText(e.target.value)}
                      placeholder="Or paste verified textbook/solution text..."
                      className="w-full rounded-xl border border-[#13221d]/15 bg-white/80 p-3 text-xs text-[#13221d]"
                    />
                    <ChamferButton onClick={handleIngestDirectText} className="w-full">
                      Index Passage
                    </ChamferButton>
                    {adminError && <p className="text-xs font-semibold text-[#c86432]">{adminError}</p>}
                  </div>

                  {/* Right: Documents List & RAG Test */}
                  <div
                    className="space-y-4 rounded-2xl p-5 lg:col-span-7 sm:p-6"
                    style={liquidGlassStyle}
                  >
                    <div className="flex items-center justify-between border-b border-[#13221d]/12 pb-3">
                      <h2 className="text-base font-bold text-[#13221d]">
                        Uploaded Documents ({documents.length})
                      </h2>
                      <span className="font-mono text-xs font-semibold text-[#3f6f4c]">
                        {indexedChunks.length} INDEXED CHUNKS
                      </span>
                    </div>

                    {documents.length === 0 ? (
                      <div className="rounded-xl border border-dashed border-[#13221d]/18 bg-white/45 p-8 text-center text-xs text-[#13221d]/65">
                        No official textbooks uploaded yet. Upload Chemistry or Geography files on the left.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {documents.map((docItem) => (
                          <div
                            key={docItem.id}
                            className="rounded-xl border border-[#13221d]/12 bg-white/70 p-3.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-sm font-bold text-[#13221d]">{docItem.title}</p>
                                <p className="font-mono text-[11px] text-[#13221d]/60">
                                  {docItem.subject} • P{docItem.priority} • {docItem.chapter} •{" "}
                                  {(docItem.chunks || []).length} chunks
                                </p>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold ${
                                    docItem.status === "Indexed"
                                      ? "bg-[#3f6f4c]/15 text-[#3f6f4c]"
                                      : docItem.status === "Failed"
                                      ? "bg-[#c86432]/15 text-[#c86432]"
                                      : "bg-[#2463a6]/15 text-[#2463a6]"
                                  }`}
                                >
                                  {docItem.status}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSelectedDocId(selectedDocId === docItem.id ? null : docItem.id)
                                  }
                                  className="rounded-md border border-[#13221d]/12 bg-white p-1.5 text-[#13221d]"
                                >
                                  <Eye className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleReprocessDocument(docItem.id)}
                                  className="rounded-md border border-[#13221d]/12 bg-white p-1.5 text-[#13221d]"
                                >
                                  <RefreshCw className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDocument(docItem.id)}
                                  className="rounded-md border border-[#c86432]/25 bg-white p-1.5 text-[#c86432]"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>

                            {selectedDocId === docItem.id && (
                              <div className="mt-2.5 max-h-40 space-y-1.5 overflow-y-auto rounded-lg bg-[#faf6ec] p-2.5 text-xs">
                                {(docItem.chunks || []).map((c) => (
                                  <p key={c.id} className="border-b border-[#13221d]/10 pb-1 text-[#13221d]/80">
                                    {c.content}
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Test AI against Textbook */}
                    <div className="border-t border-[#13221d]/12 pt-4">
                      <p className="mb-2 font-mono text-[11px] font-semibold uppercase text-[#13221d]/70">
                        TEST RAG RETRIEVAL AGAINST TEXTBOOKS
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={adminTestQuery}
                          onChange={(e) => setAdminTestQuery(e.target.value)}
                          placeholder="Enter keyword or textbook question..."
                          className="flex-1 rounded-xl border border-[#13221d]/15 bg-white/80 px-3.5 py-2 text-xs text-[#13221d]"
                        />
                        <button
                          type="button"
                          onClick={handleRunAdminTestQuery}
                          className="rounded-xl bg-[#13221d] px-4 py-2 text-xs font-semibold text-[#f7f5ee]"
                        >
                          Test
                        </button>
                      </div>
                      {adminTestResults.length > 0 && (
                        <div className="mt-2.5 space-y-2">
                          {adminTestResults.map((r) => (
                            <div key={r.id} className="rounded-lg bg-white/80 p-2.5 text-xs text-[#13221d]/85">
                              <span className="font-mono font-semibold text-[#2463a6]">
                                {r.docTitle} ({r.chapter}) — Score {r.score.toFixed(2)}
                              </span>
                              <p className="mt-0.5">{r.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* EDITORIAL FOOTER */}
      <footer className="relative z-10 border-t border-[#13221d]/12 bg-white/45 py-5 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-center font-mono text-[11px] text-[#13221d]/65 sm:flex-row sm:px-8">
          <span>KBACH AI (ក្បាច់ AI) // CAMBODIAN GRADE 10 CHEMISTRY & GEOGRAPHY</span>
          <span>SOKHA (សុខា) & MALY (ម៉ាលី)</span>
        </div>
      </footer>

      {/* LIVE CAMERA CAPTURE MODAL */}
      {cameraOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#13221d]/45 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg space-y-4 rounded-2xl p-5" style={liquidGlassStyle}>
            <div className="flex items-center justify-between border-b border-[#13221d]/12 pb-3">
              <h3 className="text-sm font-bold text-[#13221d]">
                {language === "km" ? "ថតរូបលំហាត់" : "Capture Homework Photo"}
              </h3>
              <button
                type="button"
                onClick={stopCamera}
                className="rounded-lg border border-[#13221d]/15 bg-white/75 p-1.5 text-[#13221d]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {cameraError ? (
              <div className="space-y-3 rounded-xl bg-[#faf6ec] p-4 text-xs text-[#9a441b]">
                <p>{cameraError}</p>
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    phoneCameraInputRef.current?.click();
                  }}
                  className="rounded-lg bg-[#13221d] px-3.5 py-2 font-semibold text-[#f7f5ee]"
                >
                  Use Device Camera Picker
                </button>
              </div>
            ) : (
              <div className="overflow-hidden rounded-xl border border-[#13221d]/15 bg-black">
                <video ref={videoRef} autoPlay playsInline className="h-64 w-full object-cover" />
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={stopCamera}
                className="rounded-lg border border-[#13221d]/15 bg-white/75 px-4 py-2 text-xs font-semibold text-[#13221d]"
              >
                Cancel
              </button>
              {!cameraError && (
                <ChamferButton onClick={capturePhotoFromCamera}>Snap Photo</ChamferButton>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}