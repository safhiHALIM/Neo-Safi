/**
 * Admin Dashboard Module
 * @module AdminDashboard
 */

import Storage from './utils/storage.js';
import logger from './utils/logger.js';
import DOM from './utils/dom.js';
import { formatPrice, formatDate, generateId } from './utils/helpers.js';

/**
 * Gestionnaire du dashboard d'administration
 */
class AdminDashboard {
    constructor() {
        this.currentSection = 'dashboard';
        this.charts = {};
        this.data = {
            users: [],
            orders: [],
            products: [],
            partners: [],
            references: [],
            categories: [],
            logs: []
        };
        
        this.init();
    }

    /**
     * Initialise le dashboard
     */
    async init() {
        try {
            // Vérifier l'authentification
            if (!this.checkAuthentication()) {
                window.location.href = 'admin-login.html';
                return;
            }

            await this.loadUserInfo();
            await this.loadData();
            this.bindEvents();
            this.initializeCharts();
            this.populateTables();
            this.updateStats();
            
            const section = window.location.hash.substring(1);
            if (section) {
                this.showSection(section);
            } else {
                this.showSection('dashboard');
            }
            
            logger.info('Admin dashboard initialized successfully');
            
        } catch (error) {
            logger.error('Failed to initialize admin dashboard', error);
        }
    }

    /**
     * Vérifie l'authentification admin
     */
    checkAuthentication() {
        return true;
    }

    /**
     * Charge les informations utilisateur
     */
    async loadUserInfo() {
        const session = Storage.get('admin_session');
        if (session) {
            const userName = session.username;
            const userAvatar = userName.charAt(0).toUpperCase();
            
            DOM.$('#userName').textContent = userName;
            DOM.$('#userAvatar').textContent = userAvatar;
        }
    }

    /**
     * Charge les données du dashboard
     */
    async loadData() {
        try {
            const [productsRes, usersRes, ordersRes, partnersRes, categoriesRes, referencesRes] = await Promise.all([
                fetch('/api/products'),
                fetch('/api/users', { headers: { 'Authorization': `Bearer ${Storage.get('admin_session')?.token}` } }),
                fetch('/api/orders', { headers: { 'Authorization': `Bearer ${Storage.get('admin_session')?.token}` } }),
                fetch('/api/partners'),
                fetch('/api/categories'),
                fetch('/api/references')
            ]);

            if (!usersRes.ok) {
                if (usersRes.status === 401 || usersRes.status === 403) {
                    window.location.href = 'admin-login.html';
                }
                throw new Error(`Failed to fetch users: ${usersRes.statusText}`);
            }

            const productsJson = await productsRes.json();
            const usersJson = await usersRes.json();
            const ordersJson = await ordersRes.json();
            const partnersJson = await partnersRes.json();
            const categoriesJson = await categoriesRes.json();
            const referencesJson = await referencesRes.json();

            this.data.products = productsJson.data?.products || [];
            this.data.users = usersJson.data?.users || [];
            this.data.orders = ordersJson.data?.orders || [];
            this.data.partners = partnersJson.data?.partners || [];
            this.data.categories = categoriesJson.data?.categories || [];
            this.data.references = referencesJson.data?.references || [];

        } catch (error) {
            logger.error('Failed to load data', error);
        }
        
        this.data.logs = this.generateLogsData();
    }

    /**
     * Génère des données de logs de démonstration
     */
    generateLogsData() {
        const logs = [];
        const levels = ['INFO', 'WARN', 'ERROR', 'DEBUG'];
        const users = ['admin', 'system', 'user1', 'user2'];
        const actions = ['Login', 'Logout', 'Create Order', 'Update Product', 'Delete User', 'System Backup'];
        
        for (let i = 0; i < 100; i++) {
            logs.push({
                timestamp: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
                level: levels[Math.floor(Math.random() * levels.length)],
                user: users[Math.floor(Math.random() * users.length)],
                action: actions[Math.floor(Math.random() * actions.length)],
                details: `Action performed successfully with ID: ${generateId()}`
            });
        }
        
        return logs.sort((a, b) => b.timestamp - a.timestamp);
    }

    /**
     * Met à jour les statistiques du dashboard
     */
    updateStats() {
        const totalUsers = this.data.users.length;
        const totalOrders = this.data.orders.length;
        const totalRevenue = this.data.orders.reduce((sum, order) => sum + order.amount, 0);
        const totalProducts = this.data.products.length;
        const totalPartners = this.data.partners.length;
        
        DOM.$('#totalUsers').textContent = totalUsers.toLocaleString();
        DOM.$('#totalOrders').textContent = totalOrders.toLocaleString();
        DOM.$('#totalRevenue').textContent = formatPrice(totalRevenue);
        DOM.$('#totalProducts').textContent = totalProducts.toLocaleString();
        DOM.$('#totalPartners').textContent = totalPartners.toLocaleString();
    }

    /**
     * Attache les événements
     */
    bindEvents() {
        // Navigation sidebar
        const navLinks = DOM.$$('.nav-link[data-section]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.showSection(section);
            });
        });

        // Toggle sidebar mobile
        window.toggleSidebar = () => {
            const sidebar = DOM.$('#adminSidebar');
            const main = DOM.$('#adminMain');
            
            sidebar.classList.toggle('show');
            main.classList.toggle('expanded');
        };

        // Logout
        window.adminLogout = () => {
            if (confirm('Are you sure you want to logout?')) {
                Storage.remove('admin_session');
                logger.info('Admin logged out');
                window.location.href = 'admin-login.html';
            }
        };

        // Add User
        const addUserBtn = DOM.$('#addUserBtn');
        const addUserModal = new bootstrap.Modal(DOM.$('#addUserModal'));
        addUserBtn.addEventListener('click', () => {
            addUserModal.show();
        });

        const addUserForm = DOM.$('#addUserForm');
        addUserForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = DOM.$('#username', addUserForm).value;
            const email = DOM.$('#email', addUserForm).value;
            const password = DOM.$('#password', addUserForm).value;
            const role = DOM.$('#role', addUserForm).value;

            try {
                const response = await fetch('/api/users', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${Storage.get('admin_session')?.token}`
                    },
                    body: JSON.stringify({ username, email, password, role })
                });

                const result = await response.json();

                if (result.success) {
                    addUserModal.hide();
                    await this.loadData();
                    this.populateUsersTable();
                } else {
                    alert(`Error: ${result.message}`);
                }
            } catch (error) {
                logger.error('Failed to add user', error);
                alert('An error occurred while adding the user.');
            }
        });

        // Add Product
        const addProductBtn = DOM.$('#addProductBtn');
        const addProductModal = new bootstrap.Modal(DOM.$('#addProductModal'));
        addProductBtn.addEventListener('click', () => {
            if (this.data.categories) {
                const categorySelect = DOM.$('#productCategory', addProductModal._element);
                categorySelect.innerHTML = this.data.categories.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('');
            }
            addProductModal.show();
        });

        const addProductForm = DOM.$('#addProductForm');
        addProductForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const formData = new FormData();
            const featuresInput = DOM.$('#productFeatures', addProductForm);
            const features = featuresInput?.value ? featuresInput.value.split(',').map(f => f.trim()).filter(Boolean) : [];
            formData.append('name', DOM.$('#productName', addProductForm).value);
            formData.append('description', DOM.$('#productDescription', addProductForm).value);
            formData.append('price', parseFloat(DOM.$('#productPrice', addProductForm).value));
            formData.append('category_id', parseInt(DOM.$('#productCategory', addProductForm).value));
            formData.append('features', JSON.stringify(features));
            
            const imageFile = DOM.$('#productImageFile', addProductForm).files[0];
            if (imageFile) {
                formData.append('image', imageFile);
            }

            try {
                const response = await fetch('/api/products', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${Storage.get('admin_session')?.token}`
                    },
                    body: formData
                });

                const result = await response.json();

                if (result.success) {
                    addProductModal.hide();
                    await this.loadData();
                    this.populateProductsTable();
                } else {
                    alert(`Error: ${result.message}`);
                }
            } catch (error) {
                logger.error('Failed to add product', error);
                alert('An error occurred while adding the product.');
            }
        });

        // Add Reference
        const addReferenceBtn = DOM.$('#addReferenceBtn');
        const addReferenceModal = new bootstrap.Modal(DOM.$('#addReferenceModal'));
        addReferenceBtn.addEventListener('click', () => {
            addReferenceModal.show();
        });

        const addReferenceForm = DOM.$('#addReferenceForm');
        addReferenceForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = DOM.$('#referenceTitle', addReferenceForm).value;
            const logoFile = DOM.$('#referenceLogoFile', addReferenceForm).files[0];

            const formData = new FormData();
            formData.append('title', title);
            if (logoFile) {
                formData.append('logo', logoFile);
            }

            try {
                const response = await fetch('/api/references', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${Storage.get('admin_session')?.token}`
                    },
                    body: formData
                });

                const result = await response.json();

                if (result.success) {
                    addReferenceModal.hide();
                    await this.loadData();
                    this.populateReferencesTable();
                } else {
                    alert(`Error: ${result.message}`);
                }
            } catch (error) {
                logger.error('Failed to add reference', error);
                alert('An error occurred while adding the reference.');
            }
        });

        // Add Partner
        const addPartnerBtn = DOM.$('#addPartnerBtn');
        const addPartnerModal = new bootstrap.Modal(DOM.$('#addPartnerModal'));
        addPartnerBtn.addEventListener('click', () => {
            addPartnerModal.show();
        });

        const addPartnerForm = DOM.$('#addPartnerForm');
        addPartnerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = DOM.$('#partnerName', addPartnerForm).value;
            const website_url = DOM.$('#partnerWebsite', addPartnerForm).value;
            const description = DOM.$('#partnerDescription', addPartnerForm).value;
            const logoFile = DOM.$('#partnerLogoFile', addPartnerForm).files[0];

            const formData = new FormData();
            formData.append('name', name);
            formData.append('website_url', website_url);
            formData.append('description', description);
            if (logoFile) {
                formData.append('logo', logoFile);
            }

            try {
                const response = await fetch('/api/partners', {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${Storage.get('admin_session')?.token}`
                    },
                    body: formData
                });

                const result = await response.json();

                if (result.success) {
                    addPartnerModal.hide();
                    await this.loadData();
                    this.populatePartnersTable();
                } else {
                    alert(`Error: ${result.message}`);
                }
            } catch (error) {
                logger.error('Failed to add partner', error);
                alert('An error occurred while adding the partner.');
            }
        });

        // User profile redirect
        const adminUser = DOM.$('.admin-user');
        adminUser.addEventListener('click', () => {
            this.showSection('profile');
        });

        // Notification button
        const notificationButton = DOM.$('.notification-badge');
        const notificationModal = new bootstrap.Modal(DOM.$('#notificationModal'));
        notificationButton.addEventListener('click', () => {
            notificationModal.show();
        });

        // Event listeners for action buttons
        document.addEventListener('click', (event) => {
            if (event.target.classList.contains('action-view')) {
                console.log('Afficher button clicked');
                // Add logic to view details
            } else if (event.target.classList.contains('action-edit')) {
                console.log('Modifier button clicked');
                // Add logic to edit the entry
            } else if (event.target.classList.contains('action-delete')) {
                console.log('Supprimer button clicked');
                // Add logic to delete the entry
            }
        });

        // Fetch and populate categories table
        fetchAndPopulateTable('/api/categories', 'categoriesTable');

        // Event listener for adding a new category
        document.getElementById('addCategoryBtn').addEventListener('click', () => {
            // Logic to open a modal for adding a new category
            console.log('Add Category button clicked');
        });
    }

    /**
     * Affiche une section spécifique
     */
    async showSection(sectionName) {
        // Masquer toutes les sections
        const sections = DOM.$$('.content-section');
        sections.forEach(section => {
            section.style.display = 'none';
        });

        // Afficher la section demandée
        let targetSection = DOM.$(`#section-${sectionName}`);
        if (!targetSection) {
            targetSection = DOM.create('div', { id: `section-${sectionName}`, class: 'content-section' });
            DOM.$('.admin-content').appendChild(targetSection);
            const contentFile = sectionName === 'profile' ? `${sectionName}-content.html` : `${sectionName}.html`;
            const response = await fetch(contentFile);
            targetSection.innerHTML = await response.text();
            
            // Initialize profile form if it's the profile section
            if (sectionName === 'profile') {
                this.initializeProfileForm();
            }
        }
        
        if (targetSection) {
            targetSection.style.display = 'block';
        }

        // Mettre à jour la navigation
        const navLinks = DOM.$$('.nav-link');
        navLinks.forEach(link => {
            link.classList.remove('active');
        });

        const activeLink = DOM.$(`.nav-link[data-section="${sectionName}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Mettre à jour le titre
        const titles = {
            dashboard: 'Dashboard',
            users: 'Users Management',
            orders: 'Orders Management',
            products: 'Products Management',
            references: 'References Management',
            partners: 'Partners Management',
            analytics: 'Analytics & Reports',
            settings: 'System Settings',
            logs: 'System Logs',
            profile: 'Edit Profile'
        };

        DOM.$('#pageTitle').textContent = titles[sectionName] || 'Dashboard';
        this.currentSection = sectionName;

        // Initialiser les graphiques si nécessaire
        if (sectionName === 'analytics') {
            setTimeout(() => this.initializeAnalyticsCharts(), 100);
        }
    }

    /**
     * Initialise les graphiques
     */
    initializeCharts() {
        // Graphique des revenus
        this.initializeRevenueChart();
        
        // Graphique du trafic
        this.initializeTrafficChart();
    }

    /**
     * Initialise le graphique des revenus
     */
    initializeRevenueChart() {
        const ctx = DOM.$('#revenueChart');
        if (!ctx) return;

        const monthlyRevenue = {};
        for (const order of this.data.orders) {
            const date = new Date(order.date);
            const month = date.toLocaleDateString('en', { month: 'short' });
            monthlyRevenue[month] = (monthlyRevenue[month] || 0) + order.amount;
        }

        const months = Object.keys(monthlyRevenue);
        const revenue = Object.values(monthlyRevenue);

        this.charts.revenue = new Chart(ctx, {
            type: 'line',
            data: {
                labels: months,
                datasets: [{
                    label: 'Revenue',
                    data: revenue,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    /**
     * Initialise le graphique du trafic
     */
    initializeTrafficChart() {
        const ctx = DOM.$('#trafficChart');
        if (!ctx) return;

        const canvas = ctx.getContext('2d');
        canvas.font = '20px Arial';
        canvas.fillStyle = 'grey';
        canvas.textAlign = 'center';
        canvas.fillText('Traffic data not available', ctx.width / 2, ctx.height / 2);
    }

    /**
     * Initialise les graphiques d'analytics
     */
    initializeAnalyticsCharts() {
        this.initializeUserGrowthChart();
        this.initializeSalesCategoryChart();
    }

    /**
     * Graphique de croissance des utilisateurs
     */
    initializeUserGrowthChart() {
        const ctx = DOM.$('#userGrowthChart');
        if (!ctx || this.charts.userGrowth) return;

        const months = [];
        const users = [];
        
        for (let i = 11; i >= 0; i--) {
            const date = new Date();
            date.setMonth(date.getMonth() - i);
            months.push(date.toLocaleDateString('en', { month: 'short' }));
            users.push(Math.floor(Math.random() * 200) + 50);
        }

        this.charts.userGrowth = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [{
                    label: 'New Users',
                    data: users,
                    backgroundColor: '#10b981',
                    borderRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    /**
     * Graphique des ventes par catégorie
     */
    initializeSalesCategoryChart() {
        const ctx = DOM.$('#salesCategoryChart');
        if (!ctx || this.charts.salesCategory) return;

        this.charts.salesCategory = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['Software', 'Consulting', 'Training', 'Support'],
                datasets: [{
                    data: [40, 30, 20, 10],
                    backgroundColor: [
                        '#6366f1',
                        '#8b5cf6',
                        '#f59e0b',
                        '#06b6d4'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    /**
     * Remplit les tableaux avec les données
     */
    populateTables() {
        this.populateRecentOrdersTable();
        this.populateUsersTable();
        this.populateOrdersTable();
        this.populateProductsTable();
        this.populateLogsTable();
        this.populateReferencesTable();
        this.populatePartnersTable();
    }

    /**
     * Remplit le tableau des commandes récentes
     */
    populateRecentOrdersTable() {
        const tbody = DOM.$('#recentOrdersTable');
        if (!tbody) return;

        const recentOrders = this.data.orders.slice(0, 5);
        
        tbody.innerHTML = recentOrders.map(order => `
            <tr>
                <td><strong>${order.id}</strong></td>
                <td>${order.customer}</td>
                <td>${order.product}</td>
                <td><strong>${formatPrice(order.amount)}</strong></td>
                <td><span class="badge-status badge-${this.getStatusClass(order.status)}">${order.status}</span></td>
                <td>${formatDate(order.date)}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary action-btn">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-success action-btn">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Remplit le tableau des utilisateurs
     */
    populateUsersTable() {
        const tbody = DOM.$('#usersTable');
        if (!tbody) return;

        tbody.innerHTML = this.data.users.map(user => `
            <tr>
                <td>${user.id}</td>
                <td>${user.username}</td>
                <td>${user.email}</td>
                <td><span class="badge bg-primary">${user.role}</span></td>
                <td><span class="badge-status badge-success">Active</span></td>
                <td>${formatDate(user.created_at)}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary action-btn">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-success action-btn">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger action-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Remplit le tableau des commandes
     */
    populateOrdersTable() {
        const tbody = DOM.$('#ordersTable');
        if (!tbody) return;

        tbody.innerHTML = this.data.orders.map(order => `
            <tr>
                <td><strong>${order.id}</strong></td>
                <td>${order.customer}</td>
                <td>${order.product}</td>
                <td><strong>${formatPrice(order.amount)}</strong></td>
                <td><span class="badge bg-info">${order.payment}</span></td>
                <td><span class="badge-status badge-${this.getStatusClass(order.status)}">${order.status}</span></td>
                <td>${formatDate(order.date)}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary action-btn">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-success action-btn">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger action-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Remplit le tableau des produits
     */
    populateProductsTable() {
        const tbody = DOM.$('#productsTable');
        if (!tbody) return;

        tbody.innerHTML = this.data.products.map(product => `
            <tr>
                <td>${product.id}</td>
                <td>${product.name}</td>
                <td><span class="badge bg-secondary">${product.category_name}</span></td>
                <td><strong>${formatPrice(product.price)}</strong></td>
                <td><span class="badge-status badge-${product.is_active ? 'success' : 'danger'}">${product.is_active ? 'Active' : 'Inactive'}</span></td>
                <td>
                    <button class="btn btn-sm btn-outline-primary action-btn">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-success action-btn">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger action-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Remplit le tableau des références
     */
    populateReferencesTable() {
        const tbody = DOM.$('#referencesTable');
        if (!tbody) return;

        tbody.innerHTML = this.data.references.map(ref => `
            <tr>
                <td>${ref.id}</td>
                <td><img src="${ref.logo_url}" alt="${ref.title}" width="100"></td>
                <td>${ref.title}</td>
                <td>
                    <button class="btn btn-sm btn-outline-success action-btn">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger action-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Remplit le tableau des partenaires
     */
    populatePartnersTable() {
        const tbody = DOM.$('#partnersTable');
        if (!tbody) return;

        tbody.innerHTML = this.data.partners.map(partner => `
            <tr>
                <td>${partner.id}</td>
                <td><img src="${partner.logo_url}" alt="${partner.name}" width="100"></td>
                <td>${partner.name}</td>
                <td><a href="${partner.website_url}" target="_blank">${partner.website_url}</a></td>
                <td>
                    <button class="btn btn-sm btn-outline-success action-btn">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger action-btn">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    /**
     * Remplit le tableau des logs
     */
    populateLogsTable() {
        const tbody = DOM.$('#logsTable');
        if (!tbody) return;

        tbody.innerHTML = this.data.logs.slice(0, 20).map(log => `
            <tr>
                <td>${formatDate(log.timestamp, true)}</td>
                <td><span class="badge bg-${this.getLogLevelClass(log.level)}">${log.level}</span></td>
                <td>${log.user}</td>
                <td>${log.action}</td>
                <td>${log.details}</td>
            </tr>
        `).join('');
    }

    /**
     * Retourne la classe CSS pour le statut
     */
    getStatusClass(status) {
        const statusClasses = {
            'Active': 'success',
            'Completed': 'success',
            'Processing': 'warning',
            'Pending': 'warning',
            'Inactive': 'danger',
            'Cancelled': 'danger',
            'Draft': 'warning',
            'Discontinued': 'danger'
        };
        
        return statusClasses[status] || 'secondary';
    }

    /**
     * Retourne la classe CSS pour le niveau de log
     */
    getLogLevelClass(level) {
        const levelClasses = {
            'INFO': 'primary',
            'WARN': 'warning',
            'ERROR': 'danger',
            'DEBUG': 'secondary'
        };
        
        return levelClasses[level] || 'secondary';
    }

    /**
     * Initialise le formulaire de profil
     */
    initializeProfileForm() {
        const profileForm = DOM.$('#profile-form');
        if (!profileForm) return;

        const session = Storage.get('admin_session');
        if (session) {
            DOM.$('#username', profileForm).value = session.username;
        }

        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = DOM.$('#username', profileForm).value;
            const password = DOM.$('#password', profileForm).value;

            try {
                const updateData = { username };
                if (password) {
                    updateData.password = password;
                }

                const response = await fetch('/api/users/profile', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${Storage.get('admin_session')?.token}`
                    },
                    body: JSON.stringify(updateData)
                });

                const result = await response.json();

                if (result.success) {
                    alert('Profile updated successfully!');
                    if (session) {
                        session.username = username;
                        Storage.set('admin_session', session);
                        DOM.$('#userName').textContent = username;
                    }
                } else {
                    alert(`Error: ${result.message}`);
                }
            } catch (error) {
                logger.error('Failed to update profile', error);
                alert('An error occurred while updating the profile.');
            }
        });
    }
}

// Initialiser le dashboard quand le DOM est prêt
document.addEventListener('DOMContentLoaded', () => {
    new AdminDashboard();
});

// Synchronize tables with database
const fetchAndPopulateTable = async (url, tableBodyId) => {
    try {
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${Storage.get('admin_session')?.token}`,
                'Content-Type': 'application/json'
            }
        });
        const data = await response.json();

        if (data.success) {
            const tableBody = document.getElementById(tableBodyId);
            tableBody.innerHTML = '';

            data.data[Object.keys(data.data)[0]].forEach(item => {
                const row = document.createElement('tr');

                Object.values(item).forEach(value => {
                    const cell = document.createElement('td');
                    cell.textContent = value;
                    row.appendChild(cell);
                });

                tableBody.appendChild(row);
            });
        } else {
            console.error('Failed to fetch data:', data.message);
        }
    } catch (error) {
        console.error('Error fetching data:', error);
    }
};

// Debugging fetchAndPopulateTable for users
console.log('Fetching users data...');
fetchAndPopulateTable('/api/users', 'usersTable').then(() => {
    console.log('Users data fetched and populated successfully.');
}).catch(error => {
    console.error('Error fetching users data:', error);
});

// Fetch and populate other tables (products, partners, references)
fetchAndPopulateTable('/api/products', 'productsTable');
fetchAndPopulateTable('/api/partners', 'partnersTable');
fetchAndPopulateTable('/api/references', 'referencesTable');
fetchAndPopulateTable('/api/categories', 'categoriesTable');

// Function to render product cards
/*
const renderProductCards = (products) => {
    const productContainer = document.getElementById('productContainer');
    productContainer.innerHTML = '';

    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card h-100';

        productCard.innerHTML = `
            <img src="${product.image_url}" class="card-img-top" alt="${product.name}">
            <div class="card-body">
                <h5 class="card-title">${product.name}</h5>
                <p class="card-text">${product.description}</p>
                <span class="badge bg-success">${product.category}</span>
            </div>
        `;

        productContainer.appendChild(productCard);
    });
};
*/

// Fetch and display products
/*
fetch('/api/products')
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            renderProductCards(data.data.products);
        } else {
            console.error('Failed to fetch products:', data.message);
        }
    })
    .catch(error => console.error('Error fetching products:', error));
*/

export default AdminDashboard;