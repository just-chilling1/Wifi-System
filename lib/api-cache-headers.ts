export const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate",
} as const

/** Read-only GET responses — no store so promo hide/show updates apply immediately. */
export const PRIVATE_READ_CACHE_HEADERS = {
  "Cache-Control": "no-store",
} as const
