-- =============================================
-- Smart Bookmark App - Database Setup
-- Run this in your Supabase SQL Editor
-- =============================================

-- Create the bookmarks table
CREATE TABLE IF NOT EXISTS public.bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.bookmarks ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only SELECT their own bookmarks
CREATE POLICY "Users can view own bookmarks" 
  ON public.bookmarks 
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Policy: Users can only INSERT their own bookmarks
CREATE POLICY "Users can insert own bookmarks" 
  ON public.bookmarks 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only UPDATE their own bookmarks
CREATE POLICY "Users can update own bookmarks" 
  ON public.bookmarks 
  FOR UPDATE 
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can only DELETE their own bookmarks
CREATE POLICY "Users can delete own bookmarks" 
  ON public.bookmarks 
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create index for faster queries by user_id
CREATE INDEX IF NOT EXISTS bookmarks_user_id_idx ON public.bookmarks(user_id);

-- Create index for sorting by created_at
CREATE INDEX IF NOT EXISTS bookmarks_created_at_idx ON public.bookmarks(created_at DESC);

-- =============================================
-- Enable Realtime for the bookmarks table
-- =============================================
-- Go to Database > Replication in Supabase Dashboard
-- Or run this command:
ALTER PUBLICATION supabase_realtime ADD TABLE public.bookmarks;
