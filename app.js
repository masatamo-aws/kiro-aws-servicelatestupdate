/**
 * Main application for AWS Service Latest Update
 */

class AWSServiceUpdateApp {
    constructor() {
        this.updates = [];
        this.filteredUpdates = [];
        this.isInitialized = false;
        this.isLoading = false;
        
        this.initializeApp();
    }

    /**
     * Initialize the application
     */
    async initializeApp() {
        try {
            console.log('Initializing AWS Service Update App...');
            
            // Check MCP availability
            await this.checkMCPAvailability();
            
            // Initialize event listeners
            this.initializeEventListeners();
            
            // Show loading immediately
            window.UIRenderer.showLoading();
            
            // Always fetch fresh data first for latest information
            console.log('Fetching latest AWS updates on startup...');
            await this.fetchAndProcessData();
            
            // If fresh data fetch fails, fall back to cached data
            if (this.updates.length === 0) {
                console.log('Fresh data unavailable, loading cached data...');
                await this.loadCachedData();
            }
            
            this.isInitialized = true;
            console.log('App initialization complete with latest data');
            
        } catch (error) {
            console.error('Failed to initialize app:', error);
            
            // Try to load cached data as fallback
            try {
                await this.loadCachedData();
                if (this.updates.length > 0) {
                    console.log('Using cached data as fallback');
                    this.processAndDisplayUpdates();
                } else {
                    window.UIRenderer.showError(
                        'AWS最新情報の取得に失敗しました。ネットワーク接続を確認してください。'
                    );
                }
            } catch (fallbackError) {
                window.UIRenderer.showError(
                    window.Utils.ErrorHandler.getUserMessage(error)
                );
            }
        }
    }

    /**
     * Check MCP availability and log status
     */
    async checkMCPAvailability() {
        try {
            if (window.MCPClient) {
                const status = window.MCPClient.getStatus();
                console.log('MCP Client Status:', status);
                
                if (status.isAvailable) {
                    const connectionTest = await window.MCPClient.testConnection();
                    console.log('MCP Connection Test:', connectionTest ? 'PASSED' : 'FAILED');
                } else {
                    console.warn('MCP tools not available - using mock data only');
                }
            } else {
                console.warn('MCP Client not initialized');
            }
        } catch (error) {
            console.warn('Failed to check MCP availability:', error);
        }
    }

    /**
     * Initialize event listeners
     */
    initializeEventListeners() {
        // Search events
        document.addEventListener('search', this.handleSearch.bind(this));
        
        // Filter events
        document.addEventListener('filter', this.handleFilter.bind(this));
        
        // Load more button
        const loadMoreButton = document.getElementById('loadMoreButton');
        if (loadMoreButton) {
            loadMoreButton.addEventListener('click', this.handleLoadMore.bind(this));
        }
        
        // Retry button
        const retryButton = document.getElementById('retryButton');
        if (retryButton) {
            retryButton.addEventListener('click', this.handleRetry.bind(this));
        }
        
        // Window events
        window.addEventListener('beforeunload', this.handleBeforeUnload.bind(this));
        window.addEventListener('online', this.handleOnline.bind(this));
        window.addEventListener('offline', this.handleOffline.bind(this));
        
        // Keyboard shortcuts
        document.addEventListener('keydown', this.handleKeyboardShortcuts.bind(this));
        
        // Theme change events
        document.addEventListener('themechange', this.handleThemeChange.bind(this));
    }

    /**
     * Load cached data if available
     */
    async loadCachedData() {
        try {
            const cachedUpdates = window.AppStorage.loadUpdates();
            
            if (cachedUpdates && cachedUpdates.length > 0) {
                console.log(`Loaded ${cachedUpdates.length} cached updates`);
                this.updates = cachedUpdates;
                this.processAndDisplayUpdates();
                
                // Show cache indicator
                const cacheStatus = window.AppStorage.getCacheStatus();
                if (cacheStatus.needsRefresh) {
                    console.log('Cache needs refresh, will fetch new data');
                }
            }
        } catch (error) {
            console.warn('Failed to load cached data:', error);
        }
    }

    /**
     * Fetch and process fresh data with priority on latest information
     */
    async fetchAndProcessData() {
        if (this.isLoading) return;
        
        this.isLoading = true;
        
        try {
            console.log('Fetching latest AWS updates from official sources...');
            
            // Fetch raw data with emphasis on latest information
            const rawUpdates = await window.DataFetcher.fetchAllUpdates();
            
            // Process data
            const processedUpdates = window.DataProcessor.processUpdates(rawUpdates);
            
            // Ensure we have data for all years (2020-2025)
            const yearCounts = {};
            processedUpdates.forEach(update => {
                const year = new Date(update.date).getFullYear();
                yearCounts[year] = (yearCounts[year] || 0) + 1;
            });
            
            console.log('Updates by year:', yearCounts);
            
            // Update app state
            this.updates = processedUpdates;
            
            // Cache the data with timestamp
            window.AppStorage.saveUpdates(processedUpdates);
            window.AppStorage.saveLastFetch();
            
            // Process and display
            this.processAndDisplayUpdates();
            
            console.log(`Successfully processed ${processedUpdates.length} updates with latest AWS information`);
            
        } catch (error) {
            console.error('Failed to fetch latest data:', error);
            
            // Show error if no cached data available
            if (this.updates.length === 0) {
                window.UIRenderer.showError(
                    'AWS最新情報の取得に失敗しました。ネットワーク接続を確認して再試行してください。'
                );
            }
        } finally {
            this.isLoading = false;
            window.UIRenderer.hideLoading();
        }
    }

    /**
     * Process and display updates
     */
    processAndDisplayUpdates() {
        try {
            // Ensure updates are sorted by date (newest first) before any processing
            this.updates = this.updates.sort((a, b) => {
                const dateA = new Date(a.date);
                const dateB = new Date(b.date);
                return dateB.getTime() - dateA.getTime(); // Newest first
            });
            
            // Apply current search and filters
            this.applyCurrentFilters();
            
            // Populate filter dropdowns
            window.UIRenderer.populateFilters(this.updates);
            
            // Display updates
            this.displayUpdates();
            
        } catch (error) {
            console.error('Failed to process and display updates:', error);
            window.UIRenderer.showError('データの表示中にエラーが発生しました');
        }
    }

    /**
     * Apply current search and filters
     */
    applyCurrentFilters() {
        let filtered = [...this.updates];
        
        // Apply search
        const searchTerm = window.SearchManager.getCurrentSearchTerm();
        if (searchTerm) {
            filtered = window.SearchManager.searchUpdates(filtered, searchTerm);
        }
        
        // Apply filters
        filtered = window.FilterManager.filterUpdates(filtered);
        
        // Apply sort
        filtered = window.FilterManager.sortUpdates(filtered);
        
        this.filteredUpdates = filtered;
    }

    /**
     * Display updates in UI
     */
    displayUpdates() {
        if (this.filteredUpdates.length === 0) {
            window.UIRenderer.showNoResults();
            return;
        }
        
        // Render updates
        window.UIRenderer.renderUpdates(this.filteredUpdates);
        
        // Apply search highlighting
        const searchTerm = window.SearchManager.getCurrentSearchTerm();
        if (searchTerm) {
            window.UIRenderer.highlightSearchTerms(searchTerm);
        }
        
        // Animate cards
        setTimeout(() => {
            window.UIRenderer.animateCards();
        }, 100);
    }

    /**
     * Handle search events
     * @param {CustomEvent} event - Search event
     */
    handleSearch(event) {
        const { searchTerm } = event.detail;
        
        try {
            // Clear previous highlights
            window.UIRenderer.clearHighlights();
            
            // Apply search and filters
            this.applyCurrentFilters();
            
            // Display results
            this.displayUpdates();
            
            // Scroll to top
            window.UIRenderer.scrollToTop();
            
        } catch (error) {
            console.error('Search error:', error);
        }
    }

    /**
     * Handle filter events
     * @param {CustomEvent} event - Filter event
     */
    handleFilter(event) {
        const { filters } = event.detail;
        
        try {
            // Apply search and filters
            this.applyCurrentFilters();
            
            // Display results
            this.displayUpdates();
            
            // Scroll to top
            window.UIRenderer.scrollToTop();
            
        } catch (error) {
            console.error('Filter error:', error);
        }
    }

    /**
     * Handle load more button click
     * @param {Event} event - Click event
     */
    handleLoadMore(event) {
        event.preventDefault();
        
        try {
            window.UIRenderer.showLoadMoreLoading();
            
            // Render more updates
            window.UIRenderer.renderUpdates(this.filteredUpdates, true);
            
            // Apply search highlighting
            const searchTerm = window.SearchManager.getCurrentSearchTerm();
            if (searchTerm) {
                window.UIRenderer.highlightSearchTerms(searchTerm);
            }
            
        } catch (error) {
            console.error('Load more error:', error);
        } finally {
            window.UIRenderer.hideLoadMoreLoading();
        }
    }

    /**
     * Handle retry button click
     * @param {Event} event - Click event
     */
    async handleRetry(event) {
        event.preventDefault();
        await this.fetchAndProcessData();
    }

    /**
     * Handle theme change events
     * @param {CustomEvent} event - Theme change event
     */
    handleThemeChange(event) {
        const { theme, isDark } = event.detail;
        
        try {
            // Save theme preference
            window.AppStorage.updatePreference('theme', theme);
            
            // Log theme change
            console.log(`Theme changed to: ${theme}`);
            
            // Could trigger UI updates specific to theme change here
            // For example, updating chart colors, etc.
            
        } catch (error) {
            console.error('Error handling theme change:', error);
        }
    }

    /**
     * Handle before unload event
     * @param {Event} event - Before unload event
     */
    handleBeforeUnload(event) {
        // Save current state
        try {
            const currentState = {
                searchTerm: window.SearchManager.getCurrentSearchTerm(),
                filters: window.FilterManager.getCurrentFilters(),
                timestamp: Date.now()
            };
            
            window.AppStorage.saveFilterState(currentState);
        } catch (error) {
            console.warn('Failed to save state before unload:', error);
        }
    }

    /**
     * Handle online event
     * @param {Event} event - Online event
     */
    async handleOnline(event) {
        console.log('Connection restored, refreshing data...');
        
        // Check if data needs refresh
        if (window.AppStorage.needsRefresh()) {
            await this.fetchAndProcessData();
        }
    }

    /**
     * Handle offline event
     * @param {Event} event - Offline event
     */
    handleOffline(event) {
        console.log('Connection lost, using cached data');
        
        // Show offline indicator (could be implemented)
        // For now, just log the event
    }

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} event - Keyboard event
     */
    handleKeyboardShortcuts(event) {
        // Ctrl/Cmd + K: Focus search
        if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
            event.preventDefault();
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
        }
        
        // Ctrl/Cmd + R: Refresh data
        if ((event.ctrlKey || event.metaKey) && event.key === 'r') {
            event.preventDefault();
            this.refreshData();
        }
        
        // Ctrl/Cmd + Shift + D: Toggle dark mode
        if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'D') {
            event.preventDefault();
            window.ThemeManager.toggleTheme();
        }
        
        // Escape: Clear search
        if (event.key === 'Escape') {
            const searchInput = document.getElementById('searchInput');
            if (searchInput && document.activeElement === searchInput) {
                window.SearchManager.clearSearch();
            }
        }
    }

    /**
     * Refresh data manually
     */
    async refreshData() {
        try {
            console.log('Manual data refresh requested');
            await this.fetchAndProcessData();
        } catch (error) {
            console.error('Manual refresh failed:', error);
        }
    }

    /**
     * Get application statistics
     * @returns {Object} Application statistics
     */
    getAppStats() {
        const searchStats = window.SearchManager.getSearchStats(
            this.updates, this.filteredUpdates
        );
        
        const filterStats = window.FilterManager.getFilterStats(
            this.updates, this.filteredUpdates
        );
        
        const cacheStatus = window.AppStorage.getCacheStatus();
        
        return {
            totalUpdates: this.updates.length,
            filteredUpdates: this.filteredUpdates.length,
            isInitialized: this.isInitialized,
            isLoading: this.isLoading,
            search: searchStats,
            filters: filterStats,
            cache: cacheStatus,
            lastRefresh: window.AppStorage.loadLastFetch()
        };
    }

    /**
     * Export application data
     * @returns {Object} Exported data
     */
    exportData() {
        return {
            updates: this.updates,
            appStats: this.getAppStats(),
            searchConfig: window.SearchManager.exportConfig(),
            filterConfig: window.FilterManager.exportConfig(),
            sortConfig: window.SortManager.exportConfig(),
            themeConfig: window.ThemeManager.exportConfig(),
            storageData: window.AppStorage.exportData(),
            exportTimestamp: Date.now()
        };
    }

    /**
     * Import application data
     * @param {Object} data - Data to import
     */
    importData(data) {
        try {
            if (data.updates) {
                this.updates = data.updates;
                this.processAndDisplayUpdates();
            }
            
            if (data.searchConfig) {
                window.SearchManager.importConfig(data.searchConfig);
            }
            
            if (data.filterConfig) {
                window.FilterManager.importConfig(data.filterConfig);
            }
            
            if (data.sortConfig) {
                window.SortManager.importConfig(data.sortConfig);
            }
            
            if (data.storageData) {
                window.AppStorage.importData(data.storageData);
            }
            
            if (data.themeConfig) {
                window.ThemeManager.importConfig(data.themeConfig);
            }
            
            console.log('Data import completed successfully');
            
        } catch (error) {
            console.error('Failed to import data:', error);
            throw error;
        }
    }

    /**
     * Reset application to initial state
     */
    resetApp() {
        try {
            // Clear data
            this.updates = [];
            this.filteredUpdates = [];
            
            // Reset managers
            window.SearchManager.clearSearch();
            window.FilterManager.resetToDefault();
            window.SortManager.setCurrentSortOption('date-desc');
            
            // Clear storage
            window.AppStorage.clear();
            
            // Reset UI
            window.UIRenderer.resetState();
            
            // Reinitialize
            this.initializeApp();
            
            console.log('Application reset completed');
            
        } catch (error) {
            console.error('Failed to reset application:', error);
        }
    }

    /**
     * Check application health
     * @returns {Object} Health status
     */
    async checkHealth() {
        const health = {
            status: 'healthy',
            checks: {},
            timestamp: Date.now()
        };
        
        try {
            // Check data availability
            health.checks.data = {
                status: this.updates.length > 0 ? 'pass' : 'warn',
                count: this.updates.length
            };
            
            // Check storage
            health.checks.storage = {
                status: window.AppStorage.isAvailable() ? 'pass' : 'fail',
                usage: window.AppStorage.getUsageInfo()
            };
            
            // Check data sources
            health.checks.sources = await window.DataFetcher.getSourceHealth();
            
            // Overall status
            const hasFailures = Object.values(health.checks).some(check => 
                check.status === 'fail' || 
                (typeof check === 'object' && Object.values(check).includes(false))
            );
            
            if (hasFailures) {
                health.status = 'degraded';
            }
            
        } catch (error) {
            health.status = 'unhealthy';
            health.error = error.message;
        }
        
        return health;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing AWS Service Update App...');
    window.AWSServiceUpdateApp = new AWSServiceUpdateApp();
});

// Handle page visibility changes
document.addEventListener('visibilitychange', () => {
    if (!document.hidden && window.AWSServiceUpdateApp) {
        // Page became visible, check if refresh is needed
        const cacheStatus = window.AppStorage.getCacheStatus();
        if (cacheStatus.needsRefresh) {
            console.log('Page visible and cache needs refresh');
            window.AWSServiceUpdateApp.refreshData();
        }
    }
});

// Global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    window.Utils.ErrorHandler.logError(event.error, 'Global Error Handler');
});

// Unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    window.Utils.ErrorHandler.logError(event.reason, 'Unhandled Promise Rejection');
    event.preventDefault();
});