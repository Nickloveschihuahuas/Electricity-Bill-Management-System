/**
 * components.js
 * Reusable HTML string generators for UI components
 */

const Components = {
    Badge(status) {
        let type = 'neutral';
        if (status === 'Paid' || status === 'Resolved') type = 'success';
        if (status === 'Overdue') type = 'danger';
        if (status === 'Pending' || status === 'Open') type = 'warning';
        
        return `<span class="badge ${type}">${status}</span>`;
    },

    StatCard(label, value, isCurrency = false) {
        const displayValue = isCurrency ? `$${Number(value).toFixed(2)}` : value;
        return `
            <div class="card stat-card">
                <span class="stat-label">${label}</span>
                <span class="stat-value">${displayValue}</span>
            </div>
        `;
    },

    Sidebar(role, currentPath) {
        const adminLinks = `
            <a href="#admin/dashboard" class="nav-item ${currentPath === 'admin/dashboard' ? 'active' : ''}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                Dashboard
            </a>
            <a href="#admin/customers" class="nav-item ${currentPath === 'admin/customers' ? 'active' : ''}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                Customers
            </a>
            <a href="#admin/bills" class="nav-item ${currentPath === 'admin/bills' ? 'active' : ''}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                Bills
            </a>
            <a href="#admin/support" class="nav-item ${currentPath === 'admin/support' ? 'active' : ''}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                Support Tickets
            </a>
            <a href="#admin/settings" class="nav-item ${currentPath === 'admin/settings' ? 'active' : ''}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
                Tariff Settings
            </a>
        `;

        const customerLinks = `
            <a href="#customer/dashboard" class="nav-item ${currentPath === 'customer/dashboard' ? 'active' : ''}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                My Overview
            </a>
            <a href="#customer/bills" class="nav-item ${currentPath === 'customer/bills' ? 'active' : ''}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                My Bills
            </a>
            <a href="#customer/analytics" class="nav-item ${currentPath === 'customer/analytics' ? 'active' : ''}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
                Usage Analytics
            </a>
            <a href="#customer/support" class="nav-item ${currentPath === 'customer/support' ? 'active' : ''}">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                Support Tickets
            </a>
        `;

        return `
            <aside class="sidebar">
                <div class="sidebar-brand">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-color)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>
                    EBMS
                </div>
                <nav class="sidebar-nav">
                    ${role === 'admin' ? adminLinks : customerLinks}
                </nav>
                <div class="sidebar-footer">
                    <div class="user-info" style="margin-bottom: var(--space-4);">
                        <div style="font-weight: 500; font-size: 0.875rem;">${appState.user.name}</div>
                        <div style="font-size: 0.75rem; color: var(--text-secondary); text-transform: capitalize;">${appState.user.role}</div>
                    </div>
                    <button class="btn btn-outline" style="width: 100%;" onclick="appState.logout()">
                        Logout
                    </button>
                </div>
            </aside>
        `;
    },

    Layout(content, role, currentPath) {
        return `
            <div class="layout">
                ${this.Sidebar(role, currentPath)}
                <main class="main-content">
                    ${content}
                </main>
            </div>
        `;
    },

    Modal(id, title, body, footer) {
        return `
            <div class="modal-backdrop" id="${id}">
                <div class="modal" onclick="event.stopPropagation()">
                    <div class="modal-header">
                        <h3 class="modal-title">${title}</h3>
                        <button class="btn btn-sm" onclick="Views.closeModal('${id}')">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                        </button>
                    </div>
                    <div class="modal-body">
                        ${body}
                    </div>
                    <div class="modal-footer">
                        ${footer}
                    </div>
                </div>
            </div>
        `;
    },

    MockChart(dataPoints) {
        // Simple CSS bar chart
        const max = Math.max(...dataPoints.map(d => d.value));
        const bars = dataPoints.map(d => {
            const heightPercentage = max === 0 ? 0 : (d.value / max) * 100;
            return `
                <div style="display: flex; flex-direction: column; align-items: center; gap: 8px; flex: 1;">
                    <div style="height: 150px; width: 100%; display: flex; align-items: flex-end; background: #f5f5f5;">
                        <div style="height: ${heightPercentage}%; width: 100%; background: var(--primary-color); transition: height 0.3s ease;"></div>
                    </div>
                    <div style="font-size: 0.75rem; font-weight: 700; color: var(--text-secondary); text-transform: uppercase;">${d.label}</div>
                    <div style="font-size: 0.75rem; font-weight: 700;">${d.value}</div>
                </div>
            `;
        }).join('');

        return `
            <div style="display: flex; gap: 16px; width: 100%; align-items: flex-end; padding: var(--space-4); border: 2px solid var(--border-color); background: var(--surface-color);">
                ${bars}
            </div>
        `;
    }
};

window.Components = Components;
