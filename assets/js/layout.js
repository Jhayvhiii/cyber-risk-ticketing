/**
 * CyberRisk TMS - Shared Header & Sidebar Layout Renderer
 * Replaces includes/header.php and includes/sidebar.php
 */

const CyberRiskLayout = (() => {
    function render(activeKey) {
        const user = CyberRiskStore.getCurrentUser();
        if (!user) return;

        const base = CyberRiskStore.getBasePath();
        const isAdmin = user.role === 'ADMIN';
        const settings = CyberRiskStore.getSettings();
        const initials = (user.name || 'U').substring(0, 2).toUpperCase();

        // Recent notifications for Admin
        let showDot = false;
        let notifs = [];
        if (isAdmin) {
            const cutoff = Date.now() - 24 * 3600 * 1000;
            const recentTickets = CyberRiskStore.getTickets().filter(t => new Date(t.created_at).getTime() >= cutoff);
            showDot = recentTickets.length > 0;
            notifs = CyberRiskStore.getActivities(5);
        }

        const notifItemsHtml = notifs.length
            ? notifs.map(n => `
                <div class="p-3 border-b border-gray-800/50 hover:bg-gray-800/30">
                    <p class="text-xs text-white">
                        <span class="font-bold text-cyan-400">${CyberRiskStore.escapeHtml(n.user_name)}</span>
                        ${CyberRiskStore.escapeHtml(n.action)}
                    </p>
                    <p class="text-[10px] text-gray-500 mt-1">${CyberRiskStore.formatShortDateTime(n.created_at)}</p>
                </div>
            `).join('')
            : '<div class="p-4 text-center text-xs text-gray-500">No new notifications</div>';

        const headerContainer = document.getElementById('app-header');
        if (headerContainer) {
            headerContainer.innerHTML = `
                <header class="header">
                    <div class="flex items-center gap-4">
                        <a href="${base}dashboard.html" class="flex items-center gap-3">
                            <div class="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/25">
                                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                                </svg>
                            </div>
                            <div>
                                <span class="text-lg font-bold text-white tracking-tight">${CyberRiskStore.escapeHtml(settings.site_name || 'CyberRisk TMS')}</span>
                                <p class="text-[10px] text-blue-400 font-medium tracking-wider uppercase">Intelligence Cyber Risk Management</p>
                            </div>
                        </a>
                    </div>

                    <div class="flex items-center gap-5">
                        <!-- Notification Bell -->
                        <div class="relative">
                            <button id="notifBellBtn" type="button" class="relative text-gray-400 hover:text-white transition-colors">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                                </svg>
                                ${showDot ? '<span class="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-[#1e293b]"></span>' : ''}
                            </button>

                            <div id="notifDropdown" class="hidden absolute right-0 mt-2 w-72 bg-[#111827] border border-[#1e2d40] rounded-xl shadow-2xl z-50 overflow-hidden">
                                <div class="p-3 border-b border-[#1e2d40]">
                                    <h3 class="text-sm font-semibold text-white">Recent Activity</h3>
                                </div>
                                <div class="max-h-64 overflow-y-auto">${notifItemsHtml}</div>
                                ${isAdmin ? `
                                    <div class="p-2 border-t border-[#1e2d40] text-center">
                                        <a href="${base}admin/audit-logs.html" class="text-xs text-cyan-400 hover:text-cyan-300">View All Logs</a>
                                    </div>
                                ` : ''}
                            </div>
                        </div>

                        <!-- User Profile Link -->
                        <a href="${base}profile.html" class="flex items-center gap-3 hover:bg-white/5 p-1 pr-2 rounded-lg transition-colors cursor-pointer" title="View Profile">
                            <div class="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg shadow-blue-500/20">
                                <span class="text-sm font-bold text-white">${CyberRiskStore.escapeHtml(initials)}</span>
                            </div>
                            <div class="hidden sm:block text-left">
                                <p class="text-sm font-medium text-white leading-tight">${CyberRiskStore.escapeHtml(user.name)}</p>
                                <p class="text-xs text-blue-400 font-medium capitalize">${CyberRiskStore.escapeHtml(user.role.toLowerCase())}</p>
                            </div>
                        </a>
                    </div>
                </header>
            `;

            const bellBtn = document.getElementById('notifBellBtn');
            const dropdown = document.getElementById('notifDropdown');
            bellBtn.addEventListener('click', e => {
                e.stopPropagation();
                dropdown.classList.toggle('hidden');
            });
            document.addEventListener('click', e => {
                if (!dropdown.contains(e.target) && !bellBtn.contains(e.target)) {
                    dropdown.classList.add('hidden');
                }
            });
        }

        const sidebarContainer = document.getElementById('app-sidebar');
        if (sidebarContainer) {
            const cls = key => `sidebar-link ${activeKey === key ? 'active' : ''}`;
            sidebarContainer.innerHTML = `
                <aside class="sidebar">
                    <nav class="py-4">
                        <div class="sidebar-section">Main</div>
                        <a href="${base}dashboard.html" class="${cls('dashboard')}">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
                            </svg>
                            <span>Dashboard</span>
                        </a>

                        <a href="${base}ticket-management.html" class="${cls('tickets')}">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"/>
                            </svg>
                            <span>${isAdmin ? 'Manage Tickets' : 'My Tickets'}</span>
                        </a>

                        ${isAdmin ? `
                            <div class="sidebar-section">Compliance</div>
                            <a href="${base}compliance/dpa-reports.html" class="${cls('dpa')}">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                                </svg>
                                <span>DPA Reports</span>
                            </a>

                            <a href="${base}compliance/ra10175.html" class="${cls('ra10175')}">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                                </svg>
                                <span>RA 10175 Monitoring</span>
                            </a>

                            <div class="sidebar-section">Intelligence</div>
                            <a href="${base}ai-analysis.html" class="${cls('ai')}">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                                </svg>
                                <span>AI Analysis</span>
                                <span class="badge">AI</span>
                            </a>

                            <div class="sidebar-section">Administration</div>
                            <a href="${base}admin/audit-logs.html" class="${cls('audit')}">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                                </svg>
                                <span>Audit Logs</span>
                            </a>

                            <a href="${base}admin/users.html" class="${cls('users')}">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
                                </svg>
                                <span>Users</span>
                            </a>

                            <a href="${base}admin/settings.html" class="${cls('settings')}">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/>
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                </svg>
                                <span>Settings</span>
                            </a>
                        ` : ''}

                        <div class="sidebar-divider"></div>

                        <button id="signOutBtn" type="button" class="w-full sidebar-link text-red-400 hover:text-red-300 hover:bg-red-500/10">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                            </svg>
                            <span>Sign Out</span>
                        </button>
                    </nav>
                </aside>
            `;

            document.getElementById('signOutBtn').addEventListener('click', () => {
                CyberRiskStore.logoutUser();
            });
        }
    }

    return { render };
})();
