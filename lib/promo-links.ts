import {
  exclusiveOffersEnabled,
  EXCLUSIVE_OFFER_ICONS,
  getDefaultExclusiveOffers,
  type ExclusiveOffer,
  type ExclusiveOfferIcon,
  offers,
} from "@/config/offers.config"
import { brand } from "@/config/brand.config"

export const DEFAULT_SCALE_TRAINING_URL = "https://www.jvzoo.com/c/86517/415009"

export const DEFAULT_EXTERNAL_TRAINING_TITLE =
  "Wake Up With An Extra $1,000–$5,000 In Your Bank Account Tomorrow"
export const DEFAULT_EXTERNAL_TRAINING_CTA = "Watch The Free Training >>"
export const DEFAULT_SCALE_TRAINING_TITLE = `Scale Your ${brand.productName} To $1,000+ Per Day`
export const DEFAULT_SCALE_TRAINING_CTA = "Click Here To Access Training >>"
export const DEFAULT_VIDEO_WITHDRAW_CTA = "Withdraw Now"

export const HIDEABLE_PROMO_ITEM_IDS = [
  "banner-training",
  "banner-video-withdraw",
  "banner-scale",
] as const

export interface PromoLinksSettings {
  exclusiveOffersEnabled: boolean
  exclusiveOffers: ExclusiveOffer[]
  hiddenItems: string[]
  externalTrainingUrl: string
  externalTrainingTitle: string
  externalTrainingCtaLabel: string
  videoWithdrawUrl: string
  videoWithdrawCtaLabel: string
  scaleTrainingUrl: string
  scaleTrainingTitle: string
  scaleTrainingCtaLabel: string
}

export function getDefaultPromoLinks(): PromoLinksSettings {
  return {
    exclusiveOffersEnabled,
    exclusiveOffers: getDefaultExclusiveOffers(),
    hiddenItems: [],
    externalTrainingUrl: offers.exclusiveOffer2,
    externalTrainingTitle: DEFAULT_EXTERNAL_TRAINING_TITLE,
    externalTrainingCtaLabel: DEFAULT_EXTERNAL_TRAINING_CTA,
    videoWithdrawUrl: offers.videoWithdrawUrl,
    videoWithdrawCtaLabel: DEFAULT_VIDEO_WITHDRAW_CTA,
    scaleTrainingUrl: DEFAULT_SCALE_TRAINING_URL,
    scaleTrainingTitle: DEFAULT_SCALE_TRAINING_TITLE,
    scaleTrainingCtaLabel: DEFAULT_SCALE_TRAINING_CTA,
  }
}

export function isPromoItemVisible(settings: PromoLinksSettings, id: string): boolean {
  return !settings.hiddenItems.includes(id)
}

export function getVisibleExclusiveOffers(settings: PromoLinksSettings): ExclusiveOffer[] {
  if (!settings.exclusiveOffersEnabled) return []
  return settings.exclusiveOffers.filter(
    (o) => o.enabled !== false && o.title.trim() && o.href.trim(),
  )
}

const HTTPS_URL_PATTERN = /^https:\/\/.+/i

export function isValidPromoUrl(url: string): boolean {
  const trimmed = url.trim()
  if (!trimmed) return false
  if (!HTTPS_URL_PATTERN.test(trimmed)) return false
  try {
    new URL(trimmed)
    return true
  } catch {
    return false
  }
}

function readText(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback
  const trimmed = value.trim()
  return trimmed || fallback
}

function isExclusiveOfferIcon(value: unknown): value is ExclusiveOfferIcon {
  return value === "UserPlus" || value === "Play" || value === "Wallet"
}

function normalizeOffer(raw: unknown, index: number, fallback: ExclusiveOffer): ExclusiveOffer {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {}
  const ctaRaw =
    typeof o.cta === "string" ? o.cta.trim() : typeof o.subtitle === "string" ? o.subtitle.trim() : ""
  return {
    title: typeof o.title === "string" ? o.title : fallback.title,
    href: typeof o.href === "string" ? o.href : fallback.href,
    cta: ctaRaw || fallback.cta,
    icon: isExclusiveOfferIcon(o.icon) ? o.icon : (EXCLUSIVE_OFFER_ICONS[index] ?? fallback.icon),
    enabled: o.enabled !== false,
  }
}

export interface PromoLinksRow {
  id: number
  exclusive_offers_enabled: boolean
  exclusive_offers: ExclusiveOffer[]
  hidden_items?: string[] | null
  external_training_url: string
  external_training_title?: string | null
  external_training_cta_label?: string | null
  video_withdraw_url: string
  video_withdraw_cta_label?: string | null
  scale_training_url: string
  scale_training_title?: string | null
  scale_training_cta_label?: string | null
  updated_at?: string
}

export function rowToPromoLinks(row: PromoLinksRow | null | undefined): PromoLinksSettings {
  const defaults = getDefaultPromoLinks()
  if (!row) return defaults

  const rawList = Array.isArray(row.exclusive_offers) ? row.exclusive_offers : null
  const offersList = rawList
    ? rawList.map((item, index) => normalizeOffer(item, index, defaults.exclusiveOffers[index] ?? defaults.exclusiveOffers[0]))
    : defaults.exclusiveOffers

  return {
    exclusiveOffersEnabled: row.exclusive_offers_enabled ?? defaults.exclusiveOffersEnabled,
    exclusiveOffers: offersList,
    hiddenItems: Array.isArray(row.hidden_items)
      ? row.hidden_items.filter((id): id is string => typeof id === "string" && id.trim().length > 0)
      : [],
    externalTrainingUrl: row.external_training_url?.trim() || defaults.externalTrainingUrl,
    externalTrainingTitle: readText(row.external_training_title, defaults.externalTrainingTitle),
    externalTrainingCtaLabel: readText(row.external_training_cta_label, defaults.externalTrainingCtaLabel),
    videoWithdrawUrl: row.video_withdraw_url?.trim() || defaults.videoWithdrawUrl,
    videoWithdrawCtaLabel: readText(row.video_withdraw_cta_label, defaults.videoWithdrawCtaLabel),
    scaleTrainingUrl: row.scale_training_url?.trim() || defaults.scaleTrainingUrl,
    scaleTrainingTitle: readText(row.scale_training_title, defaults.scaleTrainingTitle),
    scaleTrainingCtaLabel: readText(row.scale_training_cta_label, defaults.scaleTrainingCtaLabel),
  }
}

export function promoLinksToRow(settings: PromoLinksSettings): Omit<PromoLinksRow, "id" | "updated_at"> {
  return {
    exclusive_offers_enabled: settings.exclusiveOffersEnabled,
    exclusive_offers: settings.exclusiveOffers,
    hidden_items: settings.hiddenItems,
    external_training_url: settings.externalTrainingUrl.trim(),
    external_training_title: settings.externalTrainingTitle.trim(),
    external_training_cta_label: settings.externalTrainingCtaLabel.trim(),
    video_withdraw_url: settings.videoWithdrawUrl.trim(),
    video_withdraw_cta_label: settings.videoWithdrawCtaLabel.trim(),
    scale_training_url: settings.scaleTrainingUrl.trim(),
    scale_training_title: settings.scaleTrainingTitle.trim(),
    scale_training_cta_label: settings.scaleTrainingCtaLabel.trim(),
  }
}

export function validatePromoLinksSettings(settings: PromoLinksSettings): string | null {
  const hidden = new Set(settings.hiddenItems)

  if (!hidden.has("banner-training")) {
    if (!isValidPromoUrl(settings.externalTrainingUrl)) {
      return "Free member training URL must be a valid https:// link."
    }
    if (!settings.externalTrainingTitle.trim()) {
      return "Training & banners needs headline text."
    }
    if (!settings.externalTrainingCtaLabel.trim()) {
      return "Training & banners needs button text."
    }
  }
  if (!hidden.has("banner-video-withdraw")) {
    if (!isValidPromoUrl(settings.videoWithdrawUrl)) {
      return "Video overlay withdraw URL must be a valid https:// link."
    }
    if (!settings.videoWithdrawCtaLabel.trim()) {
      return "Video overlay withdraw needs button text."
    }
  }
  if (!hidden.has("banner-scale")) {
    if (!isValidPromoUrl(settings.scaleTrainingUrl)) {
      return "Scale Training URL must be a valid https:// link."
    }
    if (!settings.scaleTrainingTitle.trim()) {
      return "Scale Training needs headline text."
    }
    if (!settings.scaleTrainingCtaLabel.trim()) {
      return "Scale Training needs button text."
    }
  }

  for (let i = 0; i < settings.exclusiveOffers.length; i++) {
    const offer = settings.exclusiveOffers[i]
    if (offer.enabled === false) continue
    if (!offer.title.trim()) {
      return `Exclusive offer ${i + 1} needs a title.`
    }
    if (!isValidPromoUrl(offer.href)) {
      return `Exclusive offer ${i + 1} URL must be a valid https:// link.`
    }
  }

  return null
}
