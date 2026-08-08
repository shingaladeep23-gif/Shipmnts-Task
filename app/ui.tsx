import { C, shade, type Label, type ShotKind } from "./data";

/* ── Icons ────────────────────────────────────────────────────────── */

const PATHS: Record<string, string> = {
  back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
  search:
    "M15.5 14h-.79l-.28-.27A6.47 6.47 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
  more: "M12 8a2 2 0 100-4 2 2 0 000 4zm0 2a2 2 0 100 4 2 2 0 000-4zm0 6a2 2 0 100 4 2 2 0 000-4z",
  camera:
    "M9 2L7.17 4H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2h-3.17L15 2H9zm3 15a5 5 0 110-10 5 5 0 010 10zm0-1.8a3.2 3.2 0 100-6.4 3.2 3.2 0 000 6.4z",
  video:
    "M17 10.5V7a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h12a1 1 0 001-1v-3.5l4 4v-11l-4 4z",
  call: "M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24 11.4 11.4 0 003.57.57 1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1.02l-2.2 2.2z",
  send: "M2.01 21L23 12 2.01 3 2 10l15 2-15 2z",
  mic: "M12 14a3 3 0 003-3V5a3 3 0 00-6 0v6a3 3 0 003 3zm5-3a5 5 0 01-10 0H5a7 7 0 006 6.92V21h2v-3.08A7 7 0 0019 11h-2z",
  clip: "M16.5 6v11.5a4 4 0 01-8 0V5a2.5 2.5 0 015 0v10.5a1 1 0 01-2 0V6H10v9.5a2.5 2.5 0 005 0V5a4 4 0 00-8 0v12.5a5.5 5.5 0 0011 0V6h-1.5z",
  newchat:
    "M20 2H4a2 2 0 00-2 2v16l4-4h14a2 2 0 002-2V4a2 2 0 00-2-2zM7 11.6V13h1.4l4.4-4.4-1.4-1.4L7 11.6zm7.9-4.1a.4.4 0 000-.5l-.9-.9a.4.4 0 00-.5 0l-.7.7 1.4 1.4.7-.7z",
  plus: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z",
  close:
    "M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
  check: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
  chevron: "M8.6 18L7.2 16.6 11.8 12 7.2 7.4 8.6 6l6 6z",
  chevdown: "M7 9.5l5 5 5-5z",
  reply: "M10 9V5l-7 7 7 7v-4.1c5 0 8.5 1.6 11 5.1-1-5-4-10-11-11z",
  forward: "M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z",
  copy: "M16 1H4a2 2 0 00-2 2v14h2V3h12V1zm3 4H8a2 2 0 00-2 2v14a2 2 0 002 2h11a2 2 0 002-2V7a2 2 0 00-2-2z",
  trash:
    "M6 19a2 2 0 002 2h8a2 2 0 002-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z",
  tag: "M21.41 11.58l-9-9A2 2 0 0011 2H4a2 2 0 00-2 2v7a2 2 0 00.59 1.42l9 9a2 2 0 002.82 0l7-7a2 2 0 000-2.84zM6.5 8A1.5 1.5 0 118 6.5 1.5 1.5 0 016.5 8z",
  pin: "M12 2a7 7 0 00-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 00-7-7zm0 9.5A2.5 2.5 0 1114.5 9 2.5 2.5 0 0112 11.5z",
  hanger:
    "M21.6 18.2L13 11.75v-.91a3.001 3.001 0 10-2-.03v.94L2.4 18.2a1 1 0 00.6 1.8h18a1 1 0 00.6-1.8z",
  calendar:
    "M17 3h-1V1h-2v2H10V1H8v2H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V5a2 2 0 00-2-2zm0 16H7V9h10v10z",
  person:
    "M12 12a4 4 0 100-8 4 4 0 000 8zm0 2c-4.4 0-8 2.2-8 4.5V21h16v-2.5c0-2.3-3.6-4.5-8-4.5z",
  bag: "M18 6h-2a4 4 0 00-8 0H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V8a2 2 0 00-2-2zm-6-2a2 2 0 012 2h-4a2 2 0 012-2z",
  notes: "M4 6h16v2H4V6zm0 5h16v2H4v-2zm0 5h10v2H4v-2z",
  ruler:
    "M2 8a1 1 0 011-1h18a1 1 0 011 1v8a1 1 0 01-1 1H3a1 1 0 01-1-1V8zm4-1v4h1.4V7H6zm3.6 0v6H11V7H9.6zm3.6 0v4h1.4V7h-1.4zm3.6 0v6h1.4V7h-1.4z",
  media:
    "M21 19V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z",
  bell: "M12 22a2 2 0 002-2h-4a2 2 0 002 2zm6-6v-5.5a6 6 0 00-4.5-5.8V4.5a1.5 1.5 0 00-3 0v.2A6 6 0 006 10.5V16l-2 2v1h16v-1l-2-2z",
  timer:
    "M12 4a8 8 0 108 8 8 8 0 00-8-8zm1 8.6l3.5 2.1-.8 1.3L11.5 13V7H13v5.6zM9 1h6v2H9z",
  share:
    "M18 16.08a2.9 2.9 0 00-1.96.77L8.91 12.7a3.3 3.3 0 000-1.4l7.05-4.11A3 3 0 1015 5a3 3 0 00.04.49L7.99 9.6a3 3 0 100 4.8l7.12 4.16a2.8 2.8 0 00-.08.65A2.92 2.92 0 1018 16.08z",
  edit: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
  info: "M12 2a10 10 0 1010 10A10 10 0 0012 2zm1 15h-2v-6h2zm0-8h-2V7h2z",
  grid: "M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z",
  layers:
    "M12 2L2 8l10 6 10-6-10-6zm0 9.9L4.4 7.3 12 2.7l7.6 4.6L12 11.9zM2 12.6l10 6 10-6L20 11.4l-8 4.8-8-4.8L2 12.6zm0 4.4l10 6 10-6-2-1.2-8 4.8-8-4.8L2 17z",
  rupee:
    "M8 4h8v2h-3.2c.6.5 1 1.2 1.2 2H16v2h-2c-.3 2.2-2 3.7-4.4 3.9L15 20h-2.7L7 14.2V12h2.3c1.5 0 2.5-.7 2.8-2H7V8h5.1c-.4-1.2-1.4-2-3.1-2H7V4h1z",
  emoji:
    "M12 2a10 10 0 100 20 10 10 0 000-20zM8.5 9a1.5 1.5 0 110 3 1.5 1.5 0 010-3zm7 0a1.5 1.5 0 110 3 1.5 1.5 0 010-3zM12 17.5c-2.3 0-4.3-1.4-5.2-3.5h10.4c-.9 2.1-2.9 3.5-5.2 3.5z",
  store:
    "M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z",
  egg: "M12 2c-3.9 0-7 5.5-7 9.7A7 7 0 0012 22a7 7 0 007-10.3C19 7.5 15.9 2 12 2z",
  droplet: "M12 2.7S5.5 9.8 5.5 14a6.5 6.5 0 0013 0c0-4.2-6.5-11.3-6.5-11.3z",
  gift: "M20 7h-2.2A3 3 0 0013 3.1L12 4.3 11 3.1A3 3 0 006.2 7H4a1 1 0 00-1 1v3a1 1 0 001 1h7V7h2v5h7a1 1 0 001-1V8a1 1 0 00-1-1zM4 14v6a1 1 0 001 1h6v-7H4zm9 7h6a1 1 0 001-1v-6h-7v7z",
  warning: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
  book: "M18 2H8a3 3 0 00-3 3v14a3 3 0 003 3h11a1 1 0 001-1V3a1 1 0 00-1-1zM8 4h9v11H8c-.4 0-.7.1-1 .2V5a1 1 0 011-1zm0 16a1 1 0 010-2h9v2H8z",
  clock: "M12 2a10 10 0 1010 10A10 10 0 0012 2zm4.2 14.2L11 13V6h1.8v6l4.3 2.6-.9 1.6z",
  checkcircle:
    "M12 2a10 10 0 100 20 10 10 0 000-20zm-2 15l-5-5 1.4-1.4L10 14.2l7.6-7.6L19 8l-9 9z",
};

export function Icon({
  n,
  size = 24,
  className = "",
  style,
}: {
  n: string;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      className={`shrink-0 ${className}`}
      style={style}
      aria-hidden
    >
      <path d={PATHS[n] ?? PATHS.info} />
    </svg>
  );
}

/** The little wedge on a bubble. */
export function Tail({ out }: { out: boolean }) {
  return (
    <svg
      viewBox="0 0 8 13"
      width="8"
      height="13"
      className="absolute top-0"
      style={{ [out ? "right" : "left"]: -8 }}
      aria-hidden
    >
      <path
        d={
          out
            ? "M5.188 0H0v11.193l6.467-8.625C7.526 1.156 6.958 0 5.188 0z"
            : "M1.533 2.568L8 11.193V0H2.812C1.042 0 .474 1.156 1.533 2.568z"
        }
        fill={out ? C.bubbleOut : C.bubbleIn}
      />
    </svg>
  );
}

/** Double blue read receipt. */
export function Ticks({ size = 16 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 18 12"
      width={size}
      height={(size * 12) / 18}
      fill="none"
      stroke={C.tick}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="shrink-0"
    >
      <path d="M1 6.4 4.1 9.5 9.4 3.4" />
      <path d="M6.6 9.5 11.9 3.4" />
    </svg>
  );
}

/* ── Avatar ───────────────────────────────────────────────────────── */

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

export function Avatar({
  name,
  tint,
  size = 49,
}: {
  name: string;
  tint: string;
  size?: number;
}) {
  return (
    <div
      className="shrink-0 rounded-full flex items-center justify-center text-white select-none"
      style={{
        width: size,
        height: size,
        background: tint,
        fontSize: size * 0.38,
        letterSpacing: 0.3,
      }}
    >
      {initials(name)}
    </div>
  );
}

/* ── Product imagery ──────────────────────────────────────────────────
   Flat colour blocks, per the brief — no sourced photography.
   Five shots per variant, so the catalogue caption is literally true.   */

const GARMENT =
  "M100 26c-9 0-16 3-20 6L64 36 40 96l17 8 12-24-14 96q46 14 90 0l-14-96 12 24 17-8-24-60-16-4c-4-3-11-6-20-6z";

/** A wavy line, for the edge of a cake tier. */
const scallop = (x: number, y: number, w: number, n: number) =>
  `M${x} ${y}` + ` q${w / n / 2} 9 ${w / n} 0`.repeat(n);

/**
 * Every subject uses the same vocabulary as the garment silhouette:
 * one solid shape in the variant colour, thin darker linework, no
 * second fill and no accent colours.
 */
function Subject({
  kind,
  hex,
  dark,
}: {
  kind: ShotKind;
  hex: string;
  dark: string;
}) {
  if (kind === "cake")
    return (
      <>
        <path
          d="M74 54h52v28h14a8 8 0 018 8v26h18a8 8 0 018 8v38a8 8 0 01-8 8H34a8 8 0 01-8-8V124a8 8 0 018-8h18V90a8 8 0 018-8h14z"
          fill={hex}
        />
        <path d={scallop(52, 96, 96, 6)} fill="none" stroke={dark} strokeWidth="2" opacity="0.75" />
        <path d={scallop(26, 130, 148, 8)} fill="none" stroke={dark} strokeWidth="2" opacity="0.75" />
        <path d="M100 54V38" stroke={dark} strokeWidth="2.2" fill="none" opacity="0.75" />
        <circle cx="100" cy="33" r="5" fill={dark} opacity="0.75" />
      </>
    );

  if (kind === "course")
    return (
      <>
        <rect x="54" y="30" width="92" height="140" rx="8" fill={hex} />
        <path d="M70 30v140" stroke={dark} strokeWidth="2" fill="none" opacity="0.7" />
        <path
          d="M86 78h44M86 96h44M86 114h28"
          stroke={dark}
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          opacity="0.65"
        />
      </>
    );

  return (
    <>
      <path d={GARMENT} fill={hex} />
      <path d="M84 32q16 17 32 0" fill="none" stroke={dark} strokeWidth="2.2" />
      <path d="M100 48v20" stroke={dark} strokeWidth="2" fill="none" />
      <path
        d="M62 172q38 11 76 0"
        stroke={dark}
        strokeWidth="1.6"
        fill="none"
        opacity="0.7"
      />
    </>
  );
}

function Alternate({
  kind,
  hex,
  dark,
}: {
  kind: ShotKind;
  hex: string;
  dark: string;
}) {
  // cake, from above
  if (kind === "cake")
    return (
      <>
        <circle cx="100" cy="100" r="70" fill={hex} />
        <circle
          cx="100"
          cy="100"
          r="46"
          fill="none"
          stroke={dark}
          strokeWidth="2"
          opacity="0.65"
        />
        <path d="M100 54v92M54 100h92" stroke={dark} strokeWidth="1.8" opacity="0.5" />
        <circle cx="100" cy="100" r="6" fill={dark} opacity="0.75" />
      </>
    );

  // open book
  if (kind === "course")
    return (
      <>
        <rect x="26" y="52" width="148" height="100" rx="8" fill={hex} />
        <path d="M100 52v100" stroke={dark} strokeWidth="2.4" opacity="0.7" />
        <g stroke={dark} strokeWidth="2.6" strokeLinecap="round" opacity="0.55">
          {Array.from({ length: 4 }, (_, i) => (
            <path key={i} d={`M42 ${76 + i * 18}h44M114 ${76 + i * 18}h44`} />
          ))}
        </g>
      </>
    );

  // garment, back view
  return (
    <>
      <path d={GARMENT} fill={hex} />
      <path d="M100 34v144" stroke={dark} strokeWidth="1.8" fill="none" opacity="0.8" />
      <path d="M86 32q14 9 28 0" fill="none" stroke={dark} strokeWidth="2.2" />
    </>
  );
}

const ZOOM: Record<ShotKind, string> = {
  garment: "52 22 96 96",
  cake: "50 44 100 100",
  course: "46 26 108 108",
};

export function ProductShot({
  hex,
  kind = "garment",
  shot = 0,
  className = "",
}: {
  hex: string;
  kind?: ShotKind;
  shot?: number;
  className?: string;
}) {
  const n = parseInt(hex.slice(1), 16);
  const lum =
    (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) /
    255;
  // a pale subject needs a darker backdrop to stay visible
  const bg = lum > 0.75 ? "#DAD4C7" : "#F3F1EC";
  const dark = shade(hex, -0.22);
  const pale = shade(hex, 0.18);

  // "meet" letterboxes onto the same backdrop, so a non-square frame
  // still shows the whole subject
  const body = (() => {
    switch (shot) {
      case 1: // closer crop
        return (
          <svg viewBox={ZOOM[kind]} preserveAspectRatio="xMidYMid meet" className="w-full h-full">
            <rect x="0" y="0" width="200" height="200" fill={bg} />
            <Subject kind={kind} hex={hex} dark={dark} />
          </svg>
        );
      case 2: // texture / detail — full bleed, so this one crops
        return (
          <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
            <rect width="200" height="200" fill={hex} />
            <g stroke={pale} strokeWidth="1.2" opacity="0.55">
              {Array.from({ length: 14 }, (_, i) => (
                <path key={i} d={`M${-40 + i * 20} 200 L${60 + i * 20} 0`} />
              ))}
            </g>
            <g fill={dark} opacity="0.5">
              {Array.from({ length: 25 }, (_, i) => (
                <circle key={i} cx={20 + (i % 5) * 40} cy={20 + Math.floor(i / 5) * 40} r="3.4" />
              ))}
            </g>
          </svg>
        );
      case 3: // flat lay / stacked
        return (
          <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
            <rect width="200" height="200" fill={bg} />
            <rect x="34" y="46" width="132" height="34" rx="5" fill={pale} />
            <rect x="30" y="80" width="140" height="36" rx="5" fill={hex} />
            <rect x="36" y="116" width="128" height="36" rx="5" fill={dark} />
            <path d="M100 46v106" stroke={bg} strokeWidth="1.6" opacity="0.35" />
          </svg>
        );
      case 4: // alternate view
        return (
          <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
            <rect width="200" height="200" fill={bg} />
            <Alternate kind={kind} hex={hex} dark={dark} />
          </svg>
        );
      default: // hero
        return (
          <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet" className="w-full h-full">
            <rect width="200" height="200" fill={bg} />
            <Subject kind={kind} hex={hex} dark={dark} />
          </svg>
        );
    }
  })();

  return (
    <div className={`overflow-hidden ${className}`} style={{ background: bg }}>
      {body}
    </div>
  );
}

/* ── Android status bar ───────────────────────────────────────────── */

export function StatusBar() {
  return (
    <div
      className="h-[26px] shrink-0 flex items-center justify-between px-3 text-white text-[12px]"
      style={{ background: C.statusBar }}
    >
      <span className="font-medium tracking-tight">10:07</span>
      <div className="flex items-center gap-[5px]">
        <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor" aria-hidden>
          <path d="M0 8h3v3H0zM4 5.5h3V11H4zM8 3h3v8H8zM12 0h3v11h-3z" />
        </svg>
        <svg width="15" height="11" viewBox="0 0 16 12" fill="currentColor" aria-hidden>
          <path d="M8 12l8-10.2A12.6 12.6 0 008 0a12.6 12.6 0 00-8 1.8z" />
        </svg>
        <svg width="9" height="13" viewBox="0 0 10 14" fill="currentColor" aria-hidden>
          <path d="M3.4 0h3.2v1.2H8a1 1 0 011 1V13a1 1 0 01-1 1H2a1 1 0 01-1-1V2.2a1 1 0 011-1h1.4z" />
        </svg>
      </div>
    </div>
  );
}

/* ── Small shared bits ────────────────────────────────────────────── */

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="px-4 pt-3 pb-2 text-[12.5px] font-medium tracking-[0.6px] uppercase"
      style={{ color: C.teal }}
    >
      {children}
    </div>
  );
}

const TONES = {
  grey: { bg: "#EDEFF1", fg: C.sub, bd: "#E1E4E6" },
  green: { bg: "#E7F7EC", fg: "#1B7F3B", bd: "#CDEBD6" },
  red: { bg: "#FBEAE8", fg: C.unpaid, bd: "#F3D5D1" },
  amber: { bg: "#FCF2E0", fg: "#96690A", bd: "#F2E2C4" },
  blue: { bg: "#EAF1FB", fg: "#2B5FA8", bd: "#D6E3F5" },
} as const;

export function Chip({
  children,
  tone = "grey",
}: {
  children: React.ReactNode;
  tone?: keyof typeof TONES;
}) {
  const t = TONES[tone];
  return (
    <span
      className="inline-flex items-center rounded-[4px] px-[7px] py-[2px] text-[11.5px] font-medium border"
      style={{ background: t.bg, color: t.fg, borderColor: t.bd }}
    >
      {children}
    </span>
  );
}

export function LabelChip({ label, mini }: { label: Label; mini?: boolean }) {
  return (
    <span
      className={
        mini
          ? "text-[10.5px] leading-[14px] px-[5px] py-[1px] rounded-[3px] font-medium whitespace-nowrap"
          : "text-[12.5px] px-[8px] py-[3px] rounded-[4px] font-medium whitespace-nowrap"
      }
      style={{ background: `${label.colour}1F`, color: shade(label.colour, -0.25) }}
    >
      {label.text}
    </span>
  );
}

export function Toast({ text }: { text: string }) {
  return (
    <div className="absolute inset-x-0 bottom-[76px] flex justify-center z-40 pointer-events-none px-6">
      <div className="max-w-[320px] rounded-[24px] bg-[#31353B] text-white text-[13.5px] px-4 py-[10px] shadow-lg text-center">
        {text}
      </div>
    </div>
  );
}

/** Wraps every case-insensitive occurrence of `q` in bold green. */
export function Highlight({ text, q }: { text: string; q: string }) {
  if (!q.trim()) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className="font-semibold" style={{ color: C.ink }}>
        {text.slice(i, i + q.length)}
      </span>
      <Highlight text={text.slice(i + q.length)} q={q} />
    </>
  );
}
