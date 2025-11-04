/**
 * Mobile Navbar Module
 * Handles mobile-friendly bottom navigation with icon-based menu
 * @module MobileNavbar
 */

export default class MobileNavbar {
    constructor() {
        this.mobileNavbar = document.getElementById('mobileNavbar');
        this.navItems = [];
        this.currentActive = null;
        this.sections = ['home', 'features', 'services', 'products', 'contact'];
        this.observerOptions = {
            threshold: 0.3,
            rootMargin: '-50% 0px -50% 0px'
        };
        
        this.init();
    }

    /**
     * Initialize the mobile navbar
     */
    init() {
        if (!this.mobileNavbar) {
            console.warn('Mobile navbar element not found');
            return;
        }

        this.cacheDOMElements();
        this.setupIntersectionObserver();
        this.setupEventListeners();
        this.updateActiveState();
    }

    /**
     * Cache DOM elements for performance
     */
    cacheDOMElements() {
        this.navItems = Array.from(this.mobileNavbar.querySelectorAll('.mobile-nav-item'));
        this.mobileNavContainer = this.mobileNavbar.querySelector('.mobile-nav-container');
    }

    /**
     * Setup Intersection Observer to track which section is in view
     */
    setupIntersectionObserver() {
        const callback = (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const sectionId = entry.target.id;
                    this.setActiveSection(sectionId);
                }
            });
        };

        this.observer = new IntersectionObserver(callback, this.observerOptions);

        // Observe all major sections
        this.sections.forEach(sectionId => {
            const element = document.getElementById(sectionId);
            if (element) {
                this.observer.observe(element);
            }
        });
    }

    /**
     * Setup event listeners for nav items
     */
    setupEventListeners() {
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const href = item.getAttribute('href');
                const targetId = href.substring(1); // Remove #
                this.navigateToSection(targetId);
            });

            // Add touch feedback for better UX on mobile
            item.addEventListener('touchstart', () => {
                item.style.transform = 'scale(0.95)';
            });

            item.addEventListener('touchend', () => {
                item.style.transform = '';
            });
        });
    }

    /**
     * Navigate to a section smoothly
     * @param {string} sectionId - Section ID to navigate to
     */
    navigateToSection(sectionId) {
        const element = document.getElementById(sectionId);
        if (element) {
            const offsetTop = element.offsetTop - 100; // Adjust for navbar height
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
            
            // Update active state
            this.setActiveSection(sectionId);
        }
    }

    /**
     * Set active section and update mobile nav styling
     * @param {string} sectionId - Section ID to mark as active
     */
    setActiveSection(sectionId) {
        // Remove active class from all items
        this.navItems.forEach(item => {
            item.classList.remove('active');
        });

        // Add active class to matching item
        const matchingItem = this.navItems.find(item => {
            const href = item.getAttribute('href');
            return href === `#${sectionId}`;
        });

        if (matchingItem) {
            matchingItem.classList.add('active');
            this.currentActive = matchingItem;
        }
    }

    /**
     * Update active state based on scroll position
     */
    updateActiveState() {
        const scrollPosition = window.pageYOffset + window.innerHeight / 2;

        // Find which section is closest to center of viewport
        let closestSection = null;
        let closestDistance = Infinity;

        this.sections.forEach(sectionId => {
            const element = document.getElementById(sectionId);
            if (element) {
                const elementMiddle = element.offsetTop + element.offsetHeight / 2;
                const distance = Math.abs(scrollPosition - elementMiddle);

                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestSection = sectionId;
                }
            }
        });

        if (closestSection) {
            this.setActiveSection(closestSection);
        }
    }

    /**
     * Cleanup resources
     */
    destroy() {
        if (this.observer) {
            this.observer.disconnect();
        }

        this.navItems.forEach(item => {
            item.removeEventListener('click', null);
            item.removeEventListener('touchstart', null);
            item.removeEventListener('touchend', null);
        });
    }
}