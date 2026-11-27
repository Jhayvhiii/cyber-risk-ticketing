/**
 * CyberRisk TMS - Supabase Client Configuration
 * Only uses the public SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.
 * Security is enforced by PostgreSQL Row Level Security (RLS) in supabase/schema.sql.
 */

const SUPABASE_URL = 'https://upyzwadolsyhgcqzpnup.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_HUfGkal1vEnABOAlSUKWtA_jsm4f78d';

if (typeof supabase === 'undefined') {
    console.error('Supabase JS SDK failed to load. Check your internet connection.');
}

window.supabaseClient = (typeof supabase !== 'undefined')
    ? supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
    : null;
