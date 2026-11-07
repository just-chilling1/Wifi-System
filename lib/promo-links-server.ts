import type { SupabaseClient } from "@supabase/supabase-js"
import { getServiceRoleClient } from "@/lib/api-auth"
import {
  getDefaultPromoLinks,
  promoLinksToRow,
  rowToPromoLinks,
  type PromoLinksRow,
  type PromoLinksSettings,
} from "@/lib/promo-links"

export async function fetchPromoLinksFromDb(
  client?: SupabaseClient | null,
): Promise<PromoLinksSettings> {
  const supabase = client ?? getServiceRoleClient()
  if (!supabase) return getDefaultPromoLinks()

  const { data, error } = await supabase.from("site_promo_settings").select("*").eq("id", 1).maybeSingle()

  if (error) {
    console.warn("[fetchPromoLinksFromDb]", error.message)
    return getDefaultPromoLinks()
  }

  return rowToPromoLinks(data as PromoLinksRow | null)
}

export async function upsertPromoLinksToDb(settings: PromoLinksSettings): Promise<void> {
  const admin = getServiceRoleClient()
  if (!admin) {
    throw new Error("Server configuration error.")
  }

  const row = {
    id: 1,
    ...promoLinksToRow(settings),
    updated_at: new Date().toISOString(),
  }

  let { error } = await admin.from("site_promo_settings").upsert(row, { onConflict: "id" })
  if (error && /hidden_items/i.test(error.message)) {
    const { hidden_items: _omit, ...withoutHidden } = row as typeof row & { hidden_items?: string[] }
    ;({ error } = await admin.from("site_promo_settings").upsert(withoutHidden, { onConflict: "id" }))
  }
  if (error) {
    if (/site_promo_settings/i.test(error.message) && /schema cache|does not exist|column/i.test(error.message)) {
      throw new Error(
        "Promo links schema is out of date on this Supabase project. Run the site_promo_settings migration in supabase/migrations.",
      )
    }
    throw new Error(error.message)
  }
}
