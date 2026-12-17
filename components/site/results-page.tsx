import { Eyebrow, Section } from './bits'
import { Counter, Reveal } from './reveal'

const METRICS = [
  {
    to: 34,
    prefix: '+',
    suffix: '%',
    label: 'Net payout',
    detail: 'More money landing in the bank after commissions and penalties.',
    method: 'Net payout per outlet, 90 days after our changes against the 90 days before.',
  },
  {
    to: 18,
    prefix: '-',
    suffix: '%',
    label: 'Ad burn',
    detail: 'Less aggregator ad spend wasted on orders that never paid back.',
    method: 'Ad spend as a share of ad-attributed sales, compared on matching weeks.',
  },
  {
    to: 4.8,
    decimals: 1,
    suffix: '\u2605',
    label: 'Rating lift',
    detail: 'Average storefront rating after menu and fulfilment fixes.',
    method: 'Mean platform rating across active outlets at the end of the engagement.',
  },
]

export function ResultsPage() {
  return (
    <Section id="results">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:py-24">
        <Reveal>
          <Eyebrow>Results, with the receipts</Eyebrow>
          <h1 className="mt-6 max-w-3xl font-sans text-[clamp(2.5rem,6vw,5rem)] leading-[0.95] font-black tracking-[-0.04em] text-balance text-white">
            Receipts, not promises.
          </h1>
        </Reveal>

        <dl className="mt-14 grid gap-4 md:grid-cols-3">
          {METRICS.map((m, i) => (
            <Reveal key={m.label} delay={i * 130}>
              <div
                tabIndex={0}
                className="group relative min-h-[360px] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-full bg-white transition-transform duration-[900ms] ease-butter group-hover:translate-y-0 group-focus-visible:translate-y-0"
                />
                <div className="relative flex h-full min-h-[360px] flex-col justify-between p-6 md:p-8">
                  <dt className="text-sm font-medium text-[#C084FC] transition-colors duration-700 ease-butter group-hover:text-[#7E22CE] group-focus-visible:text-[#7E22CE]">
                    {m.label}
                  </dt>
                  <dd className="m-0">
                    <p className="font-sans text-[clamp(4.5rem,9vw,7.5rem)] leading-none font-black tracking-[-0.06em] text-white tabular-nums transition-colors duration-700 ease-butter group-hover:text-[#050507] group-focus-visible:text-[#050507]">
                      <Counter to={m.to} prefix={m.prefix} suffix={m.suffix} decimals={m.decimals} />
                    </p>
                    <p className="mt-4 max-w-[28ch] text-sm leading-relaxed text-white/60 transition-colors duration-700 ease-butter group-hover:text-[#050507]/70 group-focus-visible:text-[#050507]/70">
                      {m.detail}
                    </p>
                    <div className="grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-700 ease-butter group-hover:grid-rows-[1fr] group-hover:opacity-100 group-focus-visible:grid-rows-[1fr] group-focus-visible:opacity-100">
                      <p className="overflow-hidden pt-4 text-xs leading-relaxed text-[#581C87]">
                        How it is counted: {m.method}
                      </p>
                    </div>
                  </dd>
                </div>
              </div>
            </Reveal>
          ))}
        </dl>
      </div>
    </Section>
  )
}
