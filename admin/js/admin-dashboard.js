// Configuration de l'API
const API_BASE_URL = '/api';
let authToken = localStorage.getItem('adminToken');

// État de l'application
let currentUser = null;
let products = [];
let categories = [];
let users = [];

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    // Vérifier l'authentification
    if (!authToken) {
        window.location.href = '/admin/login.html';
        return;
    }

    // Charger le profil utilisateur
    loadUserProfile();
    
    // Charger les données du dashboard
    loadDashboardData();
    
    // Initialiser les événements
    initializeEventListeners();
});

// Gestion des événements
function initializeEventListeners() {
    // Navigation par data-section
    document.querySelectorAll('[data-section]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.getAttribute('data-section');
            handleSectionNavigation(section);
        });
    });

    // Toggle sidebar sur mobile
    const mobileToggle = document.querySelector('.mobile-toggle');
    if (mobileToggle) {
        mobileToggle.addEventListener('click', toggleSidebar);
    }

    // Fermer sidebar en cliquant à l'extérieur sur mobile
    document.addEventListener('click', function(e) {
        const sidebar = document.getElementById('adminSidebar');
        const mobileToggle = document.querySelector('.mobile-toggle');
        
        if (window.innerWidth <= 768 && 
            sidebar && sidebar.classList.contains('show') &&
            !sidebar.contains(e.target) && 
            !mobileToggle.contains(e.target)) {
            sidebar.classList.remove('show');
        }
    });

    // Add User button
    const addUserBtn = document.getElementById('addUserBtn');
    if (addUserBtn) {
        addUserBtn.addEventListener('click', showAddUserModal);
    }

    const addProductBtn = document.getElementById('addProductBtn');
    if (addProductBtn) {
        addProductBtn.addEventListener('click', showAddProductModal);
    }

    const addProductForm = document.getElementById('addProductForm');
    if (addProductForm) {
        addProductForm.addEventListener('submit', handleAddProductFormSubmit);
    }

    // Admin user profile click
    const adminUserProfile = document.getElementById('adminUserProfile');
    if (adminUserProfile) {
        adminUserProfile.addEventListener('click', function(e) {
            e.preventDefault();
            handleSectionNavigation('profile');
        });
    }

    // Profile form submit
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileFormSubmit);
    }

    // Password form submit
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
        passwordForm.addEventListener('submit', handlePasswordFormSubmit);
    }
}

// Fonctions d'API
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
        'Authorization': `Bearer ${authToken}`
    };

    if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    const config = {
        headers,
        ...options
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            if (response.status === 401) {
                // Token expiré ou invalide
                logout();
                return;
            }
            throw new Error(data.message || 'Erreur API');
        }

        return data;
    } catch (error) {
        console.error('Erreur API:', error);
        showAlert('Erreur: ' + error.message, 'danger');
        throw error;
    }
}

// Chargement du profil utilisateur
async function loadUserProfile() {
    try {
        const response = await apiRequest('/auth/profile');
        currentUser = response.data.user;
        
        // Mettre à jour l'affichage
        const userDisplayName = document.getElementById('userDisplayName');
        if (userDisplayName) {
            userDisplayName.textContent = currentUser.username;
        }

        // Mettre à jour l'avatar
        const userAvatar = document.querySelector('.user-avatar');
        if (userAvatar) {
            userAvatar.textContent = currentUser.username.charAt(0).toUpperCase();
        }

    } catch (error) {
        console.error('Erreur lors du chargement du profil:', error);
    }
}

// Chargement des données du dashboard
async function loadDashboardData() {
    showLoading(true);
    
    try {
        // Charger les statistiques
        await Promise.all([
            loadProducts(),
            loadCategories(),
            loadUsers()
        ]);

        // Mettre à jour les statistiques
        updateStatistics();
        
        // Initialiser le graphique
        initializeActivityChart();
        initializeTrafficChart();

    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
    } finally {
        showLoading(false);
    }
}

// Chargement des produits
async function loadProducts() {
    try {
        const response = await apiRequest('/products?active=all');
        products = response.data.products;
        updateProductsTable();
    } catch (error) {
        console.error('Erreur lors du chargement des produits:', error);
    }
}

// Chargement des catégories
async function loadCategories() {
    try {
        const response = await apiRequest('/categories?withCount=true');
        categories = response.data.categories;
        updateCategoriesTable();
    } catch (error) {
        console.error('Erreur lors du chargement des catégories:', error);
    }
}

// Chargement des utilisateurs
async function loadUsers() {
    try {
        const response = await apiRequest('/users');
        users = response.data.users;
        updateUsersTable();
    } catch (error) {
        console.error('Erreur lors du chargement des utilisateurs:', error);
    }
}

// Mise à jour des statistiques
function updateStatistics() {
    document.getElementById('totalProducts').textContent = products.length;
    document.getElementById('totalCategories').textContent = categories.length;
    document.getElementById('totalUsers').textContent = users.length;
    document.getElementById('totalMessages').textContent = '0'; // À implémenter
}

// Mise à jour du tableau des produits
function updateProductsTable() {
    const tbody = document.getElementById('productsTable');
    if (!tbody) return;

    tbody.innerHTML = '';

    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>
                <div class="d-flex align-items-center">
                    ${product.image_url ? `<img src="${product.image_url}" alt="${product.name}" class="me-2" style="width: 40px; height: 40px; object-fit: cover; border-radius: 5px;">` : ''}
                    <div>
                        <strong>${product.name}</strong>
                        <br><small class="text-muted">${product.description ? product.description.substring(0, 50) + '...' : ''}</small>
                    </div>
                </div>
            </td>
            <td>${product.category_name || 'Sans catégorie'}</td>
            <td>${product.price.toFixed(2)} €</td>
            <td>
                <span class="badge ${product.is_active ? 'bg-success' : 'bg-secondary'}">
                    ${product.is_active ? 'Actif' : 'Inactif'}
                </span>
            </td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="editProduct(${product.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-${product.is_active ? 'warning' : 'success'}" onclick="toggleProduct(${product.id})" title="${product.is_active ? 'Désactiver' : 'Activer'}">
                        <i class="fas fa-${product.is_active ? 'eye-slash' : 'eye'}"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteProduct(${product.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Mise à jour du tableau des catégories
function updateCategoriesTable() {
    const tbody = document.getElementById('categoriesTable');
    if (!tbody) return;

    tbody.innerHTML = '';

    categories.forEach(category => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${category.id}</td>
            <td>
                <div class="d-flex align-items-center">
                    ${category.image_url ? `<img src="${category.image_url}" alt="${category.name}" class="me-2" style="width: 40px; height: 40px; object-fit: cover; border-radius: 5px;">` : ''}
                    <strong>${category.name}</strong>
                </div>
            </td>
            <td>${category.description || 'Aucune description'}</td>
            <td>
                <span class="badge bg-info">${category.product_count} produit(s)</span>
            </td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="editCategory(${category.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteCategory(${category.id})" title="Supprimer" ${category.product_count > 0 ? 'disabled' : ''}>
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Mise à jour du tableau des utilisateurs
function updateUsersTable() {
    const tbody = document.getElementById('usersTable');
    if (!tbody) return;

    tbody.innerHTML = '';

    users.forEach(user => {
        const row = document.createElement('tr');
        const joinedDate = new Date(user.created_at).toLocaleDateString('fr-FR');
        row.innerHTML = `
            <td>${user.id}</td>
            <td>
                <div class="admin-user">
                    <div class="user-avatar" style="width: 35px; height: 35px; font-size: 0.9rem; margin-right: 0.5rem;">
                        ${user.username.charAt(0).toUpperCase()}
                    </div>
                    <strong>${user.username}</strong>
                </div>
            </td>
            <td>${user.email}</td>
            <td>
                <span class="badge ${user.role === 'admin' ? 'bg-danger' : 'bg-info'}">
                    ${user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </span>
            </td>
            <td>
                <span class="badge-status badge-success">Active</span>
            </td>
            <td>${joinedDate}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="editUser(${user.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteUser(${user.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// Gestion de la navigation
function handleSectionNavigation(section) {
    // Cacher toutes les sections
    document.querySelectorAll('.content-section').forEach(el => {
        el.style.display = 'none';
    });

    // Afficher la section demandée
    const sectionElement = document.getElementById(`section-${section}`);
    if (sectionElement) {
        sectionElement.style.display = 'block';
    }

    // Mettre à jour le titre de la page
    const pageTitle = document.getElementById('pageTitle');
    const titleMap = {
        'dashboard': 'Dashboard',
        'users': 'Users Management',
        'orders': 'Orders',
        'products': 'Products',
        'references': 'References',
        'partners': 'Partners',
        'analytics': 'Analytics',
        'settings': 'Settings',
        'logs': 'System Logs',
        'profile': 'My Profile'
    };
    if (pageTitle) {
        pageTitle.textContent = titleMap[section] || 'Dashboard';
    }

    // Mettre à jour la navigation active (ne pas marquer profile comme active depuis la sidebar)
    if (section !== 'profile') {
        document.querySelectorAll('[data-section]').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-section="${section}"]`)?.classList.add('active');
    } else {
        // Désactiver tous les liens de navigation
        document.querySelectorAll('[data-section]').forEach(link => {
            link.classList.remove('active');
        });
    }

    // Charger les données appropriées
    switch(section) {
        case 'users':
            loadUsers();
            break;
        case 'products':
            loadProducts();
            break;
        case 'references':
            loadReferences();
            break;
        case 'partners':
            loadPartners();
            break;
        case 'profile':
            loadProfileData();
            break;
        case 'dashboard':
            loadDashboardData();
            break;
    }
}

// Toggle sidebar sur mobile
function toggleSidebar() {
    const sidebar = document.getElementById('adminSidebar');
    if (sidebar) {
        sidebar.classList.toggle('show');
    }
}

// Navigation entre les sections (legacy)
function showSection(sectionId) {
    // Cacher toutes les sections
    const sections = ['dashboardContent', 'productsContent', 'categoriesContent', 'usersContent', 'contactsContent', 'settingsContent'];
    sections.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.style.display = 'none';
    });

    // Afficher la section demandée
    const targetSection = document.getElementById(sectionId);
    if (targetSection) targetSection.style.display = 'block';

    // Mettre à jour la navigation active
    document.querySelectorAll('.sidebar .nav-link').forEach(link => {
        link.classList.remove('active');
    });
}

// Fonctions de navigation
function showDashboard() {
    showSection('dashboardContent');
    document.querySelector('.sidebar .nav-link[onclick="showDashboard()"]').classList.add('active');
    loadDashboardData();
}

function showProducts() {
    showSection('productsContent');
    document.querySelector('.sidebar .nav-link[onclick="showProducts()"]').classList.add('active');
    loadProducts();
}

function showCategories() {
    showSection('categoriesContent');
    document.querySelector('.sidebar .nav-link[onclick="showCategories()"]').classList.add('active');
    loadCategories();
}

function showUsers() {
    showSection('usersContent');
    document.querySelector('.sidebar .nav-link[onclick="showUsers()"]').classList.add('active');
}

function showContacts() {
    showSection('contactsContent');
    document.querySelector('.sidebar .nav-link[onclick="showContacts()"]').classList.add('active');
}

function showSettings() {
    showSection('settingsContent');
    document.querySelector('.sidebar .nav-link[onclick="showSettings()"]').classList.add('active');
}

async function handleAddProductFormSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);

    try {
        showLoading(true);
        await apiRequest('/products', {
            method: 'POST',
            body: formData
        });

        await loadProducts();
        showAlert('Product added successfully', 'success');
        const modal = bootstrap.Modal.getInstance(document.getElementById('addProductModal'));
        modal.hide();
        form.reset();
    } catch (error) {
        console.error('Error adding product:', error);
        showAlert(error.message, 'danger');
    } finally {
        showLoading(false);
    }
}

// Gestion des produits
async function showAddProductModal() {
    // Populate categories in the modal
    const categorySelect = document.getElementById('productCategory');
    categorySelect.innerHTML = '<option value="">Select Category</option>';
    categories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        categorySelect.appendChild(option);
    });

    // Show the modal
    const modal = new bootstrap.Modal(document.getElementById('addProductModal'));
    modal.show();
}

function editProduct(id) {
    // Cette fonction sera implémentée avec un modal Bootstrap
    showAlert('Fonctionnalité en cours de développement', 'info');
}

async function toggleProduct(id) {
    try {
        showLoading(true);
        await apiRequest(`/products/${id}/toggle`, { method: 'PATCH' });
        await loadProducts();
        showAlert('Statut du produit mis à jour avec succès', 'success');
    } catch (error) {
        console.error('Erreur lors du changement de statut:', error);
    } finally {
        showLoading(false);
    }
}

async function deleteProduct(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
        return;
    }

    try {
        showLoading(true);
        await apiRequest(`/products/${id}`, { method: 'DELETE' });
        await loadProducts();
        showAlert('Produit supprimé avec succès', 'success');
    } catch (error) {
        console.error('Erreur lors de la suppression:', error);
    } finally {
        showLoading(false);
    }
}

// Gestion des catégories
function showAddCategoryModal() {
    showAlert('Fonctionnalité en cours de développement', 'info');
}

function editCategory(id) {
    showAlert('Fonctionnalité en cours de développement', 'info');
}

async function deleteCategory(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette catégorie ?')) {
        return;
    }

    try {
        showLoading(true);
        await apiRequest(`/categories/${id}`, { method: 'DELETE' });
        await loadCategories();
        showAlert('Catégorie supprimée avec succès', 'success');
    } catch (error) {
        console.error('Erreur lors de la suppression:', error);
    } finally {
        showLoading(false);
    }
}

// Fonctions utilitaires
function showLoading(show) {
    const loading = document.querySelector('.loading');
    if (loading) {
        loading.classList.toggle('show', show);
    }
}

function showAlert(message, type = 'info') {
    // Créer l'alerte
    const alert = document.createElement('div');
    alert.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    alert.style.cssText = 'top: 100px; right: 20px; z-index: 9999; min-width: 300px;';
    alert.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(alert);

    // Supprimer automatiquement après 5 secondes
    setTimeout(() => {
        if (alert.parentNode) {
            alert.remove();
        }
    }, 5000);
}

function refreshData() {
    loadDashboardData();
    showAlert('Données actualisées', 'success');
}

// Initialisation du graphique
function initializeActivityChart() {
    const ctx = document.getElementById('activityChart');
    if (!ctx) return;

    // Destroy existing chart instance if it exists
    const existingChart = Chart.getChart(ctx);
    if (existingChart) {
        existingChart.destroy();
    }

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jun'],
            datasets: [{
                label: 'Produits ajoutés',
                data: [12, 19, 3, 5, 2, 3],
                borderColor: 'rgb(102, 126, 234)',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function initializeTrafficChart() {
    const ctx = document.getElementById('trafficChart');
    if (!ctx) return;

    // Destroy existing chart instance if it exists
    const existingChart = Chart.getChart(ctx);
    if (existingChart) {
        existingChart.destroy();
    }

    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Direct', 'Referral', 'Social'],
            datasets: [{
                label: 'Traffic Sources',
                data: [55, 30, 15],
                backgroundColor: [
                    'rgb(102, 126, 234)',
                    'rgb(255, 159, 64)',
                    'rgb(255, 99, 132)'
                ],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
        }
    });
}

// Gestion des utilisateurs
function showAddUserModal() {
    showAlert('Fonctionnalité en cours de développement', 'info');
}

function editUser(id) {
    showAlert('Fonctionnalité en cours de développement', 'info');
}

async function deleteUser(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
        return;
    }

    try {
        showLoading(true);
        await apiRequest(`/users/${id}`, { method: 'DELETE' });
        await loadUsers();
        showAlert('Utilisateur supprimé avec succès', 'success');
    } catch (error) {
        console.error('Erreur lors de la suppression:', error);
    } finally {
        showLoading(false);
    }
}

// Gestion des références et partenaires
async function loadReferences() {
    try {
        const response = await apiRequest('/references');
        updateReferencesTable(response.data.references || []);
    } catch (error) {
        console.error('Erreur lors du chargement des références:', error);
    }
}

async function loadPartners() {
    try {
        const response = await apiRequest('/partners');
        updatePartnersTable(response.data.partners || []);
    } catch (error) {
        console.error('Erreur lors du chargement des partenaires:', error);
    }
}

function updateReferencesTable(references) {
    const tbody = document.getElementById('referencesTable');
    if (!tbody) return;

    tbody.innerHTML = '';

    references.forEach(reference => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${reference.id}</td>
            <td>
                ${reference.logo_url ? `<img src="${reference.logo_url}" alt="${reference.title}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 5px;">` : 'N/A'}
            </td>
            <td>${reference.title}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="editReference(${reference.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deleteReference(${reference.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function updatePartnersTable(partners) {
    const tbody = document.getElementById('partnersTable');
    if (!tbody) return;

    tbody.innerHTML = '';

    partners.forEach(partner => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${partner.id}</td>
            <td>
                ${partner.logo_url ? `<img src="${partner.logo_url}" alt="${partner.name}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 5px;">` : 'N/A'}
            </td>
            <td>${partner.name}</td>
            <td>${partner.website_url ? `<a href="${partner.website_url}" target="_blank">${partner.website_url}</a>` : 'N/A'}</td>
            <td>
                <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-primary" onclick="editPartner(${partner.id})" title="Modifier">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-outline-danger" onclick="deletePartner(${partner.id})" title="Supprimer">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function editReference(id) {
    showAlert('Fonctionnalité en cours de développement', 'info');
}

function deleteReference(id) {
    showAlert('Fonctionnalité en cours de développement', 'info');
}

function editPartner(id) {
    showAlert('Fonctionnalité en cours de développement', 'info');
}

function deletePartner(id) {
    showAlert('Fonctionnalité en cours de développement', 'info');
}

// Chargement des données du profil
async function loadProfileData() {
    try {
        if (!currentUser) {
            await loadUserProfile();
        }

        // Remplir le formulaire avec les données actuelles
        document.getElementById('profileUsername').value = currentUser.username || '';
        document.getElementById('profileEmail').value = currentUser.email || '';
        document.getElementById('profileRole').value = (currentUser.role || 'user').charAt(0).toUpperCase() + (currentUser.role || 'user').slice(1);
        document.getElementById('profileAvatar').textContent = currentUser.username.charAt(0).toUpperCase();

        // Mettre à jour la date d'adhésion
        if (currentUser.created_at) {
            const joinedDate = new Date(currentUser.created_at).toLocaleDateString('fr-FR');
            document.getElementById('memberSince').textContent = joinedDate;
        }

    } catch (error) {
        console.error('Erreur lors du chargement des données du profil:', error);
        showAlert('Erreur lors du chargement du profil', 'danger');
    }
}

// Gestion de la soumission du formulaire de profil
async function handleProfileFormSubmit(e) {
    e.preventDefault();

    const username = document.getElementById('profileUsername').value.trim();
    const email = document.getElementById('profileEmail').value.trim();

    if (!username || !email) {
        showAlert('Tous les champs sont requis', 'warning');
        return;
    }

    try {
        const response = await apiRequest('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify({ username, email })
        });

        if (response.success) {
            showAlert('Profil mis à jour avec succès', 'success');
            // Mettre à jour l'objet currentUser
            currentUser = response.data.user;
            // Mettre à jour l'affichage du header
            document.getElementById('userName').textContent = currentUser.username;
            document.getElementById('userAvatar').textContent = currentUser.username.charAt(0).toUpperCase();
        }
    } catch (error) {
        console.error('Erreur lors de la mise à jour du profil:', error);
        showAlert('Erreur lors de la mise à jour du profil: ' + error.message, 'danger');
    }
}

// Gestion de la soumission du formulaire de changement de mot de passe
async function handlePasswordFormSubmit(e) {
    e.preventDefault();

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
        showAlert('Tous les champs de mot de passe sont requis', 'warning');
        return;
    }

    if (newPassword !== confirmPassword) {
        showAlert('Les nouveaux mots de passe ne correspondent pas', 'warning');
        return;
    }

    if (newPassword.length < 6) {
        showAlert('Le nouveau mot de passe doit contenir au moins 6 caractères', 'warning');
        return;
    }

    try {
        const response = await apiRequest('/auth/change-password', {
            method: 'PUT',
            body: JSON.stringify({ 
                currentPassword, 
                newPassword 
            })
        });

        if (response.success) {
            showAlert('Mot de passe changé avec succès', 'success');
            // Réinitialiser le formulaire
            document.getElementById('passwordForm').reset();
        }
    } catch (error) {
        console.error('Erreur lors du changement de mot de passe:', error);
        showAlert('Erreur lors du changement de mot de passe: ' + error.message, 'danger');
    }
}

// Gestion du profil utilisateur
function showProfile() {
    handleSectionNavigation('profile');
}

function changePassword() {
    // Scroller jusqu'au formulaire de changement de mot de passe
    handleSectionNavigation('profile');
    setTimeout(() => {
        document.getElementById('passwordForm')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// Déconnexion
function adminLogout() {
    localStorage.removeItem('adminToken');
    window.location.href = '/admin/login.html';
}