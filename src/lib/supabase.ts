import { createClient } from '@supabase/supabase-js';

const DEFAULT_SUPABASE_URL = 'https://uelswcyubvftqshewqyo.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVlbHN3Y3l1YnZmdHFzaGV3cXlvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyOTA5NTUsImV4cCI6MjExMTg2Njk1NX0.vNVAXJd6rcGZswpSKVLZ9Ok3u6D7crLxHNoHyLLtIiQ';

export const SUPABASE_URL =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || DEFAULT_SUPABASE_URL;

export const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  DEFAULT_SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

/**
 * عميل للقراءة العامة بس — من غير جلسة المستخدم.
 * لو التوكن بتاع المستخدم بايظ أو منتهي، البطولات والماتشات تفضل تظهر عادي.
 */
export const publicSupabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});
