'use client'

import { useId, useState, type FormEvent } from 'react'
import { useYoney } from '@/components/yoney-context'
import { CtaButton, Eyebrow, Section } from './bits'
import { Reveal } from './reveal'

const fieldClass =
  'w-full rounded-xl border border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder:text-white/30 transition-[border-color,background-color,box-shadow] duration-500 ease-butter hover:border-white/30 focus:border-[#A855F7] focus:bg-white/[0.06] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#A855F7]/20'

const labelClass = 'text-sm font-medium text-white/70'

export function ContactPage() {
  const { triggerYoNeY } = useYoney()
  const baseId = useId()
  const [submittedBrand, setSubmittedBrand] = useState<string | null>(null)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const brand = String(data.get('brand') ?? '').trim()
    setSubmittedBrand(brand)
    triggerYoNeY(`* Audit request received for ${brand}. Let's find where your payouts leak.`, 'laugh')
  }

  return (
    <Section id="contact">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 lg:py-24">
        <Reveal className="flex flex-col items-start gap-6">
          <Eyebrow>Restaurant payout audit</Eyebrow>
          <h1 className="font-sans text-[clamp(2.5rem,6vw,5rem)] leading-[0.95] font-black tracking-[-0.04em] text-balance text-white">
            Find where your payouts leak.
          </h1>
          <p className="max-w-md text-base leading-relaxed text-white/60">
            Three details are enough to start. We come back with a line-by-line read of what the aggregators keep.
          </p>
        </Reveal>

        <Reveal delay={150}>
          {submittedBrand !== null ? (
            <div
              role="status"
              className="yny-fade-up flex flex-col justify-center gap-4 self-start rounded-3xl border border-[#A855F7]/50 bg-[#3B0764]/30 p-8"
            >
              <p className="text-sm font-medium text-[#C084FC]">Request received</p>
              <p className="font-sans text-3xl font-black tracking-tight text-white">{submittedBrand}</p>
              <button
                type="button"
                onClick={() => setSubmittedBrand(null)}
                className="self-start text-sm text-[#C084FC] underline underline-offset-4 transition-colors duration-500 ease-butter hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              >
                Submit another outlet
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="glass flex flex-col gap-6 rounded-3xl p-6 md:p-8">
              <div className="flex flex-col gap-2">
                <label htmlFor={`${baseId}-brand`} className={labelClass}>
                  Brand name
                </label>
                <input id={`${baseId}-brand`} name="brand" required autoComplete="organization" placeholder="Spice Route Kitchens" className={fieldClass} />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor={`${baseId}-city`} className={labelClass}>
                  City
                </label>
                <input id={`${baseId}-city`} name="city" required autoComplete="address-level2" placeholder="Bengaluru" className={fieldClass} />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor={`${baseId}-orders`} className={labelClass}>
                  Monthly orders
                </label>
                <input id={`${baseId}-orders`} name="orders" type="number" inputMode="numeric" min={1} required placeholder="2400" className={fieldClass} />
              </div>
              <div className="mt-2">
                <CtaButton type="submit">Run my audit</CtaButton>
              </div>
            </form>
          )}
        </Reveal>
      </div>
    </Section>
  )
}
