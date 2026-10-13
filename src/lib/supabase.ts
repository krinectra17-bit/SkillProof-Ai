import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL;
const rawKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const supabaseUrl = typeof rawUrl === 'string' ? rawUrl.trim() : '';
const supabasePublishableKey = typeof rawKey === 'string' ? rawKey.trim() : '';

export interface SupabaseConfigStatus {
  isConfigured: boolean;
  hasUrl: boolean;
  hasKey: boolean;
  errorMessage: string | null;
}

const hasValidUrl = Boolean(
  supabaseUrl &&
  supabaseUrl.startsWith('https://') &&
  supabaseUrl !== 'https://your-project-id.supabase.co' &&
  !supabaseUrl.includes('placeholder')
);

const hasValidKey = Boolean(
  supabasePublishableKey &&
  supabasePublishableKey !== 'your-supabase-publishable-anon-key' &&
  !supabasePublishableKey.includes('placeholder')
);

export const isSupabaseConfigured = hasValidUrl && hasValidKey;

export const supabaseConfigStatus: SupabaseConfigStatus = {
  isConfigured: isSupabaseConfigured,
  hasUrl: hasValidUrl,
  hasKey: hasValidKey,
  errorMessage: isSupabaseConfigured
    ? null
    : 'Supabase configuration is missing or invalid. Please configure valid VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.',
};

if (!isSupabaseConfigured) {
  console.warn(`[SkillProof AI] ${supabaseConfigStatus.errorMessage}`);
}

// Instantiate client only when valid configuration exists — no dummy or placeholder fallbacks
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
