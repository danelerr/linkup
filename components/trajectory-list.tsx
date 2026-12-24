import { ArrowUpRight, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Sticker } from "@/components/stickers";
import { proofLabel, type TrajectoryItem } from "@/lib/achievement-types";
import { kindOf } from "@/lib/kinds";
import { isSafeHttpUrl } from "@/lib/validation";

type Item = Omit<TrajectoryItem, "id" | "manual"> & { id?: string };

/** What someone achieved, each with its sticker and who confirms it. */
export function TrajectoryList({
  items,
  action,
}: {
  items: Item[];
  action?: (item: Item) => ReactNode;
}) {
  return (
    <ul className="divide-y divide-line">
      {items.map((item, index) => {
        const proof = proofLabel(item);
        return (
          <li
            className="flex items-start gap-4 py-4 first:pt-0 last:pb-0"
            key={item.id ?? index}
          >
            <Sticker
              kind={item.type === "Proyecto" ? "id" : kindOf(item.type).key}
              className="size-12 shrink-0 -rotate-6 drop-shadow-[0_2px_0_rgb(15_49_81/0.16)]"
            />
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg leading-snug font-bold tracking-[-0.01em] break-words text-ink">
                {item.title}
              </p>
              <p className="mt-0.5 text-[15px] leading-6 text-body">
                {[
                  item.type === "Proyecto" ? "Proyecto" : kindOf(item.type).name,
                  item.place,
                  item.year,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
              {proof && (
                <p className="mt-1 flex items-start gap-1.5 text-sm font-bold text-success">
                  <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {proof}
                </p>
              )}
              {item.url && isSafeHttpUrl(item.url) && (
                <a
                  className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-action hover:underline"
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  Ver enlace
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">(se abre en otra pestaña)</span>
                </a>
              )}
            </div>
            {action?.(item)}
          </li>
        );
      })}
    </ul>
  );
}
