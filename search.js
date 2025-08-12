/**
 * Search functionality for AWS Service Latest Update
 */

class SearchManager {
    constructor() {
        this.searchInput = document.getElementById('searchInput');
        this.searchButton = document.getElementById('searchButton');
        this.currentSearchTerm = '';
        this.searchHistory = [];
        this.minSearchLength = 2;
        
        this.initializeEventListeners();
        this.loadSearchHistory();
    }

    /**
     * Initialize event listeners
     */
    initializeEventListeners() {
        // Search input events
        this.searchInput.addEventListener('input', 
            window.Utils.debounce(this.handleSearchInput.bind(this), 300)
        );
        
        this.searchInput.addEventListener('keydown', this.handleKeyDown.bind(this));
        this.searchInput.addEventListener('focus', this.handleSearchFocus.bind(this));
        this.searchInput.addEventListener('blur', this.handleSearchBlur.bind(this));
        
        // Search button event
        this.searchButton.addEventListener('click', this.handleSearchClick.bind(this));
    }

    /**
     * Handle search input changes
     * @param {Event} event - Input event
     */
    handleSearchInput(event) {
        const searchTerm = event.target.value.trim();
        
        if (searchTerm.length >= this.minSearchLength || searchTerm.length === 0) {
            this.performSearch(searchTerm);
        }
    }

    /**
     * Handle keydown events in search input
     * @param {Event} event - Keydown event
     */
    handleKeyDown(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            const searchTerm = event.target.value.trim();
            this.performSearch(searchTerm);
            this.addToHistory(searchTerm);
        } else if (event.key === 'Escape') {
            this.clearSearch();
        }
    }

    /**
     * Handle search input focus
     * @param {Event} event - Focus event
     */
    handleSearchFocus(event) {
        // Could show search suggestions here
        event.target.select();
    }

    /**
     * Handle search input blur
     * @param {Event} event - Blur event
     */
    handleSearchBlur(event) {
        // Could hide search suggestions here
    }

    /**
     * Handle search button click
     * @param {Event} event - Click event
     */
    handleSearchClick(event) {
        event.preventDefault();
        const searchTerm = this.searchInput.value.trim();
        this.performSearch(searchTerm);
        this.addToHistory(searchTerm);
    }

    /**
     * Perform search operation
     * @param {string} searchTerm - Search term
     */
    performSearch(searchTerm) {
        this.currentSearchTerm = searchTerm;
        
        // Trigger search event for the main app
        const searchEvent = new CustomEvent('search', {
            detail: { searchTerm }
        });
        document.dispatchEvent(searchEvent);
    }

    /**
     * Search through updates
     * @param {Array} updates - Updates to search through
     * @param {string} searchTerm - Search term
     * @returns {Array} Filtered updates
     */
    searchUpdates(updates, searchTerm) {
        if (!searchTerm || searchTerm.length < this.minSearchLength) {
            return updates;
        }

        const normalizedTerm = searchTerm.toLowerCase().trim();
        const searchWords = normalizedTerm.split(/\s+/);

        return updates.filter(update => {
            const searchableText = update.searchableText || this.createSearchableText(update);
            
            // Check if all search words are found
            return searchWords.every(word => 
                searchableText.includes(word) ||
                this.fuzzyMatch(searchableText, word)
            );
        });
    }

    /**
     * Create searchable text from update
     * @param {Object} update - Update object
     * @returns {string} Searchable text
     */
    createSearchableText(update) {
        return [
            update.service,
            update.category,
            update.title,
            update.summary,
            ...(update.keywords || [])
        ].join(' ').toLowerCase();
    }

    /**
     * Perform fuzzy matching
     * @param {string} text - Text to search in
     * @param {string} term - Search term
     * @returns {boolean} True if fuzzy match found
     */
    fuzzyMatch(text, term) {
        if (term.length < 3) return false;
        
        // Simple fuzzy matching - allow 1 character difference for terms > 4 chars
        if (term.length > 4) {
            const regex = new RegExp(term.split('').join('.*?'), 'i');
            return regex.test(text);
        }
        
        return false;
    }

    /**
     * Search by service name
     * @param {Array} updates - Updates to search through
     * @param {string} serviceName - Service name to filter by
     * @returns {Array} Filtered updates
     */
    searchByService(updates, serviceName) {
        if (!serviceName || serviceName === 'all') {
            return updates;
        }

        return updates.filter(update => 
            update.service.toLowerCase().includes(serviceName.toLowerCase())
        );
    }

    /**
     * Search by category
     * @param {Array} updates - Updates to search through
     * @param {Array} categories - Categories to filter by
     * @returns {Array} Filtered updates
     */
    searchByCategory(updates, categories) {
        if (!categories || categories.length === 0 || categories.includes('all')) {
            return updates;
        }

        return updates.filter(update => 
            categories.includes(update.category)
        );
    }

    /**
     * Search by year
     * @param {Array} updates - Updates to search through
     * @param {string|number} year - Year to filter by
     * @returns {Array} Filtered updates
     */
    searchByYear(updates, year) {
        if (!year || year === 'all') {
            return updates;
        }

        const targetYear = parseInt(year);
        return updates.filter(update => update.year === targetYear);
    }

    /**
     * Search by date range
     * @param {Array} updates - Updates to search through
     * @param {Date} startDate - Start date
     * @param {Date} endDate - End date
     * @returns {Array} Filtered updates
     */
    searchByDateRange(updates, startDate, endDate) {
        if (!startDate && !endDate) {
            return updates;
        }

        return updates.filter(update => {
            const updateDate = new Date(update.date);
            
            if (startDate && updateDate < startDate) return false;
            if (endDate && updateDate > endDate) return false;
            
            return true;
        });
    }

    /**
     * Advanced search with multiple criteria
     * @param {Array} updates - Updates to search through
     * @param {Object} criteria - Search criteria
     * @returns {Array} Filtered updates
     */
    advancedSearch(updates, criteria) {
        let results = updates;

        if (criteria.searchTerm) {
            results = this.searchUpdates(results, criteria.searchTerm);
        }

        if (criteria.service) {
            results = this.searchByService(results, criteria.service);
        }

        if (criteria.categories) {
            results = this.searchByCategory(results, criteria.categories);
        }

        if (criteria.year) {
            results = this.searchByYear(results, criteria.year);
        }

        if (criteria.startDate || criteria.endDate) {
            results = this.searchByDateRange(results, criteria.startDate, criteria.endDate);
        }

        return results;
    }

    /**
     * Get search suggestions
     * @param {Array} updates - Updates to generate suggestions from
     * @param {string} partialTerm - Partial search term
     * @returns {Array} Search suggestions
     */
    getSearchSuggestions(updates, partialTerm) {
        if (!partialTerm || partialTerm.length < 2) {
            return this.getPopularSearchTerms(updates);
        }

        const suggestions = new Set();
        const normalizedTerm = partialTerm.toLowerCase();

        updates.forEach(update => {
            // Service name suggestions
            if (update.service.toLowerCase().includes(normalizedTerm)) {
                suggestions.add(update.service);
            }

            // Title word suggestions
            const titleWords = update.title.toLowerCase().split(/\s+/);
            titleWords.forEach(word => {
                if (word.length > 3 && word.startsWith(normalizedTerm)) {
                    suggestions.add(word);
                }
            });

            // Keyword suggestions
            if (update.keywords) {
                update.keywords.forEach(keyword => {
                    if (keyword.toLowerCase().includes(normalizedTerm)) {
                        suggestions.add(keyword);
                    }
                });
            }
        });

        return Array.from(suggestions).slice(0, 10);
    }

    /**
     * Get popular search terms
     * @param {Array} updates - Updates to analyze
     * @returns {Array} Popular search terms
     */
    getPopularSearchTerms(updates) {
        const termCounts = {};

        updates.forEach(update => {
            // Count service names
            termCounts[update.service] = (termCounts[update.service] || 0) + 1;

            // Count keywords
            if (update.keywords) {
                update.keywords.forEach(keyword => {
                    termCounts[keyword] = (termCounts[keyword] || 0) + 1;
                });
            }
        });

        return Object.entries(termCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10)
            .map(([term]) => term);
    }

    /**
     * Add search term to history
     * @param {string} searchTerm - Search term to add
     */
    addToHistory(searchTerm) {
        if (!searchTerm || searchTerm.length < this.minSearchLength) return;

        const normalizedTerm = searchTerm.trim().toLowerCase();
        
        // Remove existing occurrence
        this.searchHistory = this.searchHistory.filter(term => term !== normalizedTerm);
        
        // Add to beginning
        this.searchHistory.unshift(normalizedTerm);
        
        // Limit history size
        this.searchHistory = this.searchHistory.slice(0, 20);
        
        // Save to storage
        window.AppStorage.addSearchTerm(normalizedTerm);
    }

    /**
     * Load search history from storage
     */
    loadSearchHistory() {
        const history = window.AppStorage.loadSearchHistory();
        this.searchHistory = history.map(item => item.term);
    }

    /**
     * Get search history
     * @returns {Array} Search history
     */
    getSearchHistory() {
        return [...this.searchHistory];
    }

    /**
     * Clear search input and results
     */
    clearSearch() {
        this.searchInput.value = '';
        this.currentSearchTerm = '';
        this.performSearch('');
    }

    /**
     * Set search term programmatically
     * @param {string} searchTerm - Search term to set
     */
    setSearchTerm(searchTerm) {
        this.searchInput.value = searchTerm;
        this.performSearch(searchTerm);
    }

    /**
     * Get current search term
     * @returns {string} Current search term
     */
    getCurrentSearchTerm() {
        return this.currentSearchTerm;
    }

    /**
     * Check if search is active
     * @returns {boolean} True if search is active
     */
    isSearchActive() {
        return this.currentSearchTerm.length >= this.minSearchLength;
    }

    /**
     * Get search statistics
     * @param {Array} originalUpdates - Original updates
     * @param {Array} filteredUpdates - Filtered updates
     * @returns {Object} Search statistics
     */
    getSearchStats(originalUpdates, filteredUpdates) {
        return {
            originalCount: originalUpdates.length,
            filteredCount: filteredUpdates.length,
            searchTerm: this.currentSearchTerm,
            isActive: this.isSearchActive(),
            filterRatio: originalUpdates.length > 0 ? 
                filteredUpdates.length / originalUpdates.length : 0
        };
    }

    /**
     * Export search configuration
     * @returns {Object} Search configuration
     */
    exportConfig() {
        return {
            currentSearchTerm: this.currentSearchTerm,
            searchHistory: this.searchHistory,
            minSearchLength: this.minSearchLength
        };
    }

    /**
     * Import search configuration
     * @param {Object} config - Search configuration
     */
    importConfig(config) {
        if (config.currentSearchTerm) {
            this.setSearchTerm(config.currentSearchTerm);
        }
        
        if (config.searchHistory) {
            this.searchHistory = config.searchHistory;
        }
        
        if (config.minSearchLength) {
            this.minSearchLength = config.minSearchLength;
        }
    }
}

// Create global search manager instance
window.SearchManager = new SearchManager();