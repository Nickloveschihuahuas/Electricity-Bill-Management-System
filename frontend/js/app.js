/**
 * app.js
 * Main entry point, router, and initialization
 */

const App = {
    rootElement: document.getElementById('app'),
    
    init() {
        // Listen for hash changes for routing
        window.addEventListener('hashchange', () => this.render());
        
        // Listen for state changes (e.g. login, add bill) to trigger re-renders
        window.addEventListener('statechange', () => {
            // If logged out, reset hash to root
            if (!appState.user) {
                window.location.hash = '';
            } else if (window.location.hash === '' || window.location.hash === '#') {
                // If logged in and at root, redirect to respective dashboard
                window.location.hash = appState.user.role === 'admin' ? '#admin/dashboard' : '#customer/dashboard';
            }
            this.render();
        });

        // Initial render
        this.render();
    },
    
    render() {
        const hash = window.location.hash.replace('#', '') || 'login';
        
        // Auth guard
        if (!appState.user && hash !== 'login') {
            window.location.hash = 'login';
            return;
        }

        let html = '';

        if (!appState.user) {
            html = Views.Login();
        } else {
            // Role guards & Routing
            const role = appState.user.role;
            
            // Basic role enforcement
            if (hash.startsWith('admin') && role !== 'admin') {
                window.location.hash = 'customer/dashboard';
                return;
            }
            if (hash.startsWith('customer') && role !== 'customer') {
                window.location.hash = 'admin/dashboard';
                return;
            }

            // Route mapping
            switch (hash) {
                case 'admin/dashboard':
                    html = Views.AdminDashboard();
                    break;
                case 'admin/customers':
                    html = Views.AdminCustomers();
                    break;
                case 'admin/bills':
                    html = Views.AdminBills();
                    break;
                case 'admin/settings':
                    html = Views.AdminSettings();
                    break;
                case 'admin/support':
                    html = Views.AdminSupport();
                    break;
                case 'customer/dashboard':
                    html = Views.CustomerDashboard();
                    break;
                case 'customer/bills':
                    html = Views.CustomerBills();
                    break;
                case 'customer/analytics':
                    html = Views.CustomerAnalytics();
                    break;
                case 'customer/support':
                    html = Views.CustomerSupport();
                    break;
                default:
                    // Fallback
                    window.location.hash = role === 'admin' ? 'admin/dashboard' : 'customer/dashboard';
                    return;
            }
        }

        // Apply HTML and set up any generic event listeners if needed
        // (We use inline onclick for simplicity in this vanilla implementation)
        this.rootElement.innerHTML = html;
        
        // Setup modal backdrop click to close
        const backdrops = document.querySelectorAll('.modal-backdrop');
        backdrops.forEach(backdrop => {
            backdrop.onclick = (e) => {
                if (e.target === backdrop) {
                    backdrop.classList.remove('active');
                }
            };
        });
    }
};

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
