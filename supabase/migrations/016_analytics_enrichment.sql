-- Enrich page_views with session, UTM, device context, country and bot flag.
ALTER TABLE page_views
    ADD COLUMN IF NOT EXISTS session_id text,
    ADD COLUMN IF NOT EXISTS utm_source text,
    ADD COLUMN IF NOT EXISTS utm_medium text,
    ADD COLUMN IF NOT EXISTS utm_campaign text,
    ADD COLUMN IF NOT EXISTS device text,
    ADD COLUMN IF NOT EXISTS os text,
    ADD COLUMN IF NOT EXISTS browser text,
    ADD COLUMN IF NOT EXISTS country text,
    ADD COLUMN IF NOT EXISTS is_bot boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_page_views_path_created_at
    ON page_views(path, created_at);

CREATE INDEX IF NOT EXISTS idx_page_views_is_bot_created_at
    ON page_views(is_bot, created_at);

CREATE INDEX IF NOT EXISTS idx_page_views_session_id
    ON page_views(session_id);

-- Engagement / interaction events (scroll, time, outbound clicks).
CREATE TABLE IF NOT EXISTS analytics_events (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    visitor_id text,
    session_id text,
    path text NOT NULL,
    event_type text NOT NULL
        CHECK (event_type IN ('scroll_depth', 'engagement_time', 'outbound_click')),
    event_value numeric,
    meta jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_analytics_events_type_created_at
    ON analytics_events(event_type, created_at);

CREATE INDEX IF NOT EXISTS idx_analytics_events_path_type
    ON analytics_events(path, event_type);

ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read analytics_events"
    ON analytics_events
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Anyone can insert analytics_events"
    ON analytics_events
    FOR INSERT
    TO anon
    WITH CHECK (true);

CREATE POLICY "Authenticated can insert analytics_events"
    ON analytics_events
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

GRANT ALL ON public.analytics_events TO anon;
GRANT ALL ON public.analytics_events TO authenticated;
GRANT ALL ON public.analytics_events TO service_role;
