/**
 * Backdrop slots. Every section on the site has an id below.
 * To add an image or a morphism layer to a section, edit only its entry here.
 *
 *   image      path inside /public, e.g. '/backdrops/hero.jpg'
 *   imageOpacity / imageBlur (px) / parallax (px of scroll drift)
 *   tint       colour laid over the image so text stays readable
 *   tintOpacity 0 - 1
 *   effects    any of: 'aurora' (slow drifting colour fields), 'glass' (frosted veil),
 *              'grain' (film noise), 'vignette' (edges fade to the page colour)
 *
 * Example:
 *   'home-hero': { image: '/backdrops/hero.jpg', imageOpacity: 0.5, parallax: 60, effects: ['glass', 'grain'] },
 *
 * For frosted cards on top of a backdrop, add the `glass` class to any element.
 */

export type BackdropEffect = 'aurora' | 'glass' | 'grain' | 'vignette'

export type BackdropConfig = {
  image?: string
  imageOpacity?: number
  imageBlur?: number
  parallax?: number
  tint?: string
  tintOpacity?: number
  effects?: BackdropEffect[]
}

export const BACKDROPS = {
  'home-hero': { effects: ['aurora', 'grain'] },
  'home-sources': {},
  'home-stats': {},
  'home-system': {},
  'home-equation': {},
  'home-growth': {},
  'home-loop': {},
  'home-cta': { effects: ['aurora', 'grain'] },
  services: { effects: ['aurora'] },
  results: {},
  contact: { effects: ['aurora'] },
} satisfies Record<string, BackdropConfig>

export type SectionId = keyof typeof BACKDROPS
