// Match benefit-hero.module.css's approved general “Why TM?” hero.
export const DEFAULT_HERO_OVERLAY = 32;
export const MAX_HERO_OVERLAY = 85;

export function articleHeroOverlay(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value)
    && value >= DEFAULT_HERO_OVERLAY && value <= MAX_HERO_OVERLAY
    ? value : DEFAULT_HERO_OVERLAY;
}
