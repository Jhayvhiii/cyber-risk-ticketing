/**
 * CyberRisk TMS - Theme Manager (Dark / Light Mode)
 * Applied immediately on every page load to prevent theme flash.
 */
const CyberRiskTheme = (() => {
    const THEME_KEY = 'cyberrisk_tms_theme';

    function getTheme() {
        try {
            return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
        } catch (e) {
            return 'dark';
        }
    }

    function applyTheme(theme) {
        const next = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try {
            localStorage.setItem(THEME_KEY, next);
        } catch (e) {}
        window.dispatchEvent(new CustomEvent('cyberrisk-theme-change', { detail: { theme: next } }));
        return next;
    }

    function toggle() {
        return applyTheme(getTheme() === 'light' ? 'dark' : 'light');
    }

    function getToggleIcon(theme) {
        if (theme === 'light') {
            // Moon icon (click to switch to Dark Mode)
            return '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg>';
        }
        // Sun icon (click to switch to Light Mode)
        return '<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg>';
    }

    // Apply immediately on script load
    applyTheme(getTheme());

    return { getTheme, applyTheme, toggle, getToggleIcon };
})();

/**
 * CyberRisk TMS - Supabase Data Store & Auth Layer
 * Connects all pages to Supabase Auth and PostgreSQL tables.
 */

const CyberRiskStore = (() => {
    let cachedSettings = {
        site_name: 'CyberRisk TMS',
        site_description: 'Philippine Cyber Risk Management System',
        maintenance_mode: false,
        default_role: 'USER',
        sla_hours: 72,
        compliance_framework: 'DPA'
    };

    const DEPARTMENTS = [
        'Government Agency',
        'BSP - Bangko Sentral ng Pilipinas',
        'DICT - Department of Information and Communications Technology',
        'NPC - National Privacy Commission',
        'Banking & Financial Services',
        'Telecommunications',
        'Healthcare / Pharma',
        'BPO / IT Services',
        'Energy & Utilities',
        'Education / Academe',
        'E-Commerce / Retail',
        'Manufacturing',
        'Real Estate',
        'Transportation & Logistics',
        'Media & Entertainment'
    ];

    const REGIONS = [
        'NCR - National Capital Region',
        'Region I - Ilocos Region',
        'Region II - Cagayan Valley',
        'Region III - Central Luzon',
        'Region IV-A - CALABARZON',
        'Region IV-B - MIMAROPA',
        'Region V - Bicol Region',
        'Region VI - Western Visayas',
        'Region VII - Central Visayas',
        'Region VIII - Eastern Visayas',
        'Region IX - Zamboanga Peninsula',
        'Region X - Northern Mindanao',
        'Region XI - Davao Region',
        'Region XII - SOCCSKSARGEN',
        'Region XIII - Caraga',
        'BARMM - Bangsamoro Autonomous Region',
        'CAR - Cordillera Administrative Region'
    ];

    function db() {
        if (!window.supabaseClient) {
            throw new Error('Supabase client is not initialized.');
        }
        return window.supabaseClient;
    }

    function getBasePath() {
        const path = window.location.pathname.replace(/\\/g, '/');
        if (path.includes('/admin/') || path.includes('/compliance/')) {
            return '../';
        }
        return './';
    }

    let lastProfileError = '';

    // --- Auth & Session ---
    async function isLoggedIn() {
        const user = await getCurrentUser();
        return Boolean(user && user.status === 'active');
    }

    async function getCurrentUser() {
        lastProfileError = '';
        const { data: { session }, error: sessErr } = await db().auth.getSession();
        if (sessErr || !session || !session.user) return null;

        const { data: profile, error } = await db()
            .from('profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();

        if (error) {
            lastProfileError = error.message;
            console.error('Failed to fetch profile:', error.message);
            return null;
        }

        if (profile) return profile;

        // Auto-create missing profile row if user registered before schema trigger existed
        const meta = session.user.user_metadata || {};
        const { data: created, error: insertErr } = await db()
            .from('profiles')
            .insert({
                id: session.user.id,
                name: meta.name || (session.user.email || 'User').split('@')[0],
                email: session.user.email,
                role: 'USER',
                department: meta.department || 'BPO / IT Services',
                company: meta.company || '',
                region: meta.region || ''
            })
            .select()
            .maybeSingle();

        if (insertErr) {
            lastProfileError = insertErr.message;
            console.error('Failed to auto-create profile:', insertErr.message);
            return null;
        }
        return created;
    }

    async function requireLogin() {
        const user = await getCurrentUser();
        if (!user || user.status !== 'active') {
            await db().auth.signOut().catch(() => {});
            window.location.replace(getBasePath() + 'login.html');
            return null;
        }
        return user;
    }

    async function requireAdmin() {
        const user = await requireLogin();
        if (!user) return null;
        if (user.role !== 'ADMIN') {
            window.location.replace(getBasePath() + 'dashboard.html');
            return null;
        }
        return user;
    }

    async function logActivity(userId, action, details = '', ticketId = null) {
        try {
            await db().from('activities').insert({
                user_id: userId,
                action,
                details,
                ticket_id: ticketId
            });
        } catch (e) {
            console.warn('Activity log failed:', e);
        }
    }

    async function loginUser(email, password) {
        try {
            const { data, error } = await db().auth.signInWithPassword({
                email: email.trim().toLowerCase(),
                password
            });

            if (error || !data.user) {
                return { ok: false, error: error?.message || 'Invalid email or password. Please try again.' };
            }

            const profile = await getCurrentUser();
            if (!profile) {
                await db().auth.signOut().catch(() => {});
                const detail = lastProfileError ? ` (${lastProfileError})` : '';
                return { ok: false, error: `Profile not found${detail}. Make sure supabase/schema.sql was executed.` };
            }
            if (profile.status !== 'active') {
                await db().auth.signOut().catch(() => {});
                return { ok: false, error: 'Your account has been deactivated. Contact an administrator.' };
            }

            const settings = await getSettings();
            if (settings.maintenance_mode && profile.role !== 'ADMIN') {
                await db().auth.signOut().catch(() => {});
                return { ok: false, error: 'System is currently in maintenance mode. Only admins can sign in.' };
            }

            // Non-blocking last_login update & activity log
            db().from('profiles')
                .update({ last_login: new Date().toISOString() })
                .eq('id', profile.id)
                .then(() => {})
                .catch(() => {});

            await logActivity(profile.id, 'LOGIN', 'User logged in');
            return { ok: true, user: profile };
        } catch (err) {
            console.error('Login error:', err);
            return { ok: false, error: err?.message || 'Unexpected login error. Please try again.' };
        }
    }

    async function registerUser({ name, email, password, department, company = '', region = '' }) {
        const redirectBase = window.location.origin && window.location.origin !== 'null'
            ? window.location.origin
            : '';
        const emailRedirectTo = redirectBase ? `${redirectBase}/login.html` : undefined;

        const { data, error } = await db().auth.signUp({
            email: email.trim().toLowerCase(),
            password,
            options: {
                emailRedirectTo,
                data: {
                    name: name.trim(),
                    department,
                    company: company.trim(),
                    region
                }
            }
        });

        if (error) {
            return { ok: false, error: error.message };
        }

        if (!data.session) {
            return {
                ok: true,
                needsConfirmation: true,
                message: 'Account created! Please check your email to confirm your account before signing in.'
            };
        }

        if (data.user) {
            await logActivity(data.user.id, 'REGISTER', 'New user registered as USER');
        }
        return { ok: true, needsConfirmation: false, user: data.user };
    }

    async function logoutUser() {
        const user = await getCurrentUser();
        if (user) {
            await logActivity(user.id, 'LOGOUT', 'User signed out');
        }
        await db().auth.signOut();
        window.location.href = getBasePath() + 'login.html';
    }

    async function sendPasswordReset(email) {
        const redirectBase = window.location.origin && window.location.origin !== 'null'
            ? window.location.origin
            : '';
        const { error } = await db().auth.resetPasswordForEmail(email.trim().toLowerCase(), {
            redirectTo: redirectBase ? `${redirectBase}/login.html` : undefined
        });
        if (error) return { ok: false, error: error.message };
        return { ok: true, message: 'Password reset link sent! Check your email inbox (or spam folder).' };
    }

    async function updatePasswordFromRecovery(newPassword) {
        const { error } = await db().auth.updateUser({ password: newPassword });
        if (error) return { ok: false, error: error.message };
        return { ok: true };
    }

    async function resendConfirmationEmail(email) {
        const redirectBase = window.location.origin && window.location.origin !== 'null'
            ? window.location.origin
            : '';
        const { error } = await db().auth.resend({
            type: 'signup',
            email: email.trim().toLowerCase(),
            options: {
                emailRedirectTo: redirectBase ? `${redirectBase}/login.html` : undefined
            }
        });
        if (error) return { ok: false, error: error.message };
        return { ok: true, message: 'Confirmation email resent! Check your inbox.' };
    }

    // --- Tickets ---
    async function getTickets() {
        const { data, error } = await db()
            .from('tickets')
            .select('*, creator:profiles!tickets_created_by_fkey(name)')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error loading tickets:', error.message);
            return [];
        }
        return (data || []).map(t => ({
            ...t,
            creator_name: t.creator?.name || 'Unknown User'
        }));
    }

    async function getTicketById(ticketId) {
        const { data, error } = await db()
            .from('tickets')
            .select('*, creator:profiles!tickets_created_by_fkey(name)')
            .eq('id', Number(ticketId))
            .maybeSingle();

        if (error || !data) return null;
        return {
            ...data,
            creator_name: data.creator?.name || 'Unknown User'
        };
    }

    async function createTicket({ title, description, severity, ph_compliance, userId, department }) {
        const { data, error } = await db()
            .from('tickets')
            .insert({
                title: title.trim(),
                description: description.trim(),
                severity: severity || 'NORMAL',
                status: 'OPEN',
                department,
                ph_compliance: ph_compliance || null,
                created_by: userId
            })
            .select()
            .single();

        if (error) {
            return { ok: false, error: error.message };
        }
        await logActivity(userId, 'CREATE_TICKET', `Created ticket: ${data.title}`, data.id);
        return { ok: true, ticket: data };
    }

    async function updateTicketStatus(ticketId, status, adminUserId) {
        const { error } = await db()
            .from('tickets')
            .update({ status })
            .eq('id', Number(ticketId));

        if (error) return { ok: false, error: error.message };
        await logActivity(adminUserId, 'UPDATE_TICKET', `Updated ticket #${ticketId} status to ${status}`, Number(ticketId));
        return { ok: true };
    }

    // --- Comments ---
    async function getCommentsByTicket(ticketId) {
        const { data, error } = await db()
            .from('comments')
            .select('*, author:profiles!comments_user_id_fkey(name, role)')
            .eq('ticket_id', Number(ticketId))
            .order('created_at', { ascending: true });

        if (error) {
            console.error('Error loading comments:', error.message);
            return [];
        }
        return (data || []).map(c => ({
            ...c,
            user_name: c.author?.name || 'Unknown User',
            user_role: c.author?.role || 'USER'
        }));
    }

    async function addComment(ticketId, userId, content) {
        const { data, error } = await db()
            .from('comments')
            .insert({
                ticket_id: Number(ticketId),
                user_id: userId,
                content: content.trim()
            })
            .select()
            .single();

        if (error) return { ok: false, error: error.message };
        await logActivity(userId, 'ADD_COMMENT', `Commented on ticket #${ticketId}`, Number(ticketId));
        return { ok: true, comment: data };
    }

    // --- Users / Profiles ---
    async function getUsers() {
        const { data, error } = await db()
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error loading users:', error.message);
            return [];
        }
        return data || [];
    }

    async function updateProfile(userId, { name, department, company, region }) {
        const { data, error } = await db()
            .from('profiles')
            .update({
                name: name.trim(),
                department,
                company: (company || '').trim(),
                region: region || ''
            })
            .eq('id', userId)
            .select()
            .single();

        if (error) return { ok: false, error: error.message };
        await logActivity(userId, 'UPDATE_PROFILE', 'User updated their profile');
        return { ok: true, user: data };
    }

    async function changePassword(email, userId, currentPassword, newPassword) {
        // Verify current password first
        const { error: signInErr } = await db().auth.signInWithPassword({
            email,
            password: currentPassword
        });
        if (signInErr) {
            return { ok: false, error: 'Current password is incorrect.' };
        }
        if (currentPassword === newPassword) {
            return { ok: false, error: 'New password must be different from the current one.' };
        }
        const { error } = await db().auth.updateUser({ password: newPassword });
        if (error) return { ok: false, error: error.message };

        await logActivity(userId, 'CHANGE_PASSWORD', 'User changed their password');
        return { ok: true };
    }

    async function updateUserRole(targetUserId, role, adminUserId) {
        const cleanRole = role === 'ADMIN' ? 'ADMIN' : 'USER';
        const { error } = await db()
            .from('profiles')
            .update({ role: cleanRole })
            .eq('id', targetUserId);

        if (error) return { ok: false, error: error.message };
        await logActivity(adminUserId, 'UPDATE_ROLE', `Updated role for user ${targetUserId} to ${cleanRole}`);
        return { ok: true };
    }

    async function toggleUserStatus(targetUserId, currentStatus, adminUserId) {
        const nextStatus = currentStatus === 'active' ? 'inactive' : 'active';
        const { error } = await db()
            .from('profiles')
            .update({ status: nextStatus })
            .eq('id', targetUserId);

        if (error) return { ok: false, error: error.message };
        await logActivity(adminUserId, 'TOGGLE_USER', `Set user ${targetUserId} status to ${nextStatus}`);
        return { ok: true };
    }

    async function deleteUser(targetUserId, targetName, adminUserId) {
        if (targetUserId === adminUserId) {
            return { ok: false, error: 'Cannot delete your own account' };
        }
        const { error } = await db()
            .from('profiles')
            .delete()
            .eq('id', targetUserId);

        if (error) return { ok: false, error: error.message };
        await logActivity(adminUserId, 'DELETE_USER', `Permanently deleted user: ${targetName}`);
        return { ok: true, message: `User '${targetName}' has been permanently deleted.` };
    }

    // --- Activities ---
    async function getActivities(limit = 100) {
        const { data, error } = await db()
            .from('activities')
            .select('*, actor:profiles!activities_user_id_fkey(name)')
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) {
            console.error('Error loading activities:', error.message);
            return [];
        }
        return (data || []).map(a => ({
            ...a,
            user_name: a.actor?.name || 'Unknown User'
        }));
    }

    // --- Settings ---
    async function getSettings() {
        const { data, error } = await db()
            .from('settings')
            .select('*')
            .eq('id', 1)
            .maybeSingle();

        if (!error && data) {
            cachedSettings = data;
        }
        return { ...cachedSettings };
    }

    async function updateSettings(partial, adminUserId) {
        const { data, error } = await db()
            .from('settings')
            .update(partial)
            .eq('id', 1)
            .select()
            .single();

        if (error) return { ok: false, error: error.message };
        cachedSettings = data;
        await logActivity(adminUserId, 'UPDATE_SETTINGS', 'System settings updated');
        return { ok: true, settings: data };
    }

    // --- Helpers ---
    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function padTicketId(id) {
        return '#TKT-' + String(id).padStart(4, '0');
    }

    function formatDate(iso, withTime = false) {
        if (!iso) return '-';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return iso;
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const mon = months[d.getMonth()];
        const day = String(d.getDate()).padStart(2, '0');
        const yr = d.getFullYear();
        if (!withTime) return `${mon} ${day}, ${yr}`;
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return `${mon} ${day}, ${yr} ${hh}:${mm}`;
    }

    function formatShortDateTime(iso) {
        if (!iso) return '-';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return iso;
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const hh = String(d.getHours()).padStart(2, '0');
        const mm = String(d.getMinutes()).padStart(2, '0');
        return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}, ${hh}:${mm}`;
    }

    function formatIsoDateTime(iso) {
        if (!iso) return '-';
        const d = new Date(iso);
        if (isNaN(d.getTime())) return iso;
        const pad = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
    }

    function getSlaStatus(createdAt, status, slaHoursOverride) {
        if (status === 'RESOLVED' || status === 'CLOSED') {
            return { label: 'Completed', color: 'text-green-400', bg: 'bg-green-500/10' };
        }
        const slaHours = Number(slaHoursOverride ?? cachedSettings.sla_hours) || 72;
        const createdMs = new Date(createdAt).getTime();
        const deadlineMs = createdMs + slaHours * 3600 * 1000;
        const nowMs = Date.now();

        if (nowMs > deadlineMs) {
            return { label: 'BREACHED', color: 'text-red-500 animate-pulse font-bold', bg: 'bg-red-500/20' };
        }
        const hoursLeft = Math.floor((deadlineMs - nowMs) / (3600 * 1000));
        if (hoursLeft <= 24) {
            return { label: `${hoursLeft} hrs left`, color: 'text-red-400', bg: 'bg-red-500/10' };
        }
        if (hoursLeft <= 48) {
            return { label: `${hoursLeft} hrs left`, color: 'text-yellow-400', bg: 'bg-yellow-500/10' };
        }
        return { label: `${hoursLeft} hrs left`, color: 'text-green-400', bg: 'bg-green-500/10' };
    }

    function downloadCSV(filename, headers, rows) {
        const escapeCell = val => {
            const s = String(val ?? '');
            if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
            return s;
        };
        const lines = [headers.map(escapeCell).join(','), ...rows.map(r => r.map(escapeCell).join(','))];
        const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    return {
        DEPARTMENTS,
        REGIONS,
        getBasePath,
        isLoggedIn,
        getCurrentUser,
        requireLogin,
        requireAdmin,
        loginUser,
        registerUser,
        logoutUser,
        sendPasswordReset,
        updatePasswordFromRecovery,
        resendConfirmationEmail,
        logActivity,
        getTickets,
        getTicketById,
        createTicket,
        updateTicketStatus,
        getCommentsByTicket,
        addComment,
        getUsers,
        updateProfile,
        changePassword,
        updateUserRole,
        toggleUserStatus,
        deleteUser,
        getActivities,
        getSettings,
        updateSettings,
        escapeHtml,
        padTicketId,
        formatDate,
        formatShortDateTime,
        formatIsoDateTime,
        getSlaStatus,
        downloadCSV
    };
})();
