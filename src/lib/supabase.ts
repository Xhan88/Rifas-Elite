import { createClient } from '@supabase/supabase-js';

const FALLBACK_URL = 'https://lrqdmvkpnngvymnwvusj.supabase.co';
const FALLBACK_KEY = 'sb_publishable_cDgEbI5hNM0BJwlmxUYNkA_Y4LlY7rc';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || '';
const cleanedUrl = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
const supabaseUrl = /^https?:\/\//i.test(cleanedUrl) ? cleanedUrl : FALLBACK_URL;

const supabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || FALLBACK_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);