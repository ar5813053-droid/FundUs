-- Optional metadata for Cloudflare media references.
-- Binary media lives in Cloudflare Images / Stream; Supabase stores references only.
-- Existing storage_path continues to hold:
--   cfimg:<image_id> | cfstream:<uid> | legacy Supabase object path

alter table public.campaign_media
  add column if not exists provider text;

alter table public.campaign_media
  add column if not exists external_id text;

alter table public.campaign_media
  add column if not exists delivery_url text;

alter table public.campaign_media
  add column if not exists processing_status text;

comment on column public.campaign_media.provider is 'cloudflare_images | cloudflare_stream | supabase_storage';
comment on column public.campaign_media.external_id is 'Cloudflare image id or Stream uid';
comment on column public.campaign_media.delivery_url is 'Cached public delivery or thumbnail URL';
comment on column public.campaign_media.processing_status is 'ready | pending | error (Stream)';
