/**
 * Theme management for AWS Service Latest Update
 */

class ThemeManager {
    constructor() {
        this.currentTheme = 'light';
        this.storageKey = 'aws-service-update-theme';
        this.themeRadios = null;
        
        this.initializeTheme();
        this.initializeEventListeners();
    }

    /**
     * Initialize theme system
     */
    initializeTheme() {
        // Load saved theme or detect system preference
        const savedTheme = this.loadThemeFromStorage();
        const systemTheme = this.detectSystemTheme();
        
        this.currentTheme = savedTheme || systemTheme;
        this.applyTheme(this.currentTheme);
        
        console.log(`Theme initialized: ${this.currentTheme}`);
    }

    /**
     * Initialize event listeners
     */
    initializeEventListeners() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupRadioListeners();
            });
        } else {
            this.setupRadioListeners();
        }

        // Listen for system theme changes
        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addEventListener('change', this.handleSystemThemeChange.bind(this));
        }

        // Listen for storage changes (for sync across tabs)
        window.addEventListener('storage', this.handleStorageChange.bind(this));
    }

    /**
     * Setup radio button listeners
     */
    setupRadioListeners() {
        this.themeRadios = document.querySelectorAll('input[name="theme"]');
        
        if (this.themeRadios.length === 0) {
            console.warn('Theme radio buttons not found');
            return;
        }

        // Set initial radio state
        this.updateRadioState();

        // Add event listeners
        this.themeRadios.forEach(radio => {
            radio.addEventListener('change', this.handleThemeChange.bind(this));
        });
    }

    /**
     * Handle theme change from radio buttons
     * @param {Event} event - Change event
     */
    handleThemeChange(event) {
        if (event.target.checked) {
            const newTheme = event.target.value;
            this.setTheme(newTheme);
        }
    }

    /**
     * Handle system theme change
     * @param {MediaQueryListEvent} event - Media query change event
     */
    handleSystemThemeChange(event) {
        // Only auto-switch if user hasn't manually set a theme
        const savedTheme = this.loadThemeFromStorage();
        if (!savedTheme) {
            const systemTheme = event.matches ? 'dark' : 'light';
            this.setTheme(systemTheme);
        }
    }

    /**
     * Handle storage change (for cross-tab sync)
     * @param {StorageEvent} event - Storage event
     */
    handleStorageChange(event) {
        if (event.key === this.storageKey && event.newValue) {
            const newTheme = event.newValue;
            if (newTheme !== this.currentTheme) {
                this.currentTheme = newTheme;
                this.applyTheme(newTheme);
                this.updateRadioState();
            }
        }
    }

    /**
     * Set theme
     * @param {string} theme - Theme name ('light' or 'dark')
     */
    setTheme(theme) {
        if (!this.isValidTheme(theme)) {
            console.warn(`Invalid theme: ${theme}`);
            return;
        }

        if (theme === this.currentTheme) {
            return; // No change needed
        }

        this.currentTheme = theme;
        this.applyTheme(theme);
        this.saveThemeToStorage(theme);
        this.updateRadioState();

        // Trigger theme change event
        this.dispatchThemeChangeEvent(theme);

        console.log(`Theme changed to: ${theme}`);
    }

    /**
     * Apply theme to document
     * @param {string} theme - Theme name
     */
    applyTheme(theme) {
        const html = document.documentElement;
        
        // Remove existing theme attributes
        html.removeAttribute('data-theme');
        
        // Apply new theme
        if (theme === 'dark') {
            html.setAttribute('data-theme', 'dark');
        }
        
        // Add transition class for smooth theme switching
        html.classList.add('theme-transitioning');
        
        // Remove transition class after animation
        setTimeout(() => {
            html.classList.remove('theme-transitioning');
        }, 300);
    }

    /**
     * Update radio button state
     */
    updateRadioState() {
        if (!this.themeRadios) return;

        this.themeRadios.forEach(radio => {
            radio.checked = radio.value === this.currentTheme;
        });
    }

    /**
     * Detect system theme preference
     * @returns {string} System theme ('light' or 'dark')
     */
    detectSystemTheme() {
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            return 'dark';
        }
        return 'light';
    }

    /**
     * Load theme from storage
     * @returns {string|null} Saved theme or null
     */
    loadThemeFromStorage() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            return this.isValidTheme(saved) ? saved : null;
        } catch (error) {
            console.warn('Failed to load theme from storage:', error);
            return null;
        }
    }

    /**
     * Save theme to storage
     * @param {string} theme - Theme to save
     */
    saveThemeToStorage(theme) {
        try {
            localStorage.setItem(this.storageKey, theme);
        } catch (error) {
            console.warn('Failed to save theme to storage:', error);
        }
    }

    /**
     * Check if theme is valid
     * @param {string} theme - Theme to validate
     * @returns {boolean} True if valid
     */
    isValidTheme(theme) {
        return theme === 'light' || theme === 'dark';
    }

    /**
     * Get current theme
     * @returns {string} Current theme
     */
    getCurrentTheme() {
        return this.currentTheme;
    }

    /**
     * Toggle between light and dark themes
     */
    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    /**
     * Check if dark theme is active
     * @returns {boolean} True if dark theme is active
     */
    isDarkTheme() {
        return this.currentTheme === 'dark';
    }

    /**
     * Check if light theme is active
     * @returns {boolean} True if light theme is active
     */
    isLightTheme() {
        return this.currentTheme === 'light';
    }

    /**
     * Dispatch theme change event
     * @param {string} theme - New theme
     */
    dispatchThemeChangeEvent(theme) {
        const event = new CustomEvent('themechange', {
            detail: {
                theme: theme,
                isDark: theme === 'dark',
                isLight: theme === 'light'
            }
        });
        
        document.dispatchEvent(event);
    }

    /**
     * Get theme configuration
     * @returns {Object} Theme configuration
     */
    getThemeConfig() {
        return {
            current: this.currentTheme,
            available: ['light', 'dark'],
            system: this.detectSystemTheme(),
            hasSystemSupport: !!(window.matchMedia),
            storageKey: this.storageKey
        };
    }

    /**
     * Reset theme to system preference
     */
    resetToSystemTheme() {
        // Remove saved preference
        try {
            localStorage.removeItem(this.storageKey);
        } catch (error) {
            console.warn('Failed to remove theme from storage:', error);
        }

        // Apply system theme
        const systemTheme = this.detectSystemTheme();
        this.setTheme(systemTheme);
    }

    /**
     * Get theme statistics
     * @returns {Object} Theme usage statistics
     */
    getThemeStats() {
        return {
            currentTheme: this.currentTheme,
            systemTheme: this.detectSystemTheme(),
            isSystemMatch: this.currentTheme === this.detectSystemTheme(),
            hasStoredPreference: !!this.loadThemeFromStorage(),
            supportsSystemDetection: !!(window.matchMedia)
        };
    }

    /**
     * Add custom theme change listener
     * @param {Function} callback - Callback function
     */
    onThemeChange(callback) {
        if (typeof callback === 'function') {
            document.addEventListener('themechange', callback);
        }
    }

    /**
     * Remove theme change listener
     * @param {Function} callback - Callback function to remove
     */
    offThemeChange(callback) {
        if (typeof callback === 'function') {
            document.removeEventListener('themechange', callback);
        }
    }

    /**
     * Export theme configuration
     * @returns {Object} Exportable theme config
     */
    exportConfig() {
        return {
            theme: this.currentTheme,
            timestamp: Date.now()
        };
    }

    /**
     * Import theme configuration
     * @param {Object} config - Theme configuration to import
     */
    importConfig(config) {
        if (config && this.isValidTheme(config.theme)) {
            this.setTheme(config.theme);
        }
    }

    /**
     * Cleanup theme manager
     */
    destroy() {
        // Remove event listeners
        if (this.themeRadios) {
            this.themeRadios.forEach(radio => {
                radio.removeEventListener('change', this.handleThemeChange.bind(this));
            });
        }

        if (window.matchMedia) {
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.removeEventListener('change', this.handleSystemThemeChange.bind(this));
        }

        window.removeEventListener('storage', this.handleStorageChange.bind(this));
    }
}

// Add CSS for smooth theme transitions
const themeTransitionCSS = `
.theme-transitioning,
.theme-transitioning *,
.theme-transitioning *:before,
.theme-transitioning *:after {
    transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease !important;
    transition-delay: 0s !important;
}
`;

// Inject transition CSS
const style = document.createElement('style');
style.textContent = themeTransitionCSS;
document.head.appendChild(style);

// Create global theme manager instance
window.ThemeManager = new ThemeManager();

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ThemeManager;
}