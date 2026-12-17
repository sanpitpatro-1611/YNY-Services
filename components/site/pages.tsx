import type { ReactNode } from 'react'
import type { Origin } from '@/lib/motion'
import { ContactPage } from './contact-page'
import { HomePage } from './home-page'
import { ResultsPage } from './results-page'
import { ServicesPage } from './services-page'

export type PageCtx = {
  navigate: (id: string, origin: Origin) => void
}

export type PageDef = {
  id: string
  label: string
  yoneySummary: string
  render: (ctx: PageCtx) => ReactNode
}

/**
 * Add a page by appending an entry here. The navbar, the portal transition and
 * YoNeY's summaries all read from this array, so nothing else needs to change.
 */
export const PAGES: PageDef[] = [
  {
    id: 'home',
    label: 'Home',
    yoneySummary:
      "* Home base. We turn Zomato & Swiggy aggregator chaos into real bank profit for restaurants.",
    render: ({ navigate }) => <HomePage onAudit={(origin) => navigate('contact', origin)} />,
  },
  {
    id: 'services',
    label: 'Services',
    yoneySummary:
      '* Four ways we grow your margin: menu engineering, aggregator ads, payout audits and multi-outlet scale. Hover a card to see what you get.',
    render: () => <ServicesPage />,
  },
  {
    id: 'results',
    label: 'Results',
    yoneySummary:
      '* Receipts, not promises: +34% net payout, -18% ad burn and a 4.8 star rating lift.',
    render: () => <ResultsPage />,
  },
  {
    id: 'contact',
    label: 'Contact',
    yoneySummary:
      "* Ready? Drop your brand, city and monthly orders and we'll audit where your aggregator payouts leak.",
    render: () => <ContactPage />,
  },
]
