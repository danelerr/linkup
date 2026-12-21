import type { CSSProperties } from "react";
import { Sticker } from "@/components/stickers";
import { cx } from "@/lib/cx";
import type { KindKey } from "@/lib/kinds";

// The same arrangement as the home page's deck, without interaction.
const pieces: { kind: KindKey; x: number; y: number; r: number }[] = [
  { kind: "pas", x: 16, y: 9, r: -8 },
  { kind: "inter", x: 13, y: 36, r: -12 },
  { kind: "curso", x: 2, y: 66, r: 6 },
  { kind: "lider", x: 45, y: 52, r: 7 },
  { kind: "beca", x: 76, y: 41, r: 9 },
  { kind: "volun", x: 33, y: 87, r: -7 },
  { kind: "conc", x: 84, y: 77, r: -9 },
];

/** The logo's U↑ covered in stickers, as decoration (needs <StickerDefs>). */
export function BrandDeck({ className }: { className?: string }) {
  return (
    <div
      className={cx("relative aspect-[330/500] w-full", className)}
      aria-hidden="true"
    >
      <svg className="absolute inset-0 size-full" viewBox="400 240 330 500">
        <path
          fill="none"
          stroke="var(--color-teal)"
          strokeWidth={68}
          d="M444 400V565a93 93 0 0 0 186 0V333"
        />
        <path fill="var(--color-teal)" d="M630 252l72 86H558z" />
      </svg>
      {pieces.map((piece) => (
        <Sticker
          key={piece.kind}
          kind={piece.kind}
          className="absolute aspect-square h-auto w-[28%] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_3px_0_rgb(15_49_81/0.16)]"
          style={
            {
              left: `${piece.x}%`,
              top: `${piece.y}%`,
              rotate: `${piece.r}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
