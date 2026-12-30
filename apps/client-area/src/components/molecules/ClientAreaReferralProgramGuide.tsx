import { ArrowDown, ArrowRight } from "lucide-react";
import { Fragment } from "react";

import type { ReferralCircleCopy } from "@/lib/client-area-referral-circle.shared";

const CARD = "rounded-3xl border border-white/5 bg-zinc-900/80 p-5 sm:p-7";

/** Illustrative rate only: the real commission rate has not been decided. */
const SIMULATION_USD_PER_LOT = 100;

export function ClientAreaReferralProgramGuide({
  copy,
}: {
  copy: ReferralCircleCopy;
}) {
  const { guide } = copy;
  const { simulation } = guide;
  const total = SIMULATION_USD_PER_LOT * simulation.rows.length;

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <section className={CARD}>
          <h2 className="text-lg font-bold text-white">{guide.title}</h2>

          <ol className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-stretch">
            {guide.steps.map((step, index) => (
              <Fragment key={step.name}>
                {index > 0 ? (
                  <li aria-hidden="true" className="self-center text-yellow-400">
                    <ArrowDown className="h-5 w-5 lg:hidden" />
                    <ArrowRight className="hidden h-5 w-5 lg:block" />
                  </li>
                ) : null}
                <li className="flex-1 rounded-2xl border border-white/10 bg-zinc-800/50 p-4">
                  <p className="flex items-baseline gap-2">
                    <span className="text-xs font-bold text-yellow-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-bold text-white">{step.name}</span>
                  </p>
                  <p className="mt-2 text-xs font-semibold text-zinc-400">
                    {step.tag}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-white">
                    {step.text}
                  </p>
                </li>
              </Fragment>
            ))}
          </ol>

          <div className="mt-4 rounded-xl border border-yellow-500/30 bg-yellow-500/10 px-4 py-3">
            <p className="text-sm font-bold text-yellow-400">{guide.noteTitle}</p>
            <p className="mt-1 text-sm text-white">{guide.note}</p>
          </div>
        </section>

        <section className={CARD}>
          <h2 className="text-lg font-bold text-white">{simulation.title}</h2>
          <p className="mt-4 text-white">
            <span className="text-3xl font-bold text-yellow-400">
              USD {SIMULATION_USD_PER_LOT}
            </span>{" "}
            <span className="text-sm font-semibold">{simulation.unit}</span>
          </p>

          <dl className="mt-4 rounded-2xl border border-white/10 bg-zinc-800/50 px-4 py-3 text-sm">
            {simulation.rows.map((row) => (
              <div className="flex justify-between gap-4 py-1" key={row}>
                <dt className="text-zinc-400">{row}</dt>
                <dd className="font-bold text-white">
                  USD {SIMULATION_USD_PER_LOT}
                </dd>
              </div>
            ))}
            <div className="mt-2 flex justify-between gap-4 border-t border-white/10 pt-3 font-bold">
              <dt className="text-white">{simulation.total}</dt>
              <dd className="text-yellow-400">USD {total}</dd>
            </div>
          </dl>

          <p className="mt-3 text-xs leading-relaxed text-zinc-400">
            {simulation.disclaimer}
          </p>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {guide.questions.map((item) => (
          <section className={CARD} key={item.question}>
            <h3 className="font-bold text-white">{item.question}</h3>
            <p className="mt-2 text-sm text-zinc-400">{item.answer}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
