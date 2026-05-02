/**
 * state.js
 * Lightweight state management for the EBMS SPA
 */

// Initial mock data
const mockCustomers = [
    { id: 'CUST-001', name: 'John Doe', email: 'john@example.com', phone: '+1 555-0100', address: '123 Main St, Apt 4B', joined: '2025-10-15' },
    { id: 'CUST-002', name: 'Jane Smith', email: 'jane@example.com', phone: '+1 555-0101', address: '456 Oak Ave', joined: '2025-11-20' },
    { id: 'CUST-003', name: 'Robert Johnson', email: 'robert@example.com', phone: '+1 555-0102', address: '789 Pine Rd', joined: '2026-01-05' },
    { id: 'CUST-004', name: 'Emily Davis', email: 'emily@example.com', phone: '+1 555-0103', address: '321 Cedar Ln', joined: '2026-03-12' }
];

const mockBills = [
    { id: 'BILL-1001', customerId: 'CUST-001', period: 'Apr 2026', units: 350, amount: 105.00, dueDate: '2026-05-15', status: 'Pending' },
    { id: 'BILL-1002', customerId: 'CUST-002', period: 'Apr 2026', units: 210, amount: 63.00, dueDate: '2026-05-15', status: 'Paid' },
    { id: 'BILL-1003', customerId: 'CUST-003', period: 'Apr 2026', units: 420, amount: 126.00, dueDate: '2026-05-15', status: 'Pending' },
    { id: 'BILL-998', customerId: 'CUST-001', period: 'Mar 2026', units: 320, amount: 96.00, dueDate: '2026-04-15', status: 'Paid' },
    { id: 'BILL-999', customerId: 'CUST-004', period: 'Mar 2026', units: 500, amount: 150.00, dueDate: '2026-04-15', status: 'Overdue' }
];

const mockTickets = [
    { id: 'TKT-101', customerId: 'CUST-001', subject: 'Faulty Meter Reading', status: 'Open', date: '2026-05-01' },
    { id: 'TKT-102', customerId: 'CUST-002', subject: 'Billing Discrepancy', status: 'Resolved', date: '2026-04-20' }
];

// App State
const state = {
    user: null, // { role: 'admin' | 'customer', customerId?: 'CUST-001', name: 'Admin User' }
    customers: [...mockCustomers],
    bills: [...mockBills],
    tickets: [...mockTickets],
    settings: {
        ratePerUnit: 0.30,
        fixedCharge: 15.00
    },
    
    // Auth actions
    login(role, customerId = null) {
        if (role === 'admin') {
            this.user = { role: 'admin', name: 'System Admin' };
        } else if (role === 'customer') {
            const customer = this.customers.find(c => c.id === customerId);
            if (customer) {
                this.user = { role: 'customer', customerId: customer.id, name: customer.name };
            }
        }
        // Dispatch event
        window.dispatchEvent(new Event('statechange'));
    },
    
    logout() {
        this.user = null;
        window.dispatchEvent(new Event('statechange'));
    },
    
    // Data actions
    addBill(billData) {
        const newBill = {
            id: `BILL-${Math.floor(1000 + Math.random() * 9000)}`,
            ...billData,
            status: 'Pending'
        };
        this.bills.unshift(newBill);
        window.dispatchEvent(new Event('statechange'));
        return newBill;
    },
    
    deleteCustomer(customerId) {
        this.customers = this.customers.filter(c => c.id !== customerId);
        // Cascade delete or mark bills as orphaned (for simplicity, we cascade)
        this.bills = this.bills.filter(b => b.customerId !== customerId);
        window.dispatchEvent(new Event('statechange'));
    },

    addCustomer(customerData) {
        // Mock ID generation
        const newId = `CUST-00${this.customers.length + 1}`;
        const newCustomer = {
            id: newId,
            joined: new Date().toISOString().split('T')[0],
            ...customerData
        };
        this.customers.push(newCustomer);
        window.dispatchEvent(new Event('statechange'));
        return newCustomer;
    },

    updateBillStatus(billId, newStatus) {
        const bill = this.bills.find(b => b.id === billId);
        if (bill) {
            bill.status = newStatus;
            window.dispatchEvent(new Event('statechange'));
        }
    },

    payBill(billId, paymentDetails) {
        // In a real app, integrate with Stripe/PayPal here
        console.log('Processing payment via gateway:', paymentDetails);
        this.updateBillStatus(billId, 'Paid');
    },

    addTicket(ticketData) {
        const newTicket = {
            id: `TKT-${Math.floor(100 + Math.random() * 900)}`,
            status: 'Open',
            date: new Date().toISOString().split('T')[0],
            ...ticketData
        };
        this.tickets.unshift(newTicket);
        window.dispatchEvent(new Event('statechange'));
        return newTicket;
    },

    resolveTicket(ticketId) {
        const ticket = this.tickets.find(t => t.id === ticketId);
        if (ticket) {
            ticket.status = 'Resolved';
            window.dispatchEvent(new Event('statechange'));
        }
    },

    updateSettings(newSettings) {
        this.settings = { ...this.settings, ...newSettings };
        window.dispatchEvent(new Event('statechange'));
    },
    
    // Selectors
    getCustomerBills(customerId) {
        return this.bills.filter(b => b.customerId === customerId);
    },
    
    getCustomerPendingAmount(customerId) {
        const customerBills = this.getCustomerBills(customerId);
        return customerBills
            .filter(b => b.status === 'Pending' || b.status === 'Overdue')
            .reduce((sum, bill) => sum + bill.amount, 0);
    },
    
    getAdminStats() {
        const totalCustomers = this.customers.length;
        const totalBills = this.bills.length;
        const pendingRevenue = this.bills
            .filter(b => b.status === 'Pending' || b.status === 'Overdue')
            .reduce((sum, bill) => sum + bill.amount, 0);
            
        return { totalCustomers, totalBills, pendingRevenue };
    }
};

window.appState = state;
