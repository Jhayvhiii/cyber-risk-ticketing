/**
 * CyberRisk TMS - Client-side Data Store & Auth Layer (localStorage)
 * Replaces PHP sessions and MySQL database so the app runs purely in HTML/CSS/JS.
 */

const CyberRiskStore = (() => {
    const STORAGE_KEY = 'cyberrisk_tms_db_v1';
    const SESSION_KEY = 'cyberrisk_tms_session_v1';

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

    function hoursAgo(h) {
        return new Date(Date.now() - h * 3600 * 1000).toISOString();
    }

    function createSeedData() {
        return {
            nextIds: { users: 4, tickets: 6, comments: 4, activities: 6 },
            users: [
                {
                    id: 1,
                    name: 'Admin User',
                    email: 'admin@cyberrisk.io',
                    password: 'Admin@2026!',
                    role: 'ADMIN',
                    department: 'DICT - Department of Information and Communications Technology',
                    company: 'CyberRisk PH HQ',
                    region: 'NCR - National Capital Region',
                    status: 'active',
                    created_at: hoursAgo(240),
                    last_login: hoursAgo(2)
                },
                {
                    id: 2,
                    name: 'Priya Sharma',
                    email: 'user@cyberrisk.io',
                    password: 'User@2026!',
                    role: 'USER',
                    department: 'Banking & Financial Services',
                    company: 'MetroFin Corp',
                    region: 'NCR - National Capital Region',
                    status: 'active',
                    created_at: hoursAgo(180),
                    last_login: hoursAgo(5)
                },
                {
                    id: 3,
                    name: 'Jamie Reyes',
                    email: 'jamie@cyberrisk.io',
                    password: 'User@2026!',
                    role: 'USER',
                    department: 'Healthcare / Pharma',
                    company: 'CarePlus PH',
                    region: 'Region IV-A - CALABARZON',
                    status: 'active',
                    created_at: hoursAgo(120),
                    last_login: hoursAgo(18)
                }
            ],
            tickets: [
                {
                    id: 1,
                    title: 'SQL Injection vulnerability in auth module',
                    description: 'Critical SQL injection vulnerability found in login endpoint at https://portal.metrofin.ph/login (source IP 203.177.45.12) that allows authentication bypass and customer data exposure. Reference CVE-2026-1042. Immediate patch required.',
                    severity: 'URGENT',
                    status: 'OPEN',
                    department: 'Banking & Financial Services',
                    ph_compliance: 'DPA',
                    assigned_to: null,
                    created_by: 2,
                    sla_breached: true,
                    created_at: hoursAgo(80),
                    updated_at: hoursAgo(4)
                },
                {
                    id: 2,
                    title: 'MFA enforcement required for all admin accounts',
                    description: 'Implement multi-factor authentication across all admin accounts to prevent credential stuffing and unauthorized access.',
                    severity: 'HIGH',
                    status: 'IN_PROGRESS',
                    department: 'Banking & Financial Services',
                    ph_compliance: 'BSP',
                    assigned_to: 1,
                    created_by: 2,
                    sla_breached: false,
                    created_at: hoursAgo(30),
                    updated_at: hoursAgo(6)
                },
                {
                    id: 3,
                    title: 'Phishing campaign targeting employee email accounts',
                    description: 'Suspicious phishing emails reported from support-verify@fake-portal.xyz attempting credential harvesting under RA 10175.',
                    severity: 'URGENT',
                    status: 'OPEN',
                    department: 'Healthcare / Pharma',
                    ph_compliance: 'RA10175',
                    assigned_to: null,
                    created_by: 3,
                    sla_breached: false,
                    created_at: hoursAgo(12),
                    updated_at: hoursAgo(2)
                },
                {
                    id: 4,
                    title: 'WAF rule update needed for XSS protection',
                    description: 'Update WAF rules for new cross-site scripting threat patterns detected in the last 24 hours.',
                    severity: 'NORMAL',
                    status: 'IN_PROGRESS',
                    department: 'DICT - Department of Information and Communications Technology',
                    ph_compliance: 'DICT',
                    assigned_to: 1,
                    created_by: 2,
                    sla_breached: false,
                    created_at: hoursAgo(20),
                    updated_at: hoursAgo(5)
                },
                {
                    id: 5,
                    title: 'SSL certificate expiring on patient portal',
                    description: 'SSL/TLS certificate expires in 30 days. Need renewal and deployment to maintain DPA data encryption compliance.',
                    severity: 'LOW',
                    status: 'RESOLVED',
                    department: 'Healthcare / Pharma',
                    ph_compliance: 'DPA',
                    assigned_to: 1,
                    created_by: 3,
                    sla_breached: false,
                    created_at: hoursAgo(96),
                    updated_at: hoursAgo(10)
                }
            ],
            comments: [
                {
                    id: 1,
                    ticket_id: 1,
                    user_id: 2,
                    content: 'We have temporarily enabled strict WAF rules on the login route while preparing the parameterized query fix.',
                    created_at: hoursAgo(12)
                },
                {
                    id: 2,
                    ticket_id: 1,
                    user_id: 1,
                    content: 'Acknowledged. Please also prepare the 72-hour NPC breach assessment checklist under DPA 2012.',
                    created_at: hoursAgo(8)
                },
                {
                    id: 3,
                    ticket_id: 3,
                    user_id: 1,
                    content: 'Domain has been blocked at the email gateway. Coordinating with NBI-CCD/PNP-ACG reporting template.',
                    created_at: hoursAgo(3)
                }
            ],
            activities: [
                {
                    id: 1,
                    user_id: 2,
                    action: 'CREATE_TICKET',
                    details: 'Created ticket: SQL Injection vulnerability in auth module',
                    ticket_id: 1,
                    created_at: hoursAgo(80)
                },
                {
                    id: 2,
                    user_id: 3,
                    action: 'CREATE_TICKET',
                    details: 'Created ticket: Phishing campaign targeting employee email accounts',
                    ticket_id: 3,
                    created_at: hoursAgo(12)
                },
                {
                    id: 3,
                    user_id: 1,
                    action: 'ADD_COMMENT',
                    details: 'Commented on ticket #1',
                    ticket_id: 1,
                    created_at: hoursAgo(8)
                },
                {
                    id: 4,
                    user_id: 1,
                    action: 'UPDATE_TICKET',
                    details: 'Updated ticket #5 status to RESOLVED',
                    ticket_id: 5,
                    created_at: hoursAgo(10)
                },
                {
                    id: 5,
                    user_id: 1,
                    action: 'LOGIN',
                    details: 'User logged in',
                    ticket_id: null,
                    created_at: hoursAgo(2)
                }
            ],
            settings: {
                site_name: 'CyberRisk TMS',
                site_description: 'Philippine Cyber Risk Management System',
                maintenance_mode: 'off',
                default_role: 'USER',
                sla_hours: 72,
                compliance_framework: 'DPA'
            }
        };
    }

    function getDB() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                return JSON.parse(raw);
            }
        } catch (e) {
            console.error('Failed to read localStorage:', e);
        }
        const seed = createSeedData();
        saveDB(seed);
        return seed;
    }

    function saveDB(db) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    }

    function resetDemoData() {
        const seed = createSeedData();
        saveDB(seed);
        return seed;
    }

    function getBasePath() {
        const path = window.location.pathname.replace(/\\/g, '/');
        if (path.includes('/admin/') || path.includes('/compliance/')) {
            return '../';
        }
        return './';
    }

    function getSession() {
        try {
            const raw = localStorage.getItem(SESSION_KEY);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (e) {
            return null;
        }
    }

    function setSession(user) {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
            user_id: user.id,
            user_name: user.name,
            user_role: user.role,
            user_department: user.department
        }));
    }

    function clearSession() {
        localStorage.removeItem(SESSION_KEY);
    }

    function isLoggedIn() {
        const session = getSession();
        if (!session) return false;
        const db = getDB();
        const user = db.users.find(u => u.id === session.user_id && u.status === 'active');
        if (!user) {
            clearSession();
            return false;
        }
        return true;
    }

    function getCurrentUser() {
        const session = getSession();
        if (!session) return null;
        const db = getDB();
        return db.users.find(u => u.id === session.user_id) || null;
    }

    function requireLogin() {
        if (!isLoggedIn()) {
            window.location.href = getBasePath() + 'login.html';
            return null;
        }
        return getCurrentUser();
    }

    function requireAdmin() {
        const user = requireLogin();
        if (!user) return null;
        if (user.role !== 'ADMIN') {
            window.location.href = getBasePath() + 'dashboard.html';
            return null;
        }
        return user;
    }

    function logActivity(userId, action, details = '', ticketId = null) {
        const db = getDB();
        db.activities.push({
            id: db.nextIds.activities++,
            user_id: userId,
            action,
            details,
            ticket_id: ticketId,
            created_at: new Date().toISOString()
        });
        saveDB(db);
    }

    function loginUser(email, password) {
        const db = getDB();
        const normalized = email.trim().toLowerCase();
        const user = db.users.find(u => u.email.toLowerCase() === normalized && u.status === 'active');
        if (!user || user.password !== password) {
            return { ok: false, error: 'Invalid email or password. Please try again.' };
        }
        if (db.settings.maintenance_mode === 'on' && user.role !== 'ADMIN') {
            return { ok: false, error: 'System is currently in maintenance mode. Only admins can sign in.' };
        }
        user.last_login = new Date().toISOString();
        saveDB(db);
        setSession(user);
        logActivity(user.id, 'LOGIN', 'User logged in');
        return { ok: true, user };
    }

    function registerUser({ name, email, password, department, company = '', region = '' }) {
        const db = getDB();
        const normalized = email.trim().toLowerCase();
        if (db.users.some(u => u.email.toLowerCase() === normalized)) {
            return { ok: false, error: 'Email already registered. Please use a different email.' };
        }
        const newUser = {
            id: db.nextIds.users++,
            name: name.trim(),
            email: normalized,
            password,
            role: 'USER',
            department,
            company: company.trim(),
            region,
            status: 'active',
            created_at: new Date().toISOString(),
            last_login: new Date().toISOString()
        };
        db.users.push(newUser);
        saveDB(db);
        setSession(newUser);
        logActivity(newUser.id, 'REGISTER', 'New user registered as USER');
        return { ok: true, user: newUser };
    }

    function logoutUser() {
        const user = getCurrentUser();
        if (user) {
            logActivity(user.id, 'LOGOUT', 'User signed out');
        }
        clearSession();
        window.location.href = getBasePath() + 'login.html';
    }

    // --- Tickets ---
    function getTickets() {
        const db = getDB();
        const userMap = new Map(db.users.map(u => [u.id, u]));
        return db.tickets
            .map(t => ({
                ...t,
                creator_name: userMap.get(t.created_by)?.name || 'Unknown User'
            }))
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    function getTicketById(ticketId) {
        return getTickets().find(t => t.id === Number(ticketId)) || null;
    }

    function createTicket({ title, description, severity, ph_compliance, userId, department }) {
        const db = getDB();
        const now = new Date().toISOString();
        const ticket = {
            id: db.nextIds.tickets++,
            title: title.trim(),
            description: description.trim(),
            severity: severity || 'NORMAL',
            status: 'OPEN',
            department,
            ph_compliance: ph_compliance || null,
            assigned_to: null,
            created_by: userId,
            sla_breached: false,
            created_at: now,
            updated_at: now
        };
        db.tickets.push(ticket);
        saveDB(db);
        logActivity(userId, 'CREATE_TICKET', `Created ticket: ${ticket.title}`, ticket.id);
        return ticket;
    }

    function updateTicketStatus(ticketId, status, adminUserId) {
        const db = getDB();
        const ticket = db.tickets.find(t => t.id === Number(ticketId));
        if (!ticket) return false;
        ticket.status = status;
        ticket.updated_at = new Date().toISOString();
        saveDB(db);
        logActivity(adminUserId, 'UPDATE_TICKET', `Updated ticket #${ticket.id} status to ${status}`, ticket.id);
        return true;
    }

    // --- Comments ---
    function getCommentsByTicket(ticketId) {
        const db = getDB();
        const userMap = new Map(db.users.map(u => [u.id, u]));
        return db.comments
            .filter(c => c.ticket_id === Number(ticketId))
            .map(c => ({
                ...c,
                user_name: userMap.get(c.user_id)?.name || 'Unknown User',
                user_role: userMap.get(c.user_id)?.role || 'USER'
            }))
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    }

    function addComment(ticketId, userId, content) {
        const db = getDB();
        const comment = {
            id: db.nextIds.comments++,
            ticket_id: Number(ticketId),
            user_id: userId,
            content: content.trim(),
            created_at: new Date().toISOString()
        };
        db.comments.push(comment);
        saveDB(db);
        logActivity(userId, 'ADD_COMMENT', `Commented on ticket #${ticketId}`, Number(ticketId));
        return comment;
    }

    // --- Users ---
    function getUsers() {
        const db = getDB();
        return [...db.users].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    function updateProfile(userId, { name, department, company, region }) {
        const db = getDB();
        const user = db.users.find(u => u.id === userId);
        if (!user) return { ok: false, error: 'User not found.' };
        user.name = name.trim();
        user.department = department;
        user.company = (company || '').trim();
        user.region = region || '';
        saveDB(db);
        setSession(user);
        logActivity(userId, 'UPDATE_PROFILE', 'User updated their profile');
        return { ok: true, user };
    }

    function changePassword(userId, currentPassword, newPassword) {
        const db = getDB();
        const user = db.users.find(u => u.id === userId);
        if (!user) return { ok: false, error: 'User not found.' };
        if (user.password !== currentPassword) {
            return { ok: false, error: 'Current password is incorrect.' };
        }
        if (user.password === newPassword) {
            return { ok: false, error: 'New password must be different from the current one.' };
        }
        user.password = newPassword;
        saveDB(db);
        logActivity(userId, 'CHANGE_PASSWORD', 'User changed their password');
        return { ok: true };
    }

    function updateUserRole(targetUserId, role, adminUserId) {
        const db = getDB();
        const user = db.users.find(u => u.id === Number(targetUserId));
        if (!user) return false;
        user.role = role === 'ADMIN' ? 'ADMIN' : 'USER';
        saveDB(db);
        if (user.id === adminUserId) {
            setSession(user);
        }
        logActivity(adminUserId, 'UPDATE_ROLE', `Updated role for user ID: ${user.id} to ${user.role}`);
        return true;
    }

    function toggleUserStatus(targetUserId, adminUserId) {
        const db = getDB();
        const user = db.users.find(u => u.id === Number(targetUserId));
        if (!user) return false;
        user.status = user.status === 'active' ? 'inactive' : 'active';
        saveDB(db);
        logActivity(adminUserId, 'TOGGLE_USER', `Toggled status for user ID: ${user.id}`);
        return true;
    }

    function deleteUser(targetUserId, adminUserId) {
        const id = Number(targetUserId);
        if (id === adminUserId) {
            return { ok: false, error: 'Cannot delete your own account' };
        }
        const db = getDB();
        const user = db.users.find(u => u.id === id);
        if (!user) return { ok: false, error: 'User not found' };

        db.activities = db.activities.filter(a => a.user_id !== id);
        db.tickets.forEach(t => {
            if (t.assigned_to === id) t.assigned_to = null;
        });
        const deletedTicketIds = new Set(db.tickets.filter(t => t.created_by === id).map(t => t.id));
        db.comments = db.comments.filter(c => c.user_id !== id && !deletedTicketIds.has(c.ticket_id));
        db.tickets = db.tickets.filter(t => t.created_by !== id);
        db.users = db.users.filter(u => u.id !== id);
        saveDB(db);

        logActivity(adminUserId, 'DELETE_USER', `Permanently deleted user: ${user.name} (ID: ${id})`);
        return { ok: true, message: `User '${user.name}' has been permanently deleted.` };
    }

    // --- Activities ---
    function getActivities(limit = 100) {
        const db = getDB();
        const userMap = new Map(db.users.map(u => [u.id, u]));
        return db.activities
            .map(a => ({
                ...a,
                user_name: userMap.get(a.user_id)?.name || 'Unknown User'
            }))
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
            .slice(0, limit);
    }

    // --- Settings ---
    function getSettings() {
        return { ...getDB().settings };
    }

    function updateSettings(partial, adminUserId) {
        const db = getDB();
        db.settings = { ...db.settings, ...partial };
        saveDB(db);
        logActivity(adminUserId, 'UPDATE_SETTINGS', 'System settings updated');
        return db.settings;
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

    function getSlaStatus(createdAt, status) {
        if (status === 'RESOLVED' || status === 'CLOSED') {
            return { label: 'Completed', color: 'text-green-400', bg: 'bg-green-500/10' };
        }
        const slaHours = Number(getSettings().sla_hours) || 72;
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
        getDB,
        resetDemoData,
        getBasePath,
        isLoggedIn,
        getCurrentUser,
        requireLogin,
        requireAdmin,
        loginUser,
        registerUser,
        logoutUser,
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
