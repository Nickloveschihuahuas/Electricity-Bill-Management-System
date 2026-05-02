/**
 * views.js
 * Specific view generators and view-specific logic
 */

const Views = {
    // --- Utils ---
    openModal(id) {
        document.getElementById(id).classList.add('active');
    },
    
    closeModal(id) {
        document.getElementById(id).classList.remove('active');
    },

    // --- Common Views ---
    Login() {
        const customerOptions = appState.customers.map(c => 
            `<option value="${c.id}">${c.name} (${c.id})</option>`
        ).join('');

        return `
            <div class="login-container">
                <div class="login-card">
                    <div class="login-logo">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--accent-color)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 1rem;"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>
                    </div>
                    <h2>Welcome to EBMS</h2>
                    <p class="login-subtitle">Select your role to continue</p>
                    
                    <div class="role-selector">
                        <button class="role-btn" onclick="appState.login('admin')">
                            Login as Admin
                        </button>
                        
                        <div style="margin: var(--space-4) 0; color: var(--text-tertiary); position: relative;">
                            <hr style="border: none; border-top: 1px solid var(--border-color);">
                            <span style="position: absolute; top: -10px; left: 50%; transform: translateX(-50%); background: var(--bg-color); padding: 0 10px; font-size: 0.875rem;">OR</span>
                        </div>

                        <div class="form-group text-left">
                            <label class="form-label">Select Customer Account</label>
                            <select id="login-customer-id" class="form-control">
                                ${customerOptions}
                            </select>
                        </div>
                        <button class="role-btn" style="background: var(--surface-color)" onclick="appState.login('customer', document.getElementById('login-customer-id').value)">
                            Login as Customer
                        </button>
                    </div>
                </div>
            </div>
        `;
    },

    // --- Admin Views ---
    AdminDashboard() {
        const stats = appState.getAdminStats();
        
        // Get recent 5 bills
        const recentBills = [...appState.bills].slice(0, 5);
        const rows = recentBills.map(bill => `
            <tr>
                <td>${bill.id}</td>
                <td>${appState.customers.find(c => c.id === bill.customerId)?.name || 'Unknown'}</td>
                <td>${bill.period}</td>
                <td>$${bill.amount.toFixed(2)}</td>
                <td>${Components.Badge(bill.status)}</td>
            </tr>
        `).join('');

        const content = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Admin Dashboard</h1>
                    <p class="page-subtitle">Overview of system metrics</p>
                </div>
                <a href="#admin/bills" class="btn btn-primary">Manage Bills</a>
            </div>

            <div class="dashboard-stats">
                ${Components.StatCard('Total Customers', stats.totalCustomers)}
                ${Components.StatCard('Total Bills Generated', stats.totalBills)}
                ${Components.StatCard('Pending Revenue', stats.pendingRevenue, true)}
            </div>

            <div class="table-container">
                <div class="table-header">
                    <h2 style="font-size: 1.125rem; font-weight: 600;">Recent Bills</h2>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Bill ID</th>
                            <th>Customer</th>
                            <th>Period</th>
                            <th>Amount</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.length ? rows : '<tr><td colspan="5" class="text-center text-secondary">No recent bills found.</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;

        return Components.Layout(content, 'admin', 'admin/dashboard');
    },

    AdminCustomers() {
        const rows = appState.customers.map(c => `
            <tr>
                <td>${c.id}</td>
                <td>
                    <div style="font-weight: 700">${c.name}</div>
                    <div style="font-size: 0.75rem; color: var(--text-secondary)">${c.email}</div>
                </td>
                <td>${c.phone}</td>
                <td>${c.joined}</td>
                <td class="text-right">
                    <button class="btn btn-sm btn-danger" onclick="Views.handleDeleteCustomer('${c.id}')">Delete</button>
                </td>
            </tr>
        `).join('');

        const modalBody = `
            <form id="addCustomerForm" onsubmit="Views.handleAddCustomer(event)">
                <div class="flex gap-4">
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">Full Name</label>
                        <input type="text" class="form-control" name="name" required>
                    </div>
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">Meter Number</label>
                        <input type="text" class="form-control" name="meter_no" required>
                    </div>
                </div>
                <div class="form-group">
                    <label class="form-label">Address</label>
                    <input type="text" class="form-control" name="address" required>
                </div>
                <div class="flex gap-4">
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">City</label>
                        <input type="text" class="form-control" name="city" required>
                    </div>
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">State</label>
                        <input type="text" class="form-control" name="state" required>
                    </div>
                </div>
                <div class="flex gap-4">
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-control" name="email" required>
                    </div>
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">Phone</label>
                        <input type="tel" class="form-control" name="phone" required>
                    </div>
                </div>
                <hr style="margin: var(--space-4) 0; border: none; border-top: 1px dashed var(--border-color);">
                <div class="flex gap-4">
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">Username</label>
                        <input type="text" class="form-control" name="username" required>
                    </div>
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">Password</label>
                        <input type="password" class="form-control" name="password" required>
                    </div>
                </div>
            </form>
        `;

        const modalFooter = `
            <button class="btn btn-outline" onclick="Views.closeModal('addCustomerModal')">Cancel</button>
            <button class="btn btn-primary" form="addCustomerForm" type="submit">Save Customer</button>
        `;

        const content = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Customers</h1>
                    <p class="page-subtitle">Manage customer accounts</p>
                </div>
                <button class="btn btn-primary" onclick="Views.openModal('addCustomerModal')">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    Add Customer
                </button>
            </div>

            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Customer Info</th>
                            <th>Phone</th>
                            <th>Joined Date</th>
                            <th class="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.length ? rows : '<tr><td colspan="5" class="text-center text-secondary">No customers found.</td></tr>'}
                    </tbody>
                </table>
            </div>

            ${Components.Modal('addCustomerModal', 'Add New Customer', modalBody, modalFooter)}
        `;

        return Components.Layout(content, 'admin', 'admin/customers');
    },

    handleAddCustomer(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        appState.addCustomer(data);
        Views.closeModal('addCustomerModal');
    },

    handleDeleteCustomer(id) {
        if (confirm(`Are you sure you want to delete customer ${id}? This will also delete their bills.`)) {
            appState.deleteCustomer(id);
        }
    },

    AdminBills() {
        const rows = appState.bills.map(b => `
            <tr>
                <td>${b.id}</td>
                <td>
                    <div style="font-weight: 700">${appState.customers.find(c => c.id === b.customerId)?.name || b.customerId}</div>
                    <div style="font-size: 0.75rem; color: var(--text-secondary)">${b.customerId}</div>
                </td>
                <td>${b.period}</td>
                <td>${b.units}</td>
                <td>$${b.amount.toFixed(2)}</td>
                <td>${b.dueDate}</td>
                <td>${Components.Badge(b.status)}</td>
                <td class="text-right">
                    ${b.status !== 'Paid' ? `<button class="btn btn-sm btn-outline" onclick="Views.handleProcessPayment('${b.id}')">Mark Paid</button>` : ''}
                </td>
            </tr>
        `).join('');

        const customerOptions = appState.customers.map(c => 
            `<option value="${c.id}">${c.name} (${c.id})</option>`
        ).join('');

        const modalBody = `
            <form id="addBillForm" onsubmit="Views.handleAddBill(event)">
                <div class="form-group">
                    <label class="form-label">Customer</label>
                    <select class="form-control" name="customerId" required>
                        <option value="">Select Customer</option>
                        ${customerOptions}
                    </select>
                </div>
                <div class="flex gap-4">
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">Billing Period</label>
                        <input type="text" class="form-control" name="period" placeholder="e.g. May 2026" required>
                    </div>
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">Due Date</label>
                        <input type="date" class="form-control" name="dueDate" required>
                    </div>
                </div>
                <div class="flex gap-4">
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">Units Consumed</label>
                        <input type="number" class="form-control" name="units" id="billUnits" oninput="Views.calculateBill()" required>
                    </div>
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">Calculated Amount ($)</label>
                        <input type="number" step="0.01" class="form-control" name="amount" id="billAmount" readonly>
                    </div>
                </div>
            </form>
        `;

        const modalFooter = `
            <button class="btn btn-outline" onclick="Views.closeModal('addBillModal')">Cancel</button>
            <button class="btn btn-primary" form="addBillForm" type="submit">Create Bill</button>
        `;

        const content = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Bills</h1>
                    <p class="page-subtitle">View and manage all bills</p>
                </div>
                <div class="flex gap-2">
                    <button class="btn btn-outline" onclick="Views.exportBillsCSV()">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                        Export CSV
                    </button>
                    <button class="btn btn-primary" onclick="Views.openModal('addBillModal')">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        Add New Bill
                    </button>
                </div>
            </div>

            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Bill ID</th>
                            <th>Customer</th>
                            <th>Period</th>
                            <th>Units</th>
                            <th>Amount</th>
                            <th>Due Date</th>
                            <th>Status</th>
                            <th class="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.length ? rows : '<tr><td colspan="8" class="text-center text-secondary">No bills found.</td></tr>'}
                    </tbody>
                </table>
            </div>
            
            ${Components.Modal('addBillModal', 'Add New Bill', modalBody, modalFooter)}
        `;

        return Components.Layout(content, 'admin', 'admin/bills');
    },

    handleProcessPayment(billId) {
        if (confirm(`Mark bill ${billId} as Paid?`)) {
            appState.updateBillStatus(billId, 'Paid');
        }
    },

    exportBillsCSV() {
        if (!appState.bills.length) return;
        const headers = Object.keys(appState.bills[0]);
        const csv = [
            headers.join(','),
            ...appState.bills.map(b => headers.map(h => JSON.stringify(b[h])).join(','))
        ].join('\\n');
        
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'bills.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    },

    calculateBill() {
        const units = parseFloat(document.getElementById('billUnits').value) || 0;
        const ratePerUnit = appState.settings.ratePerUnit;
        const fixedCharge = appState.settings.fixedCharge;
        const amount = (units * ratePerUnit) + fixedCharge;
        document.getElementById('billAmount').value = amount.toFixed(2);
    },

    handleAddBill(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const billData = {
            customerId: formData.get('customerId'),
            period: formData.get('period'),
            dueDate: formData.get('dueDate'),
            units: parseFloat(formData.get('units')),
            amount: parseFloat(formData.get('amount'))
        };
        
        appState.addBill(billData);
        Views.closeModal('addBillModal');
        // Router will re-render due to state change
    },

    AdminSettings() {
        const content = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Tariff Settings</h1>
                    <p class="page-subtitle">Configure billing rates and fixed charges</p>
                </div>
            </div>
            
            <div class="card" style="max-width: 600px;">
                <form onsubmit="event.preventDefault(); appState.updateSettings({ ratePerUnit: parseFloat(this.rate.value), fixedCharge: parseFloat(this.fixed.value) }); alert('Settings updated');">
                    <div class="form-group">
                        <label class="form-label">Rate Per Unit ($)</label>
                        <input type="number" step="0.01" class="form-control" name="rate" value="${appState.settings.ratePerUnit}" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Fixed Charge ($)</label>
                        <input type="number" step="0.01" class="form-control" name="fixed" value="${appState.settings.fixedCharge}" required>
                    </div>
                    <button class="btn btn-primary mt-4" type="submit">Save Changes</button>
                </form>
            </div>
        `;
        return Components.Layout(content, 'admin', 'admin/settings');
    },

    AdminSupport() {
        const rows = appState.tickets.map(t => `
            <tr>
                <td>${t.id}</td>
                <td>
                    <div style="font-weight: 700">${appState.customers.find(c => c.id === t.customerId)?.name || t.customerId}</div>
                    <div style="font-size: 0.75rem; color: var(--text-secondary)">${t.customerId}</div>
                </td>
                <td>${t.subject}</td>
                <td>${t.date}</td>
                <td>${Components.Badge(t.status)}</td>
                <td class="text-right">
                    ${t.status === 'Open' ? `<button class="btn btn-sm btn-outline" onclick="appState.resolveTicket('${t.id}')">Resolve</button>` : ''}
                </td>
            </tr>
        `).join('');

        const content = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Support Tickets</h1>
                    <p class="page-subtitle">Manage customer complaints and issues</p>
                </div>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Ticket ID</th>
                            <th>Customer</th>
                            <th>Subject</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th class="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.length ? rows : '<tr><td colspan="6" class="text-center text-secondary">No tickets found.</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;
        return Components.Layout(content, 'admin', 'admin/support');
    },

    // --- Customer Views ---
    CustomerDashboard() {
        const customerId = appState.user.customerId;
        const bills = appState.getCustomerBills(customerId);
        const pendingAmount = appState.getCustomerPendingAmount(customerId);
        
        const recentBills = [...bills].slice(0, 3);
        const rows = recentBills.map(bill => `
            <tr>
                <td>${bill.id}</td>
                <td>${bill.period}</td>
                <td>$${bill.amount.toFixed(2)}</td>
                <td>${bill.dueDate}</td>
                <td>${Components.Badge(bill.status)}</td>
            </tr>
        `).join('');

        const content = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Welcome back, ${appState.user.name.split(' ')[0]}</h1>
                    <p class="page-subtitle">Your energy usage and billing overview</p>
                </div>
            </div>

            <div class="dashboard-stats">
                ${Components.StatCard('Total Bills', bills.length)}
                ${Components.StatCard('Pending Payment', pendingAmount, true)}
            </div>

            <div class="table-container">
                <div class="table-header">
                    <h2 style="font-size: 1.125rem; font-weight: 600;">Recent Bills</h2>
                    <a href="#customer/bills" class="btn btn-sm btn-outline">View All</a>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>Bill ID</th>
                            <th>Period</th>
                            <th>Amount</th>
                            <th>Due Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.length ? rows : '<tr><td colspan="5" class="text-center text-secondary">No recent bills found.</td></tr>'}
                    </tbody>
                </table>
            </div>
        `;

        return Components.Layout(content, 'customer', 'customer/dashboard');
    },

    CustomerBills() {
        const customerId = appState.user.customerId;
        const bills = appState.getCustomerBills(customerId);
        
        const rows = bills.map(bill => `
            <tr>
                <td>${bill.id}</td>
                <td>${bill.period}</td>
                <td>${bill.units}</td>
                <td>$${bill.amount.toFixed(2)}</td>
                <td>${bill.dueDate}</td>
                <td>${Components.Badge(bill.status)}</td>
                <td class="text-right">
                    ${bill.status === 'Pending' ? `<button class="btn btn-sm btn-primary" onclick="Views.openPaymentModal('${bill.id}', ${bill.amount})">Pay Now</button>` : ''}
                </td>
            </tr>
        `).join('');

        const modalBody = `
            <form id="paymentForm" onsubmit="Views.handlePaymentSubmit(event)">
                <input type="hidden" id="payBillId" name="billId">
                <div class="card" style="background: #f9fafb; margin-bottom: 1rem; border: 1px dashed var(--border-color);">
                    <div style="font-size: 0.85rem; color: var(--text-secondary);">Amount Due</div>
                    <div style="font-size: 2rem; font-weight: 700;" id="payAmountDisplay">$0.00</div>
                </div>
                <div class="form-group">
                    <label class="form-label">Card Number</label>
                    <input type="text" class="form-control" placeholder="0000 0000 0000 0000" required>
                </div>
                <div class="flex gap-4">
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">Expiry</label>
                        <input type="text" class="form-control" placeholder="MM/YY" required>
                    </div>
                    <div class="form-group" style="flex: 1">
                        <label class="form-label">CVC</label>
                        <input type="text" class="form-control" placeholder="123" required>
                    </div>
                </div>
            </form>
        `;

        const modalFooter = `
            <button class="btn btn-outline" onclick="Views.closeModal('paymentModal')">Cancel</button>
            <button class="btn btn-primary" form="paymentForm" type="submit">Confirm Payment</button>
        `;

        const content = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">My Bills</h1>
                    <p class="page-subtitle">History of all your electricity bills</p>
                </div>
            </div>

            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Bill ID</th>
                            <th>Period</th>
                            <th>Units</th>
                            <th>Amount</th>
                            <th>Due Date</th>
                            <th>Status</th>
                            <th class="text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.length ? rows : '<tr><td colspan="7" class="text-center text-secondary">No bills found.</td></tr>'}
                    </tbody>
                </table>
            </div>

            ${Components.Modal('paymentModal', 'Secure Checkout', modalBody, modalFooter)}
        `;

        return Components.Layout(content, 'customer', 'customer/bills');
    },

    openPaymentModal(billId, amount) {
        document.getElementById('payBillId').value = billId;
        document.getElementById('payAmountDisplay').innerText = '$' + amount.toFixed(2);
        Views.openModal('paymentModal');
    },

    handlePaymentSubmit(e) {
        e.preventDefault();
        const billId = document.getElementById('payBillId').value;
        appState.payBill(billId, { method: 'Credit Card' });
        Views.closeModal('paymentModal');
        alert('Payment successful!');
    },

    CustomerAnalytics() {
        const customerId = appState.user.customerId;
        const bills = appState.getCustomerBills(customerId).slice(0, 6).reverse();
        
        // Map bills to chart data points
        const dataPoints = bills.map(b => ({
            label: b.period.split(' ')[0], // just month
            value: b.units
        }));

        const content = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Usage Analytics</h1>
                    <p class="page-subtitle">Your power consumption trends (Units)</p>
                </div>
            </div>
            
            <div class="card">
                ${dataPoints.length > 0 ? Components.MockChart(dataPoints) : '<p>Not enough data to display analytics.</p>'}
            </div>
        `;
        return Components.Layout(content, 'customer', 'customer/analytics');
    },

    CustomerSupport() {
        const customerId = appState.user.customerId;
        const tickets = appState.tickets.filter(t => t.customerId === customerId);
        
        const rows = tickets.map(t => `
            <tr>
                <td>${t.id}</td>
                <td>${t.subject}</td>
                <td>${t.date}</td>
                <td>${Components.Badge(t.status)}</td>
            </tr>
        `).join('');

        const modalBody = `
            <form id="ticketForm" onsubmit="event.preventDefault(); appState.addTicket({ customerId: '${customerId}', subject: this.subject.value }); Views.closeModal('ticketModal');">
                <div class="form-group">
                    <label class="form-label">Subject / Issue</label>
                    <input type="text" class="form-control" name="subject" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Details</label>
                    <textarea class="form-control" rows="4" required></textarea>
                </div>
            </form>
        `;

        const content = `
            <div class="page-header">
                <div>
                    <h1 class="page-title">Support</h1>
                    <p class="page-subtitle">Raise and track issues</p>
                </div>
                <button class="btn btn-primary" onclick="Views.openModal('ticketModal')">New Ticket</button>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Ticket ID</th>
                            <th>Subject</th>
                            <th>Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.length ? rows : '<tr><td colspan="4" class="text-center text-secondary">No tickets found.</td></tr>'}
                    </tbody>
                </table>
            </div>
            ${Components.Modal('ticketModal', 'Raise Support Ticket', modalBody, '<button class="btn btn-outline" onclick="Views.closeModal(\\\'ticketModal\\\')">Cancel</button><button class="btn btn-primary" form="ticketForm" type="submit">Submit</button>')}
        `;
        return Components.Layout(content, 'customer', 'customer/support');
    }
};

window.Views = Views;
