-- Control-plane editable CTA label for the video overlay withdraw button.

ALTER TABLE public.site_promo_settings
  ADD COLUMN IF NOT EXISTS video_withdraw_cta_label text NOT NULL DEFAULT 'Withdraw Now';

UPDATE public.site_promo_settings
SET
  video_withdraw_cta_label = COALESCE(
    NULLIF(trim(video_withdraw_cta_label), ''),
    'Withdraw Now'
  )
WHERE id = 1;
