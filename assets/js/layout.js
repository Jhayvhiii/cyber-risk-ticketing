/**
 * CyberRisk TMS - Responsive Shared Header & Sidebar Layout Renderer
 */

const CyberRiskLayout = (() => {
    async function render(activeKey, currentUser) {
        const user = currentUser || await CyberRiskStore.getCurrentUser();
        if (!user) return;

        const base = CyberRiskStore.getBasePath();
        const isAdmin = user.role === 'ADMIN';
        const settings = await CyberRiskStore.getSettings();
        const initials = (user.name || 'U').substring(0, 2).toUpperCase();
        const roleLabel = isAdmin ? 'Administrator' : 'User';
        const rolePillClass = isAdmin ? 'role-pill-admin' : 'role-pill-user';

        let showDot = false;
        let notifs = [];
        if (isAdmin) {
            const [tickets, activities] = await Promise.all([
                CyberRiskStore.getTickets(),
                CyberRiskStore.getActivities(5)
            ]);
            const cutoff = Date.now() - 24 * 3600 * 1000;
            showDot = tickets.some(t => new Date(t.created_at).getTime() >= cutoff);
            notifs = activities;
        } else {
            notifs = await CyberRiskStore.getActivities(5);
        }

        const notifItemsHtml = notifs.length
            ? notifs.map(n => `
                <div class="p-3 border-b border-gray-800/60 hover:bg-white/[0.03] transition-colors">
                    <p class="text-xs text-slate-200 leading-relaxed">
                        <span class="font-semibold text-cyan-400">${CyberRiskStore.escapeHtml(n.user_name)}</span>
                        <span class="text-slate-400">·</span> ${CyberRiskStore.escapeHtml(n.action.replace(/_/g, ' '))}
                    </p>
                    ${n.details ? `<p class="text-[11px] text-slate-400 mt-0.5 truncate">${CyberRiskStore.escapeHtml(n.details)}</p>` : ''}
                    <p class="text-[10px] text-slate-500 mt-1">${CyberRiskStore.formatShortDateTime(n.created_at)}</p>
                </div>
            `).join('')
            : '<div class="p-5 text-center text-xs text-slate-500">No recent activity yet</div>';

        const headerContainer = document.getElementById('app-header');
        if (headerContainer) {
            headerContainer.innerHTML = `
                <header class="header">
                    <div class="flex items-center gap-3">
                        <button id="mobileMenuBtn" type="button" class="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors" aria-label="Toggle Menu">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
                            </svg>
                        </button>
                        <a href="${base}dashboard.html" class="flex items-center gap-3">
                            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                                <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                                </svg>
                            </div>
                            <div>
                                <div class="flex items-center gap-2">
                                    <span class="text-base sm:text-lg font-bold text-white tracking-tight">${CyberRiskStore.escapeHtml(settings.site_name || 'CyberRisk TMS')}</span>
                                    <span class="hidden sm:inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-full ${rolePillClass}">${roleLabel}</span>
                                </div>
                                <p class="hidden sm:block text-[10px] text-cyan-400/80 font-medium tracking-wider uppercase">Philippine Cyber Risk &amp; Compliance</p>
                            </div>
                        </a>
                    </div>

                    <div class="flex items-center gap-2 sm:gap-3">
                        <button id="themeToggleBtn" type="button" class="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors" title="Switch Light / Dark Mode" aria-label="Switch Theme">
                            ${CyberRiskTheme.getToggleIcon(CyberRiskTheme.getTheme())}
                        </button>

                        <div class="relative">
                            <button id="notifBellBtn" type="button" class="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors" title="Recent Activity">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                                </svg>
                                ${showDot ? '<span class="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-[#0f172a]"></span>' : ''}
                            </button>

                            <div id="notifDropdown" class="hidden fixed sm:absolute right-3 sm:right-0 top-[64px] sm:top-auto sm:mt-2 w-[calc(100vw-1.5rem)] sm:w-80 bg-[#0f172a] border border-slate-700/60 rounded-xl shadow-2xl z-50 overflow-hidden">
                                <div class="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                                    <h3 class="text-sm font-semibold text-white">Recent Activity</h3>
                                    <span class="text-[10px] text-slate-400 uppercase tracking-wider">Live</span>
                                </div>
                                <div class="max-h-72 overflow-y-auto">${notifItemsHtml}</div>
                                ${isAdmin ? `
                                    <div class="p-2.5 border-t border-slate-800 text-center bg-slate-900/60">
                                        <a href="${base}admin/audit-logs.html" class="text-xs font-medium text-cyan-400 hover:text-cyan-300">View All Audit Logs &rarr;</a>
                                    </div>
                                ` : ''}
                            </div>
                        </div>

                        <a href="${base}profile.html" class="flex items-center gap-2.5 hover:bg-white/5 py-1.5 px-2 rounded-xl transition-colors border border-transparent hover:border-slate-700/60" title="View Profile">
                            <div class="w-8 h-8 rounded-full ${isAdmin ? 'bg-gradient-to-br from-purple-500 to-cyan-500' : 'bg-gradient-to-br from-blue-500 to-cyan-400'} flex items-center justify-center shadow-md">
                                <span class="text-xs font-bold text-white">${CyberRiskStore.escapeHtml(initials)}</span>
                            </div>
                            <div class="hidden sm:block text-left">
                                <p class="text-sm font-semibold text-white leading-tight max-w-[140px] truncate">${CyberRiskStore.escapeHtml(user.name)}</p>
                                <p class="text-[11px] text-slate-400 leading-tight max-w-[140px] truncate">${CyberRiskStore.escapeHtml(user.department || roleLabel)}</p>
                            </div>
                        </a>
                    </div>
                </header>
            `;

            const themeBtn = document.getElementById('themeToggleBtn');
            if (themeBtn) {
                themeBtn.addEventListener('click', () => {
                    const next = CyberRiskTheme.toggle();
                    themeBtn.innerHTML = CyberRiskTheme.getToggleIcon(next);
                });
            }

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
                <div id="sidebarBackdrop" class="hidden sidebar-backdrop lg:hidden"></div>
                <aside id="mainSidebar" class="sidebar">
                    <nav class="py-4">
                        <!-- Mobile User Banner -->
                        <div class="lg:hidden mx-2 mb-3 p-3 rounded-xl bg-white/5 border border-slate-700/50 flex items-center gap-3">
                            <div class="w-9 h-9 rounded-full ${isAdmin ? 'bg-gradient-to-br from-purple-500 to-cyan-500' : 'bg-gradient-to-br from-blue-500 to-cyan-400'} flex items-center justify-center flex-shrink-0">
                                <span class="text-xs font-bold text-white">${CyberRiskStore.escapeHtml(initials)}</span>
                            </div>
                            <div class="min-w-0 flex-1">
                                <p class="text-sm font-semibold text-white truncate">${CyberRiskStore.escapeHtml(user.name)}</p>
                                <span class="inline-flex mt-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full ${rolePillClass}">${roleLabel}</span>
                            </div>
                        </div>

                        <div class="sidebar-section">Workspace</div>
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

                        <a href="${base}profile.html" class="${cls('profile')}">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                            </svg>
                            <span>My Profile</span>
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
                    </nav>

                    <div class="pb-4">
                        <div class="sidebar-divider"></div>
                        <button id="signOutBtn" type="button" class="w-full sidebar-link text-red-400 hover:text-red-300 hover:bg-red-500/10">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                            </svg>
                            <span>Logout</span>
                        </button>
                    </div>
                </aside>
            `;

            document.getElementById('signOutBtn').addEventListener('click', () => {
                CyberRiskStore.logoutUser();
            });

            const mobileBtn = document.getElementById('mobileMenuBtn');
            const sidebar = document.getElementById('mainSidebar');
            const backdrop = document.getElementById('sidebarBackdrop');

            if (mobileBtn && sidebar && backdrop) {
                const closeSidebar = () => {
                    sidebar.classList.remove('open');
                    backdrop.classList.add('hidden');
                    document.body.classList.remove('sidebar-open');
                };
                mobileBtn.addEventListener('click', () => {
                    const isOpen = sidebar.classList.toggle('open');
                    backdrop.classList.toggle('hidden', !isOpen);
                    document.body.classList.toggle('sidebar-open', isOpen);
                });
                backdrop.addEventListener('click', closeSidebar);
                sidebar.querySelectorAll('a').forEach(link => link.addEventListener('click', closeSidebar));
            }
        }
    }

    return { render };
})();
