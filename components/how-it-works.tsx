import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { containerClass } from "@/components/ui/layout";
import { cx } from "@/lib/cx";

// D-035: LinkUp is the door to what is open for young people, and the place
// where what they achieve keeps counting for the next step.
const steps = [
  {
    title: "Encuentra",
    text: "Escribe tu edad, tu ciudad y lo que buscas. Te mostramos lo que está abierto, primero lo que cierra antes.",
  },
  {
    title: "Postula",
    text: "En el sitio oficial o dentro de LinkUp. Guarda lo que te interesa y crea alertas para no perderte nada.",
  },
  {
    title: "Sigue tu camino",
    text: "Registra cómo avanza cada postulación en Para ti, hasta el resultado. Así sabes qué te funcionó para el siguiente paso.",
  },
];

// The holes of a ring binder, showing the navy desk through the page.
const holes: CSSProperties = {
  backgroundImage:
    "radial-gradient(circle, var(--color-navy) 0 6px, transparent 6.5px)",
  backgroundSize: "14px 34px",
};

/**
 * The three steps of LinkUp, written on a notebook page lying on a navy
 * desk (docs/marca.md), not as three boxes.
 */
export function HowItWorks({
  title = "Cómo funciona",
  action,
  className,
}: {
  title?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cx("bg-navy py-16 text-white sm:py-24", className)}
      aria-labelledby="como-funciona"
    >
      <div
        className={cx(
          containerClass,
          "grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,580px)] lg:gap-20",
        )}
      >
        <div>
          <h2
            id="como-funciona"
            className="text-[2.25rem] leading-[1.05] font-bold tracking-[-0.025em] sm:text-[3.25rem]"
          >
            {title}
          </h2>
          <p className="mt-5 max-w-[30ch] text-lg leading-8 text-white/80 sm:text-xl">
            Desde que encuentras una oportunidad hasta que sabes cómo te fue.
          </p>
          {action && <div className="mt-8">{action}</div>}
        </div>
        <div
          className="taped grid-paper relative rounded-panel bg-paper py-9 pr-6 pl-[62px] text-ink shadow-[0_22px_30px_-18px_rgb(0_0_0/0.55)] sm:rotate-[1.2deg] sm:pr-9 sm:pl-[78px]"
          style={{ "--tape-x": "68%", "--tape-r": "3deg" } as CSSProperties}
        >
          <span
            className="absolute inset-y-7 left-[16px] w-[14px] sm:left-[22px]"
            style={holes}
            aria-hidden="true"
          />
          {/* The red margin line of a school notebook. */}
          <span
            className="absolute inset-y-0 left-[44px] w-0.5 bg-hot/35 sm:left-[56px]"
            aria-hidden="true"
          />
          <ol className="grid gap-7">
            {steps.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[48px_1fr] gap-x-4">
                <span
                  className="hand relative grid size-12 place-items-center text-[26px]"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 48 48"
                    className="absolute inset-0 text-teal"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    style={{ rotate: `${index * 70}deg` }}
                  >
                    <path d="M25 5C14 4 5 12 5 24c0 12 9 20 20 19 11-1 19-9 18-21C42 11 33 3 21 6" />
                  </svg>
                  {index + 1}
                </span>
                <div>
                  <h3 className="hand text-[27px] leading-tight">{step.title}</h3>
                  <p className="mt-1.5 text-base leading-7 text-body">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/** Sun pill for an action on the navy field. */
export function HowItWorksLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 items-center rounded-full bg-sun px-6 font-bold text-ink transition-transform hover:-rotate-2 motion-reduce:hover:rotate-0"
    >
      {children}
    </Link>
  );
}
