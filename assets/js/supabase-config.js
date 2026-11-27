/**
 * Supabase Client Configuration
 * 1. Go to your Supabase Dashboard -> Project Settings -> API
 * 2. Replace SUPABASE_URL and SUPABASE_ANON_KEY below with your project's values.
 * 3. Include the Supabase JS CDN in your HTML pages before this file:
 *    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
 */

const SUPABASE_URL = 'https://YOUR-PROJECT-ID.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR-SUPABASE-ANON-KEY';

window.supabaseClient = (typeof supabase !== 'undefined')
    ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;
