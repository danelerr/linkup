import type { CSSProperties } from "react";
import type { KindKey } from "@/lib/kinds";

// "¡Gana!" sits on a 14-point starburst.
const starburst = Array.from({ length: 28 }, (_, index) => {
  const radius = index % 2 ? 45 : 56;
  const angle = ((-90 + (index * 360) / 28) * Math.PI) / 180;
  return `${(60 + radius * Math.cos(angle)).toFixed(1)},${(60 + radius * Math.sin(angle)).toFixed(1)}`;
}).join(" ");

const cut = {
  stroke: "#fff",
  strokeLinejoin: "round",
  paintOrder: "stroke",
} as const;

/**
 * The sticker for each kind of opportunity (docs/marca.md): flat art with a
 * white die-cut edge, drawn once per page and reused with <Sticker>.
 */
export function StickerDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <symbol id="st-beca" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="57" fill="#fff" />
          <circle cx="60" cy="60" r="50" fill="#ffd23f" />
          <path d="M60 32 99 50 60 68 21 50Z" fill="#0f3151" />
          <path d="M37 58v14c0 10 46 10 46 0V58L60 68Z" fill="#0f3151" />
          <path
            d="M60 50 89 60v15"
            fill="none"
            stroke="#c23b22"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <circle cx="89" cy="79" r="5.5" fill="#c23b22" />
        </symbol>
        <symbol id="st-inter" viewBox="0 0 120 120">
          <rect x="5" y="5" width="110" height="110" rx="28" fill="#fff" />
          <rect x="12" y="12" width="96" height="96" rx="22" fill="#1d58b5" />
          <path
            d="M24 92c10-2 20-8 30-20"
            fill="none"
            stroke="#cdeee9"
            strokeWidth="4"
            strokeDasharray="1 8"
            strokeLinecap="round"
          />
          <path d="M96 28 24 56l34 10Z" fill="#fff" />
          <path d="M96 28 58 66l12 24Z" fill="#cdeee9" />
          <path d="M58 66l4 16 8 8Z" fill="#9fd3cc" />
        </symbol>
        <symbol id="st-volun" viewBox="0 0 120 120">
          <path
            d="M60 104C20 78 9 56 18 38c9-17 32-18 42 0 10-18 33-17 42 0 9 18-2 40-42 66Z"
            fill="#1b7342"
            strokeWidth="10"
            {...cut}
          />
          <path
            d="M32 44c2-7 8-11 15-10"
            fill="none"
            stroke="#fff"
            strokeWidth="6"
            strokeLinecap="round"
            opacity=".55"
          />
          <path
            d="M96 10l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z"
            fill="#ffd23f"
            strokeWidth="5"
            {...cut}
          />
        </symbol>
        <symbol id="st-conc" viewBox="0 0 120 120">
          <polygon points={starburst} fill="#ad2860" strokeWidth="8" {...cut} />
          <text
            x="60"
            y="70"
            textAnchor="middle"
            transform="rotate(-10 60 60)"
            fill="#fff"
            fontWeight="800"
            fontSize="28"
            letterSpacing="-.5"
            style={{ fontFamily: "var(--font-bricolage), sans-serif" }}
          >
            ¡Gana!
          </text>
        </symbol>
        <symbol id="st-curso" viewBox="0 0 120 120">
          <g transform="rotate(-38 60 60)">
            <path
              d="M20 38h66l30 22-30 22H20a12 12 0 0 1-12-12V50a12 12 0 0 1 12-12Z"
              fill="#fff"
            />
            <rect x="14" y="44" width="16" height="32" rx="6" fill="#f29bb8" />
            <rect x="29" y="44" width="10" height="32" fill="#9fb0c0" />
            <rect x="39" y="44" width="47" height="32" fill="#5636c0" />
            <rect x="39" y="55" width="47" height="10" fill="#6e52dc" />
            <path d="M86 44 108 60 86 76Z" fill="#f1c79a" />
            <path d="M100 54.2 108 60 100 65.8Z" fill="#0f3151" />
          </g>
        </symbol>
        <symbol id="st-lider" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="57" fill="#fff" />
          <circle cx="60" cy="60" r="50" fill="#cdeee9" />
          <path d="M35 51 75 33v54L35 69Z" fill="#e5702f" />
          <rect x="72" y="30" width="9" height="60" rx="4.5" fill="#ad4a16" />
          <rect x="25" y="49" width="13" height="22" rx="5" fill="#0f3151" />
          <path d="M42 69l3 16h9l-3-18Z" fill="#0f3151" />
          <path
            d="M89 47q7 13 0 26M97 40q12 20 0 40"
            fill="none"
            stroke="#0f3151"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
        </symbol>
        <symbol id="st-pas" viewBox="0 0 120 120">
          <rect x="6" y="14" width="108" height="92" rx="24" fill="#fff" />
          <rect x="13" y="21" width="94" height="78" rx="18" fill="#0b6b74" />
          <path
            d="M48 42v-6a6 6 0 0 1 6-6h12a6 6 0 0 1 6 6v6"
            fill="none"
            stroke="#ffd23f"
            strokeWidth="6"
          />
          <rect x="30" y="41" width="60" height="44" rx="8" fill="#ffd23f" />
          <rect x="30" y="57" width="60" height="6" fill="#e0b21f" />
          <rect x="54" y="53" width="12" height="14" rx="3" fill="#0f3151" />
        </symbol>
        <symbol id="st-emp" viewBox="0 0 120 120">
          <rect x="6" y="18" width="108" height="86" rx="20" fill="#fff" />
          <rect x="21" y="27" width="78" height="52" rx="7" fill="#0f3151" />
          <text
            x="60"
            y="61"
            textAnchor="middle"
            fill="#cdeee9"
            fontWeight="900"
            fontSize="22"
            style={{ fontFamily: "var(--font-lato), sans-serif" }}
          >
            {"</>"}
          </text>
          <rect x="13" y="82" width="94" height="12" rx="5" fill="#46596d" />
        </symbol>
        {/* Para ti: what is saved, sent, watched, and who you are. */}
        <symbol id="st-saved" viewBox="0 0 120 120">
          <rect x="8" y="8" width="104" height="104" rx="26" fill="#fff" />
          <rect x="15" y="15" width="90" height="90" rx="20" fill="#ffd23f" />
          <path
            d="M44 30h32a4 4 0 0 1 4 4v56L60 76 40 90V34a4 4 0 0 1 4-4Z"
            fill="#0f3151"
          />
          <path
            d="M60 42l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8.1L60 60.4l-7.2 3.9 1.4-8.1-5.9-5.7 8.1-1.1Z"
            fill="#ffd23f"
          />
        </symbol>
        <symbol id="st-sent" viewBox="0 0 120 120">
          <rect x="5" y="20" width="110" height="80" rx="16" fill="#fff" />
          <rect x="12" y="27" width="96" height="66" rx="10" fill="#cdeee9" />
          <path
            d="M14 31l46 34 46-34"
            fill="none"
            stroke="#0f3151"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="94" cy="84" r="19" fill="#1b7342" strokeWidth="6" {...cut} />
          <path
            d="M85 84l6.5 6.5L103 78"
            fill="none"
            stroke="#fff"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </symbol>
        <symbol id="st-bell" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="57" fill="#fff" />
          <circle cx="60" cy="60" r="50" fill="#0f3151" />
          <path
            d="M60 29c-12 0-20 9-20 22v13l-8 12h56l-8-12V51c0-13-8-22-20-22Z"
            fill="#ffd23f"
          />
          <path d="M51 82a9 9 0 0 0 18 0Z" fill="#ffd23f" />
          <circle cx="84" cy="38" r="9" fill="#c23b22" strokeWidth="4" {...cut} />
        </symbol>
        <symbol id="st-id" viewBox="0 0 120 120">
          <rect x="6" y="18" width="108" height="84" rx="18" fill="#fff" />
          <rect x="13" y="25" width="94" height="70" rx="12" fill="#e5702f" />
          <circle cx="42" cy="52" r="11" fill="#fff" />
          <path d="M24 82c2-12 9-17 18-17s16 5 18 17Z" fill="#fff" />
          <rect x="68" y="44" width="30" height="7" rx="3.5" fill="#0f3151" />
          <rect x="68" y="58" width="22" height="7" rx="3.5" fill="#0f3151" opacity=".55" />
          <rect x="68" y="72" width="26" height="7" rx="3.5" fill="#0f3151" opacity=".55" />
        </symbol>
      </defs>
    </svg>
  );
}

/** Stickers that are not a kind of opportunity (Para ti). */
export type ExtraSticker = "saved" | "sent" | "bell" | "id";

export function Sticker({
  kind,
  className,
  style,
}: {
  kind: KindKey | ExtraSticker;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg className={className} style={style} aria-hidden="true">
      <use href={`#st-${kind}`} />
    </svg>
  );
}
