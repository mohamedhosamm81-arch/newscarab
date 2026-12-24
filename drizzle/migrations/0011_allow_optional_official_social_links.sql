ALTER TABLE public.links DROP CONSTRAINT links_icon_check;
ALTER TABLE public.links ADD CONSTRAINT links_icon_check CHECK (icon IN ('instagram', 'website', 'tiktok', 'facebook', 'x'));
ALTER TABLE public.links DROP CONSTRAINT links_url_check;
ALTER TABLE public.links ADD CONSTRAINT links_url_check CHECK (url = '' OR (url ~ '^https://' AND char_length(url) <= 500));