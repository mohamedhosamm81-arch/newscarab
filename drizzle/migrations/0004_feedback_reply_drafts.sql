ALTER TABLE public.feedback ADD COLUMN reply_draft text CHECK (char_length(reply_draft) <= 2000);
ALTER TABLE public.feedback ADD COLUMN reply_status text NOT NULL DEFAULT 'none' CHECK (reply_status IN ('none','draft','approved'));
ALTER TABLE public.feedback ADD COLUMN reply_approved_at timestamptz;