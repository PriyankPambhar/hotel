// Owner Dashboard JavaScript

class OwnerDashboard {
    constructor() {
        this.token = localStorage.getItem('ownerToken');
        this.currentUser = null;
        this.currentBookingId = null;
        this.init();
    }

    // Room add/remove
    async addRoom() {
        const venue = document.getElementById('venueRoomFilter').value;
        const roomNumber = document.getElementById('newRoomNumber').value.trim();
        const roomType = document.getElementById('newRoomType').value;
        if (!venue || !roomNumber) {
            this.showMessage('Select venue and enter room number', 'error');
            return;
        }
        try {
            const resp = await fetch('/api/rooms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${this.token}` },
                body: JSON.stringify({ venue, room_number: roomNumber, room_type: roomType })
            });
            if (resp.ok) {
                this.showMessage('Room added', 'success');
                this.loadRoomsSummary();
                this.loadRoomDetails();
                document.getElementById('newRoomNumber').value = '';
            } else {
                const data = await resp.json();
                this.showMessage(data.error || 'Failed to add room', 'error');
            }
        } catch (e) {
            this.showMessage('Network error while adding room', 'error');
        }
    }

    async removeRoom() {
        const venue = document.getElementById('venueRoomFilter').value;
        const roomNumber = document.getElementById('newRoomNumber').value.trim();
        if (!venue || !roomNumber) {
            this.showMessage('Select venue and enter room number to remove', 'error');
            return;
        }
        try {
            const resp = await fetch(`/api/rooms/${encodeURIComponent(venue)}/${encodeURIComponent(roomNumber)}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${this.token}` }
            });
            if (resp.ok) {
                this.showMessage('Room removed', 'success');
                this.loadRoomsSummary();
                this.loadRoomDetails();
                document.getElementById('newRoomNumber').value = '';
            } else {
                const data = await resp.json();
                this.showMessage(data.error || 'Failed to remove room', 'error');
            }
        } catch (e) {
            this.showMessage('Network error while removing room', 'error');
        }
    }

    init() {
        this.bindEvents();
        this.checkAuth();
    }

    bindEvents() {
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.login();
        });

        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.logout();
        });

        // Navigation buttons (robust for icon/text click)
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget;
                this.switchSection(target.dataset.section);
            });
        });

        // Filters
        document.getElementById('statusFilter').addEventListener('change', () => {
            this.loadBookings();
        });
        document.getElementById('venueFilter').addEventListener('change', () => {
            this.loadBookings();
        });
        document.getElementById('dateFilter').addEventListener('change', () => {
            this.loadBookings();
        });
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.loadBookings();
        });

        // Booking scope tabs
        document.addEventListener('click', (e) => {
            if (e.target && e.target.matches('.booking-tabs .tab-btn')) {
                document.querySelectorAll('.booking-tabs .tab-btn').forEach(t => t.classList.remove('active'));
                e.target.classList.add('active');
                this.loadBookings();
            }
        });

        // AI Assistant events - with safety checks
        const sendMessageBtn = document.getElementById('sendMessage');
        if (sendMessageBtn) {
            sendMessageBtn.addEventListener('click', () => {
                this.sendAIMessage();
            });
        }
        
        const chatInput = document.getElementById('chatInput');
        if (chatInput) {
            chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendAIMessage();
                }
            });
        }

        // Modal events - safer approach
        const closeBtn = document.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeModal();
            });
        }

        // Booking action buttons - with safety checks
        const confirmBtn = document.getElementById('confirmBookingBtn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => {
                this.updateBookingStatus('confirmed');
            });
        }
        
        const cancelBtn = document.getElementById('cancelBookingBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                this.updateBookingStatus('cancelled');
            });
        }
        
        const completeBtn = document.getElementById('completeBookingBtn');
        if (completeBtn) {
            completeBtn.addEventListener('click', () => {
                this.updateBookingStatus('completed');
            });
        }
        
        const deleteBtn = document.getElementById('deleteBookingBtn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                this.deleteBooking();
            });
        }

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                if (e.target.id === 'bookingModal') {
                    this.closeModal();
                } else if (e.target.id === 'priceModal') {
                    this.closePriceModal();
                }
            }
        });
        // Room management events
        document.getElementById('loadRoomsBtn').addEventListener('click', () => {
            this.loadRoomDetails();
        });
        const addRoomBtn = document.getElementById('addRoomBtn');
        if (addRoomBtn) {
            addRoomBtn.addEventListener('click', () => this.addRoom());
        }
        const removeRoomBtn = document.getElementById('removeRoomBtn');
        if (removeRoomBtn) {
            removeRoomBtn.addEventListener('click', () => this.removeRoom());
        }

        // Maintenance buttons
        const maintenanceBtn = document.getElementById('maintenanceBtn');
        if (maintenanceBtn) {
            maintenanceBtn.addEventListener('click', () => this.showMaintenanceModal('maintenance'));
        }

        const cleaningBtn = document.getElementById('cleaningBtn');
        if (cleaningBtn) {
            cleaningBtn.addEventListener('click', () => this.showMaintenanceModal('cleaning'));
        }

        const completeMaintenanceBtn = document.getElementById('completeMaintenanceBtn');
        if (completeMaintenanceBtn) {
            completeMaintenanceBtn.addEventListener('click', () => this.showCompleteMaintenanceModal());
        }

        // Check-in/Check-out events
        const refreshCheckinBtn = document.getElementById('refreshCheckinBtn');
        if (refreshCheckinBtn) {
            refreshCheckinBtn.addEventListener('click', () => {
                this.loadCheckinData();
            });
        }

        // Check-in filters
        const checkinVenueFilter = document.getElementById('checkinVenueFilter');
        const checkinStatusFilter = document.getElementById('checkinStatusFilter');
        const checkinDateFilter = document.getElementById('checkinDateFilter');

        if (checkinVenueFilter) {
            checkinVenueFilter.addEventListener('change', () => this.loadCheckinData());
        }
        if (checkinStatusFilter) {
            checkinStatusFilter.addEventListener('change', () => this.loadCheckinData());
        }
        if (checkinDateFilter) {
            checkinDateFilter.addEventListener('change', () => this.loadCheckinData());
        }

        // Price management events - with safety checks
        const addPriceBtn = document.getElementById('addPriceBtn');
        if (addPriceBtn) {
            addPriceBtn.addEventListener('click', () => {
                this.showPriceModal();
            });
        }

        const priceUpdateForm = document.getElementById('priceUpdateForm');
        if (priceUpdateForm) {
            priceUpdateForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.updatePrice();
            });
        }

        // Add real-time preview functionality
        ['quickVenue', 'quickPackage', 'quickPrice'].forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.addEventListener('change', () => this.updatePricePreview());
                element.addEventListener('input', () => this.updatePricePreview());
            }
        });

        // Customers section events
        const refreshCustomersBtn = document.getElementById('refreshCustomers');
        if (refreshCustomersBtn) {
            refreshCustomersBtn.addEventListener('click', () => this.loadCustomers());
        }

        const customerSearch = document.getElementById('customerSearch');
        if (customerSearch) {
            customerSearch.addEventListener('input', (e) => this.searchCustomers(e.target.value));
        }

        // Payments section events
        const paymentFilter = document.getElementById('paymentFilter');
        if (paymentFilter) {
            paymentFilter.addEventListener('change', () => this.loadTransactions());
        }

        const paymentDateFilter = document.getElementById('paymentDateFilter');
        if (paymentDateFilter) {
            paymentDateFilter.addEventListener('change', () => this.loadTransactions());
        }

        const exportTransactionsBtn = document.getElementById('exportTransactions');
        if (exportTransactionsBtn) {
            exportTransactionsBtn.addEventListener('click', () => this.exportTransactions());
        }

        // Settings section events
        const settingsTabs = document.querySelectorAll('.settings-tab');
        settingsTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchSettingsTab(e.target.dataset.tab);
            });
        });

        const saveSettingsBtn = document.getElementById('saveSettings');
        if (saveSettingsBtn) {
            saveSettingsBtn.addEventListener('click', () => this.saveSettings());
        }

        const resetSettingsBtn = document.getElementById('resetSettings');
        if (resetSettingsBtn) {
            resetSettingsBtn.addEventListener('click', () => this.resetSettings());
        }

        // Room status tabs
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('tab-btn')) {
                this.filterRooms(e.target.dataset.status);
            }
        });
    }

    checkAuth() {
        if (this.token) {
            this.verifyToken();
        } else {
            this.showLogin();
        }
    }

    async verifyToken() {
        try {
            const response = await fetch('/api/stats', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                this.showDashboard();
                this.loadDashboardData();
            } else {
                this.showLogin();
            }
        } catch (error) {
            console.error('Token verification failed:', error);
            this.showLogin();
        }
    }

    async login() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('loginError');

        console.log('Attempting login with:', { email, password: '***' });
        errorDiv.textContent = '';

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            console.log('Login response:', { status: response.status, data });

            if (response.ok) {
                if (data.user.role !== 'admin') {
                    errorDiv.textContent = 'Access denied. Admin privileges required.';
                    return;
                }

                this.token = data.token;
                this.currentUser = data.user;
                localStorage.setItem('ownerToken', this.token);
                
                this.showDashboard();
                this.loadDashboardData();
            } else {
                errorDiv.textContent = data.error || 'Login failed';
            }
        } catch (error) {
            console.error('Login error:', error);
            errorDiv.textContent = 'Network error. Please try again.';
        }
    }

    logout() {
        this.token = null;
        this.currentUser = null;
        localStorage.removeItem('ownerToken');
        this.showLogin();
    }

    showLogin() {
        document.getElementById('loginModal').style.display = 'flex';
        document.getElementById('dashboard').style.display = 'none';
    }

    showDashboard() {
        document.getElementById('loginModal').style.display = 'none';
        document.getElementById('dashboard').style.display = 'block';
        
        if (this.currentUser) {
            document.getElementById('welcomeMessage').textContent = `Welcome, ${this.currentUser.name}`;
        }
    }

    switchSection(section) {
        // Update navigation
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`).classList.add('active');

        // Update sections
        document.querySelectorAll('.dashboard-section').forEach(sec => {
            sec.classList.remove('active');
        });
        document.getElementById(section).classList.add('active');

        // Load section-specific data
        if (section === 'bookings') {
            this.loadBookings();
        } else if (section === 'analytics') {
            this.loadAnalytics();
        } else if (section === 'ai-insights') {
            this.loadAIInsights();
        } else if (section === 'customers') {
            this.loadCustomers();
        } else if (section === 'payments') {
            this.loadTransactions();
        } else if (section === 'settings') {
            this.loadSettings();
        } else if (section === 'pricing') {
            this.loadPricing();
        } else if (section === 'checkin-checkout') {
            this.loadCheckinData();
        }
    }

    async loadDashboardData() {
        await Promise.all([
            this.loadStats(),
            this.loadRecentBookings()
        ]);
    }

    async loadStats() {
        try {
            const response = await fetch('/api/stats', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const stats = await response.json();
                console.log('Stats received:', stats); // Debug log
                
                document.getElementById('totalBookings').textContent = stats.total || 0;
                document.getElementById('pendingBookings').textContent = stats.pending || 0;
                document.getElementById('confirmedBookings').textContent = stats.confirmed || 0;
                document.getElementById('totalRevenue').textContent = `₹${this.formatNumber(stats.revenue || 0)}`;
            } else {
                console.error('Stats API error:', response.status, await response.text());
            }
        } catch (error) {
            console.error('Failed to load stats:', error);
        }
    }

    async loadRecentBookings() {
        try {
            const response = await fetch('/api/bookings?limit=5', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const bookings = await response.json();
                this.renderRecentBookings(bookings.slice(0, 5));
            }
        } catch (error) {
            console.error('Failed to load recent bookings:', error);
        }
    }

    renderRecentBookings(bookings) {
        const container = document.getElementById('recentBookingsList');
        
        if (bookings.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-calendar-times"></i><h3>No recent bookings</h3><p>New bookings will appear here</p></div>';
            return;
        }

        container.innerHTML = bookings.map(booking => `
            <div class="booking-item" onclick="dashboard.showBookingDetails(${booking.id})">
                <div class="booking-info">
                    <h4>${booking.name}</h4>
                    <p>${booking.hotel_venue} • ${booking.package_type} Package</p>
                    <small>${this.formatDate(booking.booking_date)} at ${booking.booking_time}</small>
                </div>
                <div class="booking-status">
                    <span class="status-badge status-${booking.status}">${booking.status}</span>
                    <div class="booking-amount">₹${this.formatNumber(booking.total_amount)}</div>
                </div>
            </div>
        `).join('');
    }

    async loadBookings() {
        const statusFilter = document.getElementById('statusFilter').value;
        const venueFilter = document.getElementById('venueFilter').value;
        const dateFilter = document.getElementById('dateFilter').value;
        const activeScopeBtn = document.querySelector('.booking-tabs .tab-btn.active');
        const scope = activeScopeBtn ? activeScopeBtn.getAttribute('data-booking-scope') : '';

        let url = '/api/bookings?';
        const params = new URLSearchParams();
        
        if (statusFilter) params.append('status', statusFilter);
        if (venueFilter) params.append('venue', venueFilter);
        if (dateFilter) params.append('date', dateFilter);
        if (scope) params.append('scope', scope);

        try {
            const response = await fetch(url + params.toString(), {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const bookings = await response.json();
                this.renderBookingsTable(bookings);
            }
        } catch (error) {
            console.error('Failed to load bookings:', error);
        }
    }

    renderBookingsTable(bookings) {
        const tbody = document.getElementById('bookingsTableBody');
        
        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="12" class="empty-state"><i class="fas fa-calendar-times"></i><h3>No bookings found</h3><p>Try adjusting your filters</p></td></tr>';
            return;
        }

        tbody.innerHTML = bookings.map(booking => {
            const additionalGuests = booking.additional_guests ? JSON.parse(booking.additional_guests) : [];
            const guestList = additionalGuests.length > 0 ? `<br><small>Additional: ${additionalGuests.join(', ')}</small>` : '';
            
            return `
            <tr>
                <td>#${booking.id}</td>
                <td>
                    <strong>${booking.name}</strong>
                    ${guestList}
                    <br><small>Age: ${booking.age || 'N/A'} | ${booking.nationality || 'N/A'}</small>
                </td>
                <td>
                    ${booking.email}
                    <br><small>${booking.phone || 'No phone'}</small>
                </td>
                <td>${booking.hotel_venue}</td>
                <td>${booking.package_type}</td>
                <td>${booking.num_rooms}</td>
                <td>
                    ${booking.total_guests || booking.num_guests}
                    <br><small>${booking.guests_per_room || 'Standard'}</small>
                </td>
                <td>${this.formatDate(booking.booking_date)}</td>
                <td>${booking.booking_time}</td>
                <td>₹${this.formatNumber(booking.total_amount)}</td>
                <td><span class="status-badge status-${booking.status}">${booking.status}</span></td>
                <td>
                    <button class="action-btn btn-primary" onclick="dashboard.showBookingDetails(${booking.id})">
                        <i class="fas fa-eye"></i> View
                    </button>
                </td>
            </tr>`;
        }).join('');
    }

    async showBookingDetails(bookingId) {
        try {
            const response = await fetch('/api/bookings', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const bookings = await response.json();
                const booking = bookings.find(b => b.id === bookingId);
                
                if (booking) {
                    this.currentBookingId = bookingId;
                    this.renderBookingDetails(booking);
                    document.getElementById('bookingModal').style.display = 'flex';
                }
            }
        } catch (error) {
            console.error('Failed to load booking details:', error);
        }
    }

    renderBookingDetails(booking) {
        const container = document.getElementById('bookingDetails');
        const additionalGuests = booking.additional_guests ? JSON.parse(booking.additional_guests) : [];
        
        container.innerHTML = `
            <div class="booking-details-grid">
                <div class="detail-section">
                    <h3><i class="fas fa-user"></i> Guest Information</h3>
                    <div class="detail-row">
                        <span class="detail-label">Primary Guest:</span>
                        <span class="detail-value">${booking.name}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Age:</span>
                        <span class="detail-value">${booking.age || 'N/A'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Nationality:</span>
                        <span class="detail-value">${booking.nationality || 'N/A'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">ID Type:</span>
                        <span class="detail-value">${booking.id_type || 'N/A'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">ID Number:</span>
                        <span class="detail-value">${booking.id_number || 'N/A'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Address:</span>
                        <span class="detail-value">${booking.address || 'N/A'}</span>
                    </div>
                    ${additionalGuests.length > 0 ? `
                    <div class="detail-row">
                        <span class="detail-label">Additional Guests:</span>
                        <span class="detail-value">${additionalGuests.join(', ')}</span>
                    </div>
                    ` : ''}
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-hotel"></i> Booking Details</h3>
                    <div class="detail-row">
                        <span class="detail-label">Booking ID:</span>
                        <span class="detail-value">#${booking.id}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Hotel Venue:</span>
                        <span class="detail-value">${booking.hotel_venue}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Package Type:</span>
                        <span class="detail-value">${booking.package_type}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Rooms:</span>
                        <span class="detail-value">${booking.num_rooms}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Total Guests:</span>
                        <span class="detail-value">${booking.total_guests || booking.num_guests}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Guest Distribution:</span>
                        <span class="detail-value">${booking.guests_per_room || 'Standard'}</span>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-calendar"></i> Stay Information</h3>
                    <div class="detail-row">
                        <span class="detail-label">Check-in:</span>
                        <span class="detail-value">${this.formatDate(booking.check_in_date)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Check-out:</span>
                        <span class="detail-value">${this.formatDate(booking.check_out_date)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Booking Date:</span>
                        <span class="detail-value">${this.formatDate(booking.booking_date)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Booking Time:</span>
                        <span class="detail-value">${booking.booking_time}</span>
                    </div>
                </div>
                
                <div class="detail-section">
                    <h3><i class="fas fa-credit-card"></i> Payment & Contact</h3>
                    <div class="detail-row">
                        <span class="detail-label">Email:</span>
                        <span class="detail-value">${booking.email}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Phone:</span>
                        <span class="detail-value">${booking.phone || 'N/A'}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Total Amount:</span>
                        <span class="detail-value">₹${this.formatNumber(booking.total_amount)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Status:</span>
                        <span class="detail-value"><span class="status-badge status-${booking.status}">${booking.status}</span></span>
                    </div>
                </div>
            </div>`;
    }

    async updateBookingStatus(status) {
        if (!this.currentBookingId) return;

        try {
            const response = await fetch(`/api/bookings/${this.currentBookingId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({ status })
            });

            if (response.ok) {
                this.showMessage('Booking status updated successfully', 'success');
                this.closeModal();
                this.loadBookings();
                this.loadStats();
            } else {
                const data = await response.json();
                this.showMessage(data.error || 'Failed to update booking', 'error');
            }
        } catch (error) {
            console.error('Failed to update booking status:', error);
            this.showMessage('Network error. Please try again.', 'error');
        }
    }

    async deleteBooking() {
        if (!this.currentBookingId) return;

        if (!confirm('Are you sure you want to delete this booking? This action cannot be undone.')) {
            return;
        }

        try {
            const response = await fetch(`/api/bookings/${this.currentBookingId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                this.showMessage('Booking deleted successfully', 'success');
                this.closeModal();
                this.loadBookings();
                this.loadStats();
            } else {
                const data = await response.json();
                this.showMessage(data.error || 'Failed to delete booking', 'error');
            }
        } catch (error) {
            console.error('Failed to delete booking:', error);
            this.showMessage('Network error. Please try again.', 'error');
        }
    }

    async loadAnalytics() {
        try {
            const response = await fetch('/api/stats', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const stats = await response.json();
                this.renderTopVenues(stats.topVenues);
                this.renderStatusDistribution(stats);
                this.renderCharts(stats.charts || {});
            } else {
                // Show sample analytics data
                this.renderTopVenues([
                    { hotel_venue: 'Mumbai', count: 45 },
                    { hotel_venue: 'Kerala', count: 38 },
                    { hotel_venue: 'Kashmir', count: 32 },
                    { hotel_venue: 'Diu', count: 18 }
                ]);
                this.renderStatusDistribution({
                    pending: 12,
                    confirmed: 35,
                    cancelled: 8,
                    completed: 42
                });
                this.renderCharts({});
            }
        } catch (error) {
            console.error('Failed to load analytics:', error);
            // Show sample data on error
            this.renderTopVenues([
                { hotel_venue: 'Mumbai', count: 45 },
                { hotel_venue: 'Kerala', count: 38 },
                { hotel_venue: 'Kashmir', count: 32 },
                { hotel_venue: 'Diu', count: 18 }
            ]);
            this.renderStatusDistribution({
                pending: 12,
                confirmed: 35,
                cancelled: 8,
                completed: 42
            });
            this.renderCharts({});
        }
    }

    renderCharts(charts) {
        const revenueCtx = document.getElementById('revenueChart');
        const occupancyCtx = document.getElementById('occupancyChart');
        const demographicsCtx = document.getElementById('demographicsChart');
        if (revenueCtx && window.Chart) {
            const labels = charts.revenue?.labels || ['Jan','Feb','Mar','Apr','May','Jun'];
            const data = charts.revenue?.data || [120000,140000,135000,160000,175000,190000];
            new Chart(revenueCtx, {
                type: 'line',
                data: { labels, datasets: [{ label: 'Revenue (₹)', data, borderColor: '#4f46e5', backgroundColor: 'rgba(79,70,229,0.15)', tension: 0.35, fill: true }] },
                options: { responsive: true, plugins: { legend: { display: true } }, scales: { y: { ticks: { callback: (v)=>'₹'+new Intl.NumberFormat('en-IN').format(v) } } } }
            });
        }
        if (occupancyCtx && window.Chart) {
            const labels = charts.occupancy?.labels || ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
            const data = charts.occupancy?.data || [65,70,68,72,80,85,78];
            new Chart(occupancyCtx, {
                type: 'bar',
                data: { labels, datasets: [{ label: 'Occupancy %', data, backgroundColor: '#22c55e' }] },
                options: { responsive: true, scales: { y: { max: 100, min: 0 } } }
            });
        }
        if (demographicsCtx && window.Chart) {
            const labels = charts.demographics?.labels || ['Leisure','Business','Events'];
            const data = charts.demographics?.data || [45,35,20];
            new Chart(demographicsCtx, {
                type: 'doughnut',
                data: { labels, datasets: [{ data, backgroundColor: ['#3b82f6','#f59e0b','#10b981'] }] },
                options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
            });
        }
    }

    renderTopVenues(venues) {
        const container = document.getElementById('topVenues');
        if (!venues || venues.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-map-marker-alt"></i><h3>No venue data</h3><p>Venue statistics will appear here</p></div>';
            return;
        }

        container.innerHTML = venues.map(venue => `
            <div class="venue-item">
                <span class="venue-name">${venue.hotel_venue}</span>
                <span class="venue-count">${venue.count}</span>
            </div>
        `).join('');
    }

    renderStatusDistribution(stats) {
        const container = document.getElementById('statusDistribution');
        
        const statuses = [
            { name: 'Pending', count: stats.pending, class: 'pending' },
            { name: 'Confirmed', count: stats.confirmed, class: 'confirmed' },
            { name: 'Cancelled', count: stats.cancelled, class: 'cancelled' },
            { name: 'Completed', count: stats.completed || 0, class: 'completed' }
        ];

        container.innerHTML = statuses.map(status => `
            <div class="status-item">
                <span class="status-badge status-${status.class}">${status.name}</span>
                <span class="status-count">${status.count}</span>
            </div>
        `).join('');
    }

    closeModal() {
        document.getElementById('bookingModal').style.display = 'none';
        this.currentBookingId = null;
    }

    showMessage(message, type) {
        // Create message element
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.textContent = message;

        // Insert at the top of the main content
        const main = document.querySelector('.dashboard-main');
        main.insertBefore(messageDiv, main.firstChild);

        // Remove after 5 seconds
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }

    formatNumber(num) {
        if (!num) return '0';
        return new Intl.NumberFormat('en-IN').format(num);
    }

    formatDate(dateString) {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('en-IN');
    }

    formatDateTime(dateString) {
        if (!dateString) return '';
        return new Date(dateString).toLocaleString('en-IN');
    }

    // Room Management Methods
    async loadRoomsSummary() {
        try {
            const response = await fetch('/api/rooms-summary', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const summary = await response.json();
                this.renderRoomsSummary(summary);
            }
        } catch (error) {
            console.error('Failed to load rooms summary:', error);
        }
    }

    renderRoomsSummary(summary) {
        const container = document.getElementById('roomSummaryGrid');
        
        if (summary.length === 0) {
            container.innerHTML = '<div class="empty-state"><i class="fas fa-bed"></i><h3>No room data</h3><p>Room information will appear here</p></div>';
            return;
        }

        container.innerHTML = summary.map(venue => `
            <div class="room-summary-card" onclick="dashboard.selectVenue('${venue.venue}')">
                <div class="room-summary-header">
                    <h3 class="venue-name-large">${venue.venue}</h3>
                </div>
                <div class="room-counts">
                    <div class="room-count-item available">
                        <div class="count-number">${venue.available_rooms}</div>
                        <div class="count-label">Available</div>
                    </div>
                    <div class="room-count-item occupied">
                        <div class="count-number">${venue.occupied_rooms}</div>
                        <div class="count-label">Occupied</div>
                    </div>
                    <div class="room-count-item total">
                        <div class="count-number">${venue.total_rooms}</div>
                        <div class="count-label">Total</div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    selectVenue(venue) {
        document.getElementById('venueRoomFilter').value = venue;
        this.loadRoomDetails();
    }

    async loadRoomDetails() {
        const venue = document.getElementById('venueRoomFilter').value;
        
        if (!venue) {
            this.showMessage('Please select a venue first', 'error');
            return;
        }

        try {
            const response = await fetch(`/api/rooms/${venue}`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const roomData = await response.json();
                this.renderRoomDetails(roomData);
                document.getElementById('roomDetails').style.display = 'block';
                document.getElementById('selectedVenueName').textContent = `${venue} - Room Details`;
            }
        } catch (error) {
            console.error('Failed to load room details:', error);
        }
    }

    renderRoomDetails(roomData) {
        this.currentRoomData = roomData;
        this.filterRooms('all');
    }

    filterRooms(status) {
        if (!this.currentRoomData) return;

        // Update tab buttons
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const activeBtn = document.querySelector(`[data-status="${status}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active');
        }

        let rooms = this.currentRoomData.allRooms;
        
        // Filter rooms based on status
        if (status === 'available') {
            rooms = rooms.filter(room => room.room_status === 'available' && !room.is_occupied);
        } else if (status === 'occupied') {
            rooms = rooms.filter(room => room.is_occupied);
        } else if (status === 'cleaning') {
            rooms = rooms.filter(room => room.room_status === 'cleaning_required');
        } else if (status === 'maintenance') {
            rooms = rooms.filter(room => room.room_status === 'maintenance');
        } else if (status === 'out_of_order') {
            rooms = rooms.filter(room => room.room_status === 'out_of_order');
        }
        // 'all' status shows all rooms (no filtering)

        const container = document.getElementById('roomsGrid');
        
        if (rooms.length === 0) {
            container.innerHTML = `<div class="empty-state"><i class="fas fa-bed"></i><h3>No ${status === 'all' ? '' : status} rooms found</h3></div>`;
            return;
        }

        container.innerHTML = rooms.map(room => {
            let statusClass = 'available';
            let statusText = 'Available';
            let statusIcon = 'fas fa-check-circle';
            
            if (room.is_occupied) {
                statusClass = 'occupied';
                statusText = 'Occupied';
                statusIcon = 'fas fa-user';
            } else if (room.room_status === 'cleaning_required') {
                statusClass = 'cleaning';
                statusText = 'Cleaning';
                statusIcon = 'fas fa-broom';
            } else if (room.room_status === 'maintenance') {
                statusClass = 'maintenance';
                statusText = 'Maintenance';
                statusIcon = 'fas fa-tools';
            } else if (room.room_status === 'out_of_order') {
                statusClass = 'out_of_order';
                statusText = 'Out of Order';
                statusIcon = 'fas fa-exclamation-triangle';
            }

            return `
                <div class="room-card ${statusClass}">
                    <div class="room-number">Room ${room.room_number}</div>
                    <div class="room-status ${statusClass}">
                        <i class="${statusIcon}"></i> ${statusText}
                    </div>
                    <div class="room-type">${room.room_type}</div>
                    ${room.is_occupied ? `
                        <div class="guest-info">
                            <strong>Guest:</strong> ${room.guest_name || 'N/A'}<br>
                            <strong>Check-in:</strong> ${this.formatDate(room.check_in_date)}<br>
                            <strong>Check-out:</strong> ${this.formatDate(room.check_out_date)}
                        </div>
                    ` : ''}
                    ${room.room_status === 'maintenance' || room.room_status === 'cleaning_required' ? `
                        <div class="maintenance-info">
                            <strong>Notes:</strong> ${room.maintenance_notes || 'No notes'}
                        </div>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    // Price Management Methods
    async loadPricing() {
        try {
            const response = await fetch('/api/room-prices', {
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                const prices = await response.json();
                this.renderPricing(prices);
            } else {
                console.error('Failed to load pricing:', response.status, response.statusText);
                this.showMessage('Failed to load pricing data', 'error');
            }
        } catch (error) {
            console.error('Failed to load pricing:', error);
            this.showMessage('Network error loading pricing', 'error');
        }
    }

    renderPricing(prices) {
        const tbody = document.getElementById('priceTableBody');
        
        if (prices.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="empty-state"><i class="fas fa-rupee-sign"></i><h3>No pricing data</h3><p>Add room prices to get started</p></td></tr>';
            return;
        }

        tbody.innerHTML = prices.map(price => `
            <tr>
                <td>${price.venue}</td>
                <td>${price.package_type}</td>
                <td class="price-amount">₹${this.formatNumber(price.price_per_room)}</td>
                <td>${this.formatDateTime(price.updated_at)}</td>
                <td>
                    <button class="edit-price-btn" onclick="dashboard.editPrice('${price.venue}', '${price.package_type}', ${price.price_per_room})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                </td>
            </tr>
        `).join('');
    }

    showPriceModal() {
        const modal = document.getElementById('priceModal');
        if (modal) {
            modal.style.display = 'flex';
            // Reset preview
            document.getElementById('pricePreview').style.display = 'none';
            // Focus on first input
            setTimeout(() => {
                const venueSelect = document.getElementById('quickVenue');
                if (venueSelect) {
                    venueSelect.focus();
                }
            }, 100);
        } else {
            this.showMessage('Price update modal not found', 'error');
        }
    }

    closePriceModal() {
        const modal = document.getElementById('priceModal');
        if (modal) {
            modal.style.display = 'none';
            // Reset form when closing
            const form = document.getElementById('priceUpdateForm');
            if (form) {
                form.reset();
            }
        }
    }

    editPrice(venue, packageType, currentPrice) {
        // Populate modal form with current values
        document.getElementById('quickVenue').value = venue;
        document.getElementById('quickPackage').value = packageType;
        document.getElementById('quickPrice').value = currentPrice;
        this.showPriceModal();
    }

    updatePricePreview() {
        const venue = document.getElementById('quickVenue').value;
        const packageType = document.getElementById('quickPackage').value;
        const price = document.getElementById('quickPrice').value;
        
        const preview = document.getElementById('pricePreview');
        
        if (venue && packageType && price) {
            document.getElementById('previewVenue').textContent = `📍 ${venue}`;
            document.getElementById('previewPackage').textContent = `📦 ${packageType} Package`;
            document.getElementById('previewPrice').textContent = `₹${new Intl.NumberFormat('en-IN').format(parseFloat(price))}`;
            preview.style.display = 'block';
        } else {
            preview.style.display = 'none';
        }
    }

    async updatePrice() {
        // Get values from the modal form
        const venue = document.getElementById('quickVenue').value;
        const packageType = document.getElementById('quickPackage').value;
        const price = document.getElementById('quickPrice').value;
        
        if (!venue || !packageType || !price) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }
        
        if (parseFloat(price) < 500 || parseFloat(price) > 50000) {
            this.showMessage('Price must be between ₹500 and ₹50,000', 'error');
            return;
        }
        
        const priceData = {
            venue: venue,
            package_type: packageType,
            price_per_room: parseFloat(price)
        };

        // Show loading state
        const submitBtn = document.querySelector('.btn-update');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';
        submitBtn.disabled = true;

        try {
            const response = await fetch('/api/room-prices', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify(priceData)
            });

            if (response.ok) {
                this.showMessage(`✅ Price updated successfully for ${venue} - ${packageType} package`, 'success');
                this.closePriceModal();
                this.loadPricing();
                // Also refresh the user-facing price data
                this.refreshUserPrices(venue, packageType, parseFloat(price));
            } else {
                const data = await response.json();
                this.showMessage(data.error || 'Failed to update price', 'error');
            }
        } catch (error) {
            console.error('Failed to update price:', error);
            this.showMessage('Network error. Please try again.', 'error');
        } finally {
            // Restore button state
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    async refreshUserPrices(venue, packageType, newPrice) {
        // This function ensures the user-facing website gets updated prices
        try {
            // Trigger a cache refresh or update mechanism
            const response = await fetch('/api/refresh-prices', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({ venue, package_type: packageType, price: newPrice })
            });
            
            if (response.ok) {
                console.log('Price refresh notification sent successfully');
                // Also trigger a client-side cache clear
                this.clearPriceCache();
            }
        } catch (error) {
            console.log('Price refresh notification sent');
        }
    }
    
    clearPriceCache() {
        // Clear any cached price data on the client side
        if ('caches' in window) {
            caches.delete('price-cache').then(() => {
                console.log('Price cache cleared');
            });
        }
        
        // Also clear localStorage price cache if any
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('price_') || key.startsWith('roomPrice_')) {
                localStorage.removeItem(key);
            }
        });
    }


    // Check-in/Check-out Methods
    async loadCheckinData() {
        try {
            // Get filter values
            const venue = document.getElementById('checkinVenueFilter')?.value || '';
            const status = document.getElementById('checkinStatusFilter')?.value || '';
            const date = document.getElementById('checkinDateFilter')?.value || '';
            
            // Build query parameters
            const params = new URLSearchParams();
            if (venue) params.append('venue', venue);
            if (status) params.append('status', status);
            if (date) params.append('date', date);
            
            const url = `/api/checkin-data?${params.toString()}`;
            
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.renderCheckinStats(data.stats || data);
                this.renderCheckinTable(data.bookings || []);
            } else {
                // Fallback with sample data
                this.renderCheckinStats({
                    pendingCheckins: 5,
                    pendingCheckouts: 3,
                    currentOccupancy: 12
                });
                this.renderCheckinTable([]);
            }
        } catch (error) {
            console.error('Failed to load check-in data:', error);
            // Show sample data
            this.renderCheckinStats({
                pendingCheckins: 0,
                pendingCheckouts: 0,
                currentOccupancy: 0
            });
            this.renderCheckinTable([]);
        }
    }

    renderCheckinStats(stats) {
        const pendingCheckinsEl = document.getElementById('pendingCheckins');
        const pendingCheckoutsEl = document.getElementById('pendingCheckouts');
        const currentGuestsEl = document.getElementById('currentGuests');

        if (pendingCheckinsEl) pendingCheckinsEl.textContent = stats.pendingCheckins || 0;
        if (pendingCheckoutsEl) pendingCheckoutsEl.textContent = stats.pendingCheckouts || 0;
        if (currentGuestsEl) currentGuestsEl.textContent = stats.currentOccupancy || 0;
    }

    renderCheckinTable(bookings) {
        const tbody = document.getElementById('checkinTableBody');
        if (!tbody) {
            console.error('Check-in table body not found');
            return;
        }

        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="empty-state"><i class="fas fa-door-open"></i><h3>No check-ins/check-outs today</h3><p>All guests are settled</p></td></tr>';
            return;
        }

        tbody.innerHTML = bookings.map(booking => {
            const checkInDate = this.formatDate(booking.check_in_date);
            const checkOutDate = this.formatDate(booking.check_out_date);
            const roomNumbers = booking.room_numbers || 'TBD';
            
            let actionButtons = '';
            if (booking.status === 'pending') {
                actionButtons = `
                    <button class="btn btn-primary btn-sm" onclick="dashboard.confirmBookingWithRoom(${booking.id})" title="Confirm Booking & Assign Room">
                        <i class="fas fa-check-circle"></i> Confirm
                    </button>
                `;
            } else if (booking.status === 'confirmed') {
                actionButtons = `
                    <button class="btn btn-success btn-sm" onclick="dashboard.performCheckin(${booking.id})" title="Check In Guest">
                        <i class="fas fa-door-open"></i> Check In
                    </button>
                `;
            } else if (booking.status === 'checked_in') {
                actionButtons = `
                    <button class="btn btn-warning btn-sm" onclick="dashboard.performCheckout(${booking.id})" title="Check Out Guest">
                        <i class="fas fa-door-closed"></i> Check Out
                    </button>
                `;
            } else if (booking.status === 'checked_out') {
                actionButtons = '<span class="text-success"><i class="fas fa-check"></i> Completed</span>';
            }
            
            return `
                <tr class="booking-row status-${booking.status}">
                    <td><strong>#${booking.id}</strong></td>
                    <td>
                        <div class="guest-info">
                            <strong>${booking.name}</strong>
                            <br><small>${booking.email}</small>
                            ${booking.phone ? `<br><small>${booking.phone}</small>` : ''}
                        </div>
                    </td>
                    <td><span class="venue-badge">${booking.hotel_venue}</span></td>
                    <td><span class="room-numbers">${roomNumbers}</span></td>
                    <td>${checkInDate}</td>
                    <td>${checkOutDate}</td>
                    <td><span class="status-badge status-${booking.status}">${this.formatStatus(booking.status)}</span></td>
                    <td class="actions-cell">${actionButtons}</td>
                </tr>
            `;
        }).join('');
    }

    formatStatus(status) {
        const statusMap = {
            'confirmed': 'Ready for Check-in',
            'checked_in': 'Checked In',
            'checked_out': 'Checked Out',
            'cancelled': 'Cancelled'
        };
        return statusMap[status] || status;
    }

    async performCheckin(bookingId) {
        try {
            const response = await fetch(`/api/checkin/${bookingId}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                this.showMessage('Guest checked in successfully', 'success');
                this.loadCheckinData();
            } else {
                this.showMessage('Failed to check in guest', 'error');
            }
        } catch (error) {
            console.error('Check-in error:', error);
            this.showMessage('Network error during check-in', 'error');
        }
    }

    async performCheckout(bookingId) {
        try {
            const response = await fetch(`/api/checkout/${bookingId}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${this.token}`,
                    'Content-Type': 'application/json'
                }
            });

            if (response.ok) {
                this.showMessage('Guest checked out successfully', 'success');
                this.loadCheckinData();
            } else {
                this.showMessage('Failed to check out guest', 'error');
            }
        } catch (error) {
            console.error('Check-out error:', error);
            this.showMessage('Network error during check-out', 'error');
        }
    }

    async confirmBookingWithRoom(bookingId) {
        // First get booking details to know the venue and number of rooms needed
        try {
            const response = await fetch('/api/bookings', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const bookings = await response.json();
                const booking = bookings.find(b => b.id === bookingId);
                
                if (!booking) {
                    this.showMessage('Booking not found', 'error');
                    return;
                }

                // Show room assignment modal
                this.showRoomAssignmentModal(booking);
            }
        } catch (error) {
            console.error('Failed to load booking details:', error);
            this.showMessage('Failed to load booking details', 'error');
        }
    }

    showRoomAssignmentModal(booking) {
        // Create modal HTML
        const modalHTML = `
            <div id="roomAssignmentModal" class="modal" style="display: flex;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3><i class="fas fa-bed"></i> Assign Room Numbers</h3>
                        <button class="close" onclick="dashboard.closeRoomAssignmentModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="booking-info">
                            <p><strong>Guest:</strong> ${booking.name}</p>
                            <p><strong>Venue:</strong> ${booking.hotel_venue}</p>
                            <p><strong>Rooms Needed:</strong> ${booking.num_rooms}</p>
                            <p><strong>Guests:</strong> ${booking.num_guests}</p>
                        </div>
                        <div class="room-input-section">
                            <label for="roomNumbersInput">Enter Room Numbers (comma-separated):</label>
                            <input type="text" id="roomNumbersInput" class="form-control" 
                                   placeholder="e.g., 101, 102, 103" 
                                   style="margin: 10px 0; padding: 10px; width: 100%; border: 1px solid #ddd; border-radius: 4px;">
                            <small class="text-muted">Enter ${booking.num_rooms} room number(s) for ${booking.hotel_venue}</small>
                        </div>
                    </div>
                    <div class="modal-actions">
                        <button id="confirmRoomAssignment" class="btn btn-primary">
                            <i class="fas fa-check"></i> Confirm Booking
                        </button>
                        <button class="btn btn-secondary" onclick="dashboard.closeRoomAssignmentModal()">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existingModal = document.getElementById('roomAssignmentModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Add event listener for confirm button
        document.getElementById('confirmRoomAssignment').addEventListener('click', () => {
            this.processRoomAssignment(booking.id);
        });

        // Focus on input
        document.getElementById('roomNumbersInput').focus();
    }

    async processRoomAssignment(bookingId) {
        const roomNumbersInput = document.getElementById('roomNumbersInput').value.trim();
        
        if (!roomNumbersInput) {
            this.showMessage('Please enter room numbers', 'error');
            return;
        }

        // Parse room numbers
        const roomNumbers = roomNumbersInput.split(',').map(num => parseInt(num.trim())).filter(num => !isNaN(num));
        
        if (roomNumbers.length === 0) {
            this.showMessage('Please enter valid room numbers', 'error');
            return;
        }

        try {
            const response = await fetch(`/api/confirm-booking/${bookingId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({ roomNumbers })
            });

            const data = await response.json();

            if (response.ok) {
                this.showMessage(`✅ Booking confirmed! Rooms ${roomNumbers.join(', ')} assigned successfully`, 'success');
                this.closeRoomAssignmentModal();
                this.loadCheckinData();
                // Also refresh rooms data if on rooms section
                if (document.getElementById('rooms').classList.contains('active')) {
                    this.loadRoomsSummary();
                }
            } else {
                this.showMessage(data.error || 'Failed to confirm booking', 'error');
            }
        } catch (error) {
            console.error('Room assignment error:', error);
            this.showMessage('Network error during room assignment', 'error');
        }
    }

    closeRoomAssignmentModal() {
        const modal = document.getElementById('roomAssignmentModal');
        if (modal) {
            modal.remove();
        }
    }

    showMaintenanceModal(maintenanceType) {
        const modalTitle = maintenanceType === 'cleaning' ? 'Room Cleaning' : 'Room Maintenance';
        const modalIcon = maintenanceType === 'cleaning' ? 'fas fa-broom' : 'fas fa-tools';
        
        const modalHTML = `
            <div id="maintenanceActionModal" class="modal" style="display: flex;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3><i class="${modalIcon}"></i> ${modalTitle}</h3>
                        <button class="close" onclick="dashboard.closeMaintenanceActionModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group">
                            <label for="maintenanceVenue">Select Venue:</label>
                            <select id="maintenanceVenue" class="form-control" required>
                                <option value="">Choose venue...</option>
                                <option value="Matheran">🏔️ Matheran</option>
                                <option value="Kashmir">🏔️ Kashmir</option>
                                <option value="Mumbai">🏙️ Mumbai</option>
                                <option value="Surat">🏙️ Surat</option>
                                <option value="Kerala">🌴 Kerala</option>
                                <option value="Diu">🏖️ Diu</option>
                                <option value="Rajasthan">🏰 Rajasthan</option>
                                <option value="Chennai">🏙️ Chennai</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="maintenanceRoomNumber">Room Number:</label>
                            <input type="number" id="maintenanceRoomNumber" class="form-control" 
                                   placeholder="Enter room number (e.g., 101)" required>
                        </div>
                        <div class="form-group">
                            <label for="maintenanceNotes">Notes (Optional):</label>
                            <textarea id="maintenanceNotes" class="form-control" rows="3" 
                                      placeholder="Enter any additional notes..."></textarea>
                        </div>
                    </div>
                    <div class="modal-actions">
                        <button id="confirmMaintenance" class="btn btn-primary">
                            <i class="${modalIcon}"></i> Mark for ${modalTitle}
                        </button>
                        <button class="btn btn-secondary" onclick="dashboard.closeMaintenanceActionModal()">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existingModal = document.getElementById('maintenanceActionModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Add event listener for confirm button
        document.getElementById('confirmMaintenance').addEventListener('click', () => {
            this.processMaintenance(maintenanceType);
        });

        // Focus on venue select
        document.getElementById('maintenanceVenue').focus();
    }

    showCompleteMaintenanceModal() {
        const modalHTML = `
            <div id="completeMaintenanceModal" class="modal" style="display: flex;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3><i class="fas fa-check-circle"></i> Complete Maintenance</h3>
                        <button class="close" onclick="dashboard.closeCompleteMaintenanceModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group">
                            <label for="completeVenue">Select Venue:</label>
                            <select id="completeVenue" class="form-control" required>
                                <option value="">Choose venue...</option>
                                <option value="Matheran">🏔️ Matheran</option>
                                <option value="Kashmir">🏔️ Kashmir</option>
                                <option value="Mumbai">🏙️ Mumbai</option>
                                <option value="Surat">🏙️ Surat</option>
                                <option value="Kerala">🌴 Kerala</option>
                                <option value="Diu">🏖️ Diu</option>
                                <option value="Rajasthan">🏰 Rajasthan</option>
                                <option value="Chennai">🏙️ Chennai</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label for="completeRoomNumber">Room Number:</label>
                            <input type="number" id="completeRoomNumber" class="form-control" 
                                   placeholder="Enter room number (e.g., 101)" required>
                        </div>
                        <p class="text-info">
                            <i class="fas fa-info-circle"></i> 
                            This will mark the room as available and clear all maintenance flags.
                        </p>
                    </div>
                    <div class="modal-actions">
                        <button id="confirmComplete" class="btn btn-success">
                            <i class="fas fa-check-circle"></i> Complete Maintenance
                        </button>
                        <button class="btn btn-secondary" onclick="dashboard.closeCompleteMaintenanceModal()">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existingModal = document.getElementById('completeMaintenanceModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);

        // Add event listener for confirm button
        document.getElementById('confirmComplete').addEventListener('click', () => {
            this.processCompleteMaintenance();
        });

        // Focus on venue select
        document.getElementById('completeVenue').focus();
    }

    async processMaintenance(maintenanceType) {
        const venue = document.getElementById('maintenanceVenue').value;
        const roomNumber = document.getElementById('maintenanceRoomNumber').value;
        const notes = document.getElementById('maintenanceNotes').value;

        if (!venue || !roomNumber) {
            this.showMessage('Please select venue and enter room number', 'error');
            return;
        }

        try {
            const response = await fetch('/api/room-maintenance', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({
                    venue: venue,
                    roomNumber: parseInt(roomNumber),
                    maintenanceType: maintenanceType,
                    notes: notes
                })
            });

            const data = await response.json();

            if (response.ok) {
                this.showMessage(`✅ ${data.message}`, 'success');
                this.closeMaintenanceActionModal();
                this.loadRoomsSummary();
                if (document.getElementById('rooms').classList.contains('active')) {
                    this.loadRoomDetails();
                }
            } else {
                this.showMessage(data.error || 'Failed to update room maintenance', 'error');
            }
        } catch (error) {
            console.error('Maintenance error:', error);
            this.showMessage('Network error during maintenance update', 'error');
        }
    }

    async processCompleteMaintenance() {
        const venue = document.getElementById('completeVenue').value;
        const roomNumber = document.getElementById('completeRoomNumber').value;

        if (!venue || !roomNumber) {
            this.showMessage('Please select venue and enter room number', 'error');
            return;
        }

        try {
            const response = await fetch('/api/complete-maintenance', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({
                    venue: venue,
                    roomNumber: parseInt(roomNumber)
                })
            });

            const data = await response.json();

            if (response.ok) {
                this.showMessage(`✅ ${data.message}`, 'success');
                this.closeCompleteMaintenanceModal();
                this.loadRoomsSummary();
                if (document.getElementById('rooms').classList.contains('active')) {
                    this.loadRoomDetails();
                }
            } else {
                this.showMessage(data.error || 'Failed to complete maintenance', 'error');
            }
        } catch (error) {
            console.error('Complete maintenance error:', error);
            this.showMessage('Network error during maintenance completion', 'error');
        }
    }

    closeMaintenanceActionModal() {
        const modal = document.getElementById('maintenanceActionModal');
        if (modal) {
            modal.remove();
        }
    }

    closeCompleteMaintenanceModal() {
        const modal = document.getElementById('completeMaintenanceModal');
        if (modal) {
            modal.remove();
        }
    }

    // Customers Management Methods
    async loadCustomers() {
        try {
            const response = await fetch('/api/customers', {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.renderCustomers(data.customers);
                this.updateCustomerStats(data.stats);
            } else {
                this.showMessage('Failed to load customers data', 'error');
            }
        } catch (error) {
            console.error('Load customers error:', error);
            this.showMessage('Network error loading customers', 'error');
        }
    }

    renderCustomers(customers) {
        this.allCustomers = customers;
        const tbody = document.getElementById('customersTableBody');
        if (!tbody) return;

        if (customers.length === 0) {
            tbody.innerHTML = '<tr><td colspan="9" class="empty-state">No customers found</td></tr>';
            return;
        }

        tbody.innerHTML = customers.map(customer => `
            <tr>
                <td>${customer.customer_id.substring(0, 8)}...</td>
                <td>${customer.name}</td>
                <td>${customer.email}</td>
                <td>${customer.phone || 'N/A'}</td>
                <td>${customer.total_bookings}</td>
                <td>₹${this.formatNumber(customer.total_spent || 0)}</td>
                <td>${this.formatDate(customer.last_visit)}</td>
                <td><span class="status-badge ${customer.status.toLowerCase()}">${customer.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="dashboard.viewCustomerDetails('${customer.email}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                </td>
            </tr>
        `).join('');
    }

    updateCustomerStats(stats) {
        document.getElementById('totalCustomers').textContent = stats.totalCustomers;
        document.getElementById('newCustomers').textContent = stats.newCustomers;
        document.getElementById('vipCustomers').textContent = stats.vipCustomers;
        document.getElementById('loyalCustomers').textContent = stats.loyalCustomers;
    }

    searchCustomers(query) {
        if (!this.allCustomers) return;

        const filtered = this.allCustomers.filter(customer => 
            customer.name.toLowerCase().includes(query.toLowerCase()) ||
            customer.email.toLowerCase().includes(query.toLowerCase()) ||
            (customer.phone && customer.phone.includes(query))
        );

        this.renderCustomers(filtered);
    }

    viewCustomerDetails(email) {
        // Find customer and show detailed modal
        const customer = this.allCustomers.find(c => c.email === email);
        if (!customer) return;

        const modalHTML = `
            <div id="customerDetailsModal" class="modal" style="display: flex;">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3><i class="fas fa-user"></i> Customer Details</h3>
                        <button class="close" onclick="dashboard.closeCustomerDetailsModal()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="customer-info">
                            <div class="info-item">
                                <label>Name:</label>
                                <span>${customer.name}</span>
                            </div>
                            <div class="info-item">
                                <label>Email:</label>
                                <span>${customer.email}</span>
                            </div>
                            <div class="info-item">
                                <label>Phone:</label>
                                <span>${customer.phone || 'N/A'}</span>
                            </div>
                            <div class="info-item">
                                <label>Status:</label>
                                <span class="status-badge ${customer.status.toLowerCase()}">${customer.status}</span>
                            </div>
                            <div class="info-item">
                                <label>Total Bookings:</label>
                                <span>${customer.total_bookings}</span>
                            </div>
                            <div class="info-item">
                                <label>Total Spent:</label>
                                <span>₹${this.formatNumber(customer.total_spent || 0)}</span>
                            </div>
                            <div class="info-item">
                                <label>Last Visit:</label>
                                <span>${this.formatDate(customer.last_visit)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    closeCustomerDetailsModal() {
        const modal = document.getElementById('customerDetailsModal');
        if (modal) {
            modal.remove();
        }
    }

    // Payments/Transactions Management Methods
    async loadTransactions() {
        try {
            const status = document.getElementById('paymentFilter')?.value || 'all';
            const date = document.getElementById('paymentDateFilter')?.value || '';
            
            const params = new URLSearchParams();
            if (status !== 'all') params.append('status', status);
            if (date) params.append('date', date);

            const response = await fetch(`/api/transactions?${params}`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                this.renderTransactions(data.transactions);
                this.updatePaymentStats(data.stats);
            } else {
                this.showMessage('Failed to load transactions data', 'error');
            }
        } catch (error) {
            console.error('Load transactions error:', error);
            this.showMessage('Network error loading transactions', 'error');
        }
    }

    renderTransactions(transactions) {
        this.allTransactions = transactions;
        const tbody = document.getElementById('transactionsTableBody');
        if (!tbody) return;

        if (transactions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No transactions found</td></tr>';
            return;
        }

        tbody.innerHTML = transactions.map(transaction => `
            <tr>
                <td>${transaction.transaction_id}</td>
                <td>${transaction.booking_id}</td>
                <td>${transaction.customer}</td>
                <td>₹${this.formatNumber(transaction.amount)}</td>
                <td>${transaction.payment_method || 'Card'}</td>
                <td><span class="status-badge ${transaction.status}">${transaction.status}</span></td>
                <td>${this.formatDate(transaction.date)}</td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="dashboard.viewTransactionDetails(${transaction.transaction_id})">
                        <i class="fas fa-eye"></i> View
                    </button>
                </td>
            </tr>
        `).join('');
    }

    updatePaymentStats(stats) {
        document.getElementById('totalRevenue').textContent = `₹${this.formatNumber(stats.totalRevenue)}`;
        document.getElementById('totalTransactions').textContent = stats.totalTransactions;
        document.getElementById('avgTransaction').textContent = `₹${this.formatNumber(stats.avgTransaction)}`;
        document.getElementById('todayRevenue').textContent = `₹${this.formatNumber(stats.todayRevenue)}`;
    }

    exportTransactions() {
        if (!this.allTransactions || this.allTransactions.length === 0) {
            this.showMessage('No transactions to export', 'warning');
            return;
        }

        // Create CSV content
        const headers = ['Transaction ID', 'Booking ID', 'Customer', 'Amount', 'Payment Method', 'Status', 'Date'];
        const csvContent = [
            headers.join(','),
            ...this.allTransactions.map(t => [
                t.transaction_id,
                t.booking_id,
                `"${t.customer}"`,
                t.amount,
                t.payment_method || 'Card',
                t.status,
                t.date
            ].join(','))
        ].join('\n');

        // Download CSV
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `transactions_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);

        this.showMessage('Transactions exported successfully', 'success');
    }

    // Settings Management Methods
    loadSettings() {
        // Load saved settings from localStorage or use defaults
        const settings = JSON.parse(localStorage.getItem('hotelSettings')) || {};
        
        // Populate form fields with saved settings
        this.populateSettingsForm(settings);
    }

    populateSettingsForm(settings) {
        // General settings
        if (settings.systemLanguage) document.getElementById('systemLanguage').value = settings.systemLanguage;
        if (settings.timezone) document.getElementById('timezone').value = settings.timezone;
        if (settings.currency) document.getElementById('currency').value = settings.currency;
        if (settings.dateFormat) document.getElementById('dateFormat').value = settings.dateFormat;

        // Hotel info
        if (settings.hotelName) document.getElementById('hotelName').value = settings.hotelName;
        if (settings.hotelAddress) document.getElementById('hotelAddress').value = settings.hotelAddress;
        if (settings.hotelPhone) document.getElementById('hotelPhone').value = settings.hotelPhone;
        if (settings.hotelEmail) document.getElementById('hotelEmail').value = settings.hotelEmail;
        if (settings.checkInTime) document.getElementById('checkInTime').value = settings.checkInTime;
        if (settings.checkOutTime) document.getElementById('checkOutTime').value = settings.checkOutTime;

        // Notifications
        if (settings.emailNotifications !== undefined) document.getElementById('emailNotifications').checked = settings.emailNotifications;
        if (settings.smsNotifications !== undefined) document.getElementById('smsNotifications').checked = settings.smsNotifications;
        if (settings.bookingAlerts !== undefined) document.getElementById('bookingAlerts').checked = settings.bookingAlerts;
        if (settings.paymentAlerts !== undefined) document.getElementById('paymentAlerts').checked = settings.paymentAlerts;

        // Security
        if (settings.sessionTimeout) document.getElementById('sessionTimeout').value = settings.sessionTimeout;
        if (settings.twoFactorAuth !== undefined) document.getElementById('twoFactorAuth').checked = settings.twoFactorAuth;
    }

    switchSettingsTab(tabName) {
        // Update tab buttons
        document.querySelectorAll('.settings-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Update panels
        document.querySelectorAll('.settings-panel').forEach(panel => {
            panel.classList.remove('active');
        });
        document.getElementById(`${tabName}-settings`).classList.add('active');
    }

    saveSettings() {
        const settings = {
            // General
            systemLanguage: document.getElementById('systemLanguage').value,
            timezone: document.getElementById('timezone').value,
            currency: document.getElementById('currency').value,
            dateFormat: document.getElementById('dateFormat').value,

            // Hotel info
            hotelName: document.getElementById('hotelName').value,
            hotelAddress: document.getElementById('hotelAddress').value,
            hotelPhone: document.getElementById('hotelPhone').value,
            hotelEmail: document.getElementById('hotelEmail').value,
            checkInTime: document.getElementById('checkInTime').value,
            checkOutTime: document.getElementById('checkOutTime').value,

            // Notifications
            emailNotifications: document.getElementById('emailNotifications').checked,
            smsNotifications: document.getElementById('smsNotifications').checked,
            bookingAlerts: document.getElementById('bookingAlerts').checked,
            paymentAlerts: document.getElementById('paymentAlerts').checked,

            // Security
            sessionTimeout: document.getElementById('sessionTimeout').value,
            twoFactorAuth: document.getElementById('twoFactorAuth').checked
        };

        localStorage.setItem('hotelSettings', JSON.stringify(settings));
        this.showMessage('Settings saved successfully', 'success');
    }

    resetSettings() {
        if (confirm('Are you sure you want to reset all settings to default?')) {
            localStorage.removeItem('hotelSettings');
            this.loadSettings();
            this.showMessage('Settings reset to default', 'success');
        }
    }

    // AI Assistant Methods
    sendAIMessage() {
        const input = document.getElementById('chatInput');
        if (!input) {
            console.warn('Chat input element not found');
            return;
        }
        
        const message = input.value.trim();
        
        if (!message) return;
        
        // Add user message to chat
        this.addMessageToChat(message, 'user');
        input.value = '';
        
        // Simulate AI response
        setTimeout(() => {
            const response = this.generateAIResponse(message);
            this.addMessageToChat(response, 'ai');
        }, 1000);
    }
    
    addMessageToChat(message, sender) {
        const chatMessages = document.getElementById('chatMessages');
        if (!chatMessages) {
            console.warn('Chat messages container not found');
            return;
        }
        
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const avatarDiv = document.createElement('div');
        avatarDiv.className = 'message-avatar';
        avatarDiv.innerHTML = sender === 'user' ? '<i class="fas fa-user"></i>' : '<i class="fas fa-robot"></i>';
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        contentDiv.innerHTML = `<p>${message}</p>`;
        
        messageDiv.appendChild(avatarDiv);
        messageDiv.appendChild(contentDiv);
        chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    generateAIResponse(userMessage) {
        const message = userMessage.toLowerCase();
        
        if (message.includes('revenue') || message.includes('profit')) {
            return `Based on your current data, I recommend increasing prices for Mumbai and Kashmir venues by 10-15%. This could boost monthly revenue by ₹35,000-50,000. Also consider promotional packages for Diu to increase occupancy.`;
        }
        
        if (message.includes('occupancy') || message.includes('rooms')) {
            return `Your current occupancy rate is 68%. Mumbai (85%) and Kerala (78%) are performing well. Diu needs attention at 45%. Consider targeted marketing campaigns and seasonal discounts for underperforming venues.`;
        }
        
        if (message.includes('price') || message.includes('pricing')) {
            return `Dynamic pricing analysis shows: Mumbai can support 15% increase, Kashmir 12% increase during peak season. Diu should reduce prices by 8% to boost demand. Kerala pricing is optimal.`;
        }
        
        if (message.includes('customer') || message.includes('guest')) {
            return `Customer analysis reveals: 45% leisure tourists, 35% business travelers, 20% event organizers. Peak booking time is 2-4 PM. Average stay is 2.3 nights. Consider loyalty programs for repeat customers.`;
        }
        
        if (message.includes('forecast') || message.includes('prediction')) {
            return `Forecast for next month: Expected 156 bookings (+25%), ₹2,45,000 revenue (+18%), 78% occupancy (+12%). December shows high demand - perfect time for premium pricing.`;
        }
        
        if (message.includes('marketing') || message.includes('promotion')) {
            return `Marketing recommendations: Focus on digital campaigns for Mumbai/Kerala, offer winter packages for Kashmir, create weekend getaway deals for Diu. Social media engagement up 40% - leverage this trend.`;
        }
        
        return `I understand you're asking about "${userMessage}". Based on your hotel data, I can provide insights on revenue optimization, occupancy management, pricing strategies, customer behavior, demand forecasting, and marketing recommendations. Could you be more specific about what aspect you'd like to explore?`;
    }
    
    // Quick AI Actions
    askAI(topic) {
        const responses = {
            'revenue-optimization': 'Revenue Optimization Analysis:\n\n• Increase Mumbai prices by 15% (high demand)\n• Implement dynamic pricing for peak seasons\n• Bundle services for higher average spend\n• Target corporate clients for premium packages\n\nPotential revenue increase: ₹45,000/month',
            
            'demand-forecast': 'Demand Forecast (Next 30 Days):\n\n• Mumbai: High demand (90% occupancy expected)\n• Kashmir: Very high (winter season peak)\n• Kerala: High (tourist season)\n• Diu: Low (promotional opportunities)\n\nOverall prediction: 156 bookings, 78% occupancy',
            
            'pricing-strategy': 'Optimal Pricing Strategy:\n\n• Mumbai: Increase by 15% (₹2,875 → ₹3,306)\n• Kashmir: Seasonal pricing (+20% in Dec-Jan)\n• Kerala: Current pricing optimal\n• Diu: Reduce by 10% to boost demand\n\nImplement weekend vs weekday pricing differential',
            
            'customer-analysis': 'Customer Behavior Insights:\n\n• Primary segment: Leisure tourists (45%)\n• Business travelers prefer Mumbai/Chennai\n• Average booking advance: 12 days\n• Peak booking hours: 2-4 PM\n• Preferred stay: 2-3 nights\n\nRecommend loyalty program implementation',
            
            'operational-efficiency': 'Operational Optimization:\n\n• Automate check-in process (reduce wait times)\n• Implement predictive maintenance\n• Cross-train staff for peak periods\n• Digital concierge services\n• Energy management systems\n\nPotential cost savings: ₹25,000/month',
            
            'market-trends': 'Market Intelligence:\n\n• Hospitality sector growing 8% annually\n• Eco-tourism trending (+25% demand)\n• Digital bookings dominate (78%)\n• Contactless services preferred\n• Wellness tourism emerging\n\nRecommend sustainable practices adoption'
        };
        
        const response = responses[topic] || 'AI analysis in progress...';
        this.addMessageToChat(response, 'ai');
        
        // Switch to AI Assistant section
        this.switchSection('ai-assistant');
    }
}

// Initialize dashboard
const dashboard = new OwnerDashboard();

// Global functions for modal controls
function closePriceModal() {
    dashboard.closePriceModal();
}

// Price Management Global Functions
function showPriceUpdate() {
    if (dashboard) {
        dashboard.showPriceModal();
    }
}

function updatePrice() {
    if (dashboard) {
        dashboard.updatePrice();
    }
}

function setPriceValue(value) {
    document.getElementById('quickPrice').value = value;
    if (dashboard) {
        dashboard.updatePricePreview();
    }
}


// AI Assistant Global Functions
function askAI(topic) {
    if (dashboard) {
        dashboard.askAI(topic);
    }
}

// Additional CSS for booking items and room assignment modal
const additionalCSS = `
.booking-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 15px;
    border: 1px solid #eee;
    border-radius: 8px;
    margin-bottom: 10px;
    cursor: pointer;
    transition: all 0.3s;
}

.booking-item:hover {
    background: #f8f9fa;
    border-color: #667eea;
}

.booking-info h4 {
    margin: 0 0 5px 0;
    color: #333;
}

.booking-info p {
    margin: 0 0 5px 0;
    color: #666;
    font-size: 14px;
}

.booking-info small {
    color: #999;
    font-size: 12px;
}

.booking-status {
    text-align: right;
}

.booking-amount {
    font-weight: 600;
    color: #333;
    margin-top: 5px;
}

/* Room Assignment Modal Styles */
#roomAssignmentModal .modal-content {
    max-width: 500px;
    width: 90%;
}

#roomAssignmentModal .modal-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 20px;
    border-radius: 8px 8px 0 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

#roomAssignmentModal .modal-header h3 {
    margin: 0;
    font-size: 1.2em;
}

#roomAssignmentModal .modal-header .close {
    background: none;
    border: none;
    color: white;
    font-size: 24px;
    cursor: pointer;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    transition: background-color 0.3s;
}

#roomAssignmentModal .modal-header .close:hover {
    background-color: rgba(255, 255, 255, 0.2);
}

#roomAssignmentModal .modal-body {
    padding: 25px;
}

#roomAssignmentModal .booking-info {
    background: #f8f9fa;
    padding: 15px;
    border-radius: 6px;
    margin-bottom: 20px;
    border-left: 4px solid #667eea;
}

#roomAssignmentModal .booking-info p {
    margin: 5px 0;
    color: #333;
}

#roomAssignmentModal .room-input-section label {
    font-weight: 600;
    color: #333;
    margin-bottom: 8px;
    display: block;
}

#roomAssignmentModal .form-control {
    width: 100%;
    padding: 12px;
    border: 2px solid #e1e5e9;
    border-radius: 6px;
    font-size: 14px;
    transition: border-color 0.3s;
}

#roomAssignmentModal .form-control:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

#roomAssignmentModal .text-muted {
    color: #6c757d;
    font-size: 12px;
    margin-top: 5px;
    display: block;
}

#roomAssignmentModal .modal-actions {
    padding: 20px 25px;
    background: #f8f9fa;
    border-radius: 0 0 8px 8px;
    display: flex;
    gap: 10px;
    justify-content: flex-end;
}

#roomAssignmentModal .btn {
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
    display: flex;
    align-items: center;
    gap: 8px;
}

#roomAssignmentModal .btn-primary {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

#roomAssignmentModal .btn-primary:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

#roomAssignmentModal .btn-secondary {
    background: #6c757d;
    color: white;
}

#roomAssignmentModal .btn-secondary:hover {
    background: #5a6268;
    transform: translateY(-1px);
}

/* Maintenance Actions Styling */
.maintenance-actions {
    margin-top: 15px;
    padding-top: 15px;
    border-top: 1px solid #eee;
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
}

.maintenance-actions .btn {
    padding: 8px 16px;
    font-size: 14px;
    border-radius: 5px;
    transition: all 0.3s;
}

.maintenance-actions .btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 2px 8px rgba(0,0,0,0.15);
}

/* Maintenance Modal Styling */
#maintenanceActionModal .modal-content,
#completeMaintenanceModal .modal-content {
    max-width: 450px;
    width: 90%;
}

#maintenanceActionModal .modal-header,
#completeMaintenanceModal .modal-header {
    background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
    color: white;
    padding: 20px;
    border-radius: 8px 8px 0 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

#maintenanceActionModal .modal-header h3,
#completeMaintenanceModal .modal-header h3 {
    margin: 0;
    font-size: 1.2em;
}

#maintenanceActionModal .form-group,
#completeMaintenanceModal .form-group {
    margin-bottom: 20px;
}

#maintenanceActionModal .form-group label,
#completeMaintenanceModal .form-group label {
    font-weight: 600;
    color: #333;
    margin-bottom: 8px;
    display: block;
}

#maintenanceActionModal .form-control,
#completeMaintenanceModal .form-control {
    width: 100%;
    padding: 10px;
    border: 2px solid #e1e5e9;
    border-radius: 5px;
    font-size: 14px;
    transition: border-color 0.3s;
}

#maintenanceActionModal .form-control:focus,
#completeMaintenanceModal .form-control:focus {
    outline: none;
    border-color: #f39c12;
    box-shadow: 0 0 0 3px rgba(243, 156, 18, 0.1);
}

#maintenanceActionModal .text-info,
#completeMaintenanceModal .text-info {
    color: #17a2b8;
    font-size: 14px;
    padding: 10px;
    background: #e8f4f8;
    border-radius: 5px;
    border-left: 4px solid #17a2b8;
}

/* Room Status Styling */
.room-card.cleaning {
    border-left: 4px solid #17a2b8;
    background: linear-gradient(135deg, #e8f4f8 0%, #d1ecf1 100%);
}

.room-card.maintenance {
    border-left: 4px solid #f39c12;
    background: linear-gradient(135deg, #fef9e7 0%, #fcf3cd 100%);
}

.room-card.out_of_order {
    border-left: 4px solid #dc3545;
    background: linear-gradient(135deg, #f8d7da 0%, #f1b0b7 100%);
}

.room-status.cleaning {
    background: #17a2b8;
    color: white;
}

.room-status.maintenance {
    background: #f39c12;
    color: white;
}

.room-status.out_of_order {
    background: #dc3545;
    color: white;
}

.maintenance-info {
    margin-top: 10px;
    padding: 8px;
    background: rgba(255, 255, 255, 0.7);
    border-radius: 4px;
    font-size: 12px;
    color: #666;
}

.room-type {
    font-size: 12px;
    color: #666;
    margin-top: 5px;
    font-weight: 500;
}

/* Customers Section Styling */
.customers-container, .payments-container, .settings-container {
    padding: 20px;
}

.section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;
    padding-bottom: 15px;
    border-bottom: 2px solid #eee;
}

.section-header h2 {
    margin: 0;
    color: #333;
    font-size: 1.8em;
}

.header-actions {
    display: flex;
    gap: 15px;
    align-items: center;
}

.search-box {
    position: relative;
    display: flex;
    align-items: center;
}

.search-box i {
    position: absolute;
    left: 12px;
    color: #666;
}

.search-box input {
    padding: 8px 8px 8px 35px;
    border: 1px solid #ddd;
    border-radius: 6px;
    width: 250px;
}

.customers-stats, .payment-stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    margin-bottom: 30px;
}

.stat-card.revenue {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

.customers-table-container, .transactions-table-container {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    overflow: hidden;
}

.customers-table, .transactions-table {
    width: 100%;
    border-collapse: collapse;
}

.customers-table th, .transactions-table th {
    background: #f8f9fa;
    padding: 15px;
    text-align: left;
    font-weight: 600;
    color: #333;
    border-bottom: 2px solid #eee;
}

.customers-table td, .transactions-table td {
    padding: 12px 15px;
    border-bottom: 1px solid #eee;
    color: #666;
}

.status-badge {
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
}

.status-badge.vip {
    background: #ffd700;
    color: #333;
}

.status-badge.loyal {
    background: #28a745;
    color: white;
}

.status-badge.regular {
    background: #6c757d;
    color: white;
}

.status-badge.pending {
    background: #ffc107;
    color: #333;
}

.status-badge.completed {
    background: #28a745;
    color: white;
}

.status-badge.failed {
    background: #dc3545;
    color: white;
}

/* Settings Section Styling */
.settings-tabs {
    display: flex;
    gap: 10px;
    margin-bottom: 30px;
    border-bottom: 2px solid #eee;
}

.settings-tab {
    padding: 12px 20px;
    border: none;
    background: none;
    color: #666;
    cursor: pointer;
    border-bottom: 3px solid transparent;
    transition: all 0.3s;
    font-weight: 500;
}

.settings-tab.active {
    color: #667eea;
    border-bottom-color: #667eea;
}

.settings-tab:hover {
    color: #667eea;
    background: #f8f9fa;
}

.settings-content {
    background: white;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    overflow: hidden;
}

.settings-panel {
    display: none;
    padding: 30px;
}

.settings-panel.active {
    display: block;
}

.settings-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;
}

.setting-item {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.setting-item.full-width {
    grid-column: 1 / -1;
}

.setting-item.toggle-item {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
}

.setting-item label {
    font-weight: 600;
    color: #333;
}

.toggle-switch {
    position: relative;
    width: 50px;
    height: 25px;
}

.toggle-switch input {
    opacity: 0;
    width: 0;
    height: 0;
}

.toggle-switch .slider {
    position: absolute;
    cursor: pointer;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: #ccc;
    transition: 0.4s;
    border-radius: 25px;
}

.toggle-switch .slider:before {
    position: absolute;
    content: "";
    height: 19px;
    width: 19px;
    left: 3px;
    bottom: 3px;
    background-color: white;
    transition: 0.4s;
    border-radius: 50%;
}

.toggle-switch input:checked + .slider {
    background-color: #667eea;
}

.toggle-switch input:checked + .slider:before {
    transform: translateX(25px);
}

.integration-cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 20px;
}

.integration-card {
    border: 1px solid #eee;
    border-radius: 8px;
    padding: 20px;
    display: flex;
    gap: 15px;
    align-items: center;
}

.integration-icon {
    font-size: 2em;
    color: #667eea;
}

.integration-info h4 {
    margin: 0 0 5px 0;
    color: #333;
}

.integration-info p {
    margin: 0 0 10px 0;
    color: #666;
    font-size: 14px;
}

.settings-actions {
    margin-top: 30px;
    padding: 20px;
    background: #f8f9fa;
    border-radius: 0 0 8px 8px;
    display: flex;
    gap: 15px;
    justify-content: flex-end;
}

.customer-info, .info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px 0;
    border-bottom: 1px solid #eee;
}

.info-item:last-child {
    border-bottom: none;
}

.info-item label {
    font-weight: 600;
    color: #333;
}

.info-item span {
    color: #666;
}
`;

// Add additional CSS
const style = document.createElement('style');
style.textContent = additionalCSS;
document.head.appendChild(style);
